// Order Desk front-end. Plain DOM, no build step. This file is an ASSET the author wants to keep.
const $ = (s) => document.querySelector(s);
const money = (n) => Number(n || 0).toLocaleString('vi-VN') + ' đ';
const STATUS = { draft: 'Nháp', confirmed: 'Đã xác nhận', cancelled: 'Đã huỷ' };
let me = null;
let products = [];

async function api(method, url, body) {
  const res = await fetch(url, { method, headers: { 'content-type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Lỗi không rõ');
  return data;
}

function renderLines() {
  $('#lines').innerHTML = products.map((p) =>
    `<label class="line">${p.name} <span class="price">${money(p.price)}</span>
       <input type="number" min="0" value="0" data-product="${p.id}" data-price="${p.price}" aria-label="Số lượng ${p.name}"></label>`).join('');
  $('#lines').addEventListener('input', preview);
  $('#discount').addEventListener('input', preview);
}

function formLines() {
  return [...document.querySelectorAll('#lines input')]
    .map((i) => ({ product_id: Number(i.dataset.product), qty: Number(i.value), price: Number(i.dataset.price) }))
    .filter((l) => l.qty !== 0);
}

function preview() {
  const gross = formLines().reduce((s, l) => s + l.qty * l.price, 0);
  $('#preview').textContent = money(Math.round(gross * (100 - Number($('#discount').value || 0)) / 100));
}

async function loadOrders() {
  const rows = await api('GET', '/api/orders?q=' + encodeURIComponent($('#search').value));
  $('#orders tbody').innerHTML = rows.map((o) => {
    const actions = [];
    if (o.status === 'draft') actions.push(`<button data-act="confirm" data-id="${o.id}">Xác nhận</button>`);
    if (o.status === 'draft') actions.push(`<button class="ghost" data-act="cancel" data-id="${o.id}">Huỷ</button>`);
    // Only a manager may cancel an order that is already confirmed.
    if (o.status === 'confirmed' && me.role === 'manager') actions.push(`<button class="danger" data-act="cancel" data-id="${o.id}">Huỷ đơn</button>`);
    return `<tr data-code="${o.code}"><td>${o.code}</td><td>${o.customer_name}</td>
      <td><span class="pill ${o.status}">${STATUS[o.status]}</span></td>
      <td class="num">${o.discount_pct}%</td><td class="num">${money(o.total)}</td><td class="acts">${actions.join(' ')}</td></tr>`;
  }).join('');
}

async function loadReport() {
  const rows = await api('GET', '/api/report/daily');
  $('#report tbody').innerHTML = rows.map((r) => `<tr><td>${r.day}</td><td>${r.orders}</td><td class="num">${money(r.revenue)}</td></tr>`).join('');
}

async function enter(user) {
  me = user;
  $('#who').textContent = `${user.username} · ${user.role === 'manager' ? 'Quản lý' : 'Nhân viên'}`;
  $('#login').hidden = true;
  document.querySelector('.bar').hidden = false;
  $('#desk').hidden = false;
  products = await api('GET', '/api/products');
  const customers = await api('GET', '/api/customers');
  $('#customer').innerHTML = customers.map((c) => `<option value="${c.id}">${c.name}</option>`).join('');
  renderLines();
  await Promise.all([loadOrders(), loadReport()]);
}

$('#login-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const f = new FormData(e.target);
  try { await enter(await api('POST', '/api/login', { username: f.get('username'), password: f.get('password') })); }
  catch (err) { $('#login-error').textContent = err.message; }
});

// Sign-out ends the session on the server first, then clears the screen. If the server cannot be reached, say so: the session may still be open.
$('#logout').addEventListener('click', async () => {
  try { await api('POST', '/api/logout'); } catch (err) { alert('Chưa đăng xuất được: ' + err.message); return; }
  me = null;
  $('#desk').hidden = true;
  document.querySelector('.bar').hidden = true;
  $('#login-form').reset();
  $('#login-error').textContent = '';
  $('#login').hidden = false;
});

$('#order-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  $('#order-error').textContent = '';
  try {
    await api('POST', '/api/orders', {
      customer_id: Number($('#customer').value),
      discount_pct: Number($('#discount').value || 0),
      lines: formLines().map(({ product_id, qty }) => ({ product_id, qty })),
    });
    e.target.reset(); preview();
    await Promise.all([loadOrders(), loadReport()]);
  } catch (err) { $('#order-error').textContent = err.message; }
});

$('#orders').addEventListener('click', async (e) => {
  const b = e.target.closest('button[data-act]');
  if (!b) return;
  try {
    await api('POST', `/api/orders/${b.dataset.id}/${b.dataset.act}`, b.dataset.act === 'cancel' ? { reason: 'Huỷ từ màn hình' } : undefined);
    await Promise.all([loadOrders(), loadReport()]);
  } catch (err) { alert(err.message); }
});

$('#search').addEventListener('input', () => loadOrders());
api('GET', '/api/me').then(enter).catch(() => {});
