import express from 'express';
import { randomUUID, randomBytes, createHash } from 'node:crypto';
import { createClient } from '@supabase/supabase-js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '12mb' }));

const required = ['SUPABASE_URL', 'SUPABASE_SERVICE_ROLE_KEY', 'JWT_SECRET', 'ADMIN_EMAIL', 'ADMIN_PASSWORD'];
const missing = required.filter(k => !String(process.env[k] || '').trim());

const cleanUrl = raw =>
  String(raw || '')
    .trim()
    .replace(/\/rest\/v1\/?$/i, '')
    .replace(/\/+$/, '');

const supabaseUrl = cleanUrl(process.env.SUPABASE_URL);
const supabaseKey = String(process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
const jwtSecret = String(process.env.JWT_SECRET || '').trim();
const adminEmail = String(process.env.ADMIN_EMAIL || '').trim().toLowerCase();
const adminPassword = String(process.env.ADMIN_PASSWORD || '');

const db = missing.length
  ? null
  : createClient(supabaseUrl, supabaseKey, { auth: { persistSession: false } });

const fail = (res, status, message) => res.status(status).json({ error: message });

const safeUser = u => ({
  id: u.id,
  name: u.data?.name || '',
  phone: u.phone,
  email: u.email,
  address: u.data?.address || '',
  createdAt: u.created_at
});

const sign = payload => jwt.sign(payload, jwtSecret, { expiresIn: '7d' });
const hashToken = t => createHash('sha256').update(t).digest('hex');

const auth = (req, res, next) => {
  try {
    const t = (req.headers.authorization || '').replace(/^Bearer\s+/i, '').trim();
    if (!t) return fail(res, 401, 'Please log in.');
    req.auth = jwt.verify(t, jwtSecret);
    next();
  } catch {
    return fail(res, 401, 'Your session expired. Please log in again.');
  }
};

const admin = (req, res, next) =>
  auth(req, res, () => (req.auth.role === 'admin' ? next() : fail(res, 403, 'Admin access required.')));

const defaultSettings = {
  payments: [{ id: 'cod', label: 'Cash on Delivery', enabled: true }],
  shipping: {
    defaultFee: 60,
    freeFrom: 2000,
    areas: { Cairo: 60, Giza: 70, Alexandria: 90, Other: 100 }
  },
  discounts: []
};

async function getSettings() {
  const { data, error } = await db.from('rs_settings').select('value').eq('key', 'store').maybeSingle();
  if (error) throw error;
  return {
    ...defaultSettings,
    ...(data?.value || {}),
    shipping: {
      ...defaultSettings.shipping,
      ...(data?.value?.shipping || {}),
      areas: {
        ...defaultSettings.shipping.areas,
        ...(data?.value?.shipping?.areas || {})
      }
    }
  };
}

async function sendEmail(to, subject, html) {
  if (!process.env.RESEND_API_KEY || !process.env.STORE_FROM_EMAIL) return false;
  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      from: String(process.env.STORE_FROM_EMAIL).trim(),
      to: [to],
      subject,
      html
    })
  });
  if (!r.ok) console.error('Email provider error:', await r.text());
  return r.ok;
}

async function restoreOrderStock(items = []) {
  for (const it of items) {
    if (!it?.id || !it?.colorName || !it?.size || !Number.isInteger(it.qty) || it.qty < 1) continue;
    const { data: row, error } = await db.from('rs_products').select('data').eq('id', String(it.id)).maybeSingle();
    if (error || !row?.data) continue;
    const prod = { ...row.data };
    const key = `${String(it.colorName).trim()}::${String(it.size).trim().toUpperCase()}`;
    const currentStock = Number(prod.inventory?.[key]);
    if (Number.isInteger(currentStock)) {
      prod.inventory = { ...(prod.inventory || {}), [key]: currentStock + it.qty };
      await db
        .from('rs_products')
        .update({ data: prod, updated_at: new Date().toISOString() })
        .eq('id', String(it.id));
    }
  }
}

app.get('/api/health', (_req, res) =>
  res.json({
    ok: true,
    configured: !missing.length,
    missing,
    emailConfigured: !!(process.env.RESEND_API_KEY && process.env.STORE_FROM_EMAIL)
  })
);

