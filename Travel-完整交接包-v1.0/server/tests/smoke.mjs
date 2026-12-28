#!/usr/bin/env node
/**
 * Self-contained acceptance test for the Travel Journal server.
 * Run from the package root:  node server/tests/smoke.mjs
 */
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import os from 'node:os';
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const SERVER = path.join(HERE, '..', 'server.mjs');
const PKG = path.resolve(HERE, '..', '..');
const PORT = 19000 + Math.floor(Math.random() * 5000);
const BASE = 'http://127.0.0.1:' + PORT;
const TOKEN = 'smoke-test-token';
const dataDir = await fs.mkdtemp(path.join(os.tmpdir(), 'travel-server-'));
const child = spawn(process.execPath, [SERVER], {
  env: { ...process.env, PORT: String(PORT), HOST: '127.0.0.1', DATA_DIR: dataDir, PACKAGE_ROOT: PKG, TRAVEL_API_TOKEN: TOKEN, QUIET: '1' },
  stdio: ['ignore', 'pipe', 'pipe']
});
let serverLog = '';
child.stdout.on('data', d => serverLog += d);
child.stderr.on('data', d => serverLog += d);
const AUTH = { Authorization: 'Bearer ' + TOKEN };
let passed = 0;
function ok(condition, message) { assert.ok(condition, message); passed++; }
async function req(url, init = {}) {
  const res = await fetch(BASE + url, init);
  const type = res.headers.get('content-type') || '';
  const body = type.includes('json') ? await res.json() : await res.text();
  return { res, body };
}

try {
  let alive = false;
  for (let i = 0; i < 80; i++) {
    try { const r = await fetch(BASE + '/api/health'); if (r.ok) { alive = true; break; } } catch {}
    if (child.exitCode !== null) break;
    await new Promise(r => setTimeout(r, 100));
  }
  if (!alive) throw new Error('server did not start\n' + serverLog);

  // Static page is served and includes the integrated bridge.
  const home = await req('/');
  ok(home.res.status === 200 && home.body.includes('id="travelj-interface"'), 'serves integrated Travel.html');
  ok(home.body.includes('id="v2-app"'), 'full source is present');

  // Public health check.
  let r = await req('/api/health');
  ok(r.res.status === 200 && r.body.ok === true && r.body.name === 'travel-journal-server', 'health is public');

  // Auth enforcement.
  r = await req('/api/travel/journal?collection=smoke');
  ok(r.res.status === 401 && r.body.error.code === 'UNAUTHORIZED', 'journal requires Bearer token');

  // Empty journal.
  r = await req('/api/travel/journal?collection=smoke', { headers: AUTH });
  ok(r.res.status === 200 && r.body.exists === false && r.body.revision === 0 && r.body.entries.length === 0, 'empty journal starts at revision 0');

  // PUT first snapshot.
  const entries = [
    { id: 'a', name: '杭州', x: 120.15, y: 30.24, date: '2026-01-15', theme: 0, items: [] },
    { id: 'b', name: '东京', x: 139.74, y: 35.66, date: '2026-04-06', theme: 1, items: [] }
  ];
  r = await req('/api/travel/journal', { method: 'PUT', headers: { ...AUTH, 'Content-Type': 'application/json' }, body: JSON.stringify({ collection: 'smoke', entries, expectedRevision: 0 }) });
  ok(r.res.status === 200 && r.body.ok && r.body.revision === 1 && r.body.count === 2, 'first PUT creates revision 1');

  // GET returns entries.
  r = await req('/api/travel/journal?collection=smoke', { headers: AUTH });
  ok(r.res.status === 200 && r.body.exists && r.body.entries.length === 2 && r.body.revision === 1 && r.body.updatedAt, 'GET returns the saved snapshot');

  // Optimistic concurrency.
  r = await req('/api/travel/journal', { method: 'PUT', headers: { ...AUTH, 'Content-Type': 'application/json' }, body: JSON.stringify({ collection: 'smoke', entries, expectedRevision: 0 }) });
  ok(r.res.status === 409 && r.body.error.code === 'REVISION_CONFLICT' && r.body.error.details.currentRevision === 1, 'stale expectedRevision returns 409');

  // Update.
  r = await req('/api/travel/journal', { method: 'PUT', headers: { ...AUTH, 'Content-Type': 'application/json' }, body: JSON.stringify({ collection: 'smoke', entries: entries.slice(0, 1), expectedRevision: 1 }) });
  ok(r.res.status === 200 && r.body.revision === 2 && r.body.count === 1, 'second PUT creates revision 2');

  // Validation.
  r = await req('/api/travel/journal', { method: 'PUT', headers: { ...AUTH, 'Content-Type': 'application/json' }, body: JSON.stringify({ collection: 'smoke', entries: [{ id: 'bad', x: 1, y: 2, date: '2026-01-01' }] }) });
  ok(r.res.status === 422 && r.body.error.code === 'INVALID_NAME', 'entry validation returns 422');

  // Upload JSON base64.
  r = await req('/api/files', {
    method: 'POST', headers: { ...AUTH, 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: '小组说明.txt', mime: 'text/plain', dataBase64: Buffer.from('hello from group file').toString('base64'), collection: 'portable' })
  });
  ok(r.res.status === 201 && r.body.file && r.body.file.size === 21 && r.body.file.url.startsWith('/uploads/'), 'JSON base64 upload works');
  const file1 = r.body.file;
  let fr = await fetch(BASE + file1.url);
  ok(fr.status === 200 && (await fr.text()) === 'hello from group file', 'uploaded file is downloadable');

  // Multipart upload with a UTF-8 filename.
  const form = new FormData();
  form.append('file', new Blob(['multipart-content'], { type: 'text/plain' }), '小组名单.txt');
  form.append('collection', 'portable');
  const up = await req('/api/files', { method: 'POST', headers: AUTH, body: form });
  ok(up.res.status === 201 && up.body.file.name === '小组名单.txt' && up.body.file.collection === 'portable', 'multipart upload preserves filename + collection');
  const file2 = up.body.file;

  // List.
  r = await req('/api/files?collection=portable', { headers: AUTH });
  ok(r.res.status === 200 && r.body.count === 2 && r.body.files.some(f => f.id === file2.id), 'file listing filters by collection');

  // Delete.
  r = await req('/api/files/' + file1.id, { method: 'DELETE', headers: AUTH });
  ok(r.res.status === 200 && r.body.ok, 'file delete works');
  fr = await fetch(BASE + file1.url);
  ok(fr.status === 404, 'deleted file is no longer served');

  // CORS preflight + list.
  r = await req('/api/travel/journal', { method: 'OPTIONS', headers: { Origin: 'http://example.test', 'Access-Control-Request-Method': 'GET' } });
  ok(r.res.status === 204 && r.res.headers.get('access-control-allow-origin') === '*', 'CORS preflight works');
  r = await req('/api/travel/journals', { headers: AUTH });
  ok(r.res.status === 200 && r.body.journals.some(j => j.collection === 'smoke' && j.revision === 2), 'journal listing works');

  console.log('PASS · ' + passed + ' checks');
  console.log('  server: ' + BASE);
  console.log('  temp data: ' + dataDir);
} catch (e) {
  console.error('FAIL:', e.message);
  console.error(serverLog);
  process.exitCode = 1;
} finally {
  child.kill('SIGTERM');
  await new Promise(r => { child.once('exit', r); setTimeout(r, 1500); });
  await fs.rm(dataDir, { recursive: true, force: true }).catch(() => {});
}
