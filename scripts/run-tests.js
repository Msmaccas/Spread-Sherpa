#!/usr/bin/env node
/*
 * Custom test runner for SpreadSherpa.
 *
 * This script executes a series of assertions over the compiled
 * packages to ensure that validation, peer‑set analysis and the API
 * server behave as expected.  It avoids external test frameworks to
 * minimise dependencies.
 */

const assert = require('assert');
const http = require('http');

// Import compiled modules
const core = require('../packages/core/dist/index.js');
const workflows = require('../packages/workflows/dist/index.js');
const providers = require('../packages/providers/dist/index.js');
const serverModule = require('../packages/server/dist/index.js');

async function testValidateInstrument() {
  const raw = { symbol: 'AAPL', name: 'Apple Inc.', sector: 'Technology', industry: 'Hardware', marketCap: 2000000, qualityScore: 0.9 };
  const result = core.validateInstrument(raw, 'test');
  assert.strictEqual(result.state, core.DataState.OK, 'Valid instrument should have OK state');
  assert.strictEqual(result.confidence, core.ConfidenceLevel.HIGH, 'Valid instrument should have high confidence');
  assert.strictEqual(result.data.symbol, 'AAPL');
  // Missing fields should downgrade
  const bad = { symbol: '', name: '', sector: '', industry: '', marketCap: -10, qualityScore: 2 };
  const res2 = core.validateInstrument(bad, 'test');
  assert.notStrictEqual(res2.state, core.DataState.OK);
  assert.ok(res2.warnings && res2.warnings.length > 0, 'Warnings should be present for invalid input');
}

async function testWorkflow() {
  // Build a simple peer set and ensure detection of dislocation
  const instruments = [
    { symbol: 'AAPL', name: 'Apple', sector: 'Tech', industry: 'Hardware', marketCap: 200 },
    { symbol: 'MSFT', name: 'Microsoft', sector: 'Tech', industry: 'Hardware', marketCap: 180 },
    { symbol: 'GOOG', name: 'Google', sector: 'Tech', industry: 'Hardware', marketCap: 150 }
  ];
  const peerSets = workflows.buildPeerSets(instruments);
  assert.strictEqual(peerSets.length, 1, 'Should create one peer set');
  assert.strictEqual(peerSets[0].anchor.symbol, 'AAPL');
  // Test dislocation detection
  const prices = [
    { date: '2024-01-01', symbol: 'AAPL', close: 100 },
    { date: '2024-01-01', symbol: 'MSFT', close: 100 },
    { date: '2024-01-02', symbol: 'AAPL', close: 100 },
    { date: '2024-01-02', symbol: 'MSFT', close: 120 }
  ];
  const ps = peerSets[0];
  const scase = workflows.analysePeerSet(ps, prices, [], 0.05);
  assert.strictEqual(scase.relationshipState, core.RelationshipState.DISLOCATED, 'Deviation should trigger dislocation');
  // Test rejection when no overlapping data
  const ps2 = { id: 'test', anchor: instruments[0], peers: [ { symbol: 'FAKE', name: 'Fake', sector: 'Tech', industry: 'Hardware' } ], rationale: '' };
  const scase2 = workflows.analysePeerSet(ps2, prices, [], 0.05);
  assert.strictEqual(scase2.relationshipState, core.RelationshipState.REJECTED, 'No overlapping data should reject');
}

async function testServer() {
  // Start the server on a random port
  const server = serverModule.default;
  await new Promise((resolve) => server.listen(0, resolve));
  const { port } = server.address();
  // Helper to perform a GET request
  function get(path) {
    return new Promise((resolve, reject) => {
      const options = { host: 'localhost', port, path, method: 'GET' };
      const req = http.request(options, (res) => {
        let data = '';
        res.on('data', (chunk) => { data += chunk; });
        res.on('end', () => {
          try {
            const json = JSON.parse(data);
            resolve({ status: res.statusCode, body: json });
          } catch (err) {
            reject(err);
          }
        });
      });
      req.on('error', reject);
      req.end();
    });
  }
  // Test /health
  const health = await get('/health');
  assert.strictEqual(health.status, 200, '/health should return 200');
  assert.strictEqual(health.body.status, 'ok');
  // Test /cases returns array
  const list = await get('/cases');
  assert.strictEqual(list.status, 200);
  assert.ok(Array.isArray(list.body.cases), '/cases should return cases array');
  // Test fetching a specific case
  const firstId = list.body.cases[0]?.id;
  if (firstId) {
    const detail = await get(`/cases/${encodeURIComponent(firstId)}`);
    assert.strictEqual(detail.status, 200);
    assert.strictEqual(detail.body.case.id, firstId);
  }
  // Test 404
  const notFound = await get('/cases/nonexistent');
  assert.strictEqual(notFound.status, 404);
  // Close server
  await new Promise((resolve) => server.close(resolve));
}

async function run() {
  await testValidateInstrument();
  await testWorkflow();
  await testServer();
  console.log('All tests passed');
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});