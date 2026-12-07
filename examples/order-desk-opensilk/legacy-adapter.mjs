// Compatibility layer for the original screen. It maps the legacy HTTP contract onto module actions:
// cookie session -> bearer token, legacy paths -> action paths, core envelope -> legacy JSON shape.
// It adds nothing to what a caller may do: every call still passes the core's authentication and the action's permission.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { TENANT_CODE, emailOf, usernameOf } from './access.mjs';

const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8' };
const token = (req) => /(?:^|;\s*)sid=([^;]+)/.exec(req.headers.cookie || '')?.[1];

export function mountLegacyUi(root_app, root) {
  // Encapsulated scope: the tolerant JSON parser below applies to the legacy paths only, never to the core's routes.
  root_app.register(async (app) => {
  // The legacy screen sends `content-type: application/json` with an empty body on confirm. The core rejects that; the old server accepted it.
  app.removeContentTypeParser('application/json');
  app.addContentTypeParser('application/json', { parseAs: 'string' }, (req, body, done) => { try { done(null, body ? JSON.parse(body) : {}); } catch (e) { e.statusCode = 400; done(e); } });
  const call = async (req, reply, method, url, payload, map = (d) => d, okStatus = 200) => {
    const headers = { 'content-type': 'application/json' };
    const t = token(req);
    if (t) headers.authorization = `Bearer ${t}`;
    // The legacy screen sends no idempotency key. One is made per request: it satisfies the contract but
    // gives the old screen no retry safety. A screen that wants it must send its own key to the action route.
    if (method !== 'GET') headers['idempotency-key'] = crypto.randomUUID();
    const res = await root_app.inject({ method, url, headers, payload: payload === undefined ? undefined : JSON.stringify(payload) });
    const body = res.json();
    if (res.statusCode >= 400 || body.ok === false) return reply.code(res.statusCode).send({ error: body.error?.message || 'Loi', code: body.error?.code, ref: body.meta?.requestId });
    return reply.code(okStatus).send(map(body.data));
  };
  const legacyUser = (u) => ({ id: Number(u.id), username: usernameOf(u.email), role: u.role });

  app.post('/api/login', async (req, reply) => {
    const { username, password } = req.body || {};
    const res = await root_app.inject({ method: 'POST', url: '/api/v1/auth/login', headers: { 'content-type': 'application/json' },
      payload: JSON.stringify({ tenantCode: TENANT_CODE, email: emailOf(String(username || '')), password: String(password || ''), refreshTransport: 'body' }) });
    const body = res.json();
    if (res.statusCode >= 400 || body.ok === false) return reply.code(401).send({ error: 'Sai ten dang nhap hoac mat khau' });
    reply.header('set-cookie', `sid=${body.data.accessToken}; Path=/; HttpOnly; SameSite=Lax`);
    return legacyUser(body.data.user);
  });
  // Sign-out goes to the core's core.auth.logout, which revokes the session on the server; then the cookie is cleared.
  app.post('/api/logout', async (req, reply) => {
    const t = token(req);
    if (!t) return reply.code(401).send({ error: 'Chua dang nhap' });
    const res = await root_app.inject({ method: 'POST', url: '/api/v1/auth/logout', headers: { 'content-type': 'application/json', authorization: `Bearer ${t}`, 'idempotency-key': crypto.randomUUID() }, payload: '{}' });
    const body = res.json();
    if (res.statusCode >= 400 || body.ok === false) return reply.code(res.statusCode).send({ error: body.error?.message || 'Loi', code: body.error?.code, ref: body.meta?.requestId });
    reply.header('set-cookie', 'sid=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0');
    return { ok: true };
  });
  app.get('/api/me',(req, reply) => call(req, reply, 'GET', '/api/v1/auth/me', undefined, (d) => legacyUser(d.user ?? d)));
  app.get('/api/products', (req, reply) => call(req, reply, 'GET', '/api/v1/orderdesk/products'));
  app.get('/api/customers', (req, reply) => call(req, reply, 'GET', '/api/v1/orderdesk/customers'));
  app.get('/api/orders', (req, reply) => call(req, reply, 'GET', '/api/v1/orderdesk/orders?q=' + encodeURIComponent(req.query.q || '')));
  app.post('/api/orders', (req, reply) => call(req, reply, 'POST', '/api/v1/orderdesk/orders', req.body || {}, undefined, 201));
  app.post('/api/orders/:id/confirm', (req, reply) => call(req, reply, 'POST', '/api/v1/orderdesk/orders/confirm', { id: Number(req.params.id) }));
  app.post('/api/orders/:id/cancel', (req, reply) => call(req, reply, 'POST', '/api/v1/orderdesk/orders/cancel', { id: Number(req.params.id), reason: String(req.body?.reason || '') }));
  app.get('/api/report/daily', (req, reply) => call(req, reply, 'GET', '/api/v1/orderdesk/report/daily'));

  const pub = path.join(root, 'public');
  const file = (req, reply) => {
    const rel = req.url.split('?')[0] === '/' ? 'index.html' : req.url.split('?')[0].slice(1);
    const abs = path.join(pub, rel);
    if (!abs.startsWith(pub) || !fs.existsSync(abs) || !fs.statSync(abs).isFile()) return reply.code(404).send('Not found');
    return reply.header('content-type', MIME[path.extname(abs)] || 'application/octet-stream').send(fs.readFileSync(abs));
  };
  for (const p of ['/', '/index.html', '/app.js', '/style.css']) app.get(p, file);
  });
}
