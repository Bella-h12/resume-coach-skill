---
name: resume-coach
description: Diagnose and rewrite a resume against a specific job description (JD). Produces a match score, a 🟢/🟡/🔴 fit matrix, first-principles red-line flags, then rewrites each weak bullet into context→action→result form with real numbers — never fabricating facts. Crypto/fintech data-analyst native (OI, funding rate, eFTD, DAU/MAU, Binance/OKX/Bybit/Coinbase vocabulary) with a clean generic fallback for any role or industry. Use when the user wants to 改简历 / 优化简历 / 针对 JD 改简历, "tailor my resume to this job", "rewrite my resume", "resume feedback", or pastes a resume plus a job description.
---

# Resume Coach

Turn a raw resume + a target JD into a **diagnosis + a rewrite**: what matches, what's weak, what's a real gap — then rewritten bullets that read like a strong human wrote them, not an AI.

This is the packaged brain from a crypto/fintech data-analyst coaching workflow. It is **crypto-native by default** but degrades gracefully to any role.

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

## Workflow

Run these three steps in order. For a true "one-click" pass, do all three in a single response. If the user prefers, pause after Step 1 for confirmation.

### Step 1 · Diagnose (before touching any wording)

Read `references/diagnosis-framework.md` and produce:

1. **Match score X/10** with a 2-sentence rationale (not a vanity number — tie it to specific dimensions).
2. **Fit matrix** across three bands:
   - 🟢 **Strong match** — JD requirement → resume evidence, cited inline
   - 🟡 **Weak match** — present but under-sold; what to reframe
   - 🔴 **Real gap** — missing or a decision-risk (location, tenure, domain)
3. **Red-line scan** — first-principles objective flags only (passive voice, filler adjectives, missing scale, metric misuse like R² on a classifier, factual overclaim, JD-language mismatch). Do **not** flag speculative "this company probably wants X" — that's not first-principles.

Output a short **prioritized fix list** (top 3–5 bullets to fix, in order).

### Step 2 · Rewrite (bullet by bullet)

Read `references/rewrite-rules.md` and, for crypto/fintech DA roles, also `references/crypto-module.md`. Use `references/bullet-examples.md` as the quality bar.

For each weak bullet, output **before → after**:

```
❌ Before: 负责构建和维护数据看板
✅ After:  使用 SQL + Tableau 构建覆盖 12 个区域的用户增长看板，日均查阅 80+ 次，直接支撑 BD 团队周会决策
   Why:   原文无规模、无频率、无影响 — 补齐后落在"影响层"而非"执行层"
```

Every rewritten bullet must:
- lead with a strong action verb (Built / Designed / Led / Delivered / Reduced / Drove / Identified — not 负责/参与/熟悉/优化)
- follow **context → action → result** (no STAR labels)
- carry ≥1 number, %, or scale indicator (or an explicit `[需补充]` marker)
- push to the **influence layer** (what decision/outcome it drove), not the execution layer
- stay ≤2 lines, no passive voice, no filler adjectives

If a bullet is already strong, say so in one line and move on — don't churn it.

### Step 3 · Wrap up

Close with:

1. **针对这份 JD 的高频面试问题** — 3 questions the rewritten resume now invites, each with a one-line prep angle based on what you learned.
2. **一句话总结** — where this resume is now competitive, and the single biggest remaining gap.

## Anti-generic guardrail

Every bullet must pass a silent read-aloud test: *would a real person say this out loud in an interview?* If it sounds like "leveraged cross-functional synergies to drive impactful outcomes / 赋能业务闭环," it fails — rewrite with the concrete action underneath. Banned mushy verbs and their replacements are in `references/rewrite-rules.md`.

## Reference files

- `references/diagnosis-framework.md` — match score, fit matrix, red-line scanner
- `references/rewrite-rules.md` — resume standards, banned-verb table, quantification rules
- `references/crypto-module.md` — crypto/fintech-DA vocabulary + per-exchange signals (load only for crypto roles)
- `references/bullet-examples.md` — 8 before/after examples as the quality bar
- `references/probing-questions.md` — targeted questions to pull real facts when a bullet is thin
