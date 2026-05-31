/*
 * Providers package for SpreadSherpa.
 *
 * A provider represents a source of data.  Providers are dependency
 * injected into workflows so that different data sources (live APIs,
 * databases, fixtures) can be swapped without changing workflow logic.
 */

import { ProviderResult, Instrument, DataState, ConfidenceLevel } from '@spreadsherpa/core';
import { loadInstruments, loadPrices, loadEvents, PriceRecord, EventRecord } from '@spreadsherpa/data';

export interface InstrumentProvider {
  getInstruments(): ProviderResult<Instrument[]>;
}

export interface PriceProvider {
  getPrices(): ProviderResult<PriceRecord[]>;
}

export interface EventProvider {
  getEvents(): ProviderResult<EventRecord[]>;
}

export class LocalDataProvider implements InstrumentProvider, PriceProvider, EventProvider {
  private dataDir: string;
  constructor(dataDir: string) {
    this.dataDir = dataDir;
  }
  getInstruments(): ProviderResult<Instrument[]> {
    return loadInstruments(this.dataDir);
  }
  getPrices(): ProviderResult<PriceRecord[]> {
    return loadPrices(this.dataDir);
  }
  getEvents(): ProviderResult<EventRecord[]> {
    return loadEvents(this.dataDir);
  }
}
