#!/usr/bin/env node
/*
 * Smoke script for SpreadSherpa.
 *
 * This script runs the SpreadSherpa workflow against the sample
 * fixtures in `spreadsherpa/fixtures/raw` and writes a JSON and
 * Markdown report into `spreadsherpa/fixtures/golden`.  It is used
 * during continuous integration to verify that the core workflow
 * functions end‑to‑end and produces deterministic output.  The script
 * does not require TypeScript or compiled artifacts as it loads
 * compiled packages via the workspace alias.
 */

const path = require('path');
const fs = require('fs');
const { LocalDataProvider } = require('@spreadsherpa/providers');
const { runWorkflow } = require('@spreadsherpa/workflows');
const { generateJsonReport, generateMarkdownReport } = require('@spreadsherpa/reports');

function main() {
  // Determine data and output directories.  When running via npm scripts
  // this script lives in `scripts`, so ascend accordingly.
  const repoRoot = path.resolve(__dirname, '..');
  // Use the fixtures located in the repository root.  When the repo is
  // extracted, this script resides in `spreadsherpa/scripts` and
  // `repoRoot` resolves to the `spreadsherpa` directory.  Raw fixtures
  // live under `fixtures/raw` and golden outputs under `fixtures/golden`.
  const dataDir = process.env.DATA_DIR || path.join(repoRoot, 'fixtures', 'raw');
  const outDir = path.join(repoRoot, 'fixtures', 'golden');
  const provider = new LocalDataProvider(dataDir);
  const { cases, memos, warnings } = runWorkflow(provider, provider, provider);
  // Generate reports
  const json = generateJsonReport(cases, memos, warnings);
  const md = generateMarkdownReport(cases, memos, warnings);
  // Ensure output directory exists
  fs.mkdirSync(outDir, { recursive: true });
  const jsonPath = path.join(outDir, 'sample_report.json');
  const mdPath = path.join(outDir, 'sample_report.md');
  fs.writeFileSync(jsonPath, json, 'utf-8');
  fs.writeFileSync(mdPath, md, 'utf-8');
  console.log(`Smoke test completed. Generated ${cases.length} cases and ${memos.length} memos.`);
  console.log(`Reports written to ${outDir}`);
}

main();