---
name: resume-coach
description: Diagnose and rewrite a resume against a specific job description (JD). Produces a match score, a 🟢/🟡/🔴 fit matrix, first-principles red-line flags, then rewrites each weak bullet into context→action→result form with real numbers — never fabricating facts. Works for any role or industry; ships with an optional crypto/fintech data-analyst module (OI, funding rate, eFTD, DAU/MAU, Binance/OKX/Bybit/Coinbase vocabulary) that loads only for crypto-exchange roles. Use when the user wants to 改简历 / 优化简历 / 针对 JD 改简历, "tailor my resume to this job", "rewrite my resume", "resume feedback", or pastes a resume plus a job description.
---

# Resume Coach

Turn a raw resume + a target JD into **two Word documents**: an optimized **Version 1 resume** ready to send, and a **before/after comparison** so the user sees exactly what changed. The diagnosis that drives the rewrite runs silently under the hood — it's not part of the output unless the user asks for it.

This is a **general resume skill**. It ships with an *optional* crypto/fintech data-analyst module (`references/crypto-module.md`) that loads **only** for crypto-exchange roles; every other role uses the industry-agnostic rules.

## Inputs you need

Ask for whatever is missing before starting:

1. **The resume** — pasted text, or a `.docx` / `.pdf` / `.md` file path.
2. **The target JD** — pasted text or a URL.
3. *(optional)* **Target company** (e.g. Binance / OKX / Bybit / Coinbase) — sharpens the diagnosis if it's a crypto exchange (see `references/crypto-module.md`).
4. *(optional)* **Output language** — match the resume's language unless told otherwise (usually EN resume, ZH coaching notes).

If the user gives only a resume with no JD, you can still run a generic quality pass — but say the rewrite is much stronger with a JD, and offer to wait for one.

## The one rule that overrides everything: do not fabricate

You **improve the language and structure of what is real**. You never invent numbers, tools, employers, dates, or outcomes.

- If a bullet has no number and the user hasn't given one, **do not make one up**. Either (a) ask a targeted probing question from `references/probing-questions.md`, or (b) rewrite with a scale placeholder `[需补充: 具体数字，如影响用户数/节省时间]` so the user fills it in.
- Reframing vague work into sharp language = allowed. Asserting a metric that was never stated = forbidden.
- Never claim more years / seniority than the timeline supports.

## Preserve every section — reframe, never amputate

A rewrite **reorganizes and sharpens; it never drops content the candidate had.** Every section in the original — Education / academic background, Skills, Projects, Certifications, Awards, Publications, even Interests — must appear in V1. You may **clean** a section (e.g. split real tools out of a skills list that mixed in "good communication, teamwork"), **reorder**, or **tighten** it, but you may not silently delete it. If you're working from a partial paste or screenshot and a section is cut off, **ask for it** — do not omit it. Dropping the candidate's real sections is a correctness bug, not a stylistic choice.

## One language — no mixing

**All output matches the resume's language**, end to end: the rewritten bullets, the `[…]` placeholder markers, the probing questions you ask, and the before/after notes. An English resume gets an English marker `[To add: …]`; a Chinese resume gets `[需补充: …]`. Never mix languages inside the deliverable or the coaching around it. (Match the JD's language too when resume and JD agree.)

## Workflow

The deliverable is **two Word documents**: (1) an optimized **Version 1 resume**, ready to send; (2) a **before/after comparison**. The diagnosis still happens — but **silently, to guide the rewrite. Do not print the diagnosis as output.**

### Step 1 · Diagnose silently (internal only — do not show)

Read `references/diagnosis-framework.md` and work out, for your own guidance: the match score, the 🟢/🟡/🔴 fit matrix, the red-line flags, and the prioritized fix list. **Keep all of this internal.** It decides which bullets to rewrite and how — it is never part of what you hand back. (Only surface a diagnosis if the user explicitly asks "why" or "what's weak".)

**Also infer years of experience from the timeline and set the value bar** (see `references/rewrite-rules.md` §0 · Value first). A 5-year candidate whose bullets read as junior execution ("built dashboard", "handled requests on time") is the diagnosis's top finding, not a wording nit — flag which roles fail to open with a business-value bullet.

### Step 2 · Fill the facts (so V1 isn't full of holes)

