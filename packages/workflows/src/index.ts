/*
 * Workflows for SpreadSherpa.
 *
 * This package orchestrates the multi‑step processes involved in building
 * peer sets, computing spreads, analysing dislocations and creating
 * narrative memos.  Workflows do not instantiate concrete providers;
 * instead, providers are injected by callers to enable flexible data
 * sourcing.
 */

import {
  Instrument,
  PeerSet,
  SpreadCase,
  SpreadMetrics,
  MeanReversionHypothesis,
  StructuralBreakRisk,
  EventCatalyst,
  ResolutionScenario,
  CaseMemo,
  RelationshipState,
  ConfidenceLevel,
  DataState
} from '@spreadsherpa/core';
import {
  InstrumentProvider,
  PriceProvider,
  EventProvider
} from '@spreadsherpa/providers';

import { PriceRecord, EventRecord } from '@spreadsherpa/data';

// Utility to generate deterministic IDs based on strings and dates.
function generateId(prefix: string, parts: string[]): string {
  const base = parts.join('-').replace(/\s+/g, '_').replace(/[^a-zA-Z0-9_\-]/g, '');
  return `${prefix}-${base}`;
}

// Build peer sets by grouping instruments by industry.  The anchor is the
// instrument with the highest marketCap in each group (or the first if
// marketCap data is missing).  Returns an array of PeerSets.
export function buildPeerSets(instruments: Instrument[]): PeerSet[] {
  const groups: Record<string, Instrument[]> = {};
  for (const inst of instruments) {
    const key = inst.industry || 'unknown';
    if (!groups[key]) groups[key] = [];
    groups[key].push(inst);
  }
  const peerSets: PeerSet[] = [];
  for (const industry of Object.keys(groups)) {
    const group = groups[industry];
    if (group.length < 2) continue; // need at least anchor and one peer
    // choose anchor by largest marketCap
    let anchor = group[0];
    for (const inst of group) {
      if (inst.marketCap !== undefined && (anchor.marketCap === undefined || inst.marketCap! > anchor.marketCap!)) {
        anchor = inst;
      }
    }
    const peers = group.filter((p) => p.symbol !== anchor.symbol);
    const id = generateId('peerset', [industry.toLowerCase()]);
    const rationale = `Instruments from the same industry (${industry}) are likely to trade together.`;
    peerSets.push({ id, anchor, peers, rationale });
  }
  return peerSets;
}

// Compute spread metrics for a given peer set using price records.  We use
// simple ratio: (peer closing price) / (anchor closing price).  Historical
// mean is computed over all available dates shared by both instruments.
export function computeMetrics(peerSet: PeerSet, prices: PriceRecord[]): SpreadMetrics {
  const metrics: SpreadMetrics = { ratios: {}, deviations: {} };
  // build a map of prices per symbol by date
  const pricesBySymbol: Record<string, Record<string, number>> = {};
  for (const rec of prices) {
    if (!pricesBySymbol[rec.symbol]) pricesBySymbol[rec.symbol] = {};
    pricesBySymbol[rec.symbol][rec.date] = rec.close;
  }
  const anchorPrices = pricesBySymbol[peerSet.anchor.symbol] || {};
  for (const peer of peerSet.peers) {
    const peerPrices = pricesBySymbol[peer.symbol] || {};
    const dates = Object.keys(anchorPrices).filter((d) => peerPrices[d] !== undefined);
    if (dates.length === 0) {
      metrics.ratios[peer.symbol] = NaN;
      metrics.deviations[peer.symbol] = NaN;
      continue;
    }
    // compute latest ratio (using latest date)
    dates.sort();
    const latestDate = dates[dates.length - 1];
    const latestRatio = peerPrices[latestDate] / anchorPrices[latestDate];
    // compute mean ratio over history
    let sum = 0;
    for (const d of dates) {
      sum += peerPrices[d] / anchorPrices[d];
    }
    const mean = sum / dates.length;
    const deviation = latestRatio - mean;
    metrics.ratios[peer.symbol] = latestRatio;
    metrics.deviations[peer.symbol] = deviation;
  }
  return metrics;
}

