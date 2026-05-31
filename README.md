# SpreadSherpa

SpreadSherpa is a relative‑value deal desk for discretionary and semi‑systematic traders.  It continuously scans groups of related instruments, computes simple spread metrics and surfaces cases where relationships appear dislocated, normal or incomparable.  Each case is accompanied by a human‑readable memo explaining why the instruments belong together, why they are currently misaligned, what mean‑reversion might look like, what structural break risks exist and which upcoming events could affect the spread.

SpreadSherpa is not a black‑box statistical arbitrage system.  It emphasises **interpretability**, **uncertainty labelling** and **narrative explanations**.  The v0.1 release is a self‑contained Node.js monorepo with deterministic fixtures.  It is designed to be extended with live data feeds, more sophisticated analytics and an interactive UI in future versions.

## Repository Structure

This monorepo is organised into packages and support folders:

* `packages/core` – Domain definitions (entities, enums) and validation helpers.
* `packages/data` – CSV parsers and loaders for instruments, prices and events.
* `packages/providers` – Provider interfaces and a local data provider for fixtures.
* `packages/workflows` – Peer‑set builder, spread analyst, hypothesis generator and memo synthesiser.  Coordinates multiple agents into an evidence‑first workflow.
* `packages/reports` – Helpers to generate JSON and Markdown reports from workflow results.
* `packages/server` – HTTP API (built on Node’s `http` module) exposing `/health`, `/cases` and `/cases/:id` endpoints.
* `packages/worker` – Command‑line tool to run the workflow and emit results to stdout or a file.
* `fixtures` – Sample data for raw (valid), hostile (malformed) and golden (expected output) cases.
* `research` – Competitor matrix and benchmark ladder documents derived from official sources.
* `scripts` – Utility scripts for smoke testing and repository hygiene checks.
* `tests` – Minimal test definitions.  A custom test runner in `scripts/run-tests.js` covers core logic, workflows and API behaviour without external test frameworks.

## Getting Started

1. **Install Dependencies**

   Use `npm ci` to install dependencies exactly as specified in the `package-lock.json`.  Do not use `npm install` because it may update versions.  Ensure that the repository is cloned without pre‑existing `node_modules` or build artifacts.

   ```bash
   npm ci
   ```

2. **Build the Project**

   Compile all packages to their respective `dist` folders with the local TypeScript compiler.  This step must succeed without errors before running the server or worker.

   ```bash
   npm run build
   ```

3. **Run Tests**

   Execute the custom test runner to verify validation, workflow logic and API endpoints.  The script uses Node’s built‑in `assert` module and runs against the compiled packages.  It is invoked via the `npm test` script.

   ```bash
   npm test
   ```

4. **Run the Smoke Test**

   Generate a sample report from the provided fixtures.  The smoke script writes both JSON and Markdown versions of the report into `fixtures/golden` and prints a summary.  It should produce:

   * A **dislocated** spread case (e.g. MSFT vs AAPL) with a memo describing the deviation.
   * A **normal** spread case (e.g. WMT vs AMZN) with a memo noting no significant deviation.
   * A **rejected** spread case (BIO1 vs BIO2) where no price overlap exists.

   ```bash
   npm run smoke
   ```

5. **Start the Server**

   Start the API using the compiled server package.  The server reads configuration from environment variables.  By default it serves on port `3099` and reads data from `fixtures/raw`.

   ```bash
   PORT=3099 DATA_DIR=fixtures/raw npm start
   ```

   Endpoints:

   * `GET /health` – health check returning `{ status: "ok" }` and timestamp.
   * `GET /cases` – run the workflow and return all cases, memos and warnings as JSON.
   * `GET /cases/:id` – return a single case and its memo by ID.

6. **Run the Worker**

   Execute a one‑shot workflow from the command line.  This is useful for scheduled jobs or batch processing.  You can optionally set `OUTPUT_PATH` to write results to a file.

   ```bash
   OUTPUT_PATH=/tmp/spreads.json npm run worker
   ```

7. **Check Repository Hygiene**

   Ensure that no compiled artifacts, secrets, archives or stray citation tokens are committed.  This script is run in CI and should be invoked locally before committing:

   ```bash
   npm run hygiene
   ```

## Configuration

Configuration is provided exclusively via environment variables.  Copy `.env.example` to `.env` and adjust values as needed.  The important variables are:

* `PORT` – HTTP port for the API server (default `3099`).
* `DATA_DIR` – Directory containing raw fixtures (default `fixtures/raw`).
* `REFRESH_INTERVAL_SECONDS` – Placeholder for future worker refresh scheduling (unused in v0.1).

No secrets or API keys are included in this repository.  Do not commit credentials.

## Architecture Highlights

* **Deterministic and Typed** – All inputs are validated into typed domain objects with explicit states (`OK`, `LOW_CONFIDENCE`, `NOT_AVAILABLE`, `REJECTED`).  Randomness is avoided; the smoke path uses deterministic fixtures.
* **Dependency Injection** – Workflows depend on provider interfaces for instruments, prices and events.  Providers return rich `ProviderResult` objects with confidence, timestamps and warnings.
* **Modular Workflows** – The peer‑set builder, spread analyst, sceptic and synthesiser are separate functions.  They can be composed or replaced independently.
* **Human‑Grade Memos** – Memos explain why instruments belong together, why they are dislocated, what could cause convergence or divergence, and what could invalidate the relationship.
* **Graceful Degradation** – Missing or malformed data downgrades confidence and may cause cases to be rejected rather than crash the system.

## Limitations and Future Work

The v0.1 release intentionally limits scope to demonstrate the architecture and multi‑agent workflow.  It does **not**:

* Fetch live market data or fundamentals.
* Perform statistical arbitrage, machine learning or advanced factor analysis.
* Persist cases or provide a UI.  Data lives only in memory and sample fixtures.
* Schedule background jobs.  The worker is a one‑shot tool.

Future versions may integrate live data providers, factor overlays, a web UI with charts, persistence and multi‑agent orchestration with concurrency and robust scheduling.