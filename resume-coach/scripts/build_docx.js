#!/usr/bin/env node
/**
 * build_docx.js — turn a resume spec (JSON) into an ATS-friendly Word document,
 * and optionally a before/after comparison document.
 *
 * Usage:
 *   node build_docx.js <spec.json> [--out-dir DIR] [--pdf] [--stretch F]
 *
 *   --stretch F  override the vertical spacing factor. Defaults: 1.30 for
 *                CJK-heavy resumes (Word CJK line-height convention,
 *                calibrated), 1.0 for Latin. Use to fine-tune the last few
 *                lines toward the bottom margin (e.g. 1.25 / 1.35).
 *
 * The JSON spec shape (all fields optional except name):
 * {
 *   "name": "Li Ming",
 *   "contact": "Beijing · liming@email.com · 138-xxxx-xxxx",
 *   "summary": "One-paragraph positioning. **Bold** with double-asterisks.",
 *   "sectionTitles": { "experience": "Experience", "projects": "Projects",
 *                      "education": "Education", "skills": "Skills" },
 *   "experience": [
 *     { "company": "Meituan", "role": "Data Analyst", "date": "2021–now",
 *       "location": "Beijing", "bullets": ["Built **X** ...", "..."] }
 *   ],
 *   "projects":  [ { "title": "...", "date": "...", "body": "..." } ],
 *   "education": [ { "school": "...", "badge": "(985)", "degree": "BSc Stats",
 *                    "date": "2015–2019", "location": "Wuhan" } ],
 *   "skills":    [ { "label": "Tools", "value": "SQL, Python, Tableau" } ],
 *   "comparison": [ { "before": "...", "after": "...", "why": "..." } ]
 * }
 *
 * Bold: wrap any span in **double asterisks** inside summary / bullets / body.
 * Requires: npm install  (docx)  — run inside this scripts/ folder once.
 */

const {
  Document, Packer, Paragraph, TextRun,
  AlignmentType, BorderStyle, TabStopType, LevelFormat
} = require('docx');
const fs = require('fs');
const path = require('path');

// ── palette / geometry (letter page, 0.6in margins) ──
const MARGINS = 864;
const CONTENT_WIDTH = 12240 - MARGINS * 2;
const GRAY = "555555";
const DARK = "1A1A1A";
const ACCENT = "1F497D";
const RULE = "CCCCCC";
const FONT = "Arial";

// ── inline parser → TextRun[] ──
// Handles **bold** spans and [需补充: …] / [To add: …] placeholder markers.
// Markers render red + bold so the user can spot every blank to fill at a glance.
const MARKER_RED = "C00000";
const markerRe = () => /\[(?:需补充|To add)[^\]]*\]/g;

function pushWithMarkers(out, text, base, bold) {
  const re = markerRe();
  let last = 0, m;
  while ((m = re.exec(text)) !== null) {
    if (m.index > last) out.push(new TextRun({ text: text.slice(last, m.index), ...base, ...(bold ? { bold: true } : {}) }));
    out.push(new TextRun({ text: m[0], ...base, bold: true, color: MARKER_RED }));
    last = re.lastIndex;
  }
  if (last < text.length) out.push(new TextRun({ text: text.slice(last), ...base, ...(bold ? { bold: true } : {}) }));
}

function runs(text, base = {}) {
  const out = [];
  const re = /\*\*(.+?)\*\*/g;
  let last = 0, m;
  while ((m = re.exec(text)) !== null) {
    if (m.index > last) pushWithMarkers(out, text.slice(last, m.index), base, false);
    pushWithMarkers(out, m[1], base, true);
    last = re.lastIndex;
  }
  if (last < text.length) pushWithMarkers(out, text.slice(last), base, false);
  return out.length ? out : [new TextRun({ text, ...base })];
}

// Body sizes are in half-points: 20 = 10pt (standard resume body). Larger, readable,
// and fills a normal-density page. The exporter also auto-scales (see sizeFor) so a
// dense resume tightens and a sparse one breathes — both aim at one full page.
const sectionHeader = (t, s) => new Paragraph({
  spacing: { before: s.gapSection, after: 30 },
  border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: ACCENT } },
  children: [new TextRun({ text: t, bold: true, size: s.head, color: ACCENT, font: FONT, allCaps: true })]
});

