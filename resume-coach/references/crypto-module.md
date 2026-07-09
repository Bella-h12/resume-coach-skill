# Crypto / Fintech Data-Analyst Module

Load this **only when the role is a crypto or fintech data/BI/product analyst**. For any other domain, skip it — the generic rules in `rewrite-rules.md` stand on their own.

This is the wedge: the difference between "analyzed trading data" (generic, screened out) and "diagnosed VIP churn via liquidation-cascade attribution" (domain-native, callback). Use these terms **only where they are accurate to the user's real work** — never sprinkle jargon to look native.

## Crypto-native vocabulary (use where accurate, never invent)

- **Trading metrics:** OI (open interest), funding rate, liquidation rate, spot/futures volume ratio, bid-ask spread, perpetual swaps, market microstructure
- **User metrics:** eFTD / FTD (effective first-time deposit), DAU / MAU, VIP tier distribution, LTV, CPA, full-funnel conversion, churn / re-entry rate
- **Infrastructure:** SQL pipelines, cohort tracking, real-time anomaly detection, Dune Analytics, Nansen, dbt, Airflow, NL2SQL
- **Scale signals:** "10+ regions", "cross-exchange benchmarking", "$Xm daily volume", "N million trades/day"

## Universal hard requirements (all crypto exchanges)

- **SQL** — complex queries independently (window functions, CTEs, subqueries). This must be evidenced.
- At least one of **Python / R** for analysis.
- Communicating findings to non-technical stakeholders.
- Crypto fundamentals — CEX mechanics, basic DeFi, key metrics.

If the JD requires these and the resume doesn't evidence them, that's a 🟡 or 🔴 in the diagnosis.

## Per-exchange signals (sharpen the diagnosis when target company is known)

### Binance — market-research / on-chain lean
- Screens for: clear research reports non-technical people can act on; deep understanding of perps, funding rates, OI; Dune/Nansen a strong positive; comfort with billion-dollar-volume datasets.
- Interview: HR screen → 48h technical case study (present findings) → HM fit.
- Case topics seen: "Why did spot volume drop 20% last week — walk us through your analysis"; "Design a user segmentation for derivatives traders".

### OKX — product-analytics lean
- Screens for: A/B testing experience (strong differentiator); bridging data → product decision; Web3 user behavior (wallet connect, DEX vs CEX); shipped measurable improvements, not just analysis.
- Interview: product sense + data case + behavioral.
- Common Qs: "How would you measure the success of a new trading feature?"; "A time your analysis directly changed a product decision".

### Bybit — regional / BD-support lean
- Screens for: market-by-market differences; BD-supporting analytics (which markets to enter); VIP / high-value retention; eFTD, FTD, regional conversion.
- Interview: 2–3 rounds, conversational, less formal case study.
- Common Qs: "Explain a 30% drop in MENA eFTD"; "Which market to expand into next, and how would you decide?".

### Coinbase — analytics-engineering / compliance lean (US/EU)
- Screens for: data-engineering overlap (dbt, Airflow, reproducible pipelines); compliance/regulatory comfort (GDPR, travel rule); institutional metrics (custody AUM, desk volume); documentation & governance.
- Culture: more formal, structured, slower-paced than APAC exchanges.

### Emphasis grid

| Skill | Binance | OKX | Bybit | Coinbase |
|-------|:---:|:---:|:---:|:---:|
| On-chain analytics | ⭐⭐⭐ | ⭐⭐ | ⭐ | ⭐⭐ |
| Product / funnel analytics | ⭐⭐ | ⭐⭐⭐ | ⭐⭐ | ⭐⭐ |
| Regional / BD analytics | ⭐⭐ | ⭐⭐ | ⭐⭐⭐ | ⭐ |
| Derivatives market knowledge | ⭐⭐⭐ | ⭐⭐⭐ | ⭐⭐ | ⭐ |
| Data engineering / pipelines | ⭐⭐ | ⭐⭐ | ⭐ | ⭐⭐⭐ |
| A/B testing | ⭐ | ⭐⭐⭐ | ⭐⭐ | ⭐⭐ |

Use the grid to decide which of the user's real bullets to surface first for a given target — not to invent experience they don't have.

## Rigor guardrail

These per-company signals are **raw material from public sources, not laws**. Don't present them as guaranteed. If your read of a company contradicts the user's own experience there, defer to their experience.