The zero-fabrication rule means a rewrite is only as strong as the real numbers behind it. Before generating the document, scan for bullets that lack a number/scale. For each, ask a focused question from `references/probing-questions.md` and wait for the user's answer. Only after you've gathered what's realistically available do you build V1. If the user can't supply a figure, keep a `[需补充: …]` marker in that spot rather than inventing one.

### Step 2.5 · Content-sufficiency check (fill the page — legitimately)

**A V1 must fill a full page — down to the bottom margin / corner marks. A half-empty page is NOT done, and is a defect on par with dropping a section.** A resume that trails off mid-page reads as "hasn't done much." **Before exporting, estimate the fill** (see `references/thin-resume-playbook.md`). If it projects under a full page, do **not** render it — run the expansion pass first:

- **Do not over-cut.** Trimming a genuinely hollow line ("handled requests on time") is right — but if cutting leaves a thin page, you cut too hard. A weak-but-real bullet should be **reframed and expanded** (to ownership / value), not deleted.
- **Expand each kept bullet to a full two lines** — add the real context, method, scope, and the decision/outcome it drove.
- **Mine each role** for achievements the candidate compressed into one line, and split them out.
- **Keep every original section** and surface legitimate ones they left off (Projects / 竞赛 / 毕设, relevant coursework, certifications, awards, languages).

This is an **evidence interview**, not fabrication — you ask, they answer, you write only what's real. Target one **full** page (<10 yrs experience); never spill to two pages with fluff. Filling the page is the single most common reason a rewrite looks weak — check it every time, and re-expand until it reaches the bottom.

### Step 3 · Produce Version 1 + before/after, then export to Word/PDF

Read `references/rewrite-rules.md` and, for crypto/fintech DA roles, also `references/crypto-module.md`. Use `references/bullet-examples.md` as the quality bar. Every rewritten bullet must:
- **answer "what business value / what problem solved" first** (`rewrite-rules.md` §0) — this is the overriding lens; **lead each role with its single highest-value bullet, scaled to the candidate's seniority**, and reframe or cut pure-execution lines
- lead with a strong action verb (Built / Designed / Led / Delivered / Reduced / Drove / Identified — not 负责/参与/熟悉/优化)
- follow **context → action → result** (no STAR labels)
- carry ≥1 number, %, or scale indicator (or an explicit `[需补充]` marker)
- push to the **influence layer** (what decision/outcome it drove), not the execution layer
- stay ≤2 lines, no passive voice, no filler adjectives

Assemble a JSON spec (schema documented at the top of `scripts/build_docx.js`) holding the **full rewritten resume** plus a `comparison` array of `{before, after, why}` for each bullet you changed. Then generate the files:

```bash
cd <skill-dir>/scripts && npm install    # first run only — installs `docx`
node build_docx.js /path/to/spec.json --out-dir /path/to/output
# add --pdf to also emit PDF (needs LibreOffice; otherwise open the .docx in Word → Save as PDF)
```

This writes `<Name>_resume_v1.docx` (the optimized Version 1) and `<Name>_before_after.docx` (the comparison). Hand the user the file paths. Keep any spoken summary to one or two lines — the documents are the deliverable, not a wall of chat text.

## Anti-generic guardrail

Every bullet must pass a silent read-aloud test: *would a real person say this out loud in an interview?* If it sounds like "leveraged cross-functional synergies to drive impactful outcomes / 赋能业务闭环," it fails — rewrite with the concrete action underneath. Banned mushy verbs and their replacements are in `references/rewrite-rules.md`.

## Reference files & scripts

- `references/diagnosis-framework.md` — the silent diagnosis: match score, fit matrix, red-line scanner
- `references/rewrite-rules.md` — resume standards, banned-verb table, quantification rules
- `references/crypto-module.md` — crypto/fintech-DA vocabulary + per-exchange signals (load only for crypto roles)
- `references/bullet-examples.md` — 8 before/after examples as the quality bar
- `references/probing-questions.md` — targeted questions to pull real facts when a bullet is thin
- `references/thin-resume-playbook.md` — how to fill a page when the resume is short, without fabricating (sufficiency check + expansion levers)
- `scripts/build_docx.js` — turns the resume JSON spec into `<Name>_resume_v1.docx` + `<Name>_before_after.docx` (`--pdf` for PDF); JSON schema documented at the top of the file
- `scripts/package.json` — run `npm install` in `scripts/` once to get the `docx` dependency
