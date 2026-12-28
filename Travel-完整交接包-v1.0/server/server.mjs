#!/usr/bin/env node
/**
 * Travel Journal server — zero-dependency Node.js API + static host.
 *
 *   node server/server.mjs
 *   POST/GET/PUT JSON journal snapshots, multipart/base64 file uploads.
 *   Data is stored as plain files in server/data (or DATA_DIR).
 */
import http from 'node:http';
import fs from 'node:fs/promises';
import { createReadStream, readFileSync } from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
// A tiny .env reader keeps the package zero-dependency. Real environment
// variables take precedence, so Docker/PaaS configuration always wins.
(function loadDotEnv() {
  let text;
  try { text = readFileSync(path.join(HERE, '.env'), 'utf8'); } catch { return; }
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith('#')) continue;
    const i = line.indexOf('=');
    if (i < 1) continue;
    const key = line.slice(0, i).trim();
    let value = line.slice(i + 1).trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) value = value.slice(1, -1);
    if (process.env[key] === undefined) process.env[key] = value;
  }
})();
const ROOT = path.resolve(process.env.PACKAGE_ROOT || path.join(HERE, '..'));
const DATA_DIR = path.resolve(process.env.DATA_DIR || path.join(HERE, 'data'));
const UPLOAD_DIR = path.join(DATA_DIR, 'uploads');
const JOURNAL_DIR = path.join(DATA_DIR, 'journals');
const FILES_INDEX = path.join(DATA_DIR, 'files.json');
const VERSION = '1.0.0';
const NAME = 'travel-journal-server';
const PORT = Number(process.env.PORT || 8787);
const HOST = process.env.HOST || '127.0.0.1';
const API_TOKEN = process.env.TRAVEL_API_TOKEN || '';
const CORS_LIST = (process.env.CORS_ORIGIN || '*').split(',').map(s => s.trim()).filter(Boolean);
const MAX_UPLOAD_MB = Math.max(1, Number(process.env.MAX_UPLOAD_MB || 40));
const MAX_JSON_MB = Math.max(4, Number(process.env.MAX_JSON_MB || 80));
const MAX_UPLOAD_BYTES = Math.round(MAX_UPLOAD_MB * 1024 * 1024);
const MAX_JSON_BYTES = Math.round(MAX_JSON_MB * 1024 * 1024);
const BLOCKED_MIME = new Set([
  'text/html', 'application/xhtml+xml', 'image/svg+xml', 'text/javascript',
  'application/javascript', 'application/x-javascript', 'application/x-sh'
]);
const BLOCKED_EXT = new Set(['.html', '.htm', '.xhtml', '.svg', '.js', '.mjs', '.cjs', '.php', '.exe', '.sh', '.bat', '.cmd', '.ps1']);
const MIME = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.md': 'text/markdown; charset=utf-8', '.txt': 'text/plain; charset=utf-8',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.gif': 'image/gif', '.webp': 'image/webp',
  '.mp3': 'audio/mpeg', '.m4a': 'audio/mp4', '.ogg': 'audio/ogg', '.wav': 'audio/wav', '.pdf': 'application/pdf',
  '.zip': 'application/zip', '.jsonld': 'application/ld+json'
};

class HttpError extends Error {
  constructor(status, code, message, details) {
    super(message);
    this.status = status; this.code = code; this.details = details;
  }
}
function fail(status, code, message, details) { throw new HttpError(status, code, message, details); }
function clampText(v, max) { return String(v == null ? '' : v).replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, max); }
function validCollection(value, fallback = 'default') {
  let s = value == null || value === '' ? fallback : String(value).trim();
  if (!/^[A-Za-z0-9_-]{1,40}$/.test(s)) fail(400, 'INVALID_COLLECTION', 'collection 只能包含字母、数字、下划线和短横线（最多 40 字）');
  return s;
}
function allowedOrigin(req) {
  const origin = req.headers.origin;
  if (CORS_LIST.includes('*')) return '*';
  if (origin && CORS_LIST.includes(origin)) return origin;
  return null;
}
function corsHeaders(req) {
  let allow = allowedOrigin(req);
  if (!allow) return { Vary: 'Origin' };
  return {
    'Access-Control-Allow-Origin': allow,
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
    'Access-Control-Max-Age': '600',
    ...(allow === '*' ? {} : { 'Access-Control-Allow-Credentials': 'true', Vary: 'Origin' })
  };
}
function send(res, status, body, type = 'application/json; charset=utf-8', extra = {}) {
  const buf = Buffer.isBuffer(body) ? body : Buffer.from(String(body));
  res.writeHead(status, {
    'Content-Type': type,
    'Content-Length': buf.length,
    'X-Content-Type-Options': 'nosniff',
    'Cache-Control': 'no-store',
    ...extra
  });
  res.end(buf);
}
function json(req, res, status, payload, extra = {}) {
  send(res, status, JSON.stringify(payload), 'application/json; charset=utf-8', { ...corsHeaders(req), ...extra });
}
function jsonError(req, res, error, extra = {}) {
  let e = error instanceof HttpError ? error : new HttpError(500, 'INTERNAL_ERROR', '服务器内部错误');
  if (!(error instanceof HttpError)) console.error(error);
  let errorBody = { code: e.code, message: e.message };
  if (e.details !== undefined) errorBody.details = e.details;
  json(req, res, e.status, { ok: false, error: errorBody }, extra);
}