app.use('/api', (_req, res, next) =>
  missing.length ? fail(res, 503, `Backend setup incomplete: ${missing.join(', ')}`) : next()
);

app.post('/api/seed', async (req, res) => {
  const list = req.body?.products;
  if (!Array.isArray(list) || list.length > 100) return fail(res, 400, 'Invalid seed catalog.');
  const c = await db.from('rs_products').select('id', { count: 'exact', head: true });
  if (c.error) {
    console.error('Seed check error:', c.error.message);
    return fail(res, 500, 'Could not initialize catalog.');
  }
  if ((c.count || 0) > 0) return res.json({ ok: true, skipped: true });

  const rows = list
    .filter(p => p?.id && p?.title)
    .map(p => {
      const colors = Array.isArray(p.colors)
        ? p.colors.map(col => ({ ...col, name: String(col.name || '').trim() }))
        : [];
      const sizes = Array.isArray(p.sizes)
        ? p.sizes.map(sz => String(sz || '').trim().toUpperCase()).filter(Boolean)
        : ['S', 'M', 'L', 'XL'];

      const inventory =
        p.inventory && typeof p.inventory === 'object' && !Array.isArray(p.inventory)
          ? { ...p.inventory }
          : Object.fromEntries(colors.flatMap(col => sizes.map(sz => [`${col.name}::${sz}`, 999])));

      const product = {
        ...p,
        colors,
        sizes,
        inventory
      };
      return { id: String(product.id), data: product, updated_at: new Date().toISOString() };
    });

  if (!rows.length) return res.json({ ok: true, skipped: true });

  const { error } = await db.from('rs_products').insert(rows);
  if (error) {
    console.error('Seed insert error:', error.message);
    return fail(res, 500, 'Could not initialize catalog.');
  }
  res.json({ ok: true });
});

app.get('/api/products', async (_req, res) => {
  const { data, error } = await db.from('rs_products').select('data').order('updated_at', { ascending: false });
  if (error) {
    console.error('Load products error:', error.message);
    return fail(res, 500, `Could not load products: ${error.message}`);
  }
  res.json((data || []).map(x => x.data));
});

app.get('/api/settings', async (_req, res) => {
  try {
    const s = await getSettings();
    res.json({
      payments: s.payments,
      shipping: s.shipping,
      discounts: (s.discounts || [])
        .filter(d => d.active)
        .map(({ code, type, value, minSubtotal }) => ({ code, type, value, minSubtotal }))
    });
  } catch (err) {
    console.error('Load settings error:', err.message);
    return fail(res, 500, 'Could not load settings.');
  }
});

app.post('/api/auth/register', async (req, res) => {
  const { name, phone, email, password, address = '' } = req.body || {};
  if (
    typeof name !== 'string' ||
    name.trim().length < 3 ||
    !/^01\d{9}$/.test(String(phone || '').trim()) ||
    !/^\S+@\S+\.\S+$/.test(String(email || '').trim()) ||
    typeof password !== 'string' ||
    password.length < 8 ||
    !/[A-Za-z]/.test(password) ||
    !/\d/.test(password)
  ) {
    return fail(
      res,
      400,
      'Check your name, email, Egyptian phone number and password (8+ characters with letters and numbers).'
    );
  }

  const cleanEmail = email.trim().toLowerCase();
  const cleanPhone = phone.trim();
  const [e, p] = await Promise.all([
    db.from('rs_customers').select('id').eq('email', cleanEmail).maybeSingle(),
    db.from('rs_customers').select('id').eq('phone', cleanPhone).maybeSingle()
  ]);
  if (e.error || p.error) return fail(res, 500, 'Could not check account details.');
  if (e.data || p.data) return fail(res, 409, 'This email or phone number is already registered.');

  const id = `u-${randomUUID()}`;
  const row = {
    id,
    email: cleanEmail,
    phone: cleanPhone,
    password_hash: await bcrypt.hash(password, 12),
    data: { name: name.trim(), address: String(address).trim() }
  };
  const { data: created, error } = await db.from('rs_customers').insert(row).select().single();
  if (error) return fail(res, 500, 'Account could not be created.');
  res.json({ token: sign({ sub: id, role: 'customer' }), user: safeUser(created) });
});

