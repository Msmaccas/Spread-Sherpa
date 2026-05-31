/*
 * Data package for SpreadSherpa.
 *
 * Provides functions to load raw data from fixture files.  Each loader
 * returns a ProviderResult containing the parsed objects along with
 * confidence and state information.  The loaders are intentionally
 * defensive: malformed lines or values result in downgraded confidence
 * and warnings rather than crashes.
 */

import { ProviderResult, DataState, ConfidenceLevel, Instrument, validateInstrument } from '@spreadsherpa/core';
import * as fs from 'fs';
import * as path from 'path';

// Helper to parse a CSV string into an array of records.  Assumes no embedded
// commas or quotes; if present, records will be marked with warnings.
function parseCsv(content: string): { rows: string[][], warnings: string[] } {
  const rows: string[][] = [];
  const warnings: string[] = [];
  const lines = content.split(/\r?\n/).filter((l) => l.trim() !== '');
  for (const [i, line] of lines.entries()) {
    // naive split by comma
    const cells = line.split(',');
    rows.push(cells);
    // if the number of quotes is odd, we have unmatched quotes
    const quoteCount = (line.match(/"/g) || []).length;
    if (quoteCount % 2 !== 0) {
      warnings.push(`Line ${i + 1} may contain unmatched quotes`);
    }
  }
  return { rows, warnings };
}

// Load instruments from a CSV file.  Expects header: symbol,name,sector,industry,marketCap,qualityScore
export function loadInstruments(dataDir: string): ProviderResult<Instrument[]> {
  const filePath = path.join(dataDir, 'instruments.csv');
  const now = new Date().toISOString();
  try {
    const content = fs.readFileSync(filePath, 'utf-8');
    const { rows, warnings: parseWarnings } = parseCsv(content);
    if (rows.length === 0) {
      return {
        data: [],
        source: filePath,
        providerTimestamp: now,
        receivedTimestamp: now,
        confidence: ConfidenceLevel.LOW,
        state: DataState.NOT_AVAILABLE,
        warnings: ['Empty instruments file'],
        schemaVersion: '1.0',
        missingReason: 'empty'
      };
    }
    // Skip header
    const header = rows[0];
    const instruments: Instrument[] = [];
    const warnings: string[] = parseWarnings.slice();
    for (let i = 1; i < rows.length; i++) {
      const row = rows[i];
      if (row.length < 4) {
        warnings.push(`Row ${i + 1} has too few columns`);
        continue;
      }
      const raw: any = {
        symbol: row[0],
        name: row[1],
        sector: row[2],
        industry: row[3],
        marketCap: row[4],
        qualityScore: row[5]
      };
      const result = validateInstrument(raw, filePath);
      if (result.data) {
        instruments.push(result.data);
        if (result.warnings) warnings.push(...result.warnings);
      }
    }
    // Determine confidence and state based on warnings
    const state = warnings.length > 0 ? DataState.LOW_CONFIDENCE : DataState.OK;
    const confidence = warnings.length > 0 ? ConfidenceLevel.MEDIUM : ConfidenceLevel.HIGH;
    return {
      data: instruments,
      source: filePath,
      providerTimestamp: now,
      receivedTimestamp: now,
      confidence,
      state,
      warnings: warnings.length > 0 ? warnings : undefined,
      schemaVersion: '1.0'
    };
  } catch (err: any) {
    return {
      source: filePath,
      providerTimestamp: now,
      receivedTimestamp: now,
      confidence: ConfidenceLevel.LOW,
      state: DataState.NOT_AVAILABLE,
      warnings: [err.message],
      schemaVersion: '1.0',
      missingReason: 'fs_error'
    };
  }
}

// Price record
export interface PriceRecord {
  date: string;
  symbol: string;
  close: number;
}

// Load price history from CSV.  Expects header: date,symbol,close
export function loadPrices(dataDir: string): ProviderResult<PriceRecord[]> {
  const filePath = path.join(dataDir, 'prices.csv');
  const now = new Date().toISOString();
  try {
    const content = fs.readFileSync(filePath, 'utf-8');
    const { rows, warnings: parseWarnings } = parseCsv(content);
    if (rows.length === 0) {
      return {
        data: [],
        source: filePath,
        providerTimestamp: now,
        receivedTimestamp: now,
        confidence: ConfidenceLevel.LOW,
        state: DataState.NOT_AVAILABLE,
        warnings: ['Empty prices file'],
        schemaVersion: '1.0',
        missingReason: 'empty'
      };
    }
    const priceRecords: PriceRecord[] = [];
    const warnings: string[] = parseWarnings.slice();
    for (let i = 1; i < rows.length; i++) {
      const row = rows[i];
      if (row.length < 3) {
        warnings.push(`Row ${i + 1} has too few columns in prices file`);
        continue;
      }
      const date = row[0];
      const symbol = row[1];
      const close = Number(row[2]);
      if (!date || !symbol || Number.isNaN(close)) {
        warnings.push(`Invalid record at row ${i + 1}: ${row.join(',')}`);
        continue;
      }
      priceRecords.push({ date, symbol, close });
    }
    const state = warnings.length > 0 ? DataState.LOW_CONFIDENCE : DataState.OK;
    const confidence = warnings.length > 0 ? ConfidenceLevel.MEDIUM : ConfidenceLevel.HIGH;
    return {
      data: priceRecords,
      source: filePath,
      providerTimestamp: now,
      receivedTimestamp: now,
      confidence,
      state,
      warnings: warnings.length > 0 ? warnings : undefined,
      schemaVersion: '1.0'
    };
  } catch (err: any) {
    return {
      source: filePath,
      providerTimestamp: now,
      receivedTimestamp: now,
      confidence: ConfidenceLevel.LOW,
      state: DataState.NOT_AVAILABLE,
      warnings: [err.message],
      schemaVersion: '1.0',
      missingReason: 'fs_error'
    };
  }
}

// Event record
export interface EventRecord {
  date: string;
  symbol: string;
  type: string;
  description: string;
}

// Load events from CSV.  Expects header: date,symbol,type,description
export function loadEvents(dataDir: string): ProviderResult<EventRecord[]> {
  const filePath = path.join(dataDir, 'events.csv');
  const now = new Date().toISOString();
  try {
    const content = fs.readFileSync(filePath, 'utf-8');
    const { rows, warnings: parseWarnings } = parseCsv(content);
    if (rows.length === 0) {
      return {
        data: [],
        source: filePath,
        providerTimestamp: now,
        receivedTimestamp: now,
        confidence: ConfidenceLevel.LOW,
        state: DataState.NOT_AVAILABLE,
        warnings: ['Empty events file'],
        schemaVersion: '1.0',
        missingReason: 'empty'
      };
    }
    const events: EventRecord[] = [];
    const warnings: string[] = parseWarnings.slice();
    for (let i = 1; i < rows.length; i++) {
      const row = rows[i];
      if (row.length < 4) {
        warnings.push(`Row ${i + 1} has too few columns in events file`);
        continue;
      }
      const [date, symbol, type, description] = row;
      if (!date || !symbol || !type) {
        warnings.push(`Invalid event at row ${i + 1}`);
        continue;
      }
      events.push({ date, symbol, type, description });
    }
    const state = warnings.length > 0 ? DataState.LOW_CONFIDENCE : DataState.OK;
    const confidence = warnings.length > 0 ? ConfidenceLevel.MEDIUM : ConfidenceLevel.HIGH;
    return {
      data: events,
      source: filePath,
      providerTimestamp: now,
      receivedTimestamp: now,
      confidence,
      state,
      warnings: warnings.length > 0 ? warnings : undefined,
      schemaVersion: '1.0'
    };
  } catch (err: any) {
    return {
      source: filePath,
      providerTimestamp: now,
      receivedTimestamp: now,
      confidence: ConfidenceLevel.LOW,
      state: DataState.NOT_AVAILABLE,
      warnings: [err.message],
      schemaVersion: '1.0',
      missingReason: 'fs_error'
    };
  }
}
