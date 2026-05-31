/*
 * Core domain definitions for SpreadSherpa.
 *
 * The core package defines strongly typed entities, enumerations and
 * validation helpers used throughout the system.  All values entering
 * the system should be validated and converted into these types.
 */

// Global state enumeration used throughout provider and workflow results.
export enum DataState {
  UNKNOWN = "UNKNOWN",
  NOT_AVAILABLE = "NOT_AVAILABLE",
  LOW_CONFIDENCE = "LOW_CONFIDENCE",
  MANUAL_REVIEW = "MANUAL_REVIEW",
  OK = "OK"
}

// Confidence levels for provider results and analyses.
export enum ConfidenceLevel {
  UNKNOWN = "UNKNOWN",
  LOW = "LOW",
  MEDIUM = "MEDIUM",
  HIGH = "HIGH"
}

// Relationship state captures the qualitative assessment of a spread case.
export enum RelationshipState {
  UNKNOWN = "UNKNOWN",
  NORMAL = "NORMAL", // within expected range
  DISLOCATED = "DISLOCATED", // spread is unusual
  REJECTED = "REJECTED" // not a valid comparable
}

// Fundamental instrument description.
export interface Instrument {
  symbol: string;
  name: string;
  sector: string;
  industry: string;
  marketCap?: number; // optional because some instruments may lack data
  qualityScore?: number; // optional [0,1] indicating quality vs junk divergence
}

// Group of related instruments.  Each peer set has an anchor instrument used
// for ratio computations and a list of peers (which may include the anchor).
export interface PeerSet {
  id: string;
  anchor: Instrument;
  peers: Instrument[];
  rationale: string;
}

// Encapsulates metrics describing the spread between the anchor and peers.
export interface SpreadMetrics {
  // For each peer symbol, we record the latest ratio (peer/anchor) and a
  // deviation from its historical mean.
  ratios: Record<string, number>;
  deviations: Record<string, number>;
}

// Hypothesis about why a spread should mean‑revert.  This is deliberately
// narrative; the implementation should fill out human‑interpretable sentences.
export interface MeanReversionHypothesis {
  description: string;
}

// Assessment of structural break risk – why the relationship may have changed
// permanently (e.g. different business models, regulation, accounting change).
export interface StructuralBreakRisk {
  description: string;
}

// Upcoming events or catalysts that could affect the spread.  Each event has
// a date, description and type (earnings, macro, guidance, etc.).
export interface EventCatalyst {
  date: string; // ISO 8601 date
  description: string;
  type: string;
}

// Possible ways a spread might resolve (convergence, divergence, or thesis break).
export interface ResolutionScenario {
  description: string;
}

// Complete spread case describing a dislocation between an anchor and peers.
export interface SpreadCase {
  id: string;
  peerSetId: string;
  anchor: Instrument;
  peers: Instrument[];
  metrics: SpreadMetrics;
  relationshipState: RelationshipState;
  meanReversionHypothesis?: MeanReversionHypothesis;
  structuralBreakRisk?: StructuralBreakRisk;
  eventCatalysts?: EventCatalyst[];
  resolutionScenarios?: ResolutionScenario[];
  detectionTimestamp: string; // ISO 8601
  confidence: ConfidenceLevel;
  warnings?: string[];
}

// Narrative memo summarising the spread case for a human reader.
export interface CaseMemo {
  caseId: string;
  peerSetId: string;
  title: string;
  body: string;
  createdAt: string;
}

// Generic result returned by providers.  A provider may fail, be missing
// information or return low confidence; these states are captured here.
export interface ProviderResult<T> {
  data?: T;
  source: string;
  providerTimestamp: string;
  receivedTimestamp: string;
  confidence: ConfidenceLevel;
  state: DataState;
  warnings?: string[];
  schemaVersion: string;
  missingReason?: string;
  evidenceReferences?: string[];
}

// Validate a raw object as an Instrument.  Returns a ProviderResult that
// downgrades confidence and state if fields are missing or malformed.
export function validateInstrument(raw: any, source: string): ProviderResult<Instrument> {
  const now = new Date().toISOString();
  const warnings: string[] = [];
  const instrument: Partial<Instrument> = {};
  let state: DataState = DataState.OK;
  let confidence: ConfidenceLevel = ConfidenceLevel.HIGH;
  let missingReason: string | undefined;

  if (!raw || typeof raw !== 'object') {
    return {
      source,
      providerTimestamp: now,
      receivedTimestamp: now,
      confidence: ConfidenceLevel.LOW,
      state: DataState.NOT_AVAILABLE,
      warnings: ["Input is not an object"],
      schemaVersion: "1.0",
      missingReason: "invalid_input"
    };
  }

  // symbol
  if (typeof raw.symbol === 'string' && raw.symbol.trim() !== '') {
    instrument.symbol = raw.symbol.trim();
  } else {
    state = DataState.LOW_CONFIDENCE;
    confidence = ConfidenceLevel.LOW;
    warnings.push('Missing or invalid symbol');
  }

  // name
  if (typeof raw.name === 'string' && raw.name.trim() !== '') {
    instrument.name = raw.name.trim();
  } else {
    state = DataState.LOW_CONFIDENCE;
    confidence = ConfidenceLevel.MEDIUM;
    warnings.push('Missing or invalid name');
  }

  // sector
  if (typeof raw.sector === 'string' && raw.sector.trim() !== '') {
    instrument.sector = raw.sector.trim();
  } else {
    state = DataState.LOW_CONFIDENCE;
    confidence = ConfidenceLevel.MEDIUM;
    warnings.push('Missing or invalid sector');
  }

  // industry
  if (typeof raw.industry === 'string' && raw.industry.trim() !== '') {
    instrument.industry = raw.industry.trim();
  } else {
    state = DataState.LOW_CONFIDENCE;
    confidence = ConfidenceLevel.MEDIUM;
    warnings.push('Missing or invalid industry');
  }

  // optional numeric fields
  if (raw.marketCap !== undefined) {
    const mcap = Number(raw.marketCap);
    if (!Number.isNaN(mcap) && mcap >= 0) {
      instrument.marketCap = mcap;
    } else {
      warnings.push('Invalid marketCap');
      state = DataState.LOW_CONFIDENCE;
      confidence = ConfidenceLevel.MEDIUM;
    }
  }

  if (raw.qualityScore !== undefined) {
    const qs = Number(raw.qualityScore);
    if (!Number.isNaN(qs) && qs >= 0 && qs <= 1) {
      instrument.qualityScore = qs;
    } else {
      warnings.push('Invalid qualityScore');
      state = DataState.LOW_CONFIDENCE;
      confidence = ConfidenceLevel.MEDIUM;
    }
  }

  return {
    data: instrument as Instrument,
    source,
    providerTimestamp: now,
    receivedTimestamp: now,
    confidence,
    state,
    warnings: warnings.length > 0 ? warnings : undefined,
    schemaVersion: "1.0",
    missingReason
  };
}
