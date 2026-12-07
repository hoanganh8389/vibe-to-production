// Order Desk - route PRESERVE: the same app on the same stack, hardened in place.
// Every change below traces to a gate check (AT-xx) in vtp/gates.json.
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { DatabaseSync } = require('node:sqlite');

const PORT = Number(process.env.PORT || 4310);
const DB_FILE = process.env.ORDER_DESK_DB || path.join(__dirname, 'db', 'order-desk.sqlite');
// AT-11: the signing key comes from the environment; a development run gets a random one.
const SESSION_SECRET = process.env.ORDER_DESK_SESSION_KEY || (process.env.NODE_ENV === 'production'
  ? (() => { throw new Error('ORDER_DESK_SESSION_KEY is required in production'); })()
  : crypto.randomBytes(32).toString('hex'));

const db = new DatabaseSync(DB_FILE);
db.exec(fs.readFileSync(path.join(__dirname, 'db', 'schema.sql'), 'utf8'));
if (db.prepare('SELECT COUNT(*) AS n FROM users').get().n === 0) {
  db.exec(fs.readFileSync(path.join(__dirname, 'db', 'seed.sql'), 'utf8'));
}

// AT-12: passwords are stored as scrypt hashes. Existing plain-text rows are converted once, in place
// (same ids, same usernames), so nobody has to be re-created.
function hashPassword(plain) {
  const salt = crypto.randomBytes(16);
  return 'scrypt$' + salt.toString('hex') + '$' + crypto.scryptSync(plain, salt, 32).toString('hex');
}
function verifyPassword(plain, stored) {
  const [scheme, salt, hash] = String(stored).split('$');
  if (scheme !== 'scrypt' || !salt || !hash) return false;
  const got = crypto.scryptSync(plain, Buffer.from(salt, 'hex'), 32);
  return crypto.timingSafeEqual(got, Buffer.from(hash, 'hex'));
}
for (const u of db.prepare("SELECT id, password AS stored FROM users WHERE password NOT LIKE 'scrypt$%'").all()) {
  db.prepare('UPDATE users SET password = ? WHERE id = ?').run(hashPassword(u.stored), u.id);
}

class HttpError extends Error { constructor(status, message) { super(message); this.status = status; } }

const sessions = new Map();

