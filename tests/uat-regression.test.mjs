import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { assertIsolation, assertUatIsolation } from './isolation-guard.mjs';

const { apiUrl } = assertIsolation();
const WEB_URL = process.env.TEST_WEB_URL || 'http://127.0.0.1:3095';

test('UAT-01: Isolation guards pass for both Test and UAT configs and built bundles leak zero localhost:4500', () => {
  const uatInfo = assertUatIsolation();
  assert.ok(uatInfo.uatPersistPath.includes('.wrangler-uat'));
  const out = execFileSync('node', ['scripts/verify-api-url-config.mjs', apiUrl, 'test'], { encoding: 'utf8' });
  assert.ok(out.includes('API_URL_CONFIG_VERIFY_PASS'));
});

test('UAT-02: Navbar utility bar avoids 320px mid-word clipping (UAT-DEF-02) and homepage responds 200', async () => {
  const navbarSrc = fs.readFileSync(path.resolve('apps/web/src/components/Navbar.tsx'), 'utf8');
  assert.ok(navbarSrc.includes('hidden min-[380px]:inline'), 'Responsive suffix hiding below 380px must be present');
  const res = await fetch(`${WEB_URL}/`);
  assert.equal(res.status, 200);
});

test('UAT-03: Web and Admin next.config.mjs isolate distDir per environment to prevent routes-manifest ENOENT', () => {
  for (const app of ['web', 'admin']) {
    const cfg = fs.readFileSync(path.resolve(`apps/${app}/next.config.mjs`), 'utf8');
    assert.ok(cfg.includes("'.next-test'"), `apps/${app}/next.config.mjs must isolate .next-test`);
    assert.ok(cfg.includes("'.next-uat'"), `apps/${app}/next.config.mjs must isolate .next-uat`);
    assert.ok(cfg.includes('distDir'), `apps/${app}/next.config.mjs must configure distDir`);
  }
});
