import { OpenAPIHono, createRoute, z } from '@hono/zod-openapi';
import { Scalar } from '@scalar/hono-api-reference';
import { cors } from 'hono/cors';

type Bindings = {
  DB: D1Database;
  ALLOWED_ORIGINS?: string;
  AUTH_SECRET?: string;
};

const app = new OpenAPIHono<{ Bindings: Bindings }>();

app.use('*', async (c, next) => {
  const allowed = c.env.ALLOWED_ORIGINS
    ? c.env.ALLOWED_ORIGINS.split(',').map((s) => s.trim()).filter(Boolean)
    : ['*'];
  const corsMiddleware = cors({
    origin: (origin) => {
      if (allowed.includes('*')) return origin || '*';
      return allowed.includes(origin) ? origin : allowed[0];
    },
    credentials: true,
    allowHeaders: ['Content-Type', 'Authorization'],
    allowMethods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  });
  return corsMiddleware(c, next);
});

const DEFAULT_AUTH_SECRET = 'veltrackers-dev-secret-change-in-prod';

function toBase64Url(bytes: Uint8Array): string {
  let str = '';
  for (let i = 0; i < bytes.length; i++) str += String.fromCharCode(bytes[i]);
  return btoa(str).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(input: string): Uint8Array {
  const pad = input.length % 4 === 0 ? '' : '='.repeat(4 - (input.length % 4));
  const b64 = input.replace(/-/g, '+').replace(/_/g, '/') + pad;
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

async function signAdminToken(user: { id: string; email: string; role: string }, secret?: string): Promise<string> {
  const payload = JSON.stringify({ id: user.id, email: user.email, role: user.role, exp: Date.now() + 7 * 86400 * 1000 });
  const encoded = toBase64Url(new TextEncoder().encode(payload));
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret || DEFAULT_AUTH_SECRET),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(encoded));
  return `${encoded}.${toBase64Url(new Uint8Array(sig))}`;
}

async function verifyAdminToken(authHeader: string | undefined, secret?: string): Promise<{ id: string; email: string; role: string } | null> {
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.slice(7).trim();
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sigB64] = parts;
  try {
    const key = await crypto.subtle.importKey(
      'raw',
      new TextEncoder().encode(secret || DEFAULT_AUTH_SECRET),
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['verify'],
    );
    const valid = await crypto.subtle.verify('HMAC', key, fromBase64Url(sigB64), new TextEncoder().encode(encoded));
    if (!valid) return null;
    const payload = JSON.parse(new TextDecoder().decode(fromBase64Url(encoded)));
    if (!payload.exp || Date.now() > payload.exp) return null;
    return payload;
  } catch {
    return null;
  }
}

// Protect admin & CRM routes
app.use('/api/*', async (c, next) => {
  const path = c.req.path;
  const method = c.req.method;
  if (method === 'OPTIONS') return next();

  const isAdminRoute =
    path.startsWith('/api/crm/') ||
    (path.startsWith('/api/products') && method !== 'GET') ||
    (path.startsWith('/api/enquiries/') && path.endsWith('/accept')) ||
    path.startsWith('/api/quotations/') ||
    path.startsWith('/api/installations/') ||
    path.startsWith('/api/follow-ups/');

  if (isAdminRoute) {
    const admin = await verifyAdminToken(c.req.header('Authorization'), c.env.AUTH_SECRET);
    if (!admin) {
      return c.json({ message: 'Unauthorized: Admin authentication required' }, 401);
    }
  }
  return next();
});

function mapProductRow(row: any) {
  const qtyOnHand = Number(row.qty_on_hand ?? (row.in_stock ? 12 : 0));
  const reservedQty = Number(row.reserved_qty ?? 0);
  const availableQty = Math.max(0, qtyOnHand - reservedQty);
  return {
    id: row.id,
    sku: row.sku,
    slug: row.slug,
    name: row.name,
    brand: row.brand,
    category: row.category,
    itemType: row.item_type || (row.install_required ? 'SERVICE' : 'GOODS'),
    status: row.status || 'ACTIVE',
    unit: row.unit || 'pcs',
    installRequired: Boolean(row.install_required),
    certification: row.certification,
    inStock: Boolean(row.in_stock) && availableQty > 0,
    qtyOnHand,
    reservedQty,
    availableQty,
    reorderPoint: Number(row.reorder_point ?? 3),
    dailyCapacity: Number(row.daily_capacity ?? 4),
    costPrice: row.cost_price,
    sellPrice: row.sell_price,
    wasPrice: row.was_price ?? undefined,
    fittingFee: row.fitting_fee,
    fittingMinutes: row.fitting_minutes,
    subscriptionPlan: row.subscription_plan,
    warrantyMonths: row.warranty_months,
    summary: row.summary,
    features: JSON.parse(row.features_json || '[]'),
    specs: row.specs_json ? JSON.parse(row.specs_json) : undefined,
    whatsInBox: row.whats_in_box_json ? JSON.parse(row.whats_in_box_json) : [],
    images: row.images_json ? JSON.parse(row.images_json) : [row.image_url],
    imageUrl: row.image_url,
  };
}

async function addAudit(db: D1Database, actor: string, action: string, entity: string, detail: string) {
  await db
    .prepare('INSERT INTO audit_logs (id, actor, action, entity, detail, time) VALUES (?, ?, ?, ?, ?, ?)')
    .bind(`aud-${Date.now()}-${Math.floor(Math.random() * 1000)}`, actor, action, entity, detail, new Date().toISOString())
    .run();
}

async function logEmail(db: D1Database, toEmail: string, subject: string, body: string, type: string) {
  await db
    .prepare('INSERT INTO email_logs (id, to_email, subject, body, type, sent_at) VALUES (?, ?, ?, ?, ?, ?)')
    .bind(`eml-${Date.now()}-${Math.floor(Math.random() * 1000)}`, toEmail, subject, body, type, new Date().toISOString())
    .run();
}

app.openapi(
  createRoute({
    method: 'get',
    path: '/api/health',
    tags: ['System'],
    summary: 'Health check',
    responses: {
      200: {
        description: 'Service healthy',
        content: {
          'application/json': {
            schema: z.object({
              status: z.string(),
              service: z.string(),
              database: z.string(),
              timestamp: z.string(),
            }),
          },
        },
      },
    },
  }),
  (c) =>
    c.json({
      status: 'ok',
      service: 'veltrackers-cloudflare-hono-api',
      database: 'cloudflare-d1',
      timestamp: new Date().toISOString(),
    }),
);

app.openapi(
  createRoute({
    method: 'post',
    path: '/api/auth/login',
    tags: ['Auth'],
    summary: 'Staff CRM login',
    request: {
      body: {
        content: {
          'application/json': {
            schema: z.object({ email: z.string().email(), password: z.string().min(1) }),
          },
        },
      },
    },
    responses: { 200: { description: 'Authenticated' }, 401: { description: 'Invalid credentials' } },
  }),
  async (c) => {
    const { email, password } = c.req.valid('json');
    const user = await c.env.DB.prepare(
      'SELECT id, email, name, role FROM users WHERE LOWER(email) = LOWER(?) AND password = ?',
    )
      .bind(email.trim(), password)
      .first<{ id: string; email: string; name: string; role: string }>();

    if (!user) return c.json({ message: 'Invalid email or password' }, 401);
    await addAudit(c.env.DB, user.email, 'LOGIN', 'User', `Role ${user.role} signed in`);
    const token = await signAdminToken(user, c.env.AUTH_SECRET);
    return c.json({ token, user }, 200);
  },
);