const jobHeader = (company, role, date, location, s) => new Paragraph({
  spacing: { before: s.gapJob, after: 8 },
  tabStops: [{ type: TabStopType.RIGHT, position: CONTENT_WIDTH }],
  children: [
    new TextRun({ text: company, bold: true, size: s.role, font: FONT, color: DARK }),
    role ? new TextRun({ text: `  ${role}`, size: s.body, font: FONT, color: GRAY }) : null,
    new TextRun({ text: `\t${[date, location].filter(Boolean).join("  ·  ")}`, size: s.meta, font: FONT, color: GRAY }),
  ].filter(Boolean)
});

const bulletP = (text, s) => new Paragraph({
  numbering: { reference: "bullets", level: 0 },
  spacing: { before: s.gapBullet, after: s.gapBullet, line: Math.round(264 * (s.lineScale || 1)), lineRule: "auto" },
  indent: { left: 380, hanging: 240 },
  children: runs(text, { size: s.body, font: FONT, color: DARK })
});

const projectTitle = (title, date, s) => new Paragraph({
  spacing: { before: s.gapJob, after: 8 },
  tabStops: [{ type: TabStopType.RIGHT, position: CONTENT_WIDTH }],
  children: [
    new TextRun({ text: title, bold: true, size: s.body, font: FONT, color: DARK }),
    date ? new TextRun({ text: `\t${date}`, size: s.meta, font: FONT, color: GRAY }) : null
  ].filter(Boolean)
});

const projectBody = (text, s) => new Paragraph({
  spacing: { before: 4, after: 14, line: Math.round(264 * (s.lineScale || 1)), lineRule: "auto" },
  children: runs(text, { size: s.body, font: FONT, color: DARK })
});

const skillRow = (label, value, s) => new Paragraph({
  spacing: { before: 8, after: 8 },
  children: [
    new TextRun({ text: `${label}:  `, bold: true, size: s.body, font: FONT, color: DARK }),
    ...runs(value, { size: s.body, font: FONT, color: DARK })
  ]
});

const eduRow = (school, badge, degree, date, location, s) => new Paragraph({
  spacing: { before: s.gapJob, after: 8 },
  tabStops: [{ type: TabStopType.RIGHT, position: CONTENT_WIDTH }],
  children: [
    new TextRun({ text: school, bold: true, size: s.role, font: FONT, color: DARK }),
    badge ? new TextRun({ text: `  ${badge}`, size: s.meta, font: FONT, color: GRAY }) : null,
    new TextRun({ text: `\t${[date, location].filter(Boolean).join("  ·  ")}`, size: s.meta, font: FONT, color: GRAY }),
    degree ? new TextRun({ text: `\n${degree}`, size: s.meta, font: FONT, color: GRAY, break: 1 }) : null
  ].filter(Boolean)
});

// ── auto-scale sizing toward a full single page ──
// Estimate content volume (bullets weighted by length + projects + skills),
// then pick body font + vertical gaps: sparse resume breathes, dense one tightens.
function sizeFor(spec, stretch = 1) {
  let units = 0;
  for (const e of (spec.experience || [])) {
    units += 1.2; // role header
    for (const b of (e.bullets || [])) units += 1 + Math.min(1.4, b.length / 90); // ~lines
  }
  for (const p of (spec.projects || [])) units += 1.4 + Math.min(1.4, (p.body || "").length / 90);
  units += (spec.education || []).length * 1.4;
  units += (spec.skills || []).length * 1.0;
  units += spec.summary ? 1.8 : 0;

  // ~26 "units" comfortably fills a letter page at 10pt. Scale around that.
  let t;
  if (units <= 18)      t = { body: 22, role: 24, meta: 20, head: 23, gapSection: 300, gapJob: 170, gapBullet: 9 };  // sparse → 11pt, airy
  else if (units <= 30) t = { body: 20, role: 22, meta: 19, head: 22, gapSection: 240, gapJob: 130, gapBullet: 7 };  // normal → 10pt
  else if (units <= 42) t = { body: 19, role: 21, meta: 18, head: 21, gapSection: 190, gapJob: 110, gapBullet: 6 };  // full → 9.5pt
  else                  t = { body: 17, role: 20, meta: 17, head: 20, gapSection: 150, gapJob: 90,  gapBullet: 5 };  // dense → 8.5pt (cram to 1pg)
  // --stretch: widen vertical gaps aggressively (×(1+2(F−1))) and line-height gently (×F)
  const g = 1 + 2 * (stretch - 1);
  return { ...t,
    gapSection: Math.round(t.gapSection * g),
    gapJob:     Math.round(t.gapJob * g),
    gapBullet:  Math.round(t.gapBullet * g),
    lineScale:  stretch };
}

