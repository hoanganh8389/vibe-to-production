// One-off, operator-run import of a legacy Order Desk SQLite file into the OpenSilk database.
//   node tools/import-legacy.mjs <legacy.sqlite>      (run with the migration role, on a COPY of the legacy file)
// Keeps every legacy id and order code, converts plain-text passwords with the core's own hasher,
// then reconciles counts, id sets and money totals. Any difference exits non-zero.
import { DatabaseSync } from 'node:sqlite';
import { sql } from '@bizcity/module-sdk';
import { db, closeDb } from '@bizcity/platform/db/client';
import { hashPassword } from '@bizcity/platform/core/security/password';
import { TENANT_CODE, emailOf } from '../access.mjs';

const file = process.argv[2];
if (!file) { console.error('usage: node tools/import-legacy.mjs <legacy.sqlite>'); process.exit(2); }
const old = new DatabaseSync(file, { readOnly: true });
const all = (q) => old.prepare(q).all();
const L = { users: all('SELECT * FROM users'), customers: all('SELECT * FROM customers'), products: all('SELECT * FROM products'), orders: all('SELECT * FROM orders'), lines: all('SELECT * FROM order_lines') };

const report = await db.transaction().execute(async (tx) => {
  const one = async (q) => (await q.execute(tx)).rows[0];
  let tenant = await one(sql`SELECT id FROM tenants WHERE code = ${TENANT_CODE}`);
  if (tenant) throw new Error(`tenant ${TENANT_CODE} already exists: import runs once, on an empty tenant`);
  tenant = await one(sql`INSERT INTO tenants (code, name) VALUES (${TENANT_CODE}, 'Order Desk') RETURNING id`);
  const t = tenant.id;
  for (const u of L.users) {
    await sql`INSERT INTO users (id, tenant_id, email, full_name, password_hash, role, password_set_at) OVERRIDING SYSTEM VALUE
      VALUES (${u.id}, ${t}, ${emailOf(u.username)}, ${u.username}, ${await hashPassword(u.password)}, ${u.role}, now())`.execute(tx);
  }
  for (const c of L.customers) await sql`INSERT INTO orderdesk_customers (id, tenant_id, name, phone) OVERRIDING SYSTEM VALUE VALUES (${c.id}, ${t}, ${c.name}, ${c.phone})`.execute(tx);
  for (const p of L.products) await sql`INSERT INTO orderdesk_products (id, tenant_id, sku, name, price) OVERRIDING SYSTEM VALUE VALUES (${p.id}, ${t}, ${p.sku}, ${p.name}, ${p.price})`.execute(tx);
  for (const o of L.orders) {
    await sql`INSERT INTO orderdesk_orders (id, tenant_id, code, customer_id, status, discount_pct, total, created_by, created_at, cancel_reason) OVERRIDING SYSTEM VALUE
      VALUES (${o.id}, ${t}, ${o.code}, ${o.customer_id}, ${o.status}, ${o.discount_pct}, ${o.total}, ${'user:' + o.created_by}, ${o.created_at}, ${o.cancel_reason})`.execute(tx);
  }
  for (const l of L.lines) await sql`INSERT INTO orderdesk_order_lines (id, tenant_id, order_id, product_id, qty, unit_price) OVERRIDING SYSTEM VALUE VALUES (${l.id}, ${t}, ${l.order_id}, ${l.product_id}, ${l.qty}, ${l.unit_price})`.execute(tx);
  for (const [table, col] of [['users', 'id'], ['orderdesk_customers', 'id'], ['orderdesk_products', 'id'], ['orderdesk_orders', 'id'], ['orderdesk_order_lines', 'id']]) {
    await sql`SELECT setval(pg_get_serial_sequence(${table}, ${col}), (SELECT COALESCE(MAX(id), 1) FROM ${sql.table(table)}))`.execute(tx);
  }
  // Reconciliation: legacy file versus what is now in the tenant.
  const checks = [];
  const cmp = (name, a, b) => checks.push({ name, legacy: a, imported: b, ok: String(a) === String(b) });
  const q = async (s) => (await s.execute(tx)).rows[0].v;
  cmp('users', L.users.length, await q(sql`SELECT COUNT(*)::int AS v FROM users WHERE tenant_id = ${t}`));
  cmp('customers', L.customers.length, await q(sql`SELECT COUNT(*)::int AS v FROM orderdesk_customers WHERE tenant_id = ${t}`));
  cmp('products', L.products.length, await q(sql`SELECT COUNT(*)::int AS v FROM orderdesk_products WHERE tenant_id = ${t}`));
  cmp('orders', L.orders.length, await q(sql`SELECT COUNT(*)::int AS v FROM orderdesk_orders WHERE tenant_id = ${t}`));
  cmp('order lines', L.lines.length, await q(sql`SELECT COUNT(*)::int AS v FROM orderdesk_order_lines WHERE tenant_id = ${t}`));
  cmp('order ids + codes', L.orders.map((o) => `${o.id}:${o.code}`).sort().join(','), await q(sql`SELECT string_agg(id || ':' || code, ',' ORDER BY id || ':' || code) AS v FROM orderdesk_orders WHERE tenant_id = ${t}`));
  cmp('sum of totals', L.orders.reduce((s, o) => s + o.total, 0), await q(sql`SELECT SUM(total)::bigint AS v FROM orderdesk_orders WHERE tenant_id = ${t}`));
  cmp('confirmed revenue', L.orders.filter((o) => o.status === 'confirmed').reduce((s, o) => s + o.total, 0), await q(sql`SELECT COALESCE(SUM(total), 0)::bigint AS v FROM orderdesk_orders WHERE tenant_id = ${t} AND status = 'confirmed'`));
  cmp('status counts', ['cancelled', 'confirmed', 'draft'].map((s) => `${s}=${L.orders.filter((o) => o.status === s).length}`).join(' '),
    await q(sql`SELECT string_agg(s || '=' || n, ' ' ORDER BY s) AS v FROM (SELECT x.s, (SELECT COUNT(*) FROM orderdesk_orders WHERE tenant_id = ${t} AND status = x.s) AS n FROM (VALUES ('cancelled'), ('confirmed'), ('draft')) AS x(s)) y`));
  cmp('line value', L.lines.reduce((s, l) => s + l.qty * l.unit_price, 0), await q(sql`SELECT SUM(qty * unit_price)::bigint AS v FROM orderdesk_order_lines WHERE tenant_id = ${t}`));
  if (checks.some((c) => !c.ok)) throw Object.assign(new Error('reconciliation failed: nothing was imported'), { checks });
  return checks;
}).catch((e) => { console.error(e.message); for (const c of e.checks || []) if (!c.ok) console.error(`  MISMATCH ${c.name}: legacy ${c.legacy} / imported ${c.imported}`); return null; });

if (report) { for (const c of report) console.log(`OK  ${c.name}: ${String(c.legacy).slice(0, 60)}`); console.log(`IMPORTED ${report.length} checks reconciled`); }
await closeDb();
process.exit(report ? 0 : 1);