app.openapi(
  createRoute({
    method: 'get',
    path: '/api/products',
    tags: ['Products & Inventory'],
    summary: 'List products with URL-synced filters',
    request: {
      query: z.object({
        install: z.string().optional(),
        brand: z.string().optional(),
        category: z.string().optional(),
        cert: z.string().optional(),
        inStock: z.string().optional(),
        make: z.string().optional(),
        q: z.string().optional(),
        includeDraft: z.string().optional(),
      }),
    },
    responses: { 200: { description: 'Product list' } },
  }),
  async (c) => {
    const { install, brand, category, cert, inStock, make, q, includeDraft } = c.req.valid('query');
    const res = await c.env.DB.prepare('SELECT * FROM products').all();
    let all = (res.results || []).map(mapProductRow);
    const allowDrafts =
      includeDraft === 'true' &&
      Boolean(await verifyAdminToken(c.req.header('Authorization'), c.env.AUTH_SECRET));
    if (!allowDrafts) {
      all = all.filter((p) => p.status === 'ACTIVE');
    }

    let items = [...all];
    if (install === 'with') items = items.filter((p) => p.installRequired);
    if (install === 'without') items = items.filter((p) => !p.installRequired);
    if (brand && brand !== 'ALL') items = items.filter((p) => p.brand === brand);
    if (category && category !== 'ALL') items = items.filter((p) => p.category === category);
    if (cert && cert !== 'ALL') items = items.filter((p) => p.certification.includes(cert));
    if (inStock === 'true') items = items.filter((p) => p.inStock);
    if (inStock === 'false') items = items.filter((p) => !p.inStock);
    if (make && make !== 'ALL') items = items.filter((p) => p.specs?.compatibleMakes?.includes(make));
    if (q && q.trim()) {
      const needle = q.trim().toLowerCase();
      items = items.filter(
        (p) =>
          p.name.toLowerCase().includes(needle) ||
          p.brand.toLowerCase().includes(needle) ||
          p.category.toLowerCase().includes(needle) ||
          p.summary.toLowerCase().includes(needle) ||
          p.sku.toLowerCase().includes(needle),
      );
    }

    return c.json({
      total: items.length,
      withoutInstallCount: all.filter((p) => !p.installRequired).length,
      withInstallCount: all.filter((p) => p.installRequired).length,
      items,
    });
  },
);

app.openapi(
  createRoute({
    method: 'get',
    path: '/api/products/{slug}',
    tags: ['Products & Inventory'],
    summary: 'Get single product by slug',
    request: { params: z.object({ slug: z.string() }) },
    responses: { 200: { description: 'Product' }, 404: { description: 'Not found' } },
  }),
  async (c) => {
    const { slug } = c.req.valid('param');
    const row = await c.env.DB.prepare('SELECT * FROM products WHERE slug = ?').bind(slug).first();
    if (!row) return c.json({ message: 'Product not found' }, 404);
    return c.json(mapProductRow(row), 200);
  },
);