app.post('/api/auth/login', async (req, res) => {
  const idf = String(req.body?.identifier || '').trim().toLowerCase();
  const password = String(req.body?.password || '');
  const q = idf.includes('@')
    ? await db.from('rs_customers').select().eq('email', idf).maybeSingle()
    : await db.from('rs_customers').select().eq('phone', idf).maybeSingle();
  if (q.error || !q.data || !(await bcrypt.compare(password, q.data.password_hash))) {
    return fail(res, 401, 'Wrong email/phone or password.');
  }
  res.json({ token: sign({ sub: q.data.id, role: 'customer' }), user: safeUser(q.data) });
});

app.post('/api/auth/admin-login', (req, res) => {
  const email = String(req.body?.email || '').trim().toLowerCase();
  const password = String(req.body?.password || '');
  if (email !== adminEmail || password !== adminPassword) {
    return fail(res, 401, 'Invalid admin credentials.');
  }
  res.json({
    token: sign({ sub: 'rap-scene-admin', role: 'admin' }),
    user: { id: 'rap-scene-admin', name: 'Administrator', email, role: 'admin' }
  });
});

app.get('/api/auth/me', auth, async (req, res) => {
  if (req.auth.role === 'admin') {
    return res.json({ id: 'rap-scene-admin', name: 'Administrator', email: adminEmail, role: 'admin' });
  }
  const { data, error } = await db.from('rs_customers').select().eq('id', req.auth.sub).maybeSingle();
  if (error || !data) return fail(res, 401, 'Account not found.');
  res.json(safeUser(data));
});

app.post('/api/auth/forgot-password', async (req, res) => {
  const email = String(req.body?.email || '').trim().toLowerCase();
  if (!/^\S+@\S+\.\S+$/.test(email)) return fail(res, 400, 'Enter a valid email address.');
  const { data: user } = await db.from('rs_customers').select('id,email').eq('email', email).maybeSingle();
  if (user) {
    if (!process.env.RESEND_API_KEY || !process.env.STORE_FROM_EMAIL || !process.env.STORE_PUBLIC_URL) {
      return fail(res, 503, 'Password reset email is not configured yet. Please contact the store.');
    }
    const token = randomBytes(32).toString('hex');
    const expires = new Date(Date.now() + 30 * 60 * 1000).toISOString();
    const { error } = await db
      .from('rs_password_resets')
      .insert({ customer_id: user.id, token_hash: hashToken(token), expires_at: expires });
    if (error) return fail(res, 500, 'Could not create password reset.');
    const baseUrl = String(process.env.STORE_PUBLIC_URL).trim().replace(/\/$/, '');
    const link = `${baseUrl}/reset-password.html?token=${token}`;
    await sendEmail(
      email,
      'Reset your Rap Scene password',
      `<p>Use this secure link within 30 minutes to reset your password:</p><p><a href="${link}">Reset password</a></p><p>If you did not request this, ignore this email.</p>`
    );
  }
  res.json({ ok: true, message: 'If this email is registered, a reset link will be sent.' });
});

app.post('/api/auth/reset-password', async (req, res) => {
  const token = String(req.body?.token || '').trim();
  const password = req.body?.password;
  if (
    token.length !== 64 ||
    typeof password !== 'string' ||
    password.length < 8 ||
    !/[A-Za-z]/.test(password) ||
    !/\d/.test(password)
  ) {
    return fail(res, 400, 'Use a valid reset link and a password with 8+ characters, letters and numbers.');
  }
  const { data: r, error } = await db
    .from('rs_password_resets')
    .select()
    .eq('token_hash', hashToken(token))
    .is('used_at', null)
    .gt('expires_at', new Date().toISOString())
    .maybeSingle();
  if (error || !r) return fail(res, 400, 'This reset link is invalid or expired. Request a new one.');
  const { error: updateError } = await db
    .from('rs_customers')
    .update({ password_hash: await bcrypt.hash(password, 12) })
    .eq('id', r.customer_id);
  if (updateError) return fail(res, 500, 'Could not update password.');
  await db.from('rs_password_resets').update({ used_at: new Date().toISOString() }).eq('id', r.id);
  res.json({ ok: true });
});

