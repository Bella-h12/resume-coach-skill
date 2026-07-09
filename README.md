# Resume Coach — a Claude skill that diagnoses and rewrites your resume against a JD

Paste your **resume** + the **job description**. Get back a **diagnosis** (match score, 🟢/🟡/🔴 fit matrix, red-line flags) and a **bullet-by-bullet rewrite** that reads like a strong human wrote it — not AI mush.

Built for **crypto / fintech data-analyst** roles (OI, funding rate, eFTD, DAU/MAU, Binance / OKX / Bybit / Coinbase vocabulary), with a clean **generic fallback** for any role or industry.

> **It never fabricates.** It improves the language and structure of what's real. If a bullet lacks a number, it asks you or leaves a `[需补充]` marker — it does not invent metrics, tools, or dates.

## What you get

1. **Diagnose** — a match score /10, a fit matrix mapping each JD requirement to your evidence (or gap), and first-principles red-line flags (passive voice, missing scale, metric misuse, overclaim, JD-language mismatch).
2. **Rewrite** — each weak bullet turned into `context → action → result` form, quantified, pushed to the influence layer, ≤2 lines, no buzzwords.
3. **Wrap-up** — 3 interview questions your new resume invites, and a one-line read on where you're now competitive.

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
├── SKILL.md                        # the workflow: diagnose → rewrite → wrap up
└── references/
    ├── diagnosis-framework.md      # match score, fit matrix, red-line scanner
    ├── rewrite-rules.md            # resume standards + banned-verb table
    ├── crypto-module.md            # crypto/fintech vocabulary + per-exchange signals
    ├── bullet-examples.md          # 8 before/after examples (the quality bar)
    └── probing-questions.md        # how to pull real facts without fabricating
```

## Design principles

- **Anti-generic by construction** — banned mushy verbs, a read-aloud test on every bullet.
- **Diagnose before rewrite** — no cosmetic edits; know where you stand first.
- **Zero fabrication** — ask or mark `[需补充]`, never invent.
- **Crypto-native, generically usable** — the wedge is domain vocabulary; the fallback keeps it useful anywhere.

## License

MIT — see [LICENSE](LICENSE).