app.openapi(
  createRoute({
    method: 'post',
    path: '/api/products',
    tags: ['Products & Inventory'],
    summary: 'Create inventory item / service / bundle',
    request: {
      body: {
        content: {
          'application/json': {
            schema: z.object({
              name: z.string().min(2),
              sku: z.string().optional(),
              brand: z.string().optional(),
              category: z.string().optional(),
              itemType: z.enum(['GOODS', 'SERVICE', 'BUNDLE']).optional(),
              status: z.enum(['ACTIVE', 'DRAFT']).optional(),
              unit: z.string().optional(),
              installRequired: z.boolean().optional(),
              fittingMinutes: z.number().optional(),
              qtyOnHand: z.number().int().min(0).optional(),
              dailyCapacity: z.number().int().min(1).optional(),
              sellPrice: z.number().positive().optional(),
              wasPrice: z.number().optional(),
              inStock: z.boolean().optional(),
              subscriptionPlan: z.string().optional(),
              summary: z.string().optional(),
              imageUrl: z.string().optional(),
            }),
          },
        },
      },
    },
    responses: { 200: { description: 'Created' } },
  }),
  async (c) => {
    const b = c.req.valid('json');
    const id = `prod-custom-${Date.now()}`;
    const sku = b.sku || `VT-${Date.now().toString().slice(-4)}`;
    const slug = `${b.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')}-${Date.now().toString().slice(-3)}`;
    const sellPrice = Number(b.sellPrice ?? 159);
    const qtyOnHand = b.qtyOnHand ?? (b.inStock === false ? 0 : 10);

    await c.env.DB.prepare(
      `INSERT INTO products (
        id, sku, slug, name, brand, category, item_type, status, unit, install_required, certification, in_stock,
        qty_on_hand, reserved_qty, reorder_point, daily_capacity,
        cost_price, sell_price, was_price, fitting_fee, fitting_minutes, subscription_plan,
        warranty_months, summary, features_json, specs_json, whats_in_box_json, images_json, image_url
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
      .bind(
        id,
        sku,
        slug,
        b.name,
        b.brand || 'TrackerShop',
        b.category || 'Magnetic GPS',
        b.itemType || (b.installRequired ? 'SERVICE' : 'GOODS'),
        b.status || 'ACTIVE',
        b.unit || 'pcs',
        b.installRequired ? 1 : 0,
        'UKCA / CE / RED',
        qtyOnHand > 0 ? 1 : 0,
        qtyOnHand,
        0,
        3,
        b.dailyCapacity ?? 4,
        Math.round(sellPrice * 0.55),
        sellPrice,
        b.wasPrice ?? null,
        b.installRequired ? 80 : 0,
        b.fittingMinutes ?? (b.installRequired ? 90 : 0),
        b.subscriptionPlan || '£9.99/mo',
        24,
        b.summary || `${b.name} added via VELTRACKERS Inventory console.`,
        JSON.stringify(['4G LTE UK/EU', 'Live GPS', 'App & Web Portal']),
        JSON.stringify({
          battery: '4G Hardware',
          ipRating: 'IP67',
          network: '4G LTE UK/EU',
          dimensions: 'Standard',
          compatibleMakes: ['All Vehicles'],
        }),
        JSON.stringify([`${b.name} Unit`, 'Pre-Installed SIM', 'VELTRACKERS Warranty']),
        JSON.stringify([b.imageUrl || '/images/products/magnetic-pod.png']),
        b.imageUrl || '/images/products/magnetic-pod.png',
      )
      .run();

    await addAudit(c.env.DB, 'admin', 'CREATE_PRODUCT', 'Product', `Added ${sku} (${b.name})`);
    const created = await c.env.DB.prepare('SELECT * FROM products WHERE id = ?').bind(id).first();
    return c.json(mapProductRow(created), 200);
  },
);

app.openapi(
  createRoute({
    method: 'put',
    path: '/api/products/{id}',
    tags: ['Products & Inventory'],
    summary: 'Update inventory item (synced live to storefront)',
    request: {
      params: z.object({ id: z.string() }),
      body: {
        content: {
          'application/json': {
            schema: z.object({
              name: z.string().optional(),
              brand: z.string().optional(),
              category: z.string().optional(),
              itemType: z.enum(['GOODS', 'SERVICE', 'BUNDLE']).optional(),
              status: z.enum(['ACTIVE', 'DRAFT']).optional(),
              qtyOnHand: z.number().int().min(0).optional(),
              dailyCapacity: z.number().int().min(1).optional(),
              fittingMinutes: z.number().int().min(0).optional(),
              sellPrice: z.number().positive().optional(),
              wasPrice: z.number().nullable().optional(),
              summary: z.string().optional(),
              imageUrl: z.string().optional(),
            }),
          },
        },
      },
    },
    responses: { 200: { description: 'Updated' }, 404: { description: 'Not found' } },
  }),
  async (c) => {
    const { id } = c.req.valid('param');
    const b = c.req.valid('json');
    const row = (await c.env.DB.prepare('SELECT * FROM products WHERE id = ?').bind(id).first()) as any;
    if (!row) return c.json({ message: 'Product not found' }, 404);

    const qty = b.qtyOnHand !== undefined ? b.qtyOnHand : Number(row.qty_on_hand);
    const inStock = qty > Number(row.reserved_qty || 0) ? 1 : 0;

    await c.env.DB.prepare(
      `UPDATE products SET
        name = COALESCE(?, name),
        brand = COALESCE(?, brand),
        category = COALESCE(?, category),
        item_type = COALESCE(?, item_type),
        status = COALESCE(?, status),
        qty_on_hand = ?,
        in_stock = ?,
        daily_capacity = COALESCE(?, daily_capacity),
        fitting_minutes = COALESCE(?, fitting_minutes),
        sell_price = COALESCE(?, sell_price),
        was_price = ?,
        summary = COALESCE(?, summary),
        image_url = COALESCE(?, image_url)
      WHERE id = ?`,
    )
      .bind(
        b.name ?? null,
        b.brand ?? null,
        b.category ?? null,
        b.itemType ?? null,
        b.status ?? null,
        qty,
        inStock,
        b.dailyCapacity ?? null,
        b.fittingMinutes ?? null,
        b.sellPrice ?? null,
        b.wasPrice !== undefined ? b.wasPrice : row.was_price,
        b.summary ?? null,
        b.imageUrl ?? null,
        id,
      )
      .run();

    await addAudit(c.env.DB, 'admin', 'UPDATE_PRODUCT', 'Product', `Updated ${row.sku}`);
    const updated = await c.env.DB.prepare('SELECT * FROM products WHERE id = ?').bind(id).first();
    return c.json(mapProductRow(updated), 200);
  },
);

app.openapi(
  createRoute({
    method: 'delete',
    path: '/api/products/{id}',
    tags: ['Products & Inventory'],
    summary: 'Delete inventory item',
    request: { params: z.object({ id: z.string() }) },
    responses: { 200: { description: 'Deleted' }, 404: { description: 'Not found' } },
  }),
  async (c) => {
    const { id } = c.req.valid('param');
    const row = (await c.env.DB.prepare('SELECT * FROM products WHERE id = ?').bind(id).first()) as any;
    if (!row) return c.json({ message: 'Product not found' }, 404);
    await c.env.DB.prepare('DELETE FROM products WHERE id = ?').bind(id).run();
    await addAudit(c.env.DB, 'admin', 'DELETE_PRODUCT', 'Product', `Deleted ${row.sku}`);
    return c.json({ deleted: true, id }, 200);
  },
);

app.openapi(
  createRoute({
    method: 'patch',
    path: '/api/products/{id}/toggle-stock',
    tags: ['Products & Inventory'],
    summary: 'Toggle product in-stock status',
    request: { params: z.object({ id: z.string() }) },
    responses: { 200: { description: 'Toggled' }, 404: { description: 'Not found' } },
  }),
  async (c) => {
    const { id } = c.req.valid('param');
    const row = (await c.env.DB.prepare('SELECT * FROM products WHERE id = ?').bind(id).first()) as any;
    if (!row) return c.json({ message: 'Product not found' }, 404);
    const nextStock = row.in_stock ? 0 : 1;
    const nextQty = nextStock ? Math.max(5, Number(row.qty_on_hand || 0)) : 0;
    await c.env.DB.prepare('UPDATE products SET in_stock = ?, qty_on_hand = ? WHERE id = ?')
      .bind(nextStock, nextQty, id)
      .run();
    await addAudit(c.env.DB, 'admin', 'TOGGLE_STOCK', 'Product', `${row.sku} inStock=${Boolean(nextStock)}`);
    const updated = await c.env.DB.prepare('SELECT * FROM products WHERE id = ?').bind(id).first();
    return c.json(mapProductRow(updated), 200);
  },
);

app.openapi(
  createRoute({
    method: 'get',
    path: '/api/availability',
    tags: ['Bookings & Availability'],
    summary: 'Check product stock & fitting slot availability for a date',
    request: {
      query: z.object({
        productId: z.string(),
        date: z.string().optional(),
      }),
    },
    responses: { 200: { description: 'Availability' }, 404: { description: 'Product not found' } },
  }),
  async (c) => {
    const { productId, date } = c.req.valid('query');
    const targetDate = date || new Date(Date.now() + 86400000).toISOString().slice(0, 10);
    const row = (await c.env.DB.prepare('SELECT * FROM products WHERE id = ? OR slug = ?').bind(productId, productId).first()) as any;
    if (!row) return c.json({ message: 'Product not found' }, 404);

    const p = mapProductRow(row);
    const bookedRes = await c.env.DB.prepare(
      "SELECT slot_time FROM bookings WHERE slot_date = ? AND status != 'CANCELLED'",
    )
      .bind(targetDate)
      .all();
    const bookedTimes = (bookedRes.results || []).map((r: any) => r.slot_time);
    const allSlots = ['09:00', '11:30', '14:00', '16:30'].slice(0, p.dailyCapacity);
    const openSlots = allSlots.filter((s) => !bookedTimes.includes(s));

    return c.json({
      productId: p.id,
      date: targetDate,
      inStock: p.inStock,
      availableQty: p.availableQty,
      dailyCapacity: p.dailyCapacity,
      fittingMinutes: p.fittingMinutes,
      slotsAvailable: p.installRequired ? openSlots : ['Next-Day Courier Dispatch'],
      isBookable: p.inStock && (!p.installRequired || openSlots.length > 0),
    });
  },
);

app.openapi(
  createRoute({
    method: 'get',
    path: '/api/quotes/{id}',
    tags: ['CRM'],
    summary: 'Get public quotation details',
    request: { params: z.object({ id: z.string() }) },
    responses: { 200: { description: 'Quote' }, 404: { description: 'Not found' } },
  }),
  async (c) => {
    const { id } = c.req.valid('param');
    const q = (await c.env.DB.prepare('SELECT * FROM quotations WHERE id = ?').bind(id).first()) as any;
    if (!q) return c.json({ message: 'Quotation not found' }, 404);
    const inv = (await c.env.DB.prepare('SELECT id FROM invoices WHERE quote_id = ? ORDER BY issued_at DESC LIMIT 1')
      .bind(id)
      .first()) as any;
    return c.json({ ...q, invoiceId: inv?.id ?? null }, 200);
  },
);

app.openapi(
  createRoute({
    method: 'patch',
    path: '/api/enquiries/{id}/accept',
    tags: ['CRM'],
    summary: 'Accept lead/enquiry before quoting',
    request: { params: z.object({ id: z.string() }) },
    responses: { 200: { description: 'Accepted' }, 404: { description: 'Not found' } },
  }),
  async (c) => {
    const { id } = c.req.valid('param');
    const enq = await c.env.DB.prepare('SELECT * FROM enquiries WHERE id = ?').bind(id).first();
    if (!enq) return c.json({ message: 'Enquiry not found' }, 404);
    await c.env.DB.prepare("UPDATE enquiries SET status = 'ACCEPTED' WHERE id = ?").bind(id).run();
    await addAudit(c.env.DB, 'crm-staff', 'ACCEPT_LEAD', 'Enquiry', `${id} accepted`);
    return c.json(await c.env.DB.prepare('SELECT * FROM enquiries WHERE id = ?').bind(id).first(), 200);
  },
);

app.openapi(
  createRoute({
    method: 'post',
    path: '/api/bookings',
    tags: ['Bookings & Availability'],
    summary: 'Create booking, reserve stock, create installation job & send journey email',
    request: {
      body: {
        content: {
          'application/json': {
            schema: z.object({
              productId: z.string(),
              name: z.string().min(1),
              phone: z.string().min(1),
              email: z.string().email(),
              postcode: z.string().optional(),
              vehicleReg: z.string().optional(),
              slotDate: z.string(),
              slotTime: z.string(),
              channel: z.string().optional(),
            }),
          },
        },
      },
    },
    responses: { 200: { description: 'Booked' }, 400: { description: 'Unavailable' } },
  }),
  async (c) => {
    const b = c.req.valid('json');
    const row = (await c.env.DB.prepare('SELECT * FROM products WHERE id = ? OR slug = ?').bind(b.productId, b.productId).first()) as any;
    if (!row) return c.json({ message: 'Product not found' }, 400);
    const p = mapProductRow(row);
    if (!p.inStock || p.availableQty <= 0) {
      return c.json({ message: 'Product is currently out of stock. Please submit a backorder enquiry.' }, 400);
    }

    const now = new Date().toISOString();
    const channel = (b.channel || 'WEBSITE').toUpperCase();
    const custId = `cust-${Date.now()}`;
    const regUpper = (b.vehicleReg || 'TBC').toUpperCase();

    await c.env.DB.prepare(
      'INSERT INTO customers (id, name, phone, email, postcode, source, vehicles_json) VALUES (?, ?, ?, ?, ?, ?, ?)',
    )
      .bind(custId, b.name, b.phone, b.email, b.postcode || 'BD9 4JB', channel, JSON.stringify([regUpper]))
      .run();

    const quoteId = `Q-${Date.now().toString().slice(-4)}`;
    const total = Number(p.sellPrice);
    const subtotal = Number((total / 1.2).toFixed(2));
    const vat = Number((total - subtotal).toFixed(2));
    const payLink = `/quote/${quoteId}`;

    await c.env.DB.prepare(
      `INSERT INTO quotations (id, customer_id, customer_name, channel, contact_target, vehicle_reg, product_name, subtotal, vat, total, status, pay_link, reply_sent_at, last_reply_text)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
      .bind(quoteId, custId, b.name, channel, b.email, regUpper, p.name, subtotal, vat, total, 'BOOKED', payLink, now, `Booking confirmed for ${b.slotDate} ${b.slotTime}`)
      .run();

    const bookingId = `BK-${Date.now().toString().slice(-5)}`;
    await c.env.DB.prepare(
      `INSERT INTO bookings (id, quote_id, product_id, product_name, customer_id, customer_name, customer_email, vehicle_reg, installer_id, slot_date, slot_time, status, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
      .bind(bookingId, quoteId, p.id, p.name, custId, b.name, b.email, regUpper, null, b.slotDate, b.slotTime, 'BOOKED', now)
      .run();

    // Reserve stock
    const newReserved = p.reservedQty + 1;
    const stillInStock = p.qtyOnHand - newReserved > 0 ? 1 : 0;
    await c.env.DB.prepare('UPDATE products SET reserved_qty = ?, in_stock = ? WHERE id = ?')
      .bind(newReserved, stillInStock, p.id)
      .run();

    // Create installation job if installRequired
    const jobId = `JOB-${Date.now().toString().slice(-4)}`;
    if (p.installRequired) {
      await c.env.DB.prepare(
        `INSERT INTO installations (id, customer_name, vehicle_reg, product_name, installer, location, slot, sla_due, status)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      )
        .bind(jobId, b.name, regUpper, p.name, 'Unassigned', b.postcode || 'Bradford BD9', `${b.slotDate} ${b.slotTime}`, b.slotDate, 'NEW')
        .run();
    }

    // Create order (pending payment)
    const ordId = `ORD-${Date.now().toString().slice(-4)}`;
    await c.env.DB.prepare(
      'INSERT INTO orders (id, customer_name, product_name, total, payment_method, status, channel, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
    )
      .bind(ordId, b.name, p.name, total, 'Pending Checkout', 'PENDING_PAYMENT', channel, now)
      .run();

    // Send Journey Email
    await logEmail(
      c.env.DB,
      b.email,
      `VELTRACKERS Booking Confirmed (${bookingId}) — How is your journey?`,
      `Hi ${b.name}, your booking ${bookingId} for ${p.name} (${regUpper}) on ${b.slotDate} at ${b.slotTime} is confirmed. View quote/pay: /quote/${quoteId}. Share your journey feedback anytime at: /feedback/${bookingId}`,
      'BOOKING_JOURNEY',
    );

    await addAudit(c.env.DB, 'web-booking', 'CREATE_BOOKING', 'Booking', `${bookingId} reserved ${p.sku} for ${b.slotDate} ${b.slotTime}`);

    return c.json({
      bookingId,
      quoteId,
      orderId: ordId,
      jobId: p.installRequired ? jobId : null,
      feedbackUrl: `/feedback/${bookingId}`,
      quoteUrl: `/quote/${quoteId}`,
    });
  },
);