function authorized(req) {
  if (!API_TOKEN) return true;
  const given = req.headers.authorization || '';
  const expected = 'Bearer ' + API_TOKEN;
  if (given.length !== expected.length) return false;
  return crypto.timingSafeEqual(Buffer.from(given), Buffer.from(expected));
}
function requireAuth(req) {
  if (!authorized(req)) fail(401, 'UNAUTHORIZED', '需要有效的 Bearer token（请在设置中填写 TRAVEL_API_TOKEN 对应的 token）');
}

function readBody(req, limit) {
  return new Promise((resolve, reject) => {
    let done = false;
    const contentLength = Number(req.headers['content-length'] || 0);
    if (contentLength > limit) {
      req.resume();
      reject(new HttpError(413, 'PAYLOAD_TOO_LARGE', '请求体超过大小限制（' + Math.round(limit / 1048576) + ' MB）'));
      return;
    }
    const chunks = [];
    let size = 0;
    req.on('data', chunk => {
      if (done) return;
      size += chunk.length;
      if (size > limit) {
        done = true;
        chunks.length = 0;
        req.resume();
        reject(new HttpError(413, 'PAYLOAD_TOO_LARGE', '请求体超过大小限制（' + Math.round(limit / 1048576) + ' MB）'));
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      if (done) return;
      done = true;
      resolve(Buffer.concat(chunks, size));
    });
    req.on('error', e => { if (!done) { done = true; reject(e); } });
    req.on('aborted', () => { if (!done) { done = true; reject(new HttpError(400, 'REQUEST_ABORTED', '请求已中断')); } });
  });
}
async function readJson(req, limit = MAX_JSON_BYTES) {
  const buf = await readBody(req, limit);
  if (!buf.length) fail(400, 'EMPTY_BODY', '请求体不能为空');
  let parsed;
  try { parsed = JSON.parse(buf.toString('utf8')); }
  catch { fail(400, 'INVALID_JSON', '请求体不是合法的 JSON'); }
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) fail(400, 'INVALID_JSON', '请求体必须是 JSON 对象');
  return parsed;
}

function sortEntries(a, b) { return String(a.date || '').localeCompare(String(b.date || '')) || String(a.id || '').localeCompare(String(b.id || '')); }
function validateEntries(entries) {
  if (!Array.isArray(entries)) fail(422, 'INVALID_ENTRIES', 'entries 必须是数组');
  if (entries.length > 5000) fail(422, 'TOO_MANY_ENTRIES', '最多保存 5000 条手账');
  const ids = new Set();
  entries.forEach((e, i) => {
    if (!e || typeof e !== 'object' || Array.isArray(e)) fail(422, 'INVALID_ENTRY', '第 ' + (i + 1) + ' 条手账不是对象');
    if (typeof e.id !== 'string' || !e.id || e.id.length > 160) fail(422, 'INVALID_ID', '第 ' + (i + 1) + ' 条手账缺少合法 id');
    if (ids.has(e.id)) fail(422, 'DUPLICATE_ID', '存在重复的手账 id：' + e.id);
    ids.add(e.id);
    if (typeof e.name !== 'string' || !e.name.trim()) fail(422, 'INVALID_NAME', '第 ' + (i + 1) + ' 条手账缺少城市名');
    if (!Number.isFinite(Number(e.x)) || Number(e.x) < -180 || Number(e.x) > 180) fail(422, 'INVALID_LONGITUDE', '第 ' + (i + 1) + ' 条手账的经度不合法');
    if (!Number.isFinite(Number(e.y)) || Number(e.y) < -90 || Number(e.y) > 90) fail(422, 'INVALID_LATITUDE', '第 ' + (i + 1) + ' 条手账的纬度不合法');
    if (typeof e.date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(e.date) || !Number.isFinite(Date.parse(e.date + 'T00:00:00Z'))) fail(422, 'INVALID_DATE', '第 ' + (i + 1) + ' 条手账的 date 必须是 YYYY-MM-DD');
    if (e.items != null && !Array.isArray(e.items)) fail(422, 'INVALID_ITEMS', '第 ' + (i + 1) + ' 条手账的 items 必须是数组');
  });
}