app.post('/api/orders', auth, async (req, res) => {
  if (req.auth.role !== 'customer') return fail(res, 403, 'Customer account required.');
  const { name, phone, address, paymentId, items, shippingArea = 'Other', discountCode = '' } = req.body || {};
  const cleanPhone = String(phone || '').trim();
  if (
    !name ||
    !/^01\d{9}$/.test(cleanPhone) ||
    String(address || '').trim().length < 8 ||
    !Array.isArray(items) ||
    !items.length ||
    items.length > 30
  ) {
    return fail(res, 400, 'Order details are incomplete.');
  }

  const { data: customer } = await db.from('rs_customers').select().eq('id', req.auth.sub).maybeSingle();
  if (!customer) return fail(res, 401, 'Account not found.');

  let settings;
  try {
    settings = await getSettings();
  } catch {
    return fail(res, 500, 'Could not load store settings.');
  }

  const payment = (settings.payments || []).find(p => p.id === paymentId && p.enabled);
  if (!payment) return fail(res, 400, 'Selected payment method is unavailable.');

  const { data: rows, error: pe } = await db.from('rs_products').select('id,data');
  if (pe) return fail(res, 500, 'Could not load products.');
  const catalog = new Map((rows || []).map(x => [x.id, x.data]));

  let subtotal = 0;
  const verified = [];
  for (const it of items) {
    const p = catalog.get(String(it.id));
    if (!p || !Number.isInteger(it.qty) || it.qty < 1 || it.qty > 20) {
      return fail(res, 400, 'An item in your bag is invalid.');
    }
    const cleanColor = String(it.colorName || '').trim();
    const cleanSize = String(it.size || '').trim().toUpperCase();
    const c = (p.colors || []).find(x => String(x.name || '').trim() === cleanColor);
    if (!c || !(p.sizes || []).includes(cleanSize)) {
      return fail(res, 400, 'A selected color or size is unavailable.');
    }
    const key = `${cleanColor}::${cleanSize}`;
    const stock = p.inventory?.[key];
    if (!Number.isInteger(stock)) {
      return fail(res, 409, `Stock is not configured for ${p.title} (${c.name}, ${cleanSize}). Set its quantity in Admin first.`);
    }
    if (stock < it.qty) {
      return fail(res, 409, `Not enough stock for ${p.title} (${c.name}, ${cleanSize}). Available: ${stock}.`);
    }
    subtotal += Number(p.price) * it.qty;
    verified.push({
      id: p.id,
      title: p.title,
      price: Number(p.price),
      qty: it.qty,
      colorName: cleanColor,
      size: cleanSize,
      img: c.img || p.image,
      inventoryKey: key
    });
  }

  const shipping = settings.shipping || defaultSettings.shipping;
  const area = String(shippingArea);
  const shippingFee =
    subtotal >= Number(shipping.freeFrom || 0) && Number(shipping.freeFrom) > 0
      ? 0
      : Number(shipping.areas?.[area] ?? shipping.defaultFee ?? 0);

  let discount = 0;
  let discountMeta = null;
  const code = String(discountCode).trim().toUpperCase();
  if (code) {
    const d = (settings.discounts || []).find(x => x.active && String(x.code).toUpperCase() === code);
    if (!d) return fail(res, 400, 'Discount code is invalid or inactive.');
    if (subtotal < Number(d.minSubtotal || 0)) {
      return fail(res, 400, `Minimum subtotal for this code is ${d.minSubtotal} EGP.`);
    }
    discount =
      d.type === 'percent' ? Math.min(subtotal, (subtotal * Number(d.value)) / 100) : Math.min(subtotal, Number(d.value));
    discountMeta = { code: d.code, amount: Math.round(discount * 100) / 100 };
  }

  const total = Math.max(0, Math.round((subtotal + shippingFee - discount) * 100) / 100);
  const orderCode = `#RS-${randomUUID().slice(0, 8).toUpperCase()}`;
  const order = {
    code: orderCode,
    userId: customer.id,
    email: customer.email,
    name: String(name).trim(),
    phone: cleanPhone,
    address: String(address).trim(),
    payment: payment.label,
    paymentId,
    items: verified.map(({ inventoryKey, ...x }) => x),
    subtotal,
    shippingArea,
    shippingFee,
    discount: discountMeta,
    total,
    status: 'new',
    at: new Date().toISOString()
  };

  const { error } = await db.rpc('rs_create_order', {
    p_code: orderCode,
    p_user_id: customer.id,
    p_order: order,
    p_lines: verified.map(({ id, inventoryKey, qty }) => ({ id, inventoryKey, qty }))
  });

  if (error) {
    console.error('Atomic checkout failed:', error.message);
    return fail(
      res,
      409,
      error.message?.includes('Insufficient stock')
        ? 'Some selected items just went out of stock. Please refresh your bag.'
        : 'Could not save your order. Please try again.'
    );
  }

  await db
    .from('rs_customers')
    .update({ phone: cleanPhone, data: { ...customer.data, name: String(name).trim(), address: String(address).trim() } })
    .eq('id', customer.id);

  sendEmail(
    customer.email,
    `Rap Scene order received ${orderCode}`,
    `<h2>Thank you for your order</h2><p>Order: ${orderCode}</p><p>Subtotal: ${subtotal} EGP · Shipping: ${shippingFee} EGP · Discount: ${discount} EGP</p><p>Total: ${total} EGP</p>`
  ).catch(() => {});

  if (adminEmail) {
    sendEmail(
      adminEmail,
      `New Rap Scene order ${orderCode}`,
      `<p>${String(name).trim()} · ${cleanPhone}</p><p>${String(address).trim()}</p><p>Total: ${total} EGP</p>`
    ).catch(() => {});
  }

  res.status(201).json(order);
});

