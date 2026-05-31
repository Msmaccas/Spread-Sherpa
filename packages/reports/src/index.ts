/*
 * Reports package for SpreadSherpa.
 *
 * Provides helpers to generate human‑readable and machine‑readable reports
 * from workflow outputs.  Reports include cases, memos and warnings.
 */

import { SpreadCase, CaseMemo } from '@spreadsherpa/core';

export function generateJsonReport(cases: SpreadCase[], memos: CaseMemo[], warnings: string[]): string {
  return JSON.stringify({ cases, memos, warnings }, null, 2);
}

export function generateMarkdownReport(cases: SpreadCase[], memos: CaseMemo[], warnings: string[]): string {
  let md = '# SpreadSherpa Report\n\n';
  if (warnings.length > 0) {
    md += '## Warnings\n';
    for (const w of warnings) md += `- ${w}\n`;
    md += '\n';
  }
  md += '## Cases\n';
  for (const c of cases) {
    md += `### Case ${c.id}\n`;
    md += `- Anchor: ${c.anchor.symbol}\n`;
    md += `- Peers: ${c.peers.map((p) => p.symbol).join(', ')}\n`;
    md += `- Relationship state: ${c.relationshipState}\n`;
    md += '\n';
  }
  md += '## Memos\n';
  for (const m of memos) {
    md += `### ${m.title}\n`;
    md += `${m.body}\n\n`;
  }
  return md;
}