const fileLocks = new Map();
function withLock(key, fn) {
  const previous = fileLocks.get(key) || Promise.resolve();
  const next = previous.catch(() => {}).then(fn);
  fileLocks.set(key, next);
  next.finally(() => { if (fileLocks.get(key) === next) fileLocks.delete(key); }).catch(() => {});
  return next;
}
async function readJsonFile(file, fallback) {
  try { return JSON.parse(await fs.readFile(file, 'utf8')); }
  catch (e) {
    if (e.code === 'ENOENT') return fallback;
    throw e;
  }
}
async function writeJsonAtomic(file, value) {
  const tmp = file + '.' + process.pid + '.' + crypto.randomBytes(5).toString('hex') + '.tmp';
  await fs.writeFile(tmp, JSON.stringify(value, null, 2));
  await fs.rename(tmp, file);
}
function journalPath(collection) { return path.join(JOURNAL_DIR, collection + '.json'); }
async function loadJournal(collection) {
  const doc = await readJsonFile(journalPath(collection), null);
  if (!doc) return { exists: false, collection, revision: 0, updatedAt: null, count: 0, entries: [] };
  const list = Array.isArray(doc.entries) ? doc.entries : [];
  return { exists: true, collection, revision: Number(doc.revision || 0), updatedAt: doc.updatedAt || null, count: list.length, entries: list };
}
function journalMeta(j) {
  return { exists: j.exists, collection: j.collection, revision: j.revision, updatedAt: j.updatedAt, count: j.count };
}

