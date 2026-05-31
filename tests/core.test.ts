import { validateInstrument, DataState, ConfidenceLevel } from '@spreadsherpa/core';

describe('validateInstrument', () => {
  it('should return OK state and high confidence for valid instrument', () => {
    const raw = { symbol: 'AAPL', name: 'Apple Inc.', sector: 'Technology', industry: 'Hardware', marketCap: 2000000, qualityScore: 0.9 };
    const result = validateInstrument(raw, 'test');
    expect(result.state).toBe(DataState.OK);
    expect(result.confidence).toBe(ConfidenceLevel.HIGH);
    expect(result.data?.symbol).toBe('AAPL');
    expect(result.warnings).toBeUndefined();
  });

  it('should downgrade confidence and state when fields are missing', () => {
    const raw = { symbol: '', name: '', sector: '', industry: '', marketCap: -10, qualityScore: 2 };
    const result = validateInstrument(raw, 'test');
    expect(result.state).toBe(DataState.LOW_CONFIDENCE);
    expect(result.confidence).not.toBe(ConfidenceLevel.HIGH);
    expect(result.warnings).toBeDefined();
  });
});