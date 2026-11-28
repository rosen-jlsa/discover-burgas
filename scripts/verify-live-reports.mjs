import nextEnv from '@next/env';
const { loadEnvConfig } = nextEnv;
import { createClient } from '@supabase/supabase-js';
import assert from 'node:assert/strict';
loadEnvConfig(process.cwd());
const base = process.env.AUDIT_BASE_URL || 'http://localhost:3001';
const message = `Automated deployment verification ${crypto.randomUUID()}`;
const key = crypto.randomUUID();
const testIp = process.env.QA_TEST_IP || '198.51.100.42';
const headers = { 'content-type': 'application/json', 'idempotency-key': key, 'x-forwarded-for': testIp };
const payload = { category: 'other', page: '/bg/report', message };
const admin = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SECRET_KEY);
let id;
try {
  assert.equal((await fetch(`${base}/api/reports`)).status, 401);
  const first = await fetch(`${base}/api/reports`, { method: 'POST', headers, body: JSON.stringify(payload) });
  assert.equal(first.status, 201, 'Report creation');
  id = (await first.json()).id;
  const replay = await fetch(`${base}/api/reports`, { method: 'POST', headers, body: JSON.stringify(payload) });
  assert.equal(replay.status, 200);
  assert.equal((await replay.json()).id, id);
  const conflict = await fetch(`${base}/api/reports`, { method: 'POST', headers, body: JSON.stringify({ ...payload, message: `${message} changed` }) });
  assert.equal(conflict.status, 422);
  const form = new FormData(); form.set('token', process.env.ADMIN_DASHBOARD_TOKEN);
  const login = await fetch(`${base}/api/admin/login`, { method: 'POST', body: form, redirect: 'manual', headers: { 'x-forwarded-for': testIp } });
  assert.equal(login.status, 303);
  const cookie = login.headers.get('set-cookie')?.split(';')[0]; assert.ok(cookie);
  const privateResponse = await fetch(`${base}/api/reports`, { headers: { cookie } });
  assert.equal(privateResponse.status, 200);
  assert.ok((await privateResponse.json()).some(report => report.id === id));
  console.log('PASS: real database write, replay, conflict, unauthorized protection, admin login and private read.');
} finally {
  if (id) {
    const { error } = await admin.from('issue_reports').delete().eq('id', id).eq('message', message);
    if (error) throw new Error('Could not remove the verification record');
    console.log('Removed only the verification record.');
  }
}

