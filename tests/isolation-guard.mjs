import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const TEST_PERSIST = path.resolve(ROOT, 'apps', 'api', '.wrangler-test', 'state');
const FORBIDDEN_PATHS = [
  path.resolve(ROOT, 'apps', 'api', '.wrangler'),
  path.resolve(ROOT, 'apps', 'api', '.wrangler', 'state'),
  path.resolve(ROOT, 'apps', 'api', 'data', 'VELTRACKERS.db'),
  path.resolve(ROOT, 'apps', 'api', 'data', 'veltrix.db'),
];

export function assertIsolation(options = {}) {
  const apiUrl = options.apiUrl || process.env.TEST_API_URL || 'http://127.0.0.1:4599/api';
  const parsed = new URL(apiUrl);

  if (!['127.0.0.1', 'localhost'].includes(parsed.hostname)) {
    throw new Error(`ISOLATION VIOLATION: Non-local API host rejected: ${apiUrl}`);
  }
  if (['4500', '3005', '3006'].includes(parsed.port)) {
    throw new Error(`ISOLATION VIOLATION: Production/dev port ${parsed.port} rejected`);
  }

  for (const forbidden of FORBIDDEN_PATHS) {
    if (TEST_PERSIST === forbidden || TEST_PERSIST.startsWith(forbidden + path.sep)) {
      throw new Error(`ISOLATION VIOLATION: Test persist path overlaps forbidden path ${forbidden}`);
    }
  }

  if (fs.existsSync(TEST_PERSIST)) {
    const stat = fs.lstatSync(TEST_PERSIST);
    if (stat.isSymbolicLink()) {
      throw new Error(`ISOLATION VIOLATION: Test persist path must not be a symlink/junction`);
    }
  }

  const wranglerTestCfg = path.resolve(ROOT, 'apps', 'api', 'wrangler.test.jsonc');
  if (!fs.existsSync(wranglerTestCfg)) {
    throw new Error(`Missing test Wrangler config: ${wranglerTestCfg}`);
  }
  const cfgText = fs.readFileSync(wranglerTestCfg, 'utf8');
  if (!cfgText.includes('veltrackers-test-db') || !cfgText.includes('00000000-0000-0000-0000-00000000test')) {
    throw new Error('ISOLATION VIOLATION: wrangler.test.jsonc must use test-only database identity');
  }

  return { testPersistPath: TEST_PERSIST, apiUrl, wranglerTestCfg };
}

export function assertUatIsolation(options = {}) {
  const UAT_PERSIST = path.resolve(ROOT, 'apps', 'api', '.wrangler-uat', 'state');
  const apiUrl = options.apiUrl || process.env.UAT_API_URL || 'http://127.0.0.1:4699/api';
  const parsed = new URL(apiUrl);

  if (!['127.0.0.1', 'localhost'].includes(parsed.hostname)) {
    throw new Error(`UAT ISOLATION VIOLATION: Non-local API host rejected: ${apiUrl}`);
  }
  if (['4500', '3005', '3006', '4599', '3095', '3096'].includes(parsed.port)) {
    throw new Error(`UAT ISOLATION VIOLATION: Port ${parsed.port} collides with dev/prod/test`);
  }

  for (const forbidden of [...FORBIDDEN_PATHS, TEST_PERSIST]) {
    if (UAT_PERSIST === forbidden || UAT_PERSIST.startsWith(forbidden + path.sep)) {
      throw new Error(`UAT ISOLATION VIOLATION: UAT persist path overlaps forbidden path ${forbidden}`);
    }
  }

  if (fs.existsSync(UAT_PERSIST)) {
    const stat = fs.lstatSync(UAT_PERSIST);
    if (stat.isSymbolicLink()) {
      throw new Error('UAT ISOLATION VIOLATION: UAT persist path must not be a symlink/junction');
    }
  }

  const wranglerUatCfg = path.resolve(ROOT, 'apps', 'api', 'wrangler.uat.jsonc');
  if (!fs.existsSync(wranglerUatCfg)) {
    throw new Error(`Missing UAT Wrangler config: ${wranglerUatCfg}`);
  }
  const cfgText = fs.readFileSync(wranglerUatCfg, 'utf8');
  if (!cfgText.includes('veltrackers-uat-db') || !cfgText.includes('00000000-0000-0000-0000-000000000uat')) {
    throw new Error('UAT ISOLATION VIOLATION: wrangler.uat.jsonc must use UAT-only database identity');
  }

  return { uatPersistPath: UAT_PERSIST, apiUrl, wranglerUatCfg };
}

if (import.meta.url === `file:///${process.argv[1].replace(/\\/g, '/')}`) {
  const mode = process.argv.includes('--uat') ? 'uat' : 'test';
  const info = mode === 'uat' ? assertUatIsolation() : assertIsolation();
  console.log(mode === 'uat' ? 'UAT_ISOLATION_GUARD_PASS' : 'ISOLATION_GUARD_PASS', JSON.stringify(info));
}
