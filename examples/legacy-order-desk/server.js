// Order Desk - a small "vibe coded" order book. SYNTHETIC FIXTURE for vibe-to-production.
// It works, has a UI its author likes, and carries the usual defects of an app that
// was never hardened. The defects are listed in FIXTURE-DEFECTS.md (the answer key);
// the audit tooling must find them without reading that file.
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { DatabaseSync } = require('node:sqlite');

const PORT = Number(process.env.PORT || 4310);
const DB_FILE = process.env.ORDER_DESK_DB || path.join(__dirname, 'db', 'order-desk.sqlite');
const SESSION_SECRET = 'sk_live_orderdesk_9f8a7b6c5d4e3f2a1b0c';

const db = new DatabaseSync(DB_FILE);
db.exec(fs.readFileSync(path.join(__dirname, 'db', 'schema.sql'), 'utf8'));
if (db.prepare('SELECT COUNT(*) AS n FROM users').get().n === 0) {
  db.exec(fs.readFileSync(path.join(__dirname, 'db', 'seed.sql'), 'utf8'));
}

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

function currentUser(req) {
  const m = /sid=([a-f0-9]+)/.exec(req.headers.cookie || '');
  return m ? sessions.get(m[1]) : undefined;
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
  const user = db.prepare('SELECT id, username, role FROM users WHERE username = ? AND password = ?').get(username, password);
  if (!user) return send(res, 401, { error: 'Sai ten dang nhap hoac mat khau' });
  const sid = crypto.createHmac('sha256', SESSION_SECRET).update(String(Date.now()) + username).digest('hex');
  sessions.set(sid, user);
  res.setHeader('set-cookie', `sid=${sid}; Path=/`);
  send(res, 200, user);
});

route('GET', /^\/api\/me$/, (req, res, user) => send(res, 200, user));

route('GET', /^\/api\/products$/, (req, res) => send(res, 200, db.prepare('SELECT * FROM products ORDER BY id').all()));

route('GET', /^\/api\/customers$/, (req, res) => send(res, 200, db.prepare('SELECT * FROM customers ORDER BY id').all()));

route('GET', /^\/api\/orders$/, (req, res) => {
  const q = new URL(req.url, 'http://x').searchParams.get('q') || '';
  const rows = db.prepare(
    "SELECT o.*, c.name AS customer_name FROM orders o JOIN customers c ON c.id = o.customer_id " +
    "WHERE o.code LIKE '%" + q + "%' OR c.name LIKE '%" + q + "%' ORDER BY o.id DESC"
  ).all();
  send(res, 200, rows);
});

route('POST', /^\/api\/orders$/, async (req, res, user) => {
  const body = await readBody(req);
  const discount = Number(body.discount_pct || 0);
  // Business rule: a discount above 10% needs a manager.
  if (discount > 10 && user.role !== 'manager') {
    return send(res, 403, { error: 'Giam gia tren 10% can quan ly duyet' });
  }
  const lines = (body.lines || []).map((l) => {
    const p = db.prepare('SELECT * FROM products WHERE id = ?').get(l.product_id);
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
  // The screen only shows the cancel button on a confirmed order to a manager.
  if (order.status === 'cancelled') return send(res, 409, { error: 'Don da huy' });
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
      try { return await r.handler(req, res, user, m); } catch (e) { return send(res, 500, { error: String(e.stack) }); }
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