app.get('/api/admin/products', admin, async (_req, res) => {
  const { data, error } = await db.from('rs_products').select('data').order('updated_at', { ascending: false });
  if (error) return fail(res, 500, `Could not load products: ${error.message}`);
  res.json((data || []).map(x => x.data));
});

app.put('/api/admin/products', admin, async (req, res) => {
  const list = req.body?.products;
  if (!Array.isArray(list) || list.length > 200) return fail(res, 400, 'Invalid product list.');

  const upsertRows = [];
  for (const raw of list) {
    const p = { ...raw };
    if (
      !p.id ||
      !p.title ||
      !(Number(p.price) > 0) ||
      !Array.isArray(p.sizes) ||
      !p.sizes.length ||
      !Array.isArray(p.colors) ||
      !p.colors.length
    ) {
      return fail(res, 400, 'A product is missing required fields.');
    }
    p.colors = p.colors.map(c => ({ ...c, name: String(c.name || '').trim() }));
    p.sizes = p.sizes.map(s => String(s || '').trim().toUpperCase()).filter(Boolean);
    p.inventory = p.inventory && typeof p.inventory === 'object' && !Array.isArray(p.inventory) ? { ...p.inventory } : {};

    for (const c of p.colors) {
      for (const size of p.sizes) {
        const k = `${c.name}::${size}`;
        if (p.inventory[k] === undefined) p.inventory[k] = 0;
        const val = Number(p.inventory[k]);
        if (!Number.isInteger(val) || val < 0) return fail(res, 400, `Invalid stock for ${k}.`);
        p.inventory[k] = val;
      }
    }

    upsertRows.push({
      id: String(p.id),
      data: p,
      updated_at: new Date().toISOString()
    });
  }

  if (upsertRows.length) {
    const { error } = await db.from('rs_products').upsert(upsertRows);
    if (error) return fail(res, 500, 'Could not save products.');
  }

  const { data: existing, error: fetchErr } = await db.from('rs_products').select('id');
  if (fetchErr) return fail(res, 500, 'Could not sync removed products.');
  const keepIds = new Set(upsertRows.map(r => r.id));
  const toDelete = (existing || []).map(r => r.id).filter(id => !keepIds.has(id));
  if (toDelete.length) {
    const { error: delErr } = await db.from('rs_products').delete().in('id', toDelete);
    if (delErr) return fail(res, 500, 'Could not remove deleted products.');
  }

  res.json({ ok: true });
});

app.get('/api/admin/orders', admin, async (_req, res) => {
  const { data, error } = await db.from('rs_orders').select('data').order('created_at', { ascending: false });
  if (error) return fail(res, 500, 'Could not load orders.');
  res.json((data || []).map(x => x.data));
});

