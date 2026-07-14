# Resume Coach — a Claude skill that diagnoses and rewrites your resume against a JD

Paste your **resume** + the **job description**. Get back two **Word documents**: an optimized **Version 1 resume** ready to send, and a **before/after comparison** so you see exactly what changed — rewritten to read like a strong human wrote it, not AI mush.

**Works for any role or industry.** It ships with an *optional* crypto / fintech data-analyst module (OI, funding rate, eFTD, DAU/MAU, Binance / OKX / Bybit / Coinbase vocabulary) that loads **only** when the target JD is a crypto-exchange role — every other role uses the industry-agnostic rules.

> **It never fabricates.** It improves the language and structure of what's real. If a bullet lacks a number, it asks you or leaves a `[需补充]` marker — it does not invent metrics, tools, or dates.

## 👀 See it work — before / after

[![Before / after — resume-coach on a junior data analyst](demo/before_after_visual_en.png)](demo/SHOWCASE.md)

A 5-yr crypto-exchange BI analyst's under-sold resume ("used AI tools… built an internal chatbot… participated in several projects") becomes one where every line carries its real weight — the ~80% automation, the NL2SQL agent, the 8+ quantified deep-dives — each change tied to a real Senior Growth Analytics JD. **The "before" was reverse-engineered from a real finished resume by subtraction, so every number in the "after" is real by construction.**

Wondering where numbers come from in a live session? The skill never invents them — it **asks you** (Step 2, the probing interview), and marks `[To add: …]` when you don't have one. [See how ↓](demo/SHOWCASE.md#where-the-numbers-come-from--step-2-the-probing-interview)

**→ [Read the full worked demo](demo/SHOWCASE.md)** · or open the raw files: [original](demo/Mia_Lin_resume_ORIGINAL.docx) · [optimized V1](demo/Mia_Lin_resume_v1.docx) · [before/after doc](demo/Mia_Lin_before_after.docx)

## What you get

1. **`<Name>_resume_v1.docx`** — the optimized Version 1 resume: every bullet in `context → action → result` form, quantified, pushed to the influence layer, ≤2 lines, no buzzwords. (`--pdf` also emits a PDF.)
2. **`<Name>_before_after.docx`** — a bullet-by-bullet before/after so you can see and approve each change.

The diagnosis (match score, 🟢/🟡/🔴 fit matrix, red-line flags) runs **silently** to drive the rewrite — ask "what's weak?" if you want to see it.

## Install

This is a [Claude Code](https://claude.com/claude-code) skill. Drop the `resume-coach/` folder into your skills directory:

```bash
# clone, then copy the skill into your Claude skills folder
git clone https://github.com/<your-username>/resume-coach-skill.git
cp -r resume-coach-skill/resume-coach ~/.claude/skills/resume-coach
```

Or, for a single project, put it under `.claude/skills/resume-coach` inside that project.

Restart Claude Code (or start a new session) and the skill is available.

## Use

Just ask, and paste your materials:

```
帮我针对这份 JD 改简历
[paste resume]
[paste job description]
```

or

```
Tailor my resume to this job — here's my resume and the JD.
```

The skill will run diagnose → rewrite in one pass. If you'd rather review the diagnosis before it rewrites, say so and it'll pause after Step 1.

**Optional inputs that sharpen the result:**
- **Target company** (e.g. Binance / OKX / Bybit / Coinbase) — pulls in per-exchange screening signals.
- **Output language** — defaults to your resume's language.

## What's inside

```
resume-coach/
├── SKILL.md                        # the workflow: silent diagnose → rewrite → export .docx
├── references/
│   ├── diagnosis-framework.md      # match score, fit matrix, red-line scanner (internal)
│   ├── rewrite-rules.md            # resume standards + banned-verb table
│   ├── crypto-module.md            # crypto/fintech vocabulary + per-exchange signals
│   ├── bullet-examples.md          # 8 before/after examples (the quality bar)
│   └── probing-questions.md        # how to pull real facts without fabricating
└── scripts/
    ├── build_docx.js               # resume JSON → V1 .docx + before/after .docx (+ --pdf)
    └── package.json                # `npm install` here once to get the docx dependency
```

## Design principles

- **Anti-generic by construction** — banned mushy verbs, a read-aloud test on every bullet.
- **Diagnose before rewrite** — no cosmetic edits; know where you stand first.
- **Zero fabrication** — ask or mark `[需补充]`, never invent.
- **General by default, crypto-capable** — industry-agnostic rules for any role, plus an optional crypto vocabulary module that loads only for crypto-exchange JDs.

## License

MIT — see [LICENSE](LICENSE).
