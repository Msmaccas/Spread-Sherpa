/*
 * SpreadSherpa worker.
 *
 * A one‑shot command line entry point that runs the SpreadSherpa
 * workflow against the configured data directory and writes the
 * resulting cases, memos and warnings to stdout or a specified file.
 *
 * The worker is designed for deterministic execution in automated
 * environments (e.g. CI, smoke testing) and does not attempt to
 * schedule periodic jobs.  A future version may integrate a task
 * scheduler or queue.
 */

import { LocalDataProvider } from '@spreadsherpa/providers';
import { runWorkflow } from '@spreadsherpa/workflows';
import * as fs from 'fs';

// Determine the data directory and output path from environment or
// command line arguments.  DATA_DIR defaults to `fixtures/raw` within
// the repository root.  Using a relative path here ensures that the
// worker finds the same raw fixtures as the server and smoke scripts.
const DATA_DIR = process.env.DATA_DIR || 'fixtures/raw';
const OUTPUT_PATH = process.env.OUTPUT_PATH;

function main() {
  const provider = new LocalDataProvider(DATA_DIR);
  const { cases, memos, warnings } = runWorkflow(provider, provider, provider);
  const result = { cases, memos, warnings };
  const json = JSON.stringify(result, null, 2);
  if (OUTPUT_PATH) {
    fs.writeFileSync(OUTPUT_PATH, json, 'utf-8');
    // eslint-disable-next-line no-console
    console.log(`Results written to ${OUTPUT_PATH}`);
  } else {
    // eslint-disable-next-line no-console
    console.log(json);
  }
}

// Only execute if run directly
if (require.main === module) {
  main();
}

export { main };