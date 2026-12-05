import fs from 'node:fs';
import path from 'node:path';

const expectedApiUrl = process.argv[2];
const mode = process.argv[3] || process.env.VELTRACKERS_ISOLATED_MODE || '';
if (!expectedApiUrl || expectedApiUrl.includes(':4500')) {
  console.error('Usage: node scripts/verify-api-url-config.mjs <expected-isolated-api-url> [test|uat]');
  process.exit(1);
}

const distDirName = mode === 'test' ? '.next-test' : mode === 'uat' ? '.next-uat' : '.next';
const dirs = [
  path.resolve('apps/web', distDirName, 'server'),
  path.resolve('apps/web', distDirName, 'static/chunks'),
  path.resolve('apps/admin', distDirName, 'server'),
  path.resolve('apps/admin', distDirName, 'static/chunks'),
];

let foundExpected = 0;
const leakedBusinessUrl = [];

function scan(dir) {
  if (!fs.existsSync(dir)) return;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) scan(full);
    else if (entry.name.endsWith('.js')) {
      const content = fs.readFileSync(full, 'utf8');
      if (content.includes(expectedApiUrl)) foundExpected++;
      if (content.includes('localhost:4500/api')) leakedBusinessUrl.push(full);
    }
  }
}

for (const d of dirs) scan(d);

if (leakedBusinessUrl.length > 0 || foundExpected === 0) {
  console.error('API_URL_CONFIG_VERIFY_FAIL', { expectedApiUrl, distDirName, foundExpected, leakedBusinessUrl });
  process.exit(1);
}

console.log('API_URL_CONFIG_VERIFY_PASS', JSON.stringify({ expectedApiUrl, distDirName, foundExpected, leakedBusinessUrl: 0 }));
