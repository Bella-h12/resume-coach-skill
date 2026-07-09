#!/usr/bin/env node
/**
 * build_docx.js — turn a resume spec (JSON) into an ATS-friendly Word document,
 * and optionally a before/after comparison document.
 *
 * Usage:
 *   node build_docx.js <spec.json> [--out-dir DIR] [--pdf]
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

// ── inline **bold** parser → TextRun[] ──
function runs(text, base = {}) {
  const out = [];
  const re = /\*\*(.+?)\*\*/g;
  let last = 0, m;
  while ((m = re.exec(text)) !== null) {
    if (m.index > last) out.push(new TextRun({ text: text.slice(last, m.index), ...base }));
    out.push(new TextRun({ text: m[1], bold: true, ...base }));
    last = re.lastIndex;
  }
  if (last < text.length) out.push(new TextRun({ text: text.slice(last), ...base }));
  return out.length ? out : [new TextRun({ text, ...base })];
}

const sectionHeader = (t) => new Paragraph({
  spacing: { before: 200, after: 26 },
  border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: ACCENT } },
  children: [new TextRun({ text: t, bold: true, size: 20, color: ACCENT, font: FONT, allCaps: true })]
});

const jobHeader = (company, role, date, location) => new Paragraph({
  spacing: { before: 120, after: 6 },
  tabStops: [{ type: TabStopType.RIGHT, position: CONTENT_WIDTH }],
  children: [
    new TextRun({ text: company, bold: true, size: 20, font: FONT, color: DARK }),
    role ? new TextRun({ text: `  ${role}`, size: 18, font: FONT, color: GRAY }) : null,
    new TextRun({ text: `\t${[date, location].filter(Boolean).join("  ·  ")}`, size: 17, font: FONT, color: GRAY }),
  ].filter(Boolean)
});

const bulletP = (text) => new Paragraph({
  numbering: { reference: "bullets", level: 0 },
  spacing: { before: 5, after: 5 },
  indent: { left: 380, hanging: 240 },
  children: runs(text, { size: 17, font: FONT, color: DARK })
});

const projectTitle = (title, date) => new Paragraph({
  spacing: { before: 120, after: 8 },
  tabStops: [{ type: TabStopType.RIGHT, position: CONTENT_WIDTH }],
  children: [
    new TextRun({ text: title, bold: true, size: 17, font: FONT, color: DARK }),
    date ? new TextRun({ text: `\t${date}`, size: 16, font: FONT, color: GRAY }) : null
  ].filter(Boolean)
});

const projectBody = (text) => new Paragraph({
  spacing: { before: 3, after: 12 },
  children: runs(text, { size: 16, font: FONT, color: DARK })
});

const skillRow = (label, value) => new Paragraph({
  spacing: { before: 6, after: 6 },
  children: [
    new TextRun({ text: `${label}:  `, bold: true, size: 16, font: FONT, color: DARK }),
    ...runs(value, { size: 16, font: FONT, color: DARK })
  ]
});

const eduRow = (school, badge, degree, date, location) => new Paragraph({
  spacing: { before: 100, after: 6 },
  tabStops: [{ type: TabStopType.RIGHT, position: CONTENT_WIDTH }],
  children: [
    new TextRun({ text: school, bold: true, size: 17, font: FONT, color: DARK }),
    badge ? new TextRun({ text: `  ${badge}`, size: 15, font: FONT, color: GRAY }) : null,
    new TextRun({ text: `\t${[date, location].filter(Boolean).join("  ·  ")}`, size: 16, font: FONT, color: GRAY }),
    degree ? new TextRun({ text: `\n${degree}`, size: 16, font: FONT, color: GRAY, break: 1 }) : null
  ].filter(Boolean)
});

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
function buildResume(spec) {
  const T = Object.assign(
    { experience: "Professional Experience", projects: "Selected Projects", education: "Education", skills: "Skills" },
    spec.sectionTitles || {}
  );
  const kids = [];

  kids.push(new Paragraph({
    alignment: AlignmentType.CENTER, spacing: { after: 24 },
    children: [new TextRun({ text: spec.name || "", bold: true, size: 32, font: FONT, color: DARK })]
  }));
  if (spec.contact) kids.push(new Paragraph({
    alignment: AlignmentType.CENTER, spacing: { after: 16 },
    children: [new TextRun({ text: spec.contact, size: 16, font: FONT, color: GRAY })]
  }));
  kids.push(new Paragraph({ border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: RULE } }, spacing: { after: 28 }, children: [] }));

  if (spec.summary) kids.push(new Paragraph({
    spacing: { before: 60, after: 60 },
    children: runs(spec.summary, { size: 16, font: FONT, color: GRAY })
  }));

  if (spec.experience?.length) {
    kids.push(sectionHeader(T.experience));
    for (const e of spec.experience) {
      kids.push(jobHeader(e.company, e.role, e.date, e.location));
      for (const b of (e.bullets || [])) kids.push(bulletP(b));
    }
  }
  if (spec.projects?.length) {
    kids.push(sectionHeader(T.projects));
    for (const p of spec.projects) { kids.push(projectTitle(p.title, p.date)); if (p.body) kids.push(projectBody(p.body)); }
  }
  if (spec.education?.length) {
    kids.push(sectionHeader(T.education));
    for (const ed of spec.education) kids.push(eduRow(ed.school, ed.badge, ed.degree, ed.date, ed.location));
  }
  if (spec.skills?.length) {
    kids.push(sectionHeader(T.skills));
    for (const s of spec.skills) kids.push(skillRow(s.label, s.value));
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
  const spec = JSON.parse(fs.readFileSync(specPath, "utf8"));
  const slug = (spec.name || "resume").trim().replace(/\s+/g, "_");

  const written = [];
  const resumePath = path.join(outDir, `${slug}_resume_v1.docx`);
  await Packer.toBuffer(buildResume(spec)).then(b => fs.writeFileSync(resumePath, b));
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