// Determine relationship state based on deviations.  If any absolute deviation
// exceeds the threshold, we consider the spread dislocated.  Otherwise normal.
function classifyRelationship(metrics: SpreadMetrics, threshold: number): RelationshipState {
  let hasValid = false;
  for (const dev of Object.values(metrics.deviations)) {
    if (isNaN(dev)) continue;
    hasValid = true;
    if (Math.abs(dev) > threshold) {
      return RelationshipState.DISLOCATED;
    }
  }
  // If no valid deviations were computed, we cannot compare these instruments
  if (!hasValid) {
    return RelationshipState.REJECTED;
  }
  return RelationshipState.NORMAL;
}

// Generate a simple mean‑reversion hypothesis for a dislocated spread.
function buildMeanReversionHypothesis(peerSet: PeerSet, metrics: SpreadMetrics): MeanReversionHypothesis {
  const descriptions: string[] = [];
  for (const peer of peerSet.peers) {
    const dev = metrics.deviations[peer.symbol];
    if (isNaN(dev)) continue;
    if (dev > 0) {
      descriptions.push(`${peer.symbol} appears expensive relative to ${peerSet.anchor.symbol}`);
    } else if (dev < 0) {
      descriptions.push(`${peer.symbol} appears cheap relative to ${peerSet.anchor.symbol}`);
    }
  }
  const description = descriptions.length > 0 ? descriptions.join('; ') : 'No significant deviation detected.';
  return { description };
}

// Generate structural break risk description.  This is a stub in v0.1.
function buildStructuralBreakRisk(peerSet: PeerSet): StructuralBreakRisk {
  return { description: `Assess whether any peers have undergone fundamental changes (e.g. mergers, accounting changes) that invalidate historical relationships.` };
}

// Extract upcoming events for the peer set from the event records.
function extractEventCatalysts(peerSet: PeerSet, events: EventRecord[]): EventCatalyst[] {
  const catalysts: EventCatalyst[] = [];
  for (const event of events) {
    if (event.symbol === peerSet.anchor.symbol || peerSet.peers.some((p) => p.symbol === event.symbol)) {
      catalysts.push({ date: event.date, description: event.description, type: event.type });
    }
  }
  return catalysts;
}

// Generate resolution scenarios stub.
function buildResolutionScenarios(metrics: SpreadMetrics): ResolutionScenario[] {
  return [
    { description: 'Convergence: spreads mean‑revert as peer valuations realign.' },
    { description: 'Divergence: spread widens further due to structural changes or market sentiment.' },
    { description: 'Thesis break: relationship no longer meaningful; exit the trade.' }
  ];
}

// Create a SpreadCase for a peer set.  Optionally pass events.  The threshold
// parameter controls sensitivity (e.g. 0.05 for 5% relative deviation).
export function analysePeerSet(
  peerSet: PeerSet,
  prices: PriceRecord[],
  events: EventRecord[] = [],
  deviationThreshold: number = 0.05
): SpreadCase {
  const metrics = computeMetrics(peerSet, prices);
  const relationshipState = classifyRelationship(metrics, deviationThreshold);
  const id = generateId('case', [peerSet.id, new Date().toISOString().slice(0, 10)]);
  const detectionTimestamp = new Date().toISOString();
  const confidence = ConfidenceLevel.HIGH;
  const warnings: string[] = [];
  // Build hypotheses only if dislocated
  const hypothesis = relationshipState === RelationshipState.DISLOCATED ? buildMeanReversionHypothesis(peerSet, metrics) : undefined;
  const breakRisk = relationshipState === RelationshipState.DISLOCATED ? buildStructuralBreakRisk(peerSet) : undefined;
  const catalysts = events.length > 0 ? extractEventCatalysts(peerSet, events) : undefined;
  const scenarios = relationshipState === RelationshipState.DISLOCATED ? buildResolutionScenarios(metrics) : undefined;
  return {
    id,
    peerSetId: peerSet.id,
    anchor: peerSet.anchor,
    peers: peerSet.peers,
    metrics,
    relationshipState,
    meanReversionHypothesis: hypothesis,
    structuralBreakRisk: breakRisk,
    eventCatalysts: catalysts,
    resolutionScenarios: scenarios,
    detectionTimestamp,
    confidence,
    warnings: warnings.length > 0 ? warnings : undefined
  };
}