app.openapi(
  createRoute({
    method: 'patch',
    path: '/api/installations/{id}/allocate',
    tags: ['Operations'],
    summary: 'Allocate installer & slot to installation job',
    request: {
      params: z.object({ id: z.string() }),
      body: {
        content: {
          'application/json': {
            schema: z.object({ installer: z.string(), slot: z.string().optional() }),
          },
        },
      },
    },
    responses: { 200: { description: 'Allocated' }, 404: { description: 'Not found' } },
  }),
  async (c) => {
    const { id } = c.req.valid('param');
    const b = c.req.valid('json');
    const job = (await c.env.DB.prepare('SELECT * FROM installations WHERE id = ?').bind(id).first()) as any;
    if (!job) return c.json({ message: 'Installation job not found' }, 404);
    await c.env.DB.prepare("UPDATE installations SET installer = ?, slot = COALESCE(?, slot), status = 'ASSIGNED' WHERE id = ?")
      .bind(b.installer, b.slot ?? null, id)
      .run();
    await addAudit(c.env.DB, 'ops-staff', 'ALLOCATE_INSTALLER', 'Job', `${id} assigned to ${b.installer}`);
    return c.json(await c.env.DB.prepare('SELECT * FROM installations WHERE id = ?').bind(id).first(), 200);
  },
);

app.openapi(
  createRoute({
    method: 'patch',
    path: '/api/installations/{id}/finish',
    tags: ['Operations'],
    summary: 'Finish installation, issue invoice & send journey feedback email',
    request: { params: z.object({ id: z.string() }) },
    responses: { 200: { description: 'Finished' }, 404: { description: 'Not found' } },
  }),
  async (c) => {
    const { id } = c.req.valid('param');
    const job = (await c.env.DB.prepare('SELECT * FROM installations WHERE id = ?').bind(id).first()) as any;
    if (!job) return c.json({ message: 'Installation job not found' }, 404);

    await c.env.DB.prepare("UPDATE installations SET status = 'COMPLETE' WHERE id = ?").bind(id).run();

    const booking = (await c.env.DB.prepare('SELECT * FROM bookings WHERE customer_name = ? ORDER BY created_at DESC LIMIT 1')
      .bind(job.customer_name)
      .first()) as any;

    const existingInv = booking
      ? ((await c.env.DB.prepare('SELECT id FROM invoices WHERE booking_id = ? OR quote_id = ? LIMIT 1')
          .bind(booking.id, booking.quote_id)
          .first()) as any)
      : null;

    const invId = existingInv?.id || `INV-${Date.now().toString().slice(-5)}`;
    const quote = booking
      ? ((await c.env.DB.prepare('SELECT * FROM quotations WHERE id = ?').bind(booking.quote_id).first()) as any)
      : null;
    const total = Number(quote?.total || 499);
    const subtotal = Number((total / 1.2).toFixed(2));
    const vat = Number((total - subtotal).toFixed(2));
    const custEmail = booking?.customer_email || 'customer@veltrackers.co.uk';

    if (!existingInv) {
      await c.env.DB.prepare(
        `INSERT INTO invoices (id, booking_id, quote_id, customer_name, customer_email, product_name, vehicle_reg, subtotal, vat, total, status, issued_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      )
        .bind(
          invId,
          booking?.id || id,
          quote?.id || id,
          job.customer_name,
          custEmail,
          job.product_name,
          job.vehicle_reg,
          subtotal,
          vat,
          total,
          'PAID',
          new Date().toISOString(),
        )
        .run();
    }

    if (booking) {
      await c.env.DB.prepare("UPDATE bookings SET status = 'COMPLETED' WHERE id = ?").bind(booking.id).run();
    }

    await logEmail(
      c.env.DB,
      custEmail,
      `Installation Complete & Invoice ${invId} — How was your VELTRACKERS journey?`,
      `Hi ${job.customer_name}, your ${job.product_name} installation on ${job.vehicle_reg} is complete! View Invoice: /invoice/${invId}. Rate your experience & share on social media: /feedback/${booking?.id || id}`,
      'POST_INSTALL_FEEDBACK',
    );

    await addAudit(c.env.DB, 'ops-staff', 'FINISH_INSTALLATION', 'Job', `${id} finished; Invoice ${invId} issued`);
    return c.json({ job: await c.env.DB.prepare('SELECT * FROM installations WHERE id = ?').bind(id).first(), invoiceId: invId }, 200);
  },
);

app.openapi(
  createRoute({
    method: 'post',
    path: '/api/payments/confirm',
    tags: ['CRM'],
    summary: 'Confirm payment for a quote/order and issue invoice',
    request: {
      body: {
        content: {
          'application/json': {
            schema: z.object({ quoteId: z.string(), method: z.string().optional() }),
          },
        },
      },
    },
    responses: { 200: { description: 'Paid' }, 404: { description: 'Not found' } },
  }),
  async (c) => {
    const { quoteId, method } = c.req.valid('json');
    const q = (await c.env.DB.prepare('SELECT * FROM quotations WHERE id = ?').bind(quoteId).first()) as any;
    if (!q) return c.json({ message: 'Quotation not found' }, 404);

    await c.env.DB.prepare("UPDATE quotations SET status = 'PAID' WHERE id = ?").bind(quoteId).run();
    await c.env.DB.prepare("UPDATE orders SET status = 'PAID', payment_method = ? WHERE customer_name = ? AND status = 'PENDING_PAYMENT'")
      .bind(method || 'Stripe Card', q.customer_name)
      .run();

    const booking = (await c.env.DB.prepare('SELECT id FROM bookings WHERE quote_id = ?').bind(q.id).first()) as any;
    const invId = `INV-${Date.now().toString().slice(-5)}`;
    await c.env.DB.prepare(
      `INSERT INTO invoices (id, booking_id, quote_id, customer_name, customer_email, product_name, vehicle_reg, subtotal, vat, total, status, issued_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
      .bind(
        invId,
        booking?.id ?? null,
        q.id,
        q.customer_name,
        q.contact_target,
        q.product_name,
        q.vehicle_reg,
        q.subtotal,
        q.vat,
        q.total,
        'PAID',
        new Date().toISOString(),
      )
      .run();

    await addAudit(c.env.DB, 'payments', 'CONFIRM_PAYMENT', 'Invoice', `${invId} paid for ${quoteId}`);
    return c.json({ paid: true, quoteId, invoiceId: invId }, 200);
  },
);

app.openapi(
  createRoute({
    method: 'get',
    path: '/api/bookings/{id}',
    tags: ['Booking & Availability'],
    summary: 'Public booking status lookup',
    request: { params: z.object({ id: z.string() }) },
    responses: { 200: { description: 'Booking status' }, 404: { description: 'Not found' } },
  }),
  async (c) => {
    const { id } = c.req.valid('param');
    const booking = (await c.env.DB.prepare('SELECT * FROM bookings WHERE id = ?').bind(id.trim()).first()) as any;
    if (!booking) return c.json({ message: 'Booking not found' }, 404);

    const job = (await c.env.DB.prepare('SELECT id, installer, status, sla_due FROM installations WHERE customer_name = ? ORDER BY rowid DESC LIMIT 1')
      .bind(booking.customer_name)
      .first()) as any;
    const quote = booking.quote_id
      ? ((await c.env.DB.prepare('SELECT id, total, status FROM quotations WHERE id = ?').bind(booking.quote_id).first()) as any)
      : null;
    const invoice = (await c.env.DB.prepare('SELECT id, status, total FROM invoices WHERE booking_id = ? OR quote_id = ? ORDER BY issued_at DESC LIMIT 1')
      .bind(booking.id, booking.quote_id || '')
      .first()) as any;

    return c.json({
      bookingId: booking.id,
      customerName: booking.customer_name,
      productName: booking.product_name,
      vehicleReg: booking.vehicle_reg,
      slotDate: booking.slot_date,
      slotTime: booking.slot_time,
      status: booking.status,
      installer: job?.installer || null,
      installStatus: job?.status || 'NEW',
      slaDue: job?.sla_due || null,
      quoteId: quote?.id || booking.quote_id || null,
      quoteStatus: quote?.status || null,
      total: quote?.total ?? null,
      invoiceId: invoice?.id || null,
    });
  },
);

app.openapi(
  createRoute({
    method: 'get',
    path: '/api/invoices/{id}',
    tags: ['CRM'],
    summary: 'Get VAT invoice by ID',
    request: { params: z.object({ id: z.string() }) },
    responses: { 200: { description: 'Invoice' }, 404: { description: 'Not found' } },
  }),
  async (c) => {
    const { id } = c.req.valid('param');
    const inv = await c.env.DB.prepare('SELECT * FROM invoices WHERE id = ?').bind(id).first();
    if (!inv) return c.json({ message: 'Invoice not found' }, 404);
    return c.json(inv, 200);
  },
);

app.openapi(
  createRoute({
    method: 'post',
    path: '/api/feedback',
    tags: ['Feedback & Social'],
    summary: 'Submit customer journey feedback & get direct social media review link',
    request: {
      body: {
        content: {
          'application/json': {
            schema: z.object({
              bookingId: z.string(),
              customerName: z.string().min(1),
              rating: z.number().int().min(1).max(5),
              comment: z.string().min(1),
              socialChannel: z.enum(['GOOGLE', 'INSTAGRAM', 'FACEBOOK']).optional(),
            }),
          },
        },
      },
    },
    responses: { 200: { description: 'Feedback saved' } },
  }),
  async (c) => {
    const b = c.req.valid('json');
    const id = `fb-${Date.now()}`;
    const channel = b.socialChannel || 'GOOGLE';
    await c.env.DB.prepare(
      'INSERT INTO feedback (id, booking_id, customer_name, rating, comment, social_channel, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
    )
      .bind(id, b.bookingId, b.customerName, b.rating, b.comment, channel, new Date().toISOString())
      .run();

    const socialUrls: Record<string, string> = {
      GOOGLE: 'https://g.page/r/veltrackers-bradford/review',
      INSTAGRAM: 'https://www.instagram.com/veltrackersuk/',
      FACEBOOK: 'https://www.facebook.com/veltrackersuk/reviews',
    };

    await addAudit(c.env.DB, b.customerName, 'SUBMIT_FEEDBACK', 'Feedback', `Rating ${b.rating}/5 -> ${channel}`);
    return c.json({
      id,
      rating: b.rating,
      directSocialRedirect: b.rating >= 4 ? socialUrls[channel] : null,
      message:
        b.rating >= 4
          ? 'Thank you! Redirecting you to share your review directly on social media.'
          : 'Thank you for your feedback. Our Bradford manager will contact you directly.',
    });
  },
);

app.openapi(
  createRoute({
    method: 'get',
    path: '/api/fleet/telemetry',
    tags: ['Fleet & Monitoring'],
    summary: 'Get 10-truck fleet telemetry (anonymized demo or live)',
    request: { query: z.object({ mode: z.enum(['demo', 'live']).optional() }) },
    responses: { 200: { description: 'Telemetry' } },
  }),
  async (c) => {
    const mode = c.req.valid('query').mode || 'demo';
    const truckRes = await c.env.DB.prepare('SELECT * FROM trucks').all();
    const locRes = await c.env.DB.prepare('SELECT truck_id, lat, lng FROM truck_locations ORDER BY recorded_at ASC').all();

    const trailsByTruck: Record<string, Array<[number, number]>> = {};
    for (const l of (locRes.results || []) as any[]) {
      if (!trailsByTruck[l.truck_id]) trailsByTruck[l.truck_id] = [];
      trailsByTruck[l.truck_id].push([l.lat, l.lng]);
    }

    const trucks = (truckRes.results || []).map((row: any, idx: number) => {
      const isMoving = row.status === 'Moving';
      const delta = mode === 'demo' && isMoving ? (Math.random() - 0.5) * 0.004 : 0;
      const speedJitter =
        mode === 'demo' && isMoving
          ? Math.max(48, Math.min(60, row.speed_mph + Math.round((Math.random() - 0.5) * 4)))
          : row.speed_mph;
      const lat = Number((row.lat + delta).toFixed(4));
      const lng = Number((row.lng + delta).toFixed(4));
      const trail = trailsByTruck[row.id] ? [...trailsByTruck[row.id], [lat, lng]] : [[lat, lng]];

      const num = String(idx + 1).padStart(2, '0');
      return {
        id: row.id,
        unitCode: mode === 'demo' ? `DEMO-TRK-${num}` : row.unit_code,
        reg: mode === 'demo' ? `DEMO ${num}` : row.reg,
        driver: mode === 'demo' ? `Demo Driver #${idx + 1}` : row.driver,
        route: row.route,
        locationName: row.location_name,
        lat,
        lng,
        speedMph: speedJitter,
        status: row.status,
        imei: mode === 'demo' ? `DEMO-UNIT-${num}` : row.imei,
        fuelPct: row.fuel_pct,
        lastPing: mode === 'demo' ? 'Demo (5s)' : row.last_ping,
        trail,
      };
    });

    return c.json({
      mode,
      isDemo: mode === 'demo',
      totalTrucks: trucks.length,
      movingCount: trucks.filter((t) => t.status === 'Moving').length,
      idleCount: trucks.filter((t) => t.status === 'Idle').length,
      stoppedCount: trucks.filter((t) => t.status === 'Stopped').length,
      trucks,
    });
  },
);

app.openapi(
  createRoute({
    method: 'post',
    path: '/api/telemetry/ingest',
    tags: ['Fleet & Monitoring'],
    summary: 'Ingest real-time 4G GPS hardware ping by IMEI',
    request: {
      body: {
        content: {
          'application/json': {
            schema: z.object({
              imei: z.string().min(5),
              lat: z.number(),
              lng: z.number(),
              speedMph: z.number().min(0),
              status: z.enum(['Moving', 'Idle', 'Stopped']).optional(),
              fuelPct: z.number().min(0).max(100).optional(),
              locationName: z.string().optional(),
            }),
          },
        },
      },
    },
    responses: { 200: { description: 'Ingested' }, 404: { description: 'Unknown IMEI' } },
  }),
  async (c) => {
    const b = c.req.valid('json');
    const truck = (await c.env.DB.prepare('SELECT * FROM trucks WHERE imei = ?').bind(b.imei).first()) as any;
    if (!truck) return c.json({ message: `Unknown tracker IMEI: ${b.imei}` }, 404);

    const status = b.status || (b.speedMph > 2 ? 'Moving' : 'Idle');
    await c.env.DB.prepare(
      `UPDATE trucks
       SET lat = ?, lng = ?, speed_mph = ?, status = ?, fuel_pct = COALESCE(?, fuel_pct),
           location_name = COALESCE(?, location_name), last_ping = 'Live GPS'
       WHERE id = ?`,
    )
      .bind(b.lat, b.lng, Math.round(b.speedMph), status, b.fuelPct ?? null, b.locationName ?? null, truck.id)
      .run();

    await c.env.DB.prepare(
      'INSERT INTO truck_locations (id, truck_id, lat, lng, speed_mph, recorded_at) VALUES (?, ?, ?, ?, ?, ?)',
    )
      .bind(`loc-${truck.id}-${Date.now()}`, truck.id, b.lat, b.lng, Math.round(b.speedMph), new Date().toISOString())
      .run();

    return c.json({ ok: true, truckId: truck.id, unitCode: truck.unit_code, imei: b.imei, status }, 200);
  },
);

app.openapi(
  createRoute({
    method: 'get',
    path: '/api/certificates',
    tags: ['Certificates'],
    summary: 'List GlobalMetrics & Thatcham certificates',
    responses: { 200: { description: 'Certificates' } },
  }),
  async (c) => {
    const res = await c.env.DB.prepare('SELECT * FROM certificates').all();
    return c.json(
      (res.results || []).map((row: any) => ({
        id: row.id,
        code: row.code,
        title: row.title,
        issuer: row.issuer,
        validUntil: row.valid_until,
        scope: row.scope,
        badgeColor: row.badge_color,
      })),
    );
  },
);

app.openapi(
  createRoute({
    method: 'get',
    path: '/api/crm/overview',
    tags: ['CRM'],
    summary: 'Get full CRM, Inventory, Bookings, Invoices & Feedback overview',
    responses: { 200: { description: 'CRM Overview' } },
  }),
  async (c) => {
    const [custRes, enqRes, fuRes, qRes, ordRes, instRes, thrRes, audRes, trkCount, installersRes, bookingsRes, invRes, fbRes, emlRes] =
      await Promise.all([
        c.env.DB.prepare('SELECT * FROM customers').all(),
        c.env.DB.prepare('SELECT * FROM enquiries ORDER BY created_at DESC').all(),
        c.env.DB.prepare('SELECT * FROM follow_ups').all(),
        c.env.DB.prepare('SELECT * FROM quotations').all(),
        c.env.DB.prepare('SELECT * FROM orders ORDER BY created_at DESC').all(),
        c.env.DB.prepare('SELECT * FROM installations').all(),
        c.env.DB.prepare('SELECT * FROM inbox_threads').all(),
        c.env.DB.prepare('SELECT * FROM audit_logs ORDER BY time DESC LIMIT 20').all(),
        c.env.DB.prepare('SELECT COUNT(*) as cnt FROM trucks').first<{ cnt: number }>(),
        c.env.DB.prepare('SELECT * FROM installers').all(),
        c.env.DB.prepare('SELECT * FROM bookings ORDER BY created_at DESC').all(),
        c.env.DB.prepare('SELECT * FROM invoices ORDER BY issued_at DESC').all(),
        c.env.DB.prepare('SELECT * FROM feedback ORDER BY created_at DESC').all(),
        c.env.DB.prepare('SELECT * FROM email_logs ORDER BY sent_at DESC LIMIT 20').all(),
      ]);

    const customers = (custRes.results || []).map((r: any) => ({
      id: r.id,
      name: r.name,
      phone: r.phone,
      email: r.email,
      postcode: r.postcode,
      source: r.source,
      vehicles: JSON.parse(r.vehicles_json || '[]'),
    }));
    const enquiries = (enqRes.results || []).map((e: any) => ({
      id: e.id,
      customerId: e.customer_id,
      customerName: e.customer_name,
      phone: e.phone,
      email: e.email,
      channel: e.channel,
      vehicleReg: e.vehicle_reg,
      productName: e.product_name,
      score: e.score,
      status: e.status,
      isOutOfStockRequest: Boolean(e.is_out_of_stock_request),
      createdAt: e.created_at,
    }));
    const followUps = (fuRes.results || []).map((f: any) => ({
      id: f.id,
      customerName: f.customer_name,
      channel: f.channel,
      dueAt: f.due_at,
      step: f.step,
      status: f.status,
      note: f.note,
    }));
    const quotations = (qRes.results || []).map((q: any) => ({
      id: q.id,
      customerId: q.customer_id,
      customerName: q.customer_name,
      channel: q.channel,
      contactTarget: q.contact_target,
      vehicleReg: q.vehicle_reg,
      productName: q.product_name,
      subtotal: q.subtotal,
      vat: q.vat,
      total: q.total,
      status: q.status,
      payLink: q.pay_link,
      replySentAt: q.reply_sent_at,
      lastReplyText: q.last_reply_text,
    }));
    const orders = (ordRes.results || []).map((o: any) => ({
      id: o.id,
      customerName: o.customer_name,
      productName: o.product_name,
      total: o.total,
      paymentMethod: o.payment_method,
      status: o.status,
      channel: o.channel,
      createdAt: o.created_at,
    }));
    const installations = (instRes.results || []).map((j: any) => ({
      id: j.id,
      customerName: j.customer_name,
      vehicleReg: j.vehicle_reg,
      productName: j.product_name,
      installer: j.installer,
      location: j.location,
      slot: j.slot,
      slaDue: j.sla_due,
      status: j.status,
    }));
    const inboxThreads = (thrRes.results || []).map((t: any) => ({
      id: t.id,
      customerName: t.customer_name,
      channel: t.channel,
      handle: t.handle,
      quoteId: t.quote_id,
      status: t.status,
      messages: JSON.parse(t.messages_json || '[]'),
    }));

    return c.json({
      kpis: {
        customers: customers.length,
        enquiries: enquiries.length,
        pendingFollowUps: followUps.filter((f) => f.status !== 'DONE').length,
        quotationsReady: quotations.filter((q) => q.status === 'READY').length,
        orders: orders.length,
        activeInstallations: installations.length,
        fleetTrucksOnline: trkCount?.cnt || 10,
      },
      customers,
      enquiries,
      followUps,
      quotations,
      orders,
      installations,
      inboxThreads,
      installers: (installersRes.results || []).map((r: any) => ({
        id: r.id,
        name: r.name,
        email: r.email,
        phone: r.phone,
        region: r.coverage_postcode || r.region || 'UK',
        dailyCapacity: r.daily_capacity ?? 4,
        active: Boolean(r.active),
      })),
      bookings: (bookingsRes.results || []).map((r: any) => ({
        id: r.id,
        quoteId: r.quote_id,
        productId: r.product_id,
        customerName: r.customer_name,
        customerEmail: r.customer_email,
        vehicleReg: r.vehicle_reg,
        slotDate: r.slot_date,
        slotTime: r.slot_time,
        status: r.status,
      })),
      invoices: (invRes.results || []).map((r: any) => ({
        id: r.id,
        bookingId: r.booking_id,
        quoteId: r.quote_id,
        customerName: r.customer_name,
        customerEmail: r.customer_email,
        productName: r.product_name,
        total: r.total,
        status: r.status,
        issuedAt: r.issued_at,
      })),
      feedback: (fbRes.results || []).map((r: any) => ({
        id: r.id,
        bookingId: r.booking_id,
        customerName: r.customer_name,
        rating: r.rating,
        comment: r.comment,
        socialChannel: r.social_channel,
        createdAt: r.created_at,
      })),
      emailLogs: (emlRes.results || []).map((r: any) => ({
        id: r.id,
        recipientEmail: r.to_email,
        subject: r.subject,
        eventType: r.type,
        sentAt: r.sent_at,
      })),
      auditLogs: audRes.results || [],
    });
  },
);

app.openapi(
  createRoute({
    method: 'post',
    path: '/api/enquiries',
    tags: ['CRM'],
    summary: 'Create enquiry, customer, quotation & inbox thread',
    request: {
      body: {
        content: {
          'application/json': {
            schema: z.object({
              name: z.string().min(1),
              phone: z.string().min(1),
              email: z.string().email(),
              postcode: z.string().optional(),
              vehicleReg: z.string().optional(),
              productName: z.string().min(1),
              productSlug: z.string().optional(),
              sellPrice: z.number().optional(),
              channel: z.string().optional(),
              message: z.string().optional(),
              isOutOfStockRequest: z.boolean().optional(),
            }),
          },
        },
      },
    },
    responses: { 200: { description: 'Created' } },
  }),
  async (c) => {
    const p = c.req.valid('json');
    const channel = (p.channel || 'WEBSITE').toUpperCase();
    const now = new Date().toISOString();
    const custId = `cust-${Date.now()}`;
    const regUpper = p.vehicleReg ? p.vehicleReg.toUpperCase() : 'TBC';

    await c.env.DB.prepare(
      'INSERT INTO customers (id, name, phone, email, postcode, source, vehicles_json) VALUES (?, ?, ?, ?, ?, ?, ?)',
    )
      .bind(custId, p.name, p.phone, p.email, p.postcode || 'BD1', channel, JSON.stringify(p.vehicleReg ? [regUpper] : []))
      .run();

    const score = (p.vehicleReg ? 25 : 0) + (p.postcode?.toUpperCase().startsWith('BD') ? 20 : 10) + 40;
    const enqId = `enq-${Date.now()}`;
    const status = score >= 60 ? 'QUALIFIED' : 'NEW';
    await c.env.DB.prepare(
      `INSERT INTO enquiries (id, customer_id, customer_name, phone, email, channel, vehicle_reg, product_name, score, status, is_out_of_stock_request, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
      .bind(enqId, custId, p.name, p.phone, p.email, channel, regUpper, p.productName, score, status, p.isOutOfStockRequest ? 1 : 0, now)
      .run();

    const qCount = (await c.env.DB.prepare('SELECT COUNT(*) as cnt FROM quotations').first<{ cnt: number }>())?.cnt || 0;
    const quoteId = `Q-${1045 + qCount}`;
    const total = Number(p.sellPrice || 149);
    const subtotal = Number((total / 1.2).toFixed(2));
    const vat = Number((total - subtotal).toFixed(2));
    const contactTarget = channel === 'EMAIL' ? p.email : p.phone;
    const payLink = `/quote/${quoteId}`;

    await c.env.DB.prepare(
      `INSERT INTO quotations (id, customer_id, customer_name, channel, contact_target, vehicle_reg, product_name, subtotal, vat, total, status, pay_link, reply_sent_at, last_reply_text)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
      .bind(quoteId, custId, p.name, channel, contactTarget, regUpper, p.productName, subtotal, vat, total, 'READY', payLink, null, '')
      .run();

    const thrId = `thr-${Date.now()}`;
    const msgText = p.message || `${p.isOutOfStockRequest ? '[Out-of-Stock Request] ' : ''}Enquiry for ${p.productName} (${regUpper})`;
    const timeStr = new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
    await c.env.DB.prepare(
      'INSERT INTO inbox_threads (id, customer_name, channel, handle, quote_id, status, messages_json) VALUES (?, ?, ?, ?, ?, ?, ?)',
    )
      .bind(thrId, p.name, channel, contactTarget, quoteId, 'AWAITING_REPLY', JSON.stringify([{ from: 'CUSTOMER', text: msgText, time: timeStr }]))
      .run();

    await addAudit(c.env.DB, 'web-intake', 'CREATE_ENQUIRY', 'Quote', `${quoteId} created from ${channel} for ${p.productName}`);
    return c.json({
      enquiry: { id: enqId, customerName: p.name, channel, score, status },
      quotation: { id: quoteId, total, status: 'READY', payLink },
      customer: { id: custId, name: p.name },
    });
  },
);

app.openapi(
  createRoute({
    method: 'post',
    path: '/api/quotations/{id}/accept-reply',
    tags: ['CRM'],
    summary: 'Accept quotation and reply to origin channel',
    request: {
      params: z.object({ id: z.string() }),
      body: { content: { 'application/json': { schema: z.object({ replyText: z.string().optional() }).optional() } } },
    },
    responses: { 200: { description: 'Replied' }, 404: { description: 'Not found' } },
  }),
  async (c) => {
    const { id } = c.req.valid('param');
    const q = (await c.env.DB.prepare('SELECT * FROM quotations WHERE id = ?').bind(id).first()) as any;
    if (!q) return c.json({ message: 'Quotation not found' }, 404);

    let custom = '';
    try {
      const body = await c.req.json();
      custom = body?.replyText?.trim() || '';
    } catch {
      // empty body
    }

    const replyBody =
      custom ||
      `Hi ${q.customer_name}, your VELTRACKERS quote ${q.id} for ${q.product_name} (£${Number(q.total).toFixed(2)} inc VAT) is approved. Review & pay: ${q.pay_link}`;
    const formatted = `[Sent via ${q.channel} to ${q.contact_target}] ${replyBody}`;
    const sentAt = new Date().toISOString();

    await c.env.DB.prepare('UPDATE quotations SET status = ?, reply_sent_at = ?, last_reply_text = ? WHERE id = ?')
      .bind('SENT', sentAt, formatted, q.id)
      .run();

    const thr = (await c.env.DB.prepare('SELECT * FROM inbox_threads WHERE quote_id = ?').bind(q.id).first()) as any;
    if (thr) {
      const msgs = JSON.parse(thr.messages_json || '[]');
      msgs.push({
        from: 'STAFF',
        text: formatted,
        time: new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }),
      });
      await c.env.DB.prepare('UPDATE inbox_threads SET status = ?, messages_json = ? WHERE id = ?')
        .bind('REPLIED', JSON.stringify(msgs), thr.id)
        .run();
    }

    await addAudit(c.env.DB, 'crm-staff', 'ACCEPT_AND_REPLY', 'Quote', `${q.id} replied on ${q.channel} -> ${q.contact_target}`);
    const updated = await c.env.DB.prepare('SELECT * FROM quotations WHERE id = ?').bind(q.id).first();
    return c.json({ quote: updated }, 200);
  },
);

app.openapi(
  createRoute({
    method: 'patch',
    path: '/api/installations/{id}',
    tags: ['Operations'],
    summary: 'Update installation job status',
    request: {
      params: z.object({ id: z.string() }),
      body: { content: { 'application/json': { schema: z.object({ status: z.string() }) } } },
    },
    responses: { 200: { description: 'Updated' }, 404: { description: 'Not found' } },
  }),
  async (c) => {
    const { id } = c.req.valid('param');
    const { status } = c.req.valid('json');
    const job = await c.env.DB.prepare('SELECT * FROM installations WHERE id = ?').bind(id).first();
    if (!job) return c.json({ message: 'Installation job not found' }, 404);
    await c.env.DB.prepare('UPDATE installations SET status = ? WHERE id = ?').bind(status, id).run();
    await addAudit(c.env.DB, 'ops-staff', 'UPDATE_JOB', 'Job', `${id} moved to ${status}`);
    return c.json(await c.env.DB.prepare('SELECT * FROM installations WHERE id = ?').bind(id).first(), 200);
  },
);

app.openapi(
  createRoute({
    method: 'patch',
    path: '/api/follow-ups/{id}',
    tags: ['CRM'],
    summary: 'Update follow-up status',
    request: {
      params: z.object({ id: z.string() }),
      body: { content: { 'application/json': { schema: z.object({ status: z.string() }) } } },
    },
    responses: { 200: { description: 'Updated' }, 404: { description: 'Not found' } },
  }),
  async (c) => {
    const { id } = c.req.valid('param');
    const { status } = c.req.valid('json');
    const fu = await c.env.DB.prepare('SELECT * FROM follow_ups WHERE id = ?').bind(id).first();
    if (!fu) return c.json({ message: 'Follow-up not found' }, 404);
    await c.env.DB.prepare('UPDATE follow_ups SET status = ? WHERE id = ?').bind(status, id).run();
    await addAudit(c.env.DB, 'sales-staff', 'UPDATE_FOLLOWUP', 'FollowUp', `${id} -> ${status}`);
    return c.json(await c.env.DB.prepare('SELECT * FROM follow_ups WHERE id = ?').bind(id).first(), 200);
  },
);

app.doc('/openapi.json', {
  openapi: '3.1.0',
  info: {
    version: '1.0.0',
    title: 'VELTRACKERS & InvisiTrack CRM API (Cloudflare Workers + D1)',
  },
});

app.get(
  '/docs',
  Scalar({
    url: '/openapi.json',
    pageTitle: 'VELTRACKERS API Reference',
  }),
);

export default app;
