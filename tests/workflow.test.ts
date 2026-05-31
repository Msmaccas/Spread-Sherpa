import { buildPeerSets, analysePeerSet } from '@spreadsherpa/workflows';
import { RelationshipState } from '@spreadsherpa/core';

describe('workflow peer set building and analysis', () => {
  it('buildPeerSets should group instruments by industry and choose anchor by marketCap', () => {
    const instruments = [
      { symbol: 'AAPL', name: 'Apple', sector: 'Tech', industry: 'Hardware', marketCap: 200, qualityScore: 0.9 },
      { symbol: 'MSFT', name: 'Microsoft', sector: 'Tech', industry: 'Hardware', marketCap: 180, qualityScore: 0.9 },
      { symbol: 'GOOG', name: 'Google', sector: 'Tech', industry: 'Hardware', marketCap: 150, qualityScore: 0.9 },
      { symbol: 'JPM', name: 'JPMorgan', sector: 'Finance', industry: 'Banks', marketCap: 400, qualityScore: 0.8 },
      { symbol: 'BAC', name: 'Bank of America', sector: 'Finance', industry: 'Banks', marketCap: 300, qualityScore: 0.8 }
    ];
    const peerSets = buildPeerSets(instruments as any);
    // Should produce two peer sets: hardware and banks
    expect(peerSets.length).toBe(2);
    const hardware = peerSets.find((ps) => ps.anchor.industry === 'Hardware');
    expect(hardware?.anchor.symbol).toBe('AAPL');
    const banks = peerSets.find((ps) => ps.anchor.industry === 'Banks');
    expect(banks?.anchor.symbol).toBe('JPM');
  });

  it('analysePeerSet should detect dislocation based on deviation threshold', () => {
    // anchor and peer with price history
    const peerSet: any = {
      id: 'peerset-test',
      anchor: { symbol: 'AAPL', name: 'Apple', sector: 'Tech', industry: 'Hardware', marketCap: 200 },
      peers: [ { symbol: 'MSFT', name: 'Microsoft', sector: 'Tech', industry: 'Hardware', marketCap: 180 } ],
      rationale: ''
    };
    const prices = [
      { date: '2024-01-01', symbol: 'AAPL', close: 100 },
      { date: '2024-01-01', symbol: 'MSFT', close: 100 },
      { date: '2024-01-02', symbol: 'AAPL', close: 100 },
      { date: '2024-01-02', symbol: 'MSFT', close: 120 }
    ];
    // Latest ratio = 120/100=1.2, mean ratio = (1 + 1.2)/2 = 1.1, deviation 0.1 -> dislocated for threshold 0.05
    const result = analysePeerSet(peerSet, prices as any, [], 0.05);
    expect(result.relationshipState).toBe(RelationshipState.DISLOCATED);
  });

  it('analysePeerSet should reject comparison when no overlapping price data', () => {
    const peerSet: any = {
      id: 'peerset-test',
      anchor: { symbol: 'BIO1', name: 'Bio1', sector: 'Health', industry: 'Biotech' },
      peers: [ { symbol: 'BIO2', name: 'Bio2', sector: 'Health', industry: 'Biotech' } ],
      rationale: ''
    };
    const prices = [
      { date: '2024-01-01', symbol: 'BIO1', close: 10 },
      { date: '2024-01-02', symbol: 'BIO1', close: 11 }
      // no BIO2 prices
    ];
    const result = analysePeerSet(peerSet, prices as any, [], 0.05);
    expect(result.relationshipState).toBe(RelationshipState.REJECTED);
  });
});