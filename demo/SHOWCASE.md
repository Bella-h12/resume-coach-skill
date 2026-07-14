# 📈 Demo — a junior resume, before & after

A worked example of **resume-coach** on a realistic *junior* candidate: a fresh stats grad with ~1 year in fintech payments, applying to a **Junior Data Analyst** role at a crypto exchange.

Everything here was produced by the skill in one pass. The three Word files are the actual output you'd get.

| File | What it is |
|---|---|
| [`Sarah_Chen_resume_ORIGINAL.docx`](Sarah_Chen_resume_ORIGINAL.docx) | The weak input resume |
| [`Sarah_Chen_resume_v1.docx`](Sarah_Chen_resume_v1.docx) | ✅ The optimized Version 1, ready to send |
| [`Sarah_Chen_before_after.docx`](Sarah_Chen_before_after.docx) | The bullet-by-bullet comparison |

Inputs used: [original resume](1_sarah_chen_ORIGINAL.md) · [target JD](2_target_JD.md)

> **On the numbers:** in a real session the skill never invents figures — it *interviews* you for them (see `references/probing-questions.md`). The metrics below are what "Sarah" supplied when probed. Where a candidate has none, the skill leaves a `[需补充]` marker instead of making one up.

---

## The problem with the original

The input is the resume 90% of juniors actually send — every bullet starts with **Responsible for / Participated in / Familiar with / Optimized**, carries no number, and hides what she actually did. It fills less than half a page, so a screener reads *"hasn't done much."*

> **Summary:** Data analyst with experience in data analysis and reporting. Familiar with SQL and Python. Hardworking and a good team player.
>
> - Responsible for daily and weekly data reports and dashboards for the operations team
> - Participated in user growth projects and helped improve user activity through data analysis
> - Familiar with SQL and Python; used them to query and clean data
> - Optimized the reporting process and improved team efficiency

---

## The rewrite — bullet by bullet

Each line is pushed to **context → action → result**, led by a strong verb, carrying a real number, lifted to the *decision it drove*.

### 1 · "Responsible for" → owned scope + who uses it
| | |
|---|---|
| ❌ **Before** | Responsible for daily and weekly data reports and dashboards for the operations team |
| ✅ **After** | Built the ops team's core dashboard in **SQL + Metabase** covering **15+ growth metrics**, adopted by **4 ops/BD teams** for weekly review — replacing a ~3-hour manual Monday pull |

*Why: "responsible for" is passive and unquantified. Name the tools, the scope, the users, and the manual work it replaced.*

### 2 · "Participated in" → the experiment you designed
| | |
|---|---|
| ❌ **Before** | Participated in user growth projects and helped improve user activity through data analysis |
| ✅ **After** | Designed and ran an **A/B test** of 3 new-user activation flows across **~40K users**; the winning variant lifted **7-day repeat-payment rate 9.5% → 12% (+2.5pp)** |

*Why: "participated/helped" hides your contribution. The JD asks for A/B testing twice — surface the design, the scale, and the +2.5pp result.*

### 3 · "Familiar with" → a shipped analysis that moved a number
| | |
|---|---|
| ❌ **Before** | Familiar with SQL and Python; used them to query and clean data |
| ✅ **After** | Led the merchant-onboarding funnel analysis in SQL; funnel + attribution pinpointed **KYC upload** as the top drop-off, and a redesign with product raised **registration→first-payment 22% → 27% (+5pp)** |

*Why: "familiar with" is a black-hole word — prove the skill with a shipped analysis that drove a decision, not a tool list.*

### 4 · "Optimized" → tool + before/after + saving
| | |
|---|---|
| ❌ **Before** | Optimized the reporting process and improved team efficiency |
| ✅ **After** | Automated the weekly report with **Python**, cutting a 4-hour manual process to **20 minutes** (~**12 hrs/month** saved), and documented it so a teammate could own it |

*Why: "optimized + improved efficiency" is the emptiest phrase on a resume. Fill in the tool, the before/after time, and the monthly saving.*

### 5 · One buried sentence → two internship wins
| | |
|---|---|
| ❌ **Before** | Assisted analysts with daily data reports and supported the 618 promotion data review |
| ✅ **After** | **(1)** Independently ran the 618 funnel analysis — adopted into next year's promo plan.  **(2)** Templated **8** reporting SQL queries, cutting new-hire ramp **2 days → half a day** |

*Why: one sentence hid two achievements. Split, the thin internship becomes two credible bullets.*

---

## Beyond rewriting — two things a find-and-replace can't do

**🧩 It filled the page, legitimately.** The original had no Projects section and ran half a page. The skill *interviewed* for what she'd left off and surfaced a real capstone (RFM + random-forest churn model, **AUC 0.81**) and a provincial modeling prize — proving Python/modeling and filling the page **without inventing anything**.

**🚩 It flagged the real gap instead of faking it.** No crypto experience? The coach marks it 🔴 and hands her a plan — *ship a small Dune/on-chain dashboard, lead with transferable fintech-funnel + A/B work* — rather than fabricating on-chain metrics. **Zero fabrication is the one rule that overrides everything.**

---

## Result

A half-page list of duties becomes a **full one-page resume** where every line is an owned, quantified, decision-driving achievement — mapped directly onto what the JD asks for. Same person, same real work — just finally legible to a screener.

👉 Open [`Sarah_Chen_resume_v1.docx`](Sarah_Chen_resume_v1.docx) for the finished version.
