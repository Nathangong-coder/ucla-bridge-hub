import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';

// Integration check: use only the public app credentials, never a privileged key.
const env = Object.fromEntries([...readFileSync('.env', 'utf8').matchAll(/^(VITE_SUPABASE_\w+)="([^"]*)"/gm)].map((m) => [m[1], m[2]]));
const base = env.VITE_SUPABASE_URL;
const headers = { apikey: env.VITE_SUPABASE_PUBLISHABLE_KEY, 'Content-Type': 'application/json' };
assert.ok(base && headers.apikey, 'Public app connection must be configured');

for (const table of ['archive_weeks', 'archive_photos']) {
  const response = await fetch(`${base}/rest/v1/${table}?select=id&limit=1`, { headers });
  assert.equal(response.status, 200, `Visitors can read ${table}`);
  assert.ok(Array.isArray(await response.json()));
  console.log(`PASS: public read of ${table}`);
}
for (const table of ['officers', 'club_settings']) {
  const response = await fetch(`${base}/rest/v1/${table}?select=*`, { headers });
  // RLS may hide every row with 200/[] instead of returning an access error.
  // The officer table has real approved rows, so [] verifies they stay private.
  if (response.status === 200) {
    assert.deepEqual(await response.json(), [], `Visitors cannot see private ${table} rows`);
  } else {
    assert.ok([401, 403].includes(response.status), `Visitors cannot read ${table}`);
  }
  console.log(`PASS: private ${table} denied`);
}
for (const [table, body] of [
  ['archive_weeks', { academic_year: 2026, quarter: 'fall', week: 1 }],
  ['officers', { email: 'unauthorized-access-check@example.invalid' }],
  ['club_settings', { key: 'unauthorized-access-check', value: 'denied' }],
]) {
  const response = await fetch(`${base}/rest/v1/${table}`, { method: 'POST', headers, body: JSON.stringify(body) });
  assert.ok([401, 403].includes(response.status), `Visitors cannot write ${table}`);
  console.log(`PASS: unauthorized write to ${table} denied`);
}
const roleCheck = await fetch(`${base}/rest/v1/rpc/is_officer`, { method: 'POST', headers, body: '{}' });
assert.ok([401, 403].includes(roleCheck.status), 'Officer checks require sign-in');
console.log('PASS: anonymous officer check denied');