app.patch('/api/admin/orders/:code', admin, async (req, res) => {
  const { data, error } = await db.from('rs_orders').select('data').eq('code', req.params.code).maybeSingle();
  if (error || !data) return fail(res, 404, 'Order not found.');

  const allowed = ['new', 'confirmed', 'shipped', 'delivered', 'cancelled'];
  if (req.body?.status && !allowed.includes(req.body.status)) {
    return fail(res, 400, 'Invalid order status.');
  }

  const prevStatus = data.data?.status;
  const nextStatus = req.body?.status ?? prevStatus;
  const next = { ...data.data, ...req.body, code: req.params.code };

  if (prevStatus !== 'cancelled' && nextStatus === 'cancelled' && !next.stockRestored) {
    await restoreOrderStock(next.items || []);
    next.stockRestored = true;
  }

  const saved = await db.from('rs_orders').update({ data: next }).eq('code', req.params.code);
  if (saved.error) return fail(res, 500, 'Could not update order.');
  res.json(next);
});

app.delete('/api/admin/orders/:code', admin, async (req, res) => {
  const { data } = await db.from('rs_orders').select('data').eq('code', req.params.code).maybeSingle();
  if (data?.data && data.data.status !== 'cancelled' && !data.data.stockRestored) {
    await restoreOrderStock(data.data.items || []);
  }
  const { error } = await db.from('rs_orders').delete().eq('code', req.params.code);
  if (error) return fail(res, 500, 'Could not delete order.');
  res.json({ ok: true });
});

app.get('/api/admin/customers', admin, async (_req, res) => {
  const { data, error } = await db
    .from('rs_customers')
    .select('id,email,phone,data,created_at')
    .order('created_at', { ascending: false });
  if (error) return fail(res, 500, 'Could not load customers.');
  res.json((data || []).map(safeUser));
});

app.put('/api/admin/settings', admin, async (req, res) => {
  const value = req.body || {};
  if (!Array.isArray(value.payments) || !value.payments.some(p => p.enabled)) {
    return fail(res, 400, 'Enable at least one payment method.');
  }
  const sh = value.shipping || {};
  if (Number(sh.defaultFee) < 0 || Number(sh.freeFrom) < 0) {
    return fail(res, 400, 'Shipping fees cannot be negative.');
  }
  for (const fee of Object.values(sh.areas || {})) {
    if (Number(fee) < 0) return fail(res, 400, 'Area shipping fees cannot be negative.');
  }
  if (!Array.isArray(value.discounts)) value.discounts = [];
  for (const d of value.discounts) {
    if (
      !/^[A-Z0-9_-]{3,24}$/i.test(d.code || '') ||
      !['percent', 'fixed'].includes(d.type) ||
      !(Number(d.value) > 0) ||
      (d.type === 'percent' && Number(d.value) > 100)
    ) {
      return fail(res, 400, 'Invalid discount code settings.');
    }
    d.code = d.code.toUpperCase();
    d.value = Number(d.value);
    d.minSubtotal = Number(d.minSubtotal || 0);
    d.active = !!d.active;
  }
  const { error } = await db
    .from('rs_settings')
    .upsert({ key: 'store', value, updated_at: new Date().toISOString() });
  if (error) return fail(res, 500, 'Could not save settings.');
  res.json({ ok: true });
});

app.get('/api/admin/export', admin, async (_req, res) => {
  const [p, o, u, s] = await Promise.all([
    db.from('rs_products').select('data'),
    db.from('rs_orders').select('data'),
    db.from('rs_customers').select('id,email,phone,data,created_at'),
    db.from('rs_settings').select('value').eq('key', 'store').maybeSingle()
  ]);
  if (p.error || o.error || u.error) return fail(res, 500, 'Backup export failed.');
  res.json({
    exportedAt: new Date().toISOString(),
    products: (p.data || []).map(x => x.data),
    orders: (o.data || []).map(x => x.data),
    customers: (u.data || []).map(safeUser),
    settings: s.data?.value || {}
  });
});

app.use((err, _req, res, _next) => {
  console.error(err);
  fail(res, 500, 'Unexpected server error.');
});

export default app;