// Generate a narrative memo for a spread case.
export function generateMemo(spreadCase: SpreadCase): CaseMemo {
  const createdAt = new Date().toISOString();
  let title: string;
  if (spreadCase.relationshipState === RelationshipState.DISLOCATED) {
    title = `Dislocation detected: ${spreadCase.anchor.symbol} vs ${spreadCase.peers.map((p) => p.symbol).join(', ')}`;
  } else if (spreadCase.relationshipState === RelationshipState.REJECTED) {
    title = `Rejected spread: ${spreadCase.anchor.symbol} vs ${spreadCase.peers.map((p) => p.symbol).join(', ')}`;
  } else {
    title = `Normal relationship: ${spreadCase.anchor.symbol} vs ${spreadCase.peers.map((p) => p.symbol).join(', ')}`;
  }
  let body = '';
  body += `**Anchor:** ${spreadCase.anchor.symbol} (${spreadCase.anchor.name})\n\n`;
  body += `**Peers:** ${spreadCase.peers.map((p) => `${p.symbol} (${p.name})`).join(', ')}\n\n`;
  body += `**Relationship state:** ${spreadCase.relationshipState}\n\n`;
  // Describe metrics
  body += `**Metrics:**\n`;
  for (const peer of spreadCase.peers) {
    const ratio = spreadCase.metrics.ratios[peer.symbol];
    const dev = spreadCase.metrics.deviations[peer.symbol];
    const ratioStr = isNaN(ratio) ? 'n/a' : ratio.toFixed(4);
    const devStr = isNaN(dev) ? 'n/a' : dev.toFixed(4);
    body += `- ${peer.symbol}: ratio=${ratioStr}, deviation=${devStr}\n`;
  }
  if (spreadCase.meanReversionHypothesis) {
    body += `\n**Mean‑reversion hypothesis:** ${spreadCase.meanReversionHypothesis.description}\n`;
  }
  if (spreadCase.structuralBreakRisk) {
    body += `\n**Structural break risk:** ${spreadCase.structuralBreakRisk.description}\n`;
  }
  if (spreadCase.eventCatalysts && spreadCase.eventCatalysts.length > 0) {
    body += `\n**Upcoming events:**\n`;
    for (const ev of spreadCase.eventCatalysts) {
      body += `- ${ev.date}: (${ev.type}) ${ev.description}\n`;
    }
  }
  if (spreadCase.resolutionScenarios) {
    body += `\n**Resolution scenarios:**\n`;
    for (const rs of spreadCase.resolutionScenarios) {
      body += `- ${rs.description}\n`;
    }
  }
  return {
    caseId: spreadCase.id,
    peerSetId: spreadCase.peerSetId,
    title,
    body,
    createdAt
  };
}

// Run the full workflow: load data via providers, build peer sets, analyse
// them and generate memos.  Returns cases and memos.  Optionally accepts a
// deviationThreshold.
export function runWorkflow(
  instrumentProvider: InstrumentProvider,
  priceProvider: PriceProvider,
  eventProvider?: EventProvider,
  deviationThreshold: number = 0.05
): { cases: SpreadCase[]; memos: CaseMemo[]; warnings: string[] } {
  const warnings: string[] = [];
  const instrumentsRes = instrumentProvider.getInstruments();
  if (instrumentsRes.state !== DataState.OK && instrumentsRes.warnings) {
    warnings.push(...instrumentsRes.warnings);
  }
  const pricesRes = priceProvider.getPrices();
  if (pricesRes.state !== DataState.OK && pricesRes.warnings) {
    warnings.push(...pricesRes.warnings);
  }
  const eventsRes = eventProvider ? eventProvider.getEvents() : undefined;
  if (eventsRes && eventsRes.state !== DataState.OK && eventsRes.warnings) {
    warnings.push(...eventsRes.warnings);
  }
  const instruments = instrumentsRes.data || [];
  const prices = pricesRes.data || [];
  const events = eventsRes?.data || [];
  const peerSets = buildPeerSets(instruments);
  const cases: SpreadCase[] = [];
  const memos: CaseMemo[] = [];
  for (const ps of peerSets) {
    const scase = analysePeerSet(ps, prices, events, deviationThreshold);
    cases.push(scase);
    const memo = generateMemo(scase);
    memos.push(memo);
  }
  return { cases, memos, warnings };
}
