# SpreadSherpa Demonstration

This document walks through a simple demonstration of SpreadSherpa v0.1 using the provided fixtures.  It assumes you have cloned the repository and are working in a clean environment.  All commands are executed from the repository root.

## 1. Install dependencies

Use `npm ci` to install the exact versions pinned in `package-lock.json`.  Do not use `npm install` as it may upgrade dependencies.

```bash
npm ci
```

## 2. Build the project

Compile all TypeScript packages into JavaScript:

```bash
npm run build
```

You should see no errors and the compiled output will appear in `packages/*/dist`.

## 3. Run the smoke test

The smoke script executes the full workflow against sample fixtures and generates reports.  It writes a JSON and Markdown report into `fixtures/golden`.

```bash
npm run smoke
```

Expected output (truncated):

```
Smoke test completed. Generated 3 cases and 3 memos.
Reports written to fixtures/golden
```

You can inspect the generated Markdown report at `fixtures/golden/sample_report.md`.  It should contain:

* **Case:** dislocated spread between **MSFT** and **AAPL** with a positive deviation.  The memo explains that MSFT appears expensive relative to AAPL and lists upcoming events for AAPL and GOOG.
* **Case:** normal relationship between **WMT** and **AMZN** with small deviations.
* **Case:** rejected comparison between **BIO2** and **BIO1** due to missing overlapping price data.

## 4. Start the server

Launch the API server using the compiled code.  You can customise the port and data directory via environment variables.

```bash
PORT=3099 DATA_DIR=fixtures/raw npm start
```

You should see a message like:

```
SpreadSherpa server listening on port 3099 (data dir: fixtures/raw)
```

Leave the server running in one terminal.  In another terminal, you can query it with `curl` or a browser.

**Health endpoint:**

```bash
curl -s http://localhost:3099/health | jq
```

Response:

```json
{
  "status": "ok",
  "timestamp": "2026-05-31T00:00:00.000Z"
}
```

**List cases:**

```bash
curl -s http://localhost:3099/cases | jq '.cases[] | {id, anchor: .anchor.symbol, peers: (.peers | map(.symbol)) , state: .relationshipState}'
```

Example output:

```json
{
  "id": "case-peerset-consumer_electronics-2026-05-31",
  "anchor": "AAPL",
  "peers": [
    "MSFT",
    "GOOG"
  ],
  "state": "DISLOCATED"
}
{
  "id": "case-peerset-food___staples_retailing-2026-05-31",
  "anchor": "AMZN",
  "peers": [
    "WMT"
  ],
  "state": "NORMAL"
}
{
  "id": "case-peerset-biotechnology-2026-05-31",
  "anchor": "BIO1",
  "peers": [
    "BIO2"
  ],
  "state": "REJECTED"
}
```

**Retrieve a specific case:**

```bash
curl -s http://localhost:3099/cases/case-peerset-consumer_electronics-2026-05-31 | jq
```

This returns the full case object and its memo.

## 5. Run the worker

Run the one‑shot worker to produce results outside the server context.  Optionally specify an output file.

```bash
OUTPUT_PATH=/tmp/spread_cases.json npm run worker
```

The worker writes the JSON output to `/tmp/spread_cases.json` and prints a confirmation.

## 6. Verify hygiene

Run the repository hygiene script to ensure no compiled artifacts, secrets or compressed files are committed:

```bash
npm run hygiene
```

It should print `Repository hygiene check passed.`.  If it reports violations, fix them before committing.

## Conclusion

This demonstration shows SpreadSherpa’s basic capabilities: constructing peer sets, detecting dislocations, rejecting incomparable pairs, generating human‑readable memos and exposing results via an API and CLI.  The architecture is modular and ready to be extended with live data, factor overlays, a web UI and persistent storage.