function parseMultipart(buf, boundary) {
  const delimiter = Buffer.from('--' + boundary);
  let pos = buf.indexOf(delimiter);
  if (pos < 0) fail(400, 'INVALID_MULTIPART', 'multipart/form-data 缺少 boundary');
  pos += delimiter.length;
  const result = { fields: {}, files: [] };
  while (pos < buf.length) {
    if (buf[pos] === 45 && buf[pos + 1] === 45) break; // "--" final boundary
    if (buf[pos] === 13 && buf[pos + 1] === 10) pos += 2;
    const headerEnd = buf.indexOf(Buffer.from('\r\n\r\n'), pos);
    if (headerEnd < 0) break;
    const headers = buf.subarray(pos, headerEnd).toString('utf8');
    pos = headerEnd + 4;
    const next = buf.indexOf(delimiter, pos);
    if (next < 0) break;
    let content = buf.subarray(pos, next);
    if (content.length >= 2 && content[content.length - 2] === 13 && content[content.length - 1] === 10) content = content.subarray(0, content.length - 2);
    const disposition = (headers.match(/content-disposition:[^\r\n]*/i) || [''])[0];
    const name = (disposition.match(/name="([^"]*)"/i) || [])[1] || '';
    const filename = (disposition.match(/filename="([^"]*)"/i) || [])[1] || '';
    const mime = ((headers.match(/content-type:\s*([^\r\n]+)/i) || [])[1] || '').trim();
    if (filename) result.files.push({ field: name, filename, mime: mime || 'application/octet-stream', data: Buffer.from(content) });
    else if (name) result.fields[name] = content.toString('utf8');
    pos = next + delimiter.length;
  }
  return result;
}
function decodeJsonBlob(body) {
  let mime = cleanText(body.mime, 120) || 'application/octet-stream';
  let name = cleanText(body.name, 180) || 'upload.bin';
  let base64 = typeof body.dataBase64 === 'string' ? body.dataBase64 : '';
  if (!base64 && typeof body.dataUrl === 'string') {
    const m = /^data:([^;,]*)(;base64)?,([\s\S]*)$/.exec(body.dataUrl);
    if (!m) fail(400, 'INVALID_DATA_URL', 'dataUrl 格式不正确');
    mime = m[1] || mime;
    if (m[2]) base64 = m[3];
    else return { name, mime, data: Buffer.from(decodeURIComponent(m[3])) };
  }
  if (!base64) fail(400, 'MISSING_DATA', '需要 dataBase64 或 dataUrl');
  let data;
  try { data = Buffer.from(base64.replace(/\s/g, ''), 'base64'); }
  catch { fail(400, 'INVALID_BASE64', 'dataBase64 不是合法的 base64'); }
  return { name, mime, data };
}
function cleanText(v, max) { return clampText(v, max); }
function fileExt(name) {
  let ext = path.extname(String(name || '')).toLowerCase();
  return /^\.[a-z0-9]{1,10}$/.test(ext) ? ext : '';
}
function validateFileType(name, mime) {
  if (BLOCKED_EXT.has(fileExt(name)) || BLOCKED_MIME.has(String(mime || '').toLowerCase())) {
    fail(415, 'UNSAFE_FILE_TYPE', '出于安全原因，不允许上传可执行的网页/脚本/SVG 文件');
  }
}
async function saveUploadedFile({ data, name, mime, collection }) {
  if (!Buffer.isBuffer(data)) fail(400, 'INVALID_FILE', '没有收到文件内容');
  if (!data.length) fail(400, 'EMPTY_FILE', '上传的文件是空的');
  if (data.length > MAX_UPLOAD_BYTES) fail(413, 'FILE_TOO_LARGE', '文件超过上限 ' + MAX_UPLOAD_MB + ' MB');
  name = cleanText(name, 180) || 'file';
  mime = cleanText(mime, 120) || 'application/octet-stream';
  validateFileType(name, mime);
  const ext = fileExt(name);
  const id = crypto.randomUUID();
  const storedName = id + ext;
  const dest = path.join(UPLOAD_DIR, storedName);
  const meta = { id, name, storedName, mime, size: data.length, collection, url: '/uploads/' + storedName, createdAt: new Date().toISOString() };
  await fs.writeFile(dest, data);
  try {
    await withLock('files-index', async () => {
      let index = await readJsonFile(FILES_INDEX, { version: 1, files: [] });
      if (!Array.isArray(index.files)) index.files = [];
      index.files.push(meta);
      await writeJsonAtomic(FILES_INDEX, index);
    });
  } catch (e) {
    try { await fs.unlink(dest); } catch {}
    throw e;
  }
  return meta;
}
async function handleUpload(req, url, res) {
  requireAuth(req);
  const ct = (req.headers['content-type'] || '').toLowerCase();
  let payload = null, collection = validCollection(url.searchParams.get('collection'));
  if (ct.startsWith('application/json')) {
    const body = await readJson(req);
    payload = decodeJsonBlob(body);
    collection = validCollection(body.collection != null ? body.collection : collection);
  } else if (ct.startsWith('multipart/form-data')) {
    const boundary = ((req.headers['content-type'] || '').match(/boundary=(?:"([^"]+)"|([^;]+))/i) || []).slice(1).find(Boolean);
    if (!boundary) fail(400, 'INVALID_MULTIPART', 'multipart/form-data 缺少 boundary');
    const body = await readBody(req, MAX_UPLOAD_BYTES + 2 * 1024 * 1024);
    const parsed = parseMultipart(body, boundary);
    if (!parsed.files.length) fail(400, 'MISSING_FILE', 'multipart 里需要 file 字段');
    const f = parsed.files[0];
    payload = { data: f.data, name: f.filename || 'file', mime: f.mime || 'application/octet-stream' };
    collection = validCollection(parsed.fields.collection != null ? parsed.fields.collection : collection);
  } else {
    fail(415, 'UNSUPPORTED_MEDIA_TYPE', '请用 multipart/form-data 或 application/json 上传');
  }
  const meta = await saveUploadedFile({ data: payload.data, name: payload.name, mime: payload.mime, collection });
  json(req, res, 201, { ok: true, file: meta });
}

async function serveUploadFile(req, url, res) {
  let name = decodeURIComponent(url.pathname.slice('/uploads/'.length));
  if (!/^[0-9a-f-]{36}(\.[a-z0-9]{1,10})?$/i.test(name)) { send(res, 404, 'Not found', 'text/plain; charset=utf-8'); return; }
  let index = await readJsonFile(FILES_INDEX, { version: 1, files: [] });
  let meta = (index.files || []).find(f => f.storedName === name);
  if (!meta) { send(res, 404, 'Not found', 'text/plain; charset=utf-8'); return; }
  let file = path.join(UPLOAD_DIR, meta.storedName);
  let stat;
  try { stat = await fs.stat(file); } catch { send(res, 404, 'Not found', 'text/plain; charset=utf-8'); return; }
  const inline = /^(image|audio|video)\//.test(meta.mime) || meta.mime === 'application/pdf';
  const safeName = String(meta.name || 'file').replace(/["\r\n]/g, '_');
  const headers = {
    'Content-Type': meta.mime || 'application/octet-stream',
    'Content-Length': stat.size,
    'Content-Disposition': (inline ? 'inline' : 'attachment') + "; filename*=UTF-8''" + encodeURIComponent(safeName),
    'X-Content-Type-Options': 'nosniff',
    'Cache-Control': 'public, max-age=31536000, immutable',
    ...corsHeaders(req)
  };
  res.writeHead(200, headers);
  if (req.method === 'HEAD') { res.end(); return; }
  createReadStream(file).pipe(res);
}

async function handleApi(req, res, url) {
  const p = url.pathname;
  if (p === '/api/health' && req.method === 'GET') {
    json(req, res, 200, { ok: true, name: NAME, version: VERSION, time: new Date().toISOString(), capabilities: ['journal', 'files'], maxUploadMB: MAX_UPLOAD_MB, maxJsonMB: MAX_JSON_MB, auth: !!API_TOKEN });
    return;
  }
  requireAuth(req);
  if (p === '/api/travel/journal') {
    if (req.method === 'GET') {
      const collection = validCollection(url.searchParams.get('collection'));
      const doc = await loadJournal(collection);
      json(req, res, 200, { ok: true, ...doc });
      return;
    }
    if (req.method === 'PUT') {
      const body = await readJson(req);
      const collection = validCollection(body.collection != null ? body.collection : url.searchParams.get('collection'));
      validateEntries(body.entries);
      let expected = body.expectedRevision;
      if (expected !== undefined && expected !== null && (!Number.isInteger(Number(expected)) || Number(expected) < 0)) fail(400, 'INVALID_REVISION', 'expectedRevision 必须是非负整数');
      await withLock('journal:' + collection, async () => {
        const current = await loadJournal(collection);
        if (expected !== undefined && expected !== null && Number(expected) !== current.revision) {
          fail(409, 'REVISION_CONFLICT', '手账已被另一处更新，请先读取最新 revision 再重试', { currentRevision: current.revision, updatedAt: current.updatedAt });
        }
        const revision = current.revision + 1;
        const updatedAt = new Date().toISOString();
        const entries = [...body.entries].sort(sortEntries);
        await writeJsonAtomic(journalPath(collection), { version: 1, collection, revision, updatedAt, entries });
        json(req, res, 200, { ok: true, ...journalMeta({ exists: true, collection, revision, updatedAt, count: entries.length }) });
      });
      return;
    }
    fail(405, 'METHOD_NOT_ALLOWED', '仅支持 GET 与 PUT');
  }
  if (p === '/api/travel/journals' && req.method === 'GET') {
    let names = [];
    try { names = (await fs.readdir(JOURNAL_DIR)).filter(n => n.endsWith('.json')).map(n => n.slice(0, -5)).sort(); } catch {}
    const list = [];
    for (const c of names) { try { const j = await loadJournal(c); list.push(journalMeta(j)); } catch {} }
    json(req, res, 200, { ok: true, journals: list });
    return;
  }
  if (p === '/api/files' && req.method === 'POST') { await handleUpload(req, url, res); return; }
  if (p === '/api/files' && req.method === 'GET') {
    const collection = url.searchParams.get('collection');
    let index = await readJsonFile(FILES_INDEX, { version: 1, files: [] });
    let files = Array.isArray(index.files) ? index.files : [];
    if (collection) files = files.filter(f => f.collection === collection);
    json(req, res, 200, { ok: true, count: files.length, files });
    return;
  }
  const m = p.match(/^\/api\/files\/([0-9a-f-]{36})$/i);
  if (m && req.method === 'DELETE') {
    const id = m[1].toLowerCase();
    let removed = null;
    await withLock('files-index', async () => {
      let index = await readJsonFile(FILES_INDEX, { version: 1, files: [] });
      if (!Array.isArray(index.files)) index.files = [];
      const hit = index.files.find(f => f.id === id);
      if (!hit) fail(404, 'NOT_FOUND', '文件不存在');
      removed = hit;
      index.files = index.files.filter(f => f.id !== id);
      await writeJsonAtomic(FILES_INDEX, index);
    });
    try { await fs.unlink(path.join(UPLOAD_DIR, removed.storedName)); } catch {}
    json(req, res, 200, { ok: true, deleted: id });
    return;
  }
  fail(404, 'NOT_FOUND', '没有这个 API 路径：' + p);
}

function safePackagePath(urlPath) {
  if (urlPath === '/') return 'Travel.html';
  let p;
  try { p = decodeURIComponent(urlPath).replace(/^\/+/, ''); } catch { return null; }
  if (p.includes('\0') || p.split('/').some(seg => seg === '..' || seg === '')) return null;
  if (p === 'Travel.html' || p === 'README.md' || p === 'CHANGELOG.md') return p;
  if (p.startsWith('examples/') || p.startsWith('docs/')) return p;
  return null;
}
async function servePackageFile(req, res, url) {
  if (req.method !== 'GET' && req.method !== 'HEAD') { send(res, 405, 'Method Not Allowed', 'text/plain; charset=utf-8'); return; }
  const rel = safePackagePath(url.pathname);
  if (!rel) { send(res, 404, 'Not found', 'text/plain; charset=utf-8'); return; }
  const full = path.resolve(ROOT, rel);
  if (!full.startsWith(ROOT + path.sep)) { send(res, 403, 'Forbidden', 'text/plain; charset=utf-8'); return; }
  let stat;
  try { stat = await fs.stat(full); } catch { send(res, 404, 'Not found', 'text/plain; charset=utf-8'); return; }
  if (!stat.isFile()) { send(res, 404, 'Not found', 'text/plain; charset=utf-8'); return; }
  const ext = path.extname(full).toLowerCase();
  const headers = {
    'Content-Type': MIME[ext] || 'application/octet-stream',
    'Content-Length': stat.size,
    'Cache-Control': ext === '.html' ? 'no-store' : 'no-cache',
    'X-Content-Type-Options': 'nosniff'
  };
  res.writeHead(200, headers);
  if (req.method === 'HEAD') { res.end(); return; }
  createReadStream(full).pipe(res);
}

async function requestHandler(req, res) {
  let url;
  try { url = new URL(req.url, 'http://localhost'); }
  catch { send(res, 400, 'Bad request', 'text/plain; charset=utf-8'); return; }
  if (req.method === 'OPTIONS') {
    res.writeHead(204, { ...corsHeaders(req), 'Access-Control-Max-Age': '600' });
    res.end();
    return;
  }
  try {
    if (url.pathname.startsWith('/uploads/')) { await serveUploadFile(req, url, res); return; }
    if (url.pathname === '/api' || url.pathname.startsWith('/api/')) { await handleApi(req, res, url); return; }
    await servePackageFile(req, res, url);
  } catch (e) {
    if (res.headersSent) { try { res.end(); } catch {} return; }
    if (url.pathname.startsWith('/api')) jsonError(req, res, e);
    else send(res, e.status || 500, e.message || 'Internal Server Error', 'text/plain; charset=utf-8');
  }
}

await fs.mkdir(UPLOAD_DIR, { recursive: true });
await fs.mkdir(JOURNAL_DIR, { recursive: true });
if (!(await fs.stat(FILES_INDEX).catch(() => null))) await writeJsonAtomic(FILES_INDEX, { version: 1, files: [] });

const server = http.createServer((req, res) => {
  const started = Date.now();
  res.on('finish', () => {
    if (process.env.QUIET !== '1') console.log('[travel]', req.method, req.url, res.statusCode, (Date.now() - started) + 'ms');
  });
  requestHandler(req, res).catch(e => {
    console.error(e);
    if (!res.headersSent) send(res, 500, 'Internal Server Error', 'text/plain; charset=utf-8'); else try { res.end(); } catch {}
  });
});
server.listen(PORT, HOST, () => {
  const addr = server.address();
  console.log('[' + NAME + '] listening on http://' + (addr.address === '::' ? 'localhost' : addr.address) + ':' + addr.port);
  console.log('[travel] docs: README.md / docs/接口文档.md   auth: ' + (API_TOKEN ? 'token required' : 'off (local demo)') + '   data: ' + DATA_DIR);
});
function shutdown() { server.close(() => process.exit(0)); setTimeout(() => process.exit(0), 1500).unref(); }
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