// ── document scaffolding shared by both docs ──
function makeDoc(children) {
  return new Document({
    numbering: {
      config: [{
        reference: "bullets",
        levels: [{
          level: 0, format: LevelFormat.BULLET, text: "•", alignment: AlignmentType.LEFT,
          style: { paragraph: { indent: { left: 380, hanging: 240 } } }
        }]
      }]
    },
    styles: { default: { document: { run: { font: FONT, size: 17, color: DARK } } } },
    sections: [{
      properties: { page: {
        size: { width: 12240, height: 15840 },
        margin: { top: MARGINS, right: MARGINS, bottom: MARGINS, left: MARGINS }
      } },
      children
    }]
  });
}

// ── build the polished V1 resume ──
function buildResume(spec, stretch = 1) {
  const T = Object.assign(
    { experience: "Professional Experience", projects: "Selected Projects", education: "Education", skills: "Skills" },
    spec.sectionTitles || {}
  );
  const s = sizeFor(spec, stretch);
  const kids = [];

  kids.push(new Paragraph({
    alignment: AlignmentType.CENTER, spacing: { after: 26 },
    children: [new TextRun({ text: spec.name || "", bold: true, size: 34, font: FONT, color: DARK })]
  }));
  if (spec.contact) kids.push(new Paragraph({
    alignment: AlignmentType.CENTER, spacing: { after: 16 },
    children: [new TextRun({ text: spec.contact, size: s.meta, font: FONT, color: GRAY })]
  }));
  kids.push(new Paragraph({ border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: RULE } }, spacing: { after: 28 }, children: [] }));

  if (spec.summary) kids.push(new Paragraph({
    spacing: { before: 60, after: 60, line: Math.round(268 * (s.lineScale || 1)), lineRule: "auto" },
    children: runs(spec.summary, { size: s.body, font: FONT, color: GRAY })
  }));

  if (spec.experience?.length) {
    kids.push(sectionHeader(T.experience, s));
    for (const e of spec.experience) {
      kids.push(jobHeader(e.company, e.role, e.date, e.location, s));
      for (const b of (e.bullets || [])) kids.push(bulletP(b, s));
    }
  }
  if (spec.projects?.length) {
    kids.push(sectionHeader(T.projects, s));
    for (const p of spec.projects) { kids.push(projectTitle(p.title, p.date, s)); if (p.body) kids.push(projectBody(p.body, s)); }
  }
  if (spec.education?.length) {
    kids.push(sectionHeader(T.education, s));
    for (const ed of spec.education) kids.push(eduRow(ed.school, ed.badge, ed.degree, ed.date, ed.location, s));
  }
  if (spec.skills?.length) {
    kids.push(sectionHeader(T.skills, s));
    for (const sk of spec.skills) kids.push(skillRow(sk.label, sk.value, s));
  }
  return makeDoc(kids);
}