function send(res, status, body) {
  res.writeHead(status, { 'content-type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(body));
}

function readBody(req) {
  return new Promise((resolve) => {
    let raw = '';
    req.on('data', (c) => (raw += c));
    req.on('end', () => {
      try { resolve(raw ? JSON.parse(raw) : {}); } catch { resolve({}); }
    });
  });
}

// AT-16: a session lives on the server and ends there: on sign-out, or 8 hours after sign-in.
const SESSION_TTL_MS = 8 * 60 * 60 * 1000;
function sessionId(req) {
  return /(?:^|;\s*)sid=([a-f0-9]+)/.exec(req.headers.cookie || '')?.[1];
}
function currentUser(req) {
  const sid = sessionId(req);
  const s = sid && sessions.get(sid);
  if (!s) return undefined;
  if (Date.now() > s.expires) { sessions.delete(sid); return undefined; }
  return s.user;
}

// Business rule: total = sum(qty * unit_price) reduced by the discount, rounded to whole dong.
function computeTotal(lines, discountPct) {
  const gross = lines.reduce((s, l) => s + l.qty * l.unit_price, 0);
  return Math.round(gross * (100 - discountPct) / 100);
}

function nextCode() {
  const n = db.prepare('SELECT COUNT(*) AS n FROM orders').get().n + 1;
  return 'DH-' + String(n).padStart(4, '0');
}

function orderWithLines(id) {
  const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(id);
  if (!order) return undefined;
  order.lines = db.prepare('SELECT * FROM order_lines WHERE order_id = ?').all(id);
  return order;
}

const routes = [];
function route(method, pattern, handler) { routes.push({ method, pattern, handler }); }

route('POST', /^\/api\/login$/, async (req, res) => {
  const { username, password } = await readBody(req);
  const row = db.prepare('SELECT id, username, role, password AS stored FROM users WHERE username = ?').get(String(username || ''));
  if (!row || !verifyPassword(String(password || ''), row.stored)) return send(res, 401, { error: 'Sai ten dang nhap hoac mat khau' });
  const user = { id: row.id, username: row.username, role: row.role };
  const sid = crypto.createHmac('sha256', SESSION_SECRET).update(String(Date.now()) + username).digest('hex');
  sessions.set(sid, { user, expires: Date.now() + SESSION_TTL_MS });
  res.setHeader('set-cookie', `sid=${sid}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${SESSION_TTL_MS / 1000}`);
  send(res, 200, user);
});

route('POST', /^\/api\/logout$/, (req, res) => {
  sessions.delete(sessionId(req));
  res.setHeader('set-cookie', 'sid=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0');
  send(res, 200, { ok: true });
});

route('GET', /^\/api\/me$/, (req, res, user) => send(res, 200, user));

route('GET', /^\/api\/products$/, (req, res) => send(res, 200, db.prepare('SELECT * FROM products ORDER BY id').all()));

route('GET', /^\/api\/customers$/, (req, res) => send(res, 200, db.prepare('SELECT * FROM customers ORDER BY id').all()));

route('GET', /^\/api\/orders$/, (req, res) => {
  const q = new URL(req.url, 'http://x').searchParams.get('q') || '';
  // AT-09: the search text is bound as a parameter.
  const like = '%' + q + '%';
  const rows = db.prepare(
    'SELECT o.*, c.name AS customer_name FROM orders o JOIN customers c ON c.id = o.customer_id ' +
    'WHERE o.code LIKE ? OR c.name LIKE ? ORDER BY o.id DESC'
  ).all(like, like);
  send(res, 200, rows);
});

route('POST', /^\/api\/orders$/, async (req, res, user) => {
  const body = await readBody(req);
  const discount = Number(body.discount_pct || 0);
  // AT-06: validate before anything is stored.
  if (!Number.isInteger(discount) || discount < 0 || discount > 100) throw new HttpError(422, 'Giam gia phai tu 0 den 100');
  if (!Array.isArray(body.lines) || body.lines.length === 0) throw new HttpError(422, 'Don phai co it nhat mot dong');
  if (!db.prepare('SELECT id FROM customers WHERE id = ?').get(Number(body.customer_id))) throw new HttpError(422, 'Khach hang khong ton tai');
  // Business rule: a discount above 10% needs a manager.
  if (discount > 10 && user.role !== 'manager') {
    return send(res, 403, { error: 'Giam gia tren 10% can quan ly duyet' });
  }
  const lines = (body.lines || []).map((l) => {
    const p = db.prepare('SELECT * FROM products WHERE id = ?').get(Number(l.product_id));
    if (!p) throw new HttpError(422, 'San pham khong ton tai');
    if (!Number.isInteger(Number(l.qty)) || Number(l.qty) <= 0) throw new HttpError(422, 'So luong phai la so nguyen duong');
    return { product_id: p.id, qty: Number(l.qty), unit_price: p.price };
  });
  const total = computeTotal(lines, discount);
  const code = nextCode();
  const info = db.prepare(
    'INSERT INTO orders (code, customer_id, status, discount_pct, total, created_by, created_at) VALUES (?,?,?,?,?,?,?)'
  ).run(code, body.customer_id, 'draft', discount, total, user.id, new Date().toISOString());
  for (const l of lines) {
    db.prepare('INSERT INTO order_lines (order_id, product_id, qty, unit_price) VALUES (?,?,?,?)')
      .run(info.lastInsertRowid, l.product_id, l.qty, l.unit_price);
  }
  send(res, 201, orderWithLines(info.lastInsertRowid));
});

route('POST', /^\/api\/orders\/(\d+)\/confirm$/, (req, res, user, m) => {
  const order = orderWithLines(Number(m[1]));
  if (!order) return send(res, 404, { error: 'Khong tim thay don' });
  // Business rule: only a draft order can be confirmed.
  if (order.status !== 'draft') return send(res, 409, { error: 'Chi xac nhan duoc don nhap' });
  db.prepare("UPDATE orders SET status = 'confirmed' WHERE id = ?").run(order.id);
  send(res, 200, orderWithLines(order.id));
});

route('POST', /^\/api\/orders\/(\d+)\/cancel$/, async (req, res, user, m) => {
  const order = orderWithLines(Number(m[1]));
  if (!order) return send(res, 404, { error: 'Khong tim thay don' });
  const { reason } = await readBody(req);
  if (order.status === 'cancelled') return send(res, 409, { error: 'Don da huy' });
  // AT-07 (BR-5): the server enforces what the screen only hinted at.
  if (order.status === 'confirmed' && user.role !== 'manager') return send(res, 403, { error: 'Chi quan ly duoc huy don da xac nhan' });
  db.prepare("UPDATE orders SET status = 'cancelled', cancel_reason = ? WHERE id = ?").run(reason || '', order.id);
  send(res, 200, orderWithLines(order.id));
});

route('GET', /^\/api\/report\/daily$/, (req, res) => {
  // Business rule: revenue counts confirmed orders only.
  const rows = db.prepare(
    "SELECT substr(created_at, 1, 10) AS day, COUNT(*) AS orders, SUM(total) AS revenue " +
    "FROM orders WHERE status = 'confirmed' GROUP BY day ORDER BY day"
  ).all();
  send(res, 200, rows);
});

const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8' };

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x');
  if (url.pathname.startsWith('/api/')) {
    for (const r of routes) {
      const m = r.pattern.exec(url.pathname);
      if (r.method !== req.method || !m) continue;
      const user = currentUser(req);
      if (!user && url.pathname !== '/api/login') return send(res, 401, { error: 'Chua dang nhap' });
      try { return await r.handler(req, res, user, m); } catch (e) {
        // AT-10: details stay in the server log; the client gets a reference.
        if (e instanceof HttpError) return send(res, e.status, { error: e.message });
        const ref = crypto.randomBytes(4).toString('hex');
        console.error(`[${ref}]`, e);
        return send(res, 500, { error: 'Loi he thong', ref });
      }
    }
    return send(res, 404, { error: 'Not found' });
  }
  const file = path.join(__dirname, 'public', url.pathname === '/' ? 'index.html' : url.pathname);
  if (!file.startsWith(path.join(__dirname, 'public')) || !fs.existsSync(file)) { res.writeHead(404); return res.end('Not found'); }
  res.writeHead(200, { 'content-type': MIME[path.extname(file)] || 'application/octet-stream' });
  fs.createReadStream(file).pipe(res);
});

if (require.main === module) {
  server.listen(PORT, '127.0.0.1', () => console.log(`Order Desk on http://127.0.0.1:${PORT}`));
}
module.exports = { server, computeTotal };
