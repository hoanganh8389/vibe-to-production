// Order Desk as an OpenSilk module. Authentication, tenant isolation, transactions, audit evidence and
// idempotency come from the core; this file holds only the order book's own rules.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { defineModule, defineAction, z, sql, Errors } from '@bizcity/module-sdk';
import { computeTotal, DISCOUNT_NEEDS_MANAGER_ABOVE } from './rules.mjs';

const manifest = JSON.parse(readFileSync(new URL('./bizcity.module.json', import.meta.url), 'utf8'));
const row = z.record(z.string(), z.any());
const num = (v) => (v === null || v === undefined ? v : Number(v));
const rows = async (q, tx) => (await q.execute(tx)).rows;
const P = { read: 'orderdesk:order-read', write: 'orderdesk:order-write', cancelConfirmed: 'orderdesk:order-cancel-confirmed', bigDiscount: 'orderdesk:discount-above-limit' };

const orderOut = (o, lines) => ({ id: num(o.id), code: o.code, customer_id: num(o.customer_id), status: o.status, discount_pct: o.discount_pct, total: num(o.total),
  created_at: o.created_at, cancel_reason: o.cancel_reason, lines: lines.map((l) => ({ product_id: num(l.product_id), qty: l.qty, unit_price: num(l.unit_price) })) });

async function loadOrder(ctx, id) {
  const [o] = await rows(sql`SELECT * FROM orderdesk_orders WHERE id = ${id} FOR UPDATE`, ctx.data.tx);
  if (!o) throw Errors.notFound('Don hang');
  const lines = await rows(sql`SELECT * FROM orderdesk_order_lines WHERE order_id = ${id} ORDER BY id`, ctx.data.tx);
  return { o, lines };
}

const productList = defineAction({
  id: 'orderdesk.product.list', title: 'Products', permission: P.read, effect: 'read', idempotency: 'natural',
  input: z.object({}), output: z.array(row), expose: { http: { method: 'GET', path: '/api/v1/orderdesk/products' } },
  async handler(ctx) { return (await rows(sql`SELECT id, sku, name, price FROM orderdesk_products ORDER BY id`, ctx.data.tx)).map((p) => ({ ...p, id: num(p.id), price: num(p.price) })); },
});

const customerList = defineAction({
  id: 'orderdesk.customer.list', title: 'Customers', permission: P.read, effect: 'read', idempotency: 'natural',
  input: z.object({}), output: z.array(row), expose: { http: { method: 'GET', path: '/api/v1/orderdesk/customers' } },
  async handler(ctx) { return (await rows(sql`SELECT id, name, phone FROM orderdesk_customers ORDER BY id`, ctx.data.tx)).map((c) => ({ ...c, id: num(c.id) })); },
});

const orderList = defineAction({
  id: 'orderdesk.order.list', title: 'Orders', permission: P.read, effect: 'read', idempotency: 'natural',
  input: z.object({ q: z.string().max(100).optional() }), output: z.array(row), expose: { http: { method: 'GET', path: '/api/v1/orderdesk/orders' } },
  async handler(ctx, input) {
    const like = `%${input.q ?? ''}%`; // bound as a parameter by the sql tag
    const list = await rows(sql`SELECT o.*, c.name AS customer_name FROM orderdesk_orders o JOIN orderdesk_customers c ON c.id = o.customer_id
      WHERE o.code LIKE ${like} OR c.name LIKE ${like} ORDER BY o.id DESC`, ctx.data.tx);
    return list.map((o) => ({ ...orderOut(o, []), customer_name: o.customer_name }));
  },
});

