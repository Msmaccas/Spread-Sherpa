# Product Definition: SpreadSherpa

## Broad field

Financial technology (fintech) focused on quantitative research and trading tools.  SpreadSherpa operates at the intersection of trading infrastructure, data analytics and decision support.

## Subfield

Multi‑venue trading analytics and backtesting frameworks.  Within this realm, the product emphasises statistical arbitrage, relative‑value analysis and discretionary workflows.

## Specialized niche

Discretionary and semi‑systematic relative‑value deal desks.  SpreadSherpa targets professional investors who analyse mispricings between related instruments—peer spreads, subsector misalignments, quality‑versus‑junk divergence, leader‑laggard dynamics and event‑driven spread opportunities—and need software that both *computes* dislocations and *explains* them in clear memos.

## Job‑to‑be‑done

Enable portfolio managers and trading pods to **continuously scout, rank and document relative‑value opportunities** across equities, ETFs and other securities.  The system must:

1. Build and refresh **peer sets** using factors like sector, industry, market cap and fundamentals.
2. Compute **spread cases** (ratio, price differentials, factor divergences) and detect significant dislocations.
3. Attach **mean‑reversion hypotheses**, structural‑break risks, catalysts and resolution scenarios.
4. Generate **human‑readable case memos** explaining why instruments belong together, why they are dislocated now, what could close the gap and what might turn the spread into a trap.
5. Provide a **dashboard and API** for monitoring ranked cases, viewing charts (ratio charts, factor overlays, event tags, fundamentals) and tracking case outcomes over time.
6. Allow **operator overrides**: users can define custom peer sets, adjust thresholds and flag false positives.
7. Maintain a **history and journal** of previous spreads, noting whether they resolved by convergence, divergence or thesis failure.

## Core promise

SpreadSherpa promises to deliver an **intelligent relative‑value desk** that integrates research, computation and interpretation.  It will surface actionable dislocations, **label uncertainty** when comparability is poor and provide context so discretionary traders can make informed decisions.  Unlike stat‑arb black boxes, SpreadSherpa is transparent and narrative‑driven.

## Target user

* Discretionary and semi‑systematic portfolio managers (PMs) running long‑short equity or multi‑asset strategies.
* Quantitative pods within hedge funds seeking relative‑value idea generation without building a full stack from scratch.
* Family offices and independent traders who require interpretability and control.

## Maturity target

The initial release (v0.1) will be a **functional prototype** demonstrating the end‑to‑end workflow:

* Entity definitions and validation for spread cases, peer sets and case memos.
* A data provider reading sample instrument data from fixtures.
* A workflow that builds peer sets, computes simple ratio spreads, evaluates dislocations, and generates at least one fully‑worked case memo and one explicitly rejected false spread.
* An API server exposing a `/health` endpoint and simple endpoints to list and retrieve cases.
* A smoke path and unit tests verifying that the workflow behaves deterministically on the sample data.

Subsequent releases (v1+) should integrate live data feeds, fundamental comparisons, event calendars, UI dashboards and background workers for continuous refresh.

## Why this should exist

Existing platforms excel at either **high‑speed backtesting** (e.g. NautilusTrader, KX) or **broad research workflows** (AlphaSense, Koyfin), but none offers a polished **relative‑value deal desk** tailored for discretionary PMs.  Trading desks often cobble together spreadsheets, scripts and generic charting tools to identify and monitor spreads; this leads to inconsistent analysis and poor auditability.  SpreadSherpa fills this gap by combining statistical techniques with narrative reasoning and uncertainty labelling, enabling a richer conversation around pair and basket trades.

## First demo must prove

1. The system can **construct peer sets** from a universe of instruments using simple rules.
2. It can **detect a dislocated spread** and **justify** the selection with a case memo (anchor instruments, relationship rationale, mean‑reversion hypothesis, catalysts and risks).
3. It can **recognise and reject** a false spread when comparability is poor or the deviation is not meaningful.
4. The entire workflow is **deterministic and reproducible** using local fixtures (no randomness, seeded data).
5. The API server responds with health and case endpoints, and the smoke path produces a clear report.

## Explicitly out of scope

* **Statistical edge claims** without supporting evidence.  SpreadSherpa will not claim profitability or alpha; it focuses on idea generation and narrative.
* **Automated execution** or order routing.  Integration with brokers is a potential future extension but not part of v0.1.
* **Portfolio risk management**, PnL attribution or factor exposure management beyond simple spread metrics.
* **User authentication and role management** in the UI.  The initial version assumes a trusted operator.
* **Real‑time market data ingestion** and low‑latency processing.  The prototype uses static fixtures; live feeds are future work.