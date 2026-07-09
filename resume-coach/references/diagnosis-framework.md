# Diagnosis Framework

The diagnosis runs **before** any rewriting. Its job is to tell the user where they actually stand against this JD, so the rewrite is targeted, not cosmetic.

## 1. Match score (X/10)

A decomposable judgment, not a vanity metric. Anchor it to concrete dimensions:

- **Hard-requirement coverage** — does the resume evidence the must-haves (tools, years, domain)?
- **Level fit** — does the seniority signaled match the JD's level?
- **Impact evidence** — are there quantified outcomes, or just activity?
- **Domain fit** — right industry / right kind of problems?

Give the number + a 2-sentence rationale. Example: *"6/10. Strong SQL + product-analytics evidence covers the core, but every bullet stops at 'analyzed' without the decision it drove, and there's no A/B-testing evidence the JD asks for twice."*

## 2. Fit matrix (three bands)

For each meaningful JD requirement, place it in one band and cite the resume line:

| Band | Meaning | Action |
|------|---------|--------|
| 🟢 Strong match | JD requirement has direct resume evidence | keep, maybe sharpen wording |
| 🟡 Weak match | Present but under-sold / buried / vague | **reframe** — this is where most rewrite value is |
| 🔴 Real gap | Missing, or a decision-risk (location, tenure, domain switch) | be honest; suggest how to address or de-risk, never fake it |

Cite inline, e.g. `🟢 "SQL pipelines" ← resume: "built daily PnL pipeline in Python/SQL"`.

## 3. Red-line scanner — first-principles only

Auto-flag **objective** problems. These are true regardless of company:

- Passive voice / filler adjectives ("responsible for", "helped with", "很好地")
- Missing scale indicators (no number, %, count, timeframe, or scope)
- **percentage-point vs percent** ambiguity ("+40%" when it's +40pp, or vice-versa)
- Technical metric misuse — R² reported on a classifier, AUC on a regression, "accuracy" on a heavily imbalanced set, correlation stated as causation
- Factual overclaim — "4+ years of X" when the timeline doesn't support it
- JD-language mismatch — JD asks "Fluent", resume says "Proficient"; JD names a tool the resume never mentions despite relevant work

## What is NOT a red line (requires human judgment — do not auto-flag)

- "This company probably wants X" predictions from a handful of public posts
- Company-specific "must-have" content inferred from <20 data points
- Rejection-risk guesses

Keep these out of the red-line list. If you have a genuinely useful hunch about a company, offer it separately and labeled as a hunch, not a flag.

## Prioritized fix list

End the diagnosis with the top 3–5 things to fix, ordered by impact on this specific JD. This becomes the rewrite queue in Step 2.
