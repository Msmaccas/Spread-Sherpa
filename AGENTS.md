# SpreadSherpa Agents Guide

SpreadSherpa implements a multi‑agent workflow to surface and explain relative‑value dislocations between financial instruments.  Each agent has a well‑defined role and communicates via typed artifacts with explicit confidence and state annotations.  The system is **evidence‑first**: it never hides uncertainty, overclaims statistical edge or ignores contradictory data.

## Agent Roles

| Agent | Responsibilities |
|------|------------------|
| **Peer‑set builder** | Group instruments into peer sets based on shared industry.  Select an anchor (usually the largest market cap) and record a rationale for why these instruments belong together.  Warn when comparability is poor or data is missing. |
| **Spread analyst** | Compute simple ratio spreads and historical deviations.  Classify relationships as **normal**, **dislocated**, or **rejected** (no reliable comparison).  Generate a mean‑reversion hypothesis only when dislocation is detected. |
| **Event analyst** | Extract relevant upcoming events (earnings, macro, guidance) for the anchor and peers from the events provider.  These catalysts provide context for why a spread might revert or diverge. |
| **Fundamentals comparator** | (Planned) Integrate fundamental metrics and factor overlays.  In v0.1 this agent is stubbed and described in the product docs as a future extension. |
| **Sceptic** | Examine each case for structural break risk (e.g. corporate actions, regulatory changes) and flag when the historical relationship may no longer hold. |
| **Synthesis lead** | Compose the narrative memo: summarise the case, metrics, hypotheses, risks, catalysts and resolution scenarios.  The memo is the human‑grade deal note that discretionary traders can consume. |

## How to Run the Agents

All commands are executed from the repository root.  Use the provided npm scripts for a deterministic experience:

1. **Install** dependencies exactly as specified:

   ```bash
   npm ci
   ```

2. **Build** the project using the repo‑local TypeScript compiler.  This compiles all packages into their respective `dist` folders:

   ```bash
   npm run build
   ```

3. **Test** the core, workflows and server with the custom test runner.  The tests cover validation, peer‑set creation, dislocation detection, rejection handling and API contracts without relying on external frameworks:

   ```bash
   npm test
   ```

4. **Smoke** the system end‑to‑end.  The smoke script runs the workflow against the sample fixtures, writes JSON and Markdown reports into `fixtures/golden`, and prints a summary.  It should produce at least one dislocated case, one normal relationship and one rejected comparison:

   ```bash
   npm run smoke
   ```

5. **Start** the API server.  The server reads configuration from environment variables (`DATA_DIR`, `PORT`) and exposes `/health`, `/cases` and `/cases/:id` endpoints.  Always run `npm run build` before starting:

   ```bash
   PORT=3099 DATA_DIR=fixtures/raw npm start
   ```

6. **Run the worker**.  The worker is a one‑shot command line tool that runs the workflow and writes the results to stdout or an optional file.  Use `OUTPUT_PATH` to specify an output file:

   ```bash
   npm run worker --silent
   # or write to file
   OUTPUT_PATH=/tmp/spreads.json npm run worker
   ```

7. **Hygiene**.  Ensure that the repository contains no compiled artifacts, secrets, compressed files or stray citation tokens.  This script is part of the CI pipeline and should be run before commits:

   ```bash
   npm run hygiene
   ```

## Done Criteria for Agents

The SpreadSherpa system is considered **done** for a milestone when:

* Installation (`npm ci`), build (`npm run build`), tests (`npm test`), smoke (`npm run smoke`), hygiene (`npm run hygiene`), worker (`npm run worker`) and server start (`npm start`) all complete successfully in a clean clone with no pre‑existing artifacts.
* The smoke path produces a JSON and Markdown report containing:
  - At least one **dislocated** spread with a well‑formed memo describing the deviation and mean‑reversion hypothesis.
  - At least one **normal** relationship with a memo noting no material deviation.
  - At least one **rejected** comparison where peers cannot be reliably compared.
* Tests cover core validation, peer‑set formation, dislocation detection, rejection logic, API responses and error handling.
* The multi‑agent narrative explains why instruments belong together, why they are dislocated now, what could cause convergence or divergence, what structural breaks might exist and which upcoming events matter.

## Do‑Not‑Overclaim Rules

SpreadSherpa is a research and monitoring tool.  It does **not** promise statistical edge or guarantee profit.  The system:

* Uses simple ratio spreads and historical means.  It does **not** perform sophisticated statistical arbitrage, machine learning or trading execution.
* Labels cases with explicit confidence and states.  When data is missing or inconsistent the relationship is rejected.
* Provides hypotheses, not definitive trade recommendations.  Human judgement is required to assess whether a dislocation offers a genuine opportunity or a value trap.
* Records structural break risks and encourages scepticism.  Macro, regulatory or idiosyncratic changes may invalidate historical relationships.

Always treat SpreadSherpa’s output as an aid to human reasoning rather than a source of trading signals.