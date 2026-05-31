/*
 * SpreadSherpa server implemented using the built‑in HTTP module.  This
 * avoids external dependencies and still satisfies the requirement to
 * expose a simple API.  The server provides three endpoints:
 *   GET /health          – returns a status object.
 *   GET /cases           – runs the workflow and returns all cases and memos.
 *   GET /cases/:caseId   – returns a single case and its memo.
 *
 * Configuration is provided via environment variables:
 *   DATA_DIR – directory containing raw fixtures (default: fixtures/raw)
 *   PORT     – port to listen on (default: 3099)
 */

import { createServer, IncomingMessage, ServerResponse } from 'http';
import { parse as parseUrl } from 'url';
import { LocalDataProvider } from '@spreadsherpa/providers';
import { runWorkflow } from '@spreadsherpa/workflows';

// Resolve configuration from environment
// Default to the local fixtures directory if DATA_DIR is not set.  The path is
// relative to the current working directory when the server is started.
const DATA_DIR = process.env.DATA_DIR || 'fixtures/raw';
const PORT = parseInt(process.env.PORT || '3099', 10);

// Shared provider instance
const provider = new LocalDataProvider(DATA_DIR);

// Helper to send JSON responses
function sendJson(res: ServerResponse, status: number, body: any) {
  const json = JSON.stringify(body);
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Content-Length', Buffer.byteLength(json));
  res.end(json);
}

// Main request handler
function requestHandler(req: IncomingMessage, res: ServerResponse) {
  const url = parseUrl(req.url || '', true);
  const method = req.method || 'GET';
  // Only GET endpoints are supported
  if (method !== 'GET') {
    sendJson(res, 405, { error: 'Method Not Allowed' });
    return;
  }
  if (url.pathname === '/health') {
    sendJson(res, 200, { status: 'ok', timestamp: new Date().toISOString() });
    return;
  }
  if (url.pathname === '/cases') {
    const { cases, memos, warnings } = runWorkflow(provider, provider, provider);
    sendJson(res, 200, { cases, memos, warnings });
    return;
  }
  // Match /cases/:id
  if (url.pathname && url.pathname.startsWith('/cases/')) {
    const caseId = decodeURIComponent(url.pathname.substring('/cases/'.length));
    const { cases, memos } = runWorkflow(provider, provider, provider);
    const scase = cases.find((c) => c.id === caseId);
    if (!scase) {
      sendJson(res, 404, { error: 'Case not found' });
      return;
    }
    const memo = memos.find((m) => m.caseId === scase.id);
    sendJson(res, 200, { case: scase, memo });
    return;
  }
  sendJson(res, 404, { error: 'Not Found' });
}

// Create server instance
const server = createServer(requestHandler);

// Start server if run directly
if (require.main === module) {
  server.listen(PORT, () => {
    // eslint-disable-next-line no-console
    console.log(`SpreadSherpa server listening on port ${PORT} (data dir: ${DATA_DIR})`);
  });
}

export default server;