const orderCreate = defineAction({
  id: 'orderdesk.order.create', title: 'Create order', permission: P.write, effect: 'write', idempotency: 'required', sideEffects: ['documents'],
  input: z.object({
    customer_id: z.number().int().positive(),
    discount_pct: z.number().int().min(0).max(100).default(0),
    lines: z.array(z.object({ product_id: z.number().int().positive(), qty: z.number().int().positive() })).min(1),
  }),
  output: row, expose: { http: { method: 'POST', path: '/api/v1/orderdesk/orders' } },
  async handler(ctx, input) {
    if (input.discount_pct > DISCOUNT_NEEDS_MANAGER_ABOVE && !ctx.can(P.bigDiscount)) throw Errors.forbidden('Giam gia tren 10% can quan ly duyet'); // BR-2
    const tx = ctx.data.tx;
    const [customer] = await rows(sql`SELECT id FROM orderdesk_customers WHERE id = ${input.customer_id}`, tx);
    if (!customer) throw Errors.validation('Khach hang khong ton tai');
    const lines = [];
    for (const l of input.lines) {
      const [p] = await rows(sql`SELECT id, price FROM orderdesk_products WHERE id = ${l.product_id}`, tx);
      if (!p) throw Errors.validation('San pham khong ton tai');
      lines.push({ product_id: num(p.id), qty: l.qty, unit_price: num(p.price) });
    }
    const total = computeTotal(lines, input.discount_pct); // BR-1
    const [{ n }] = await rows(sql`SELECT COUNT(*)::int AS n FROM orderdesk_orders`, tx);
    const code = 'DH-' + String(n + 1).padStart(4, '0'); // same numbering as the legacy app
    const [o] = await rows(sql`INSERT INTO orderdesk_orders (tenant_id, code, customer_id, status, discount_pct, total, created_by)
      VALUES (${ctx.tenant.id}, ${code}, ${input.customer_id}, 'draft', ${input.discount_pct}, ${total}, ${ctx.actor.id}) RETURNING *`, tx);
    for (const l of lines) {
      await sql`INSERT INTO orderdesk_order_lines (tenant_id, order_id, product_id, qty, unit_price) VALUES (${ctx.tenant.id}, ${o.id}, ${l.product_id}, ${l.qty}, ${l.unit_price})`.execute(tx);
    }
    return orderOut(o, lines);
  },
});

const orderConfirm = defineAction({
  id: 'orderdesk.order.confirm', title: 'Confirm order', permission: P.write, effect: 'write', idempotency: 'required', sideEffects: ['documents'],
  input: z.object({ id: z.number().int().positive() }), output: row, expose: { http: { method: 'POST', path: '/api/v1/orderdesk/orders/confirm' } },
  async handler(ctx, input) {
    const { o, lines } = await loadOrder(ctx, input.id);
    if (o.status !== 'draft') throw Errors.conflict('Chi xac nhan duoc don nhap'); // BR-3
    const [u] = await rows(sql`UPDATE orderdesk_orders SET status = 'confirmed' WHERE id = ${input.id} RETURNING *`, ctx.data.tx);
    return orderOut(u, lines);
  },
});

const orderCancel = defineAction({
  id: 'orderdesk.order.cancel', title: 'Cancel order', permission: P.write, effect: 'write', idempotency: 'required', sideEffects: ['documents'],
  input: z.object({ id: z.number().int().positive(), reason: z.string().max(500).default('') }), output: row,
  expose: { http: { method: 'POST', path: '/api/v1/orderdesk/orders/cancel' } },
  async handler(ctx, input) {
    const { o, lines } = await loadOrder(ctx, input.id);
    if (o.status === 'cancelled') throw Errors.conflict('Don da huy');
    if (o.status === 'confirmed' && !ctx.can(P.cancelConfirmed)) throw Errors.forbidden('Chi quan ly duoc huy don da xac nhan'); // BR-5
    const [u] = await rows(sql`UPDATE orderdesk_orders SET status = 'cancelled', cancel_reason = ${input.reason} WHERE id = ${input.id} RETURNING *`, ctx.data.tx);
    return orderOut(u, lines);
  },
});

const reportDaily = defineAction({
  id: 'orderdesk.report.daily', title: 'Daily revenue', permission: P.read, effect: 'read', idempotency: 'natural',
  input: z.object({}), output: z.array(row), expose: { http: { method: 'GET', path: '/api/v1/orderdesk/report/daily' } },
  async handler(ctx) { // BR-4
    return (await rows(sql`SELECT to_char(created_at AT TIME ZONE 'UTC', 'YYYY-MM-DD') AS day, COUNT(*)::int AS orders, SUM(total) AS revenue
      FROM orderdesk_orders WHERE status = 'confirmed' GROUP BY 1 ORDER BY 1`, ctx.data.tx)).map((r) => ({ ...r, revenue: num(r.revenue) }));
  },
});

export const PERMISSIONS = P;
export default { ...defineModule({ manifest, actions: [productList, customerList, orderList, orderCreate, orderConfirm, orderCancel, reportDaily] }), dir: fileURLToPath(new URL('.', import.meta.url)) };
