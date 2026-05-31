import request from 'supertest';
import app from '@spreadsherpa/server/dist/index.js';

describe('server API', () => {
  it('/health should return ok status', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
  });

  it('/cases should return cases and memos', async () => {
    const res = await request(app).get('/cases');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.cases)).toBeTruthy();
    expect(Array.isArray(res.body.memos)).toBeTruthy();
    // There should be at least one case (the sample data includes 3 peer sets)
    expect(res.body.cases.length).toBeGreaterThan(0);
  });

  it('/cases/:id should return a case when found and 404 otherwise', async () => {
    // First request to get a valid case id
    const list = await request(app).get('/cases');
    const firstCase = list.body.cases[0];
    const res = await request(app).get(`/cases/${encodeURIComponent(firstCase.id)}`);
    expect(res.status).toBe(200);
    expect(res.body.case.id).toBe(firstCase.id);
    expect(res.body.memo.caseId).toBe(firstCase.id);
    // Unknown id should 404
    const res404 = await request(app).get('/cases/nonexistent-id');
    expect(res404.status).toBe(404);
  });
});