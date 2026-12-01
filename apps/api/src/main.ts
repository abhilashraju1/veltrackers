import Fastify from 'fastify';
import cors from '@fastify/cors';
import swagger from '@fastify/swagger';
import scalarApiReference from '@scalar/fastify-api-reference';
import { serializerCompiler, validatorCompiler, ZodTypeProvider, jsonSchemaTransform } from 'fastify-type-provider-zod';
import { z } from 'zod';
import { db, seedDatabase, mapProductRow, mapTruckRow, mapCertRow, addAudit } from './db';

async function bootstrap() {
  seedDatabase(false);

  const app = Fastify({ logger: false });
  app.setValidatorCompiler(validatorCompiler);
  app.setSerializerCompiler(serializerCompiler);

  await app.register(cors, { origin: true, credentials: true });

  const port = Number(process.env.PORT || 4500);

  await app.register(swagger, {
    openapi: {
      info: {
        title: 'VELTRACKERS & InvisiTrack CRM API',
        description: 'Fastify 5 + SQLite + Zod OpenAPI 3.1 backend for VELTRACKERS',
        version: '1.0.0',
      },
      servers: [{ url: `http://localhost:${port}` }],
    },
    transform: jsonSchemaTransform,
  });

  await app.register(scalarApiReference, {
    routePrefix: '/docs',
    configuration: {
      title: 'VELTRACKERS API Reference',
      theme: 'default',
    },
  });

  app.get('/openapi.json', async () => app.swagger());

  const api = app.withTypeProvider<ZodTypeProvider>();

  api.get('/api/health', {
    schema: {
      tags: ['System'],
      summary: 'Health check',
      response: {
        200: z.object({
          status: z.string(),
          service: z.string(),
          database: z.string(),
          timestamp: z.string(),
        }),
      },
    },
    handler: async () => ({
      status: 'ok',
      service: 'VELTRACKERS-trackers-fastify-api',
      database: 'sqlite',
      timestamp: new Date().toISOString(),
    }),
  });

  api.post('/api/auth/login', {
    schema: {
      tags: ['Auth'],
      summary: 'Staff CRM login',
      body: z.object({
        email: z.string().email(),
        password: z.string().min(1),
      }),
    },
    handler: async (req, reply) => {
      const { email, password } = req.body;
      const user = db
        .prepare('SELECT id, email, name, role FROM users WHERE LOWER(email) = LOWER(?) AND password = ?')
        .get(email.trim(), password) as { id: string; email: string; name: string; role: string } | undefined;

      if (!user) {
        return reply.status(401).send({ message: 'Invalid email or password' });
      }
      addAudit(user.email, 'LOGIN', 'User', `Role ${user.role} signed in`);
      return {
        token: `vlt-jwt-${user.id}-${Date.now()}`,
        user,
      };
    },
  });

  api.get('/api/products', {
    schema: {
      tags: ['Products'],
      summary: 'List products with Amazon-style filters',
      querystring: z.object({
        install: z.string().optional(),
        brand: z.string().optional(),
        category: z.string().optional(),
        cert: z.string().optional(),
        inStock: z.string().optional(),
        make: z.string().optional(),
        q: z.string().optional(),
      }),
    },
    handler: async (req) => {
      const { install, brand, category, cert, inStock, make, q } = req.query;
      const allRows = db.prepare('SELECT * FROM products').all() as any[];
      const all = allRows.map(mapProductRow);

      let items = [...all];
      if (install === 'with') items = items.filter((p) => p.installRequired);
      if (install === 'without') items = items.filter((p) => !p.installRequired);
      if (brand && brand !== 'ALL') items = items.filter((p) => p.brand === brand);
      if (category && category !== 'ALL') items = items.filter((p) => p.category === category);
      if (cert && cert !== 'ALL') items = items.filter((p) => p.certification.includes(cert));
      if (inStock === 'true') items = items.filter((p) => p.inStock);
      if (inStock === 'false') items = items.filter((p) => !p.inStock);
      if (make && make !== 'ALL') {
        items = items.filter((p) => p.specs?.compatibleMakes?.includes(make));
      }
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

      return {
        total: items.length,
        withoutInstallCount: all.filter((p) => !p.installRequired).length,
        withInstallCount: all.filter((p) => p.installRequired).length,
        items,
      };
    },
  });

  api.get('/api/products/:slug', {
    schema: {
      tags: ['Products'],
      summary: 'Get single product by slug',
      params: z.object({ slug: z.string() }),
    },
    handler: async (req, reply) => {
      const row = db.prepare('SELECT * FROM products WHERE slug = ?').get(req.params.slug);
      if (!row) return reply.status(404).send({ message: 'Product not found' });
      return mapProductRow(row);
    },
  });

  api.post('/api/products', {
    schema: {
      tags: ['Products'],
      summary: 'Create new tracker product',
      body: z.object({
        name: z.string().min(2),
        sku: z.string().optional(),
        brand: z.string().optional(),
        category: z.string().optional(),
        installRequired: z.boolean().optional(),
        sellPrice: z.number().positive().optional(),
        inStock: z.boolean().optional(),
        subscriptionPlan: z.string().optional(),
      }),
    },
    handler: async (req) => {
      const b = req.body;
      const id = `prod-custom-${Date.now()}`;
      const sku = b.sku || `VT-${Date.now().toString().slice(-4)}`;
      const slug = `${b.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')}-${Date.now().toString().slice(-3)}`;
      const sellPrice = Number(b.sellPrice ?? 159);

      db.prepare(`
        INSERT INTO products (
          id, sku, slug, name, brand, category, install_required, certification, in_stock,
          cost_price, sell_price, fitting_fee, fitting_minutes, subscription_plan,
          warranty_months, summary, features_json, specs_json, images_json, image_url
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        id,
        sku,
        slug,
        b.name,
        b.brand || 'TrackerShop',
        b.category || 'Magnetic GPS',
        b.installRequired ? 1 : 0,
        'UKCA / CE / RED',
        b.inStock !== false ? 1 : 0,
        Math.round(sellPrice * 0.55),
        sellPrice,
        0,
        0,
        b.subscriptionPlan || '£9.99/mo',
        24,
        `${b.name} added via VELTRACKERS Monitoring & Products console.`,
        JSON.stringify(['4G LTE UK/EU', 'Live GPS', 'App & Web Portal']),
        JSON.stringify({
          battery: '4G Hardware',
          ipRating: 'IP67',
          network: '4G LTE UK/EU',
          dimensions: 'Standard',
          compatibleMakes: ['All Vehicles'],
        }),
        JSON.stringify(['/images/products/magnetic-pod.png', '/images/products/topup-sim.png']),
        '/images/products/magnetic-pod.png',
      );
      addAudit('admin', 'CREATE_PRODUCT', 'Product', `Added ${sku} (${b.name})`);
      const created = db.prepare('SELECT * FROM products WHERE id = ?').get(id);
      return mapProductRow(created);
    },
  });

  api.patch('/api/products/:id/toggle-stock', {
    schema: {
      tags: ['Products'],
      summary: 'Toggle product in-stock status',
      params: z.object({ id: z.string() }),
    },
    handler: async (req, reply) => {
      const row = db.prepare('SELECT * FROM products WHERE id = ?').get(req.params.id) as any;
      if (!row) return reply.status(404).send({ message: 'Product not found' });
      const nextStock = row.in_stock ? 0 : 1;
      db.prepare('UPDATE products SET in_stock = ? WHERE id = ?').run(nextStock, req.params.id);
      addAudit('admin', 'TOGGLE_STOCK', 'Product', `${row.sku} inStock=${Boolean(nextStock)}`);
      return mapProductRow(db.prepare('SELECT * FROM products WHERE id = ?').get(req.params.id));
    },
  });

  api.get('/api/fleet/telemetry', {
    schema: {
      tags: ['Fleet & Monitoring'],
      summary: 'Get 10-truck fleet telemetry (anonymized demo for public, live for CRM)',
      querystring: z.object({
        mode: z.enum(['demo', 'live']).optional(),
      }),
    },
    handler: async (req) => {
      const mode = req.query.mode || 'demo';
      const rows = db.prepare('SELECT * FROM trucks').all() as any[];
      const locRows = db
        .prepare('SELECT truck_id, lat, lng FROM truck_locations ORDER BY recorded_at ASC')
        .all() as Array<{ truck_id: string; lat: number; lng: number }>;

      const trailsByTruck: Record<string, Array<[number, number]>> = {};
      for (const l of locRows) {
        if (!trailsByTruck[l.truck_id]) trailsByTruck[l.truck_id] = [];
        trailsByTruck[l.truck_id].push([l.lat, l.lng]);
      }

      const trucks = rows.map(mapTruckRow).map((t, idx) => {
        const isMoving = t.status === 'Moving';
        const delta = mode === 'demo' && isMoving ? (Math.random() - 0.5) * 0.004 : 0;
        const speedJitter =
          mode === 'demo' && isMoving
            ? Math.max(48, Math.min(60, t.speedMph + Math.round((Math.random() - 0.5) * 4)))
            : t.speedMph;
        const lat = Number((t.lat + delta).toFixed(4));
        const lng = Number((t.lng + delta).toFixed(4));
        const trail = trailsByTruck[t.id] ? [...trailsByTruck[t.id], [lat, lng] as [number, number]] : [[lat, lng] as [number, number]];

        if (mode === 'demo') {
          const num = String(idx + 1).padStart(2, '0');
          return {
            ...t,
            unitCode: `DEMO-TRK-${num}`,
            reg: `DEMO ${num}`,
            driver: `Demo Driver #${idx + 1}`,
            imei: `DEMO-UNIT-${num}`,
            lat,
            lng,
            speedMph: speedJitter,
            lastPing: 'Demo (5s)',
            trail,
          };
        }

        return {
          ...t,
          lat,
          lng,
          speedMph: speedJitter,
          trail,
        };
      });

      return {
        mode,
        isDemo: mode === 'demo',
        totalTrucks: trucks.length,
        movingCount: trucks.filter((t) => t.status === 'Moving').length,
        idleCount: trucks.filter((t) => t.status === 'Idle').length,
        stoppedCount: trucks.filter((t) => t.status === 'Stopped').length,
        trucks,
      };
    },
  });

  api.post('/api/telemetry/ingest', {
    schema: {
      tags: ['Fleet & Monitoring'],
      summary: 'Ingest real-time 4G GPS hardware ping by IMEI',
      body: z.object({
        imei: z.string().min(5),
        lat: z.number(),
        lng: z.number(),
        speedMph: z.number().min(0),
        status: z.enum(['Moving', 'Idle', 'Stopped']).optional(),
        fuelPct: z.number().min(0).max(100).optional(),
        locationName: z.string().optional(),
      }),
    },
    handler: async (req, reply) => {
      const b = req.body;
      const truck = db.prepare('SELECT * FROM trucks WHERE imei = ?').get(b.imei) as any;
      if (!truck) {
        return reply.status(404).send({ message: `Unknown tracker IMEI: ${b.imei}` });
      }
      const status = b.status || (b.speedMph > 2 ? 'Moving' : 'Idle');
      const now = new Date().toISOString();
      db.prepare(`
        UPDATE trucks
        SET lat = ?, lng = ?, speed_mph = ?, status = ?, fuel_pct = COALESCE(?, fuel_pct),
            location_name = COALESCE(?, location_name), last_ping = 'Live GPS'
        WHERE id = ?
      `).run(b.lat, b.lng, Math.round(b.speedMph), status, b.fuelPct ?? null, b.locationName ?? null, truck.id);

      db.prepare('INSERT INTO truck_locations (id, truck_id, lat, lng, speed_mph, recorded_at) VALUES (?, ?, ?, ?, ?, ?)').run(
        `loc-${truck.id}-${Date.now()}`,
        truck.id,
        b.lat,
        b.lng,
        Math.round(b.speedMph),
        now,
      );

      return { ok: true, truckId: truck.id, unitCode: truck.unit_code, imei: b.imei, status };
    },
  });

  api.get('/api/certificates', {
    schema: {
      tags: ['Certificates'],
      summary: 'List GlobalMetrics & Thatcham certificates',
    },
    handler: async () => {
      const rows = db.prepare('SELECT * FROM certificates').all() as any[];
      return rows.map(mapCertRow);
    },
  });

  api.get('/api/crm/overview', {
    schema: {
      tags: ['CRM'],
      summary: 'Get CRM dashboard overview',
    },
    handler: async () => {
      const customers = (db.prepare('SELECT * FROM customers').all() as any[]).map((c) => ({
        id: c.id,
        name: c.name,
        phone: c.phone,
        email: c.email,
        postcode: c.postcode,
        source: c.source,
        vehicles: JSON.parse(c.vehicles_json),
      }));
      const enquiries = (db.prepare('SELECT * FROM enquiries ORDER BY created_at DESC').all() as any[]).map((e) => ({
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
      const followUps = (db.prepare('SELECT * FROM follow_ups').all() as any[]).map((f) => ({
        id: f.id,
        customerName: f.customer_name,
        channel: f.channel,
        dueAt: f.due_at,
        step: f.step,
        status: f.status,
        note: f.note,
      }));
      const quotations = (db.prepare('SELECT * FROM quotations').all() as any[]).map((q) => ({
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
      const orders = (db.prepare('SELECT * FROM orders ORDER BY created_at DESC').all() as any[]).map((o) => ({
        id: o.id,
        customerName: o.customer_name,
        productName: o.product_name,
        total: o.total,
        paymentMethod: o.payment_method,
        status: o.status,
        channel: o.channel,
        createdAt: o.created_at,
      }));
      const installations = (db.prepare('SELECT * FROM installations').all() as any[]).map((j) => ({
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
      const inboxThreads = (db.prepare('SELECT * FROM inbox_threads').all() as any[]).map((t) => ({
        id: t.id,
        customerName: t.customer_name,
        channel: t.channel,
        handle: t.handle,
        quoteId: t.quote_id,
        status: t.status,
        messages: JSON.parse(t.messages_json),
      }));
      const auditLogs = db.prepare('SELECT * FROM audit_logs ORDER BY time DESC LIMIT 20').all();
      const trucksCount = (db.prepare('SELECT COUNT(*) as cnt FROM trucks').get() as { cnt: number }).cnt;

      return {
        kpis: {
          customers: customers.length,
          enquiries: enquiries.length,
          pendingFollowUps: followUps.filter((f) => f.status !== 'DONE').length,
          quotationsReady: quotations.filter((q) => q.status === 'READY').length,
          orders: orders.length,
          activeInstallations: installations.length,
          fleetTrucksOnline: trucksCount,
        },
        customers,
        enquiries,
        followUps,
        quotations,
        orders,
        installations,
        inboxThreads,
        auditLogs,
      };
    },
  });

  api.post('/api/enquiries', {
    schema: {
      tags: ['CRM'],
      summary: 'Create enquiry, customer, quotation & inbox thread',
      body: z.object({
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
    handler: async (req) => {
      const p = req.body;
      const channel = (p.channel || 'WEBSITE').toUpperCase();
      const now = new Date().toISOString();
      const custId = `cust-${Date.now()}`;
      const regUpper = p.vehicleReg ? p.vehicleReg.toUpperCase() : 'TBC';

      db.prepare('INSERT INTO customers (id, name, phone, email, postcode, source, vehicles_json) VALUES (?, ?, ?, ?, ?, ?, ?)').run(
        custId,
        p.name,
        p.phone,
        p.email,
        p.postcode || 'BD1',
        channel,
        JSON.stringify(p.vehicleReg ? [regUpper] : []),
      );

      const score = (p.vehicleReg ? 25 : 0) + (p.postcode?.toUpperCase().startsWith('BD') ? 20 : 10) + 40;
      const enqId = `enq-${Date.now()}`;
      const status = score >= 60 ? 'QUALIFIED' : 'NEW';
      db.prepare(`
        INSERT INTO enquiries (id, customer_id, customer_name, phone, email, channel, vehicle_reg, product_name, score, status, is_out_of_stock_request, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(enqId, custId, p.name, p.phone, p.email, channel, regUpper, p.productName, score, status, p.isOutOfStockRequest ? 1 : 0, now);

      const quoteCount = (db.prepare('SELECT COUNT(*) as cnt FROM quotations').get() as { cnt: number }).cnt;
      const quoteId = `Q-${1045 + quoteCount}`;
      const total = Number(p.sellPrice || 149);
      const subtotal = Number((total / 1.2).toFixed(2));
      const vat = Number((total - subtotal).toFixed(2));
      const contactTarget = channel === 'EMAIL' ? p.email : p.phone;
      const payLink = `https://pay.veltrackers.co.uk/stripe/${quoteId}`;

      db.prepare(`
        INSERT INTO quotations (id, customer_id, customer_name, channel, contact_target, vehicle_reg, product_name, subtotal, vat, total, status, pay_link, reply_sent_at, last_reply_text)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(quoteId, custId, p.name, channel, contactTarget, regUpper, p.productName, subtotal, vat, total, 'READY', payLink, null, '');

      const thrId = `thr-${Date.now()}`;
      const msgText =
        p.message ||
        `${p.isOutOfStockRequest ? '[Out-of-Stock Request] ' : ''}Enquiry for ${p.productName} (${regUpper})`;
      const timeStr = new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
      db.prepare('INSERT INTO inbox_threads (id, customer_name, channel, handle, quote_id, status, messages_json) VALUES (?, ?, ?, ?, ?, ?, ?)').run(
        thrId,
        p.name,
        channel,
        contactTarget,
        quoteId,
        'AWAITING_REPLY',
        JSON.stringify([{ from: 'CUSTOMER', text: msgText, time: timeStr }]),
      );

      addAudit('web-intake', 'CREATE_ENQUIRY', 'Quote', `${quoteId} created from ${channel} for ${p.productName}`);
      return {
        enquiry: { id: enqId, customerName: p.name, channel, score, status },
        quotation: { id: quoteId, total, status: 'READY', payLink },
        customer: { id: custId, name: p.name },
      };
    },
  });

  api.post('/api/quotations/:id/accept-reply', {
    schema: {
      tags: ['CRM'],
      summary: 'Accept quotation and reply to origin channel',
      params: z.object({ id: z.string() }),
      body: z.object({ replyText: z.string().optional() }).optional(),
    },
    handler: async (req, reply) => {
      const q = db.prepare('SELECT * FROM quotations WHERE id = ?').get(req.params.id) as any;
      if (!q) return reply.status(404).send({ message: 'Quotation not found' });

      const custom = req.body?.replyText?.trim();
      const replyBody =
        custom ||
        `Hi ${q.customer_name}, your VELTRACKERS quote ${q.id} for ${q.product_name} (£${Number(q.total).toFixed(2)} inc VAT) is approved. Pay via Card/Klarna/Clearpay: ${q.pay_link}`;
      const formatted = `[Sent via ${q.channel} to ${q.contact_target}] ${replyBody}`;
      const sentAt = new Date().toISOString();

      db.prepare('UPDATE quotations SET status = ?, reply_sent_at = ?, last_reply_text = ? WHERE id = ?').run(
        'SENT',
        sentAt,
        formatted,
        q.id,
      );

      const thr = db.prepare('SELECT * FROM inbox_threads WHERE quote_id = ?').get(q.id) as any;
      if (thr) {
        const msgs = JSON.parse(thr.messages_json);
        msgs.push({
          from: 'STAFF',
          text: formatted,
          time: new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }),
        });
        db.prepare('UPDATE inbox_threads SET status = ?, messages_json = ? WHERE id = ?').run(
          'REPLIED',
          JSON.stringify(msgs),
          thr.id,
        );
      }

      addAudit('crm-staff', 'ACCEPT_AND_REPLY', 'Quote', `${q.id} replied on ${q.channel} -> ${q.contact_target}`);
      return {
        quote: db.prepare('SELECT * FROM quotations WHERE id = ?').get(q.id),
      };
    },
  });

  api.patch('/api/installations/:id', {
    schema: {
      tags: ['Operations'],
      summary: 'Update installation job status',
      params: z.object({ id: z.string() }),
      body: z.object({ status: z.string() }),
    },
    handler: async (req, reply) => {
      const job = db.prepare('SELECT * FROM installations WHERE id = ?').get(req.params.id);
      if (!job) return reply.status(404).send({ message: 'Installation job not found' });
      db.prepare('UPDATE installations SET status = ? WHERE id = ?').run(req.body.status, req.params.id);
      addAudit('ops-staff', 'UPDATE_JOB', 'Job', `${req.params.id} moved to ${req.body.status}`);
      return db.prepare('SELECT * FROM installations WHERE id = ?').get(req.params.id);
    },
  });

  api.patch('/api/follow-ups/:id', {
    schema: {
      tags: ['CRM'],
      summary: 'Update follow-up status',
      params: z.object({ id: z.string() }),
      body: z.object({ status: z.string() }),
    },
    handler: async (req, reply) => {
      const fu = db.prepare('SELECT * FROM follow_ups WHERE id = ?').get(req.params.id);
      if (!fu) return reply.status(404).send({ message: 'Follow-up not found' });
      db.prepare('UPDATE follow_ups SET status = ? WHERE id = ?').run(req.body.status, req.params.id);
      addAudit('sales-staff', 'UPDATE_FOLLOWUP', 'FollowUp', `${req.params.id} -> ${req.body.status}`);
      return db.prepare('SELECT * FROM follow_ups WHERE id = ?').get(req.params.id);
    },
  });

  await app.listen({ port, host: '0.0.0.0' });
  console.log(`VELTRACKERS Fastify 5 API listening on http://localhost:${port}`);
  console.log(`Scalar API Reference available at http://localhost:${port}/docs`);
}

bootstrap();