// ── build the before/after comparison doc ──
function buildComparison(spec) {
  const kids = [new Paragraph({
    alignment: AlignmentType.CENTER, spacing: { after: 6 },
    children: [new TextRun({ text: `${spec.name || ""} — Before / After`, bold: true, size: 26, font: FONT, color: DARK })]
  }), new Paragraph({
    alignment: AlignmentType.CENTER, spacing: { after: 24 },
    children: [new TextRun({ text: spec.comparisonSubtitle || "Bullet-level rewrite comparison", size: 16, font: FONT, color: GRAY })]
  }), new Paragraph({ border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: RULE } }, spacing: { after: 20 }, children: [] })];

  spec.comparison.forEach((c, i) => {
    kids.push(new Paragraph({ spacing: { before: 200, after: 8 },
      children: [new TextRun({ text: `${i + 1}.`, bold: true, size: 18, font: FONT, color: ACCENT })] }));
    kids.push(new Paragraph({ spacing: { after: 6 }, indent: { left: 200 },
      children: [new TextRun({ text: "❌ Before   ", bold: true, size: 16, font: FONT, color: "B00020" }),
                 ...runs(c.before, { size: 16, font: FONT, color: GRAY })] }));
    kids.push(new Paragraph({ spacing: { after: 6 }, indent: { left: 200 },
      children: [new TextRun({ text: "✅ After    ", bold: true, size: 16, font: FONT, color: "1B7F3B" }),
                 ...runs(c.after, { size: 16, font: FONT, color: DARK })] }));
    if (c.why) kids.push(new Paragraph({ spacing: { after: 6 }, indent: { left: 200 },
      children: [new TextRun({ text: "Why  ", bold: true, size: 15, font: FONT, color: ACCENT }),
                 ...runs(c.why, { size: 15, font: FONT, color: GRAY, italics: true })] }));
  });
  return makeDoc(kids);
}

// ── optional best-effort PDF via LibreOffice, if installed ──
function tryPdf(docxPath, outDir) {
  const { execFileSync } = require('child_process');
  for (const bin of ["soffice", "libreoffice"]) {
    try {
      execFileSync(bin, ["--headless", "--convert-to", "pdf", "--outdir", outDir, docxPath], { stdio: "ignore" });
      return true;
    } catch (_) { /* try next */ }
  }
  return false;
}

// ── main ──
(async function main() {
  const args = process.argv.slice(2);
  const specPath = args.find(a => !a.startsWith("--"));
  if (!specPath) { console.error("usage: node build_docx.js <spec.json> [--out-dir DIR] [--pdf]"); process.exit(1); }
  const outDir = (args.includes("--out-dir") ? args[args.indexOf("--out-dir") + 1] : path.dirname(path.resolve(specPath)));
  const wantPdf = args.includes("--pdf");
  // Comfortable-spacing standard: CJK-heavy resumes default to 1.30 (Word CJK
  // line-height convention, calibrated against Word rendering); Latin resumes 1.0.
  // --stretch overrides explicitly for fine-tuning (last ±few lines).
  const specText = fs.readFileSync(specPath, "utf8");
  const cjkShare = (specText.match(/[\u4e00-\u9fff]/g) || []).length / Math.max(specText.length, 1);
  const defaultStretch = cjkShare > 0.12 ? 1.30 : 1.0;
  const stretch = args.includes("--stretch") ? Math.max(1, parseFloat(args[args.indexOf("--stretch") + 1]) || 1) : defaultStretch;
  const spec = JSON.parse(fs.readFileSync(specPath, "utf8"));
  const slug = (spec.name || "resume").trim().replace(/\s+/g, "_");

  const written = [];
  const resumePath = path.join(outDir, `${slug}_resume_v1.docx`);
  await Packer.toBuffer(buildResume(spec, stretch)).then(b => fs.writeFileSync(resumePath, b));
  written.push(resumePath);

  if (spec.comparison?.length) {
    const cmpPath = path.join(outDir, `${slug}_before_after.docx`);
    await Packer.toBuffer(buildComparison(spec)).then(b => fs.writeFileSync(cmpPath, b));
    written.push(cmpPath);
  }

  if (wantPdf) {
    for (const p of [...written]) {
      if (tryPdf(p, outDir)) written.push(p.replace(/\.docx$/, ".pdf"));
      else { console.error("PDF skipped (LibreOffice not found). Open the .docx in Word → Save as PDF."); break; }
    }
  }
  console.log("Wrote:\n" + written.map(w => "  " + w).join("\n"));
})();
