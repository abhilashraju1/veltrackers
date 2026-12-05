import test from 'node:test';
import assert from 'node:assert/strict';

const WEB_URL = process.env.TEST_WEB_URL || 'http://127.0.0.1:3095';
const ADMIN_URL = process.env.TEST_ADMIN_URL || 'http://127.0.0.1:3096';

test('SEO-01: /robots.txt & /sitemap.xml respond 200 and exclude private/synthetic routes', async () => {
  const robotsRes = await fetch(`${WEB_URL}/robots.txt`);
  assert.equal(robotsRes.status, 200);
  const robotsTxt = await robotsRes.text();
  assert.ok(robotsTxt.includes('User-Agent: *') || robotsTxt.includes('User-agent: *'));
  assert.ok(!robotsTxt.includes('http://localhost:3005/sitemap.xml'));

  const sitemapRes = await fetch(`${WEB_URL}/sitemap.xml`);
  assert.equal(sitemapRes.status, 200);
  const sitemapXml = await sitemapRes.text();
  assert.ok(sitemapXml.includes('<urlset'));
  assert.ok(!sitemapXml.includes('test-self-install-tracker'));
  assert.ok(!sitemapXml.includes('/track'));
  assert.ok(!sitemapXml.includes('/quote/'));
  assert.ok(!sitemapXml.includes('/invoice/'));
});

test('SEO-02: Private customer and admin routes emit noindex, nofollow metadata', async () => {
  for (const url of [
    `${WEB_URL}/track`,
    `${WEB_URL}/quote/TEST-Q-01`,
    `${WEB_URL}/invoice/TEST-INV-01`,
    `${WEB_URL}/feedback/TEST-BK-01`,
    `${ADMIN_URL}/`,
  ]) {
    const res = await fetch(url);
    assert.equal(res.status, 200, `Expected 200 for ${url}`);
    const html = await res.text();
    assert.ok(
      html.includes('noindex') && html.includes('nofollow'),
      `Expected noindex, nofollow metadata on ${url}`,
    );
  }
  const webCrm = await fetch(`${WEB_URL}/crm`);
  assert.ok([404, 200].includes(webCrm.status));
});

test('SEO-03: Public product detail emits clean Product JSON-LD without costPrice, aggregateRating, or localhost:3005', async () => {
  const res = await fetch(`${WEB_URL}/products/test-self-install-tracker`);
  assert.equal(res.status, 200);
  const html = await res.text();
  assert.ok(html.includes('"@type":"Product"') || html.includes('"@type": "Product"'));
  assert.ok(html.includes('"priceCurrency":"GBP"') || html.includes('"priceCurrency": "GBP"'));
  assert.ok(!html.includes('costPrice'));
  assert.ok(!html.includes('aggregateRating'));
  assert.ok(!html.includes('http://localhost:3005'));
});
