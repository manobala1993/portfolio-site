#!/usr/bin/env node
/**
 * Status checker for the Free API Explorer (api-explorer.html).
 *
 *   node scripts/check-apis.mjs [--catalog data/apis.json] [--previous status.json]
 *                               [--out status.json] [--only id,id] [--timeout ms]
 *                               [--concurrency n] [--validate] [--help]
 *
 * For every API in the catalog it makes the sample request, then records what it saw:
 * HTTP status, latency, content-type, whether the body parsed as JSON, whether the body
 * has the fields the catalog expects, the CORS header the server sent when asked from
 * this site's origin, and whether a failure looks like "needs an API key".
 *
 * An API being down is data, not an error: the script exits 0 and writes it down.
 * It exits non-zero only when it cannot do its job (bad catalog, unwritable output), or
 * when not one API could be reached at all, which says more about the runner than the APIs.
 *
 * Needs Node 18+ (global fetch). No dependencies.
 */
import { readFile, writeFile, rename } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

export const CHECKER = 'themuleforce-api-check/1.0';
export const SITE_ORIGIN = 'https://www.themuleforce.dev';
const USER_AGENT = `${CHECKER} (+${SITE_ORIGIN}/api-explorer.html)`;
const HISTORY_LENGTH = 30;
const MAX_BODY_CHARS = 5_000_000;

/* ---------- small pure helpers (exported so they can be tested) ---------- */

/** Replace the {year} placeholder with the current UTC year. */
export function expandUrl(url, now = new Date()) {
  return url.replace(/\{year\}/g, String(now.getUTCFullYear()));
}

const KEY_WORDS =
  /api[\s_-]?key|apikey|x-api-key|subscription[\s_-]?key|access[\s_-]?token|invalid\s+key|missing\s+key|authentication\s+required|unauthori[sz]ed/i;

/**
 * Does this response look like "you need a key"?  true / false / null (can't tell).
 * 401 and 403 count as yes; so does any other 4xx whose body talks about keys.
 * It is a heuristic: a 403 can also mean "this IP is blocked".
 */
export function looksLikeKeyError(status, bodyText = '') {
  if (status === 401 || status === 403) return true;
  if (status >= 400 && status < 500 && KEY_WORDS.test(String(bodyText).slice(0, 2000))) return true;
  if (status >= 200 && status < 300) return false;
  return null;
}

/**
 * Compare a parsed body with the catalog's `expect`.
 *   { keys: [...] }                 top-level object has every key
 *   { array: true, itemKeys: [...] } non-empty array whose first item has every key
 * Returns true / false, or null when there is nothing to compare.
 */
export function checkShape(expect, data) {
  if (!expect || data === undefined) return null;
  const hasKeys = (obj, keys) =>
    obj !== null &&
    typeof obj === 'object' &&
    !Array.isArray(obj) &&
    keys.every((k) => Object.prototype.hasOwnProperty.call(obj, k));
  if (expect.array) {
    if (!Array.isArray(data) || data.length === 0) return false;
    return expect.itemKeys ? hasKeys(data[0], expect.itemKeys) : true;
  }
  if (Array.isArray(expect.keys)) return hasKeys(data, expect.keys);
  return null;
}

/** Would a browser on `origin` be allowed to read this response? */
export function corsAllows(headerValue, origin = SITE_ORIGIN) {
  if (!headerValue) return false;
  const v = String(headerValue).trim();
  return v === '*' || v.toLowerCase() === origin.toLowerCase();
}

function describeError(err, timeoutMs) {
  if (err && (err.name === 'TimeoutError' || err.name === 'AbortError')) {
    return `timeout after ${timeoutMs} ms`;
  }
  const cause = err && err.cause;
  const code = (cause && (cause.code || cause.name)) || (err && (err.code || err.name)) || 'Error';
  const msg = (cause && cause.message) || (err && err.message) || '';
  return `${code}: ${msg}`.slice(0, 200);
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** Catalog lint: returns a list of problems (empty = fine). */
export function validateCatalog(catalog) {
  const problems = [];
  if (!catalog || !Array.isArray(catalog.apis)) return ['catalog has no "apis" array'];
  const seen = new Set();
  const protocolOf = (u) => {
    try {
      return new URL(String(u).replace(/\{year\}/g, '2000')).protocol;
    } catch {
      return null;
    }
  };
  // Requests must be https (the explorer page is https, so a browser blocks plain http).
  // A docs link is only a link, so http is fine there.
  const isHttps = (u) => protocolOf(u) === 'https:';
  const isWebUrl = (u) => ['https:', 'http:'].includes(protocolOf(u));
  catalog.apis.forEach((a, i) => {
    const at = `apis[${i}]${a && a.id ? ` (${a.id})` : ''}`;
    if (!a || typeof a !== 'object') return problems.push(`${at}: not an object`);
    if (!/^[a-z0-9][a-z0-9-]*$/.test(a.id || '')) problems.push(`${at}: id must be lowercase letters, digits, dashes`);
    else if (seen.has(a.id)) problems.push(`${at}: duplicate id`);
    seen.add(a.id);
    for (const f of ['name', 'category', 'description']) {
      if (typeof a[f] !== 'string' || !a[f].trim()) problems.push(`${at}: missing ${f}`);
    }
    if (!a.docs || !isWebUrl(a.docs)) problems.push(`${at}: docs must be an http(s) URL`);
    const r = a.request;
    if (!r || typeof r.url !== 'string' || !isHttps(r.url)) problems.push(`${at}: request.url must be an https URL`);
    if (r && r.method && r.method !== 'GET') problems.push(`${at}: only GET is supported`);
    if (!a.expect || !(a.expect.array === true || Array.isArray(a.expect.keys))) {
      problems.push(`${at}: expect needs "keys" or "array"`);
    }
    if (!Array.isArray(a.tags)) problems.push(`${at}: tags must be an array`);
    if (a.listed !== null && (typeof a.listed !== 'object' || a.listed === undefined)) {
      problems.push(`${at}: listed must be an object or null`);
    }
  });
  return problems;
}

/* ---------- one API ---------- */

async function attemptOnce(url, headers, timeoutMs) {
  const started = performance.now();
  const res = await fetch(url, { method: 'GET', headers, redirect: 'follow', signal: AbortSignal.timeout(timeoutMs) });
  const text = await res.text();
  return { res, text, ms: Math.round(performance.now() - started) };
}

/**
 * Check one catalog entry. Never throws: any failure becomes part of the record.
 * Options: timeout (ms), now (Date), retries, retryDelayMs, previous (that API's earlier record).
 */
export async function checkApi(api, opts = {}) {
  const { timeout = 15000, now = new Date(), retries = 1, retryDelayMs = 2000, previous = null } = opts;
  const url = expandUrl(api.request.url, now);

  // Entry headers first (e.g. Accept: application/geo+json), then ours on top.
  const headers = new Headers({ Accept: 'application/json' });
  for (const [k, v] of Object.entries(api.request.headers || {})) headers.set(k, v);
  headers.set('User-Agent', USER_AGENT);
  headers.set('Origin', SITE_ORIGIN);

  let got = null;
  let error = null;
  let attempts = 0;
  for (;;) {
    attempts += 1;
    try {
      got = await attemptOnce(url, headers, timeout);
      error = null;
      if (got.res.status >= 500 && attempts <= retries) {
        await sleep(retryDelayMs);
        continue;
      }
    } catch (err) {
      got = null;
      error = describeError(err, timeout);
      if (attempts <= retries) {
        await sleep(retryDelayMs);
        continue;
      }
    }
    break;
  }

  const rec = {
    ok: false,
    status: null,
    ms: null,
    contentType: null,
    json: null,
    shape: null,
    needsKey: null,
    cors: null,
    corsOk: null,
    redirected: false,
    error,
    attempts,
    checkedAt: now.toISOString(),
  };

  if (got) {
    const { res, text, ms } = got;
    rec.status = res.status;
    rec.ms = ms;
    rec.contentType = res.headers.get('content-type');
    rec.cors = res.headers.get('access-control-allow-origin');
    rec.corsOk = corsAllows(rec.cors);
    rec.redirected = Boolean(res.redirected);
    if (rec.redirected) rec.finalUrl = res.url;
    rec.needsKey = looksLikeKeyError(res.status, text);

    let data;
    if (text.length > MAX_BODY_CHARS) {
      rec.json = null;
      rec.error = 'response larger than 5 MB, not parsed';
    } else {
      try {
        data = JSON.parse(text);
        rec.json = true;
      } catch {
        rec.json = false;
      }
    }
    rec.shape = rec.json ? checkShape(api.expect, data) : null;
    const wantsJson = Boolean(api.expect);
    rec.ok = res.status >= 200 && res.status < 300 && (!wantsJson || (rec.json === true && rec.shape !== false));
  }

  // Rolling history and the last time it was fine.
  const history = Array.isArray(previous && previous.history) ? previous.history.slice() : [];
  history.push({ t: rec.checkedAt, ok: rec.ok, status: rec.status, ms: rec.ms });
  rec.history = history.slice(-HISTORY_LENGTH);
  rec.lastOk = rec.ok ? rec.checkedAt : (previous && previous.lastOk) || null;
  return rec;
}

/* ---------- the whole run ---------- */

async function pool(items, size, fn) {
  const out = new Array(items.length);
  let next = 0;
  const worker = async () => {
    for (;;) {
      const i = next++;
      if (i >= items.length) return;
      out[i] = await fn(items[i], i);
    }
  };
  await Promise.all(Array.from({ length: Math.min(size, items.length) }, worker));
  return out;
}

async function readJsonIfPresent(path) {
  if (!path) return null;
  try {
    return JSON.parse(await readFile(path, 'utf8'));
  } catch (err) {
    if (err.code !== 'ENOENT') console.warn(`check-apis: ignoring unreadable ${path}: ${err.message}`);
    return null;
  }
}

const USAGE = `Usage: node scripts/check-apis.mjs [options]

  --catalog <file>     catalog to check (default data/apis.json)
  --previous <file>    an earlier status.json, so every API keeps its history
  --out <file>         where to write the result (default status.json)
  --only <id,id,...>   check just these APIs; the others keep their earlier result
  --timeout <ms>       per-request timeout (default 15000)
  --concurrency <n>    requests in flight at once (default 4)
  --validate           only check the catalog file; make no requests
  -h, --help           show this text
`;

function parseArgs(argv) {
  const o = { catalog: 'data/apis.json', previous: null, out: 'status.json', only: null, timeout: 15000, concurrency: 4, validate: false, help: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    const val = () => {
      if (i + 1 >= argv.length) throw new Error(`${a} needs a value`);
      return argv[++i];
    };
    if (a === '--catalog') o.catalog = val();
    else if (a === '--previous') o.previous = val();
    else if (a === '--out') o.out = val();
    else if (a === '--only') o.only = val().split(',').map((s) => s.trim()).filter(Boolean);
    else if (a === '--timeout') o.timeout = Number(val());
    else if (a === '--concurrency') o.concurrency = Number(val());
    else if (a === '--validate') o.validate = true;
    else if (a === '--help' || a === '-h') o.help = true;
    else throw new Error(`unknown argument: ${a} (try --help)`);
  }
  if (!o.help && (!(o.timeout > 0) || !(o.concurrency >= 1))) throw new Error('--timeout and --concurrency must be positive numbers');
  return o;
}

export async function main(argv = process.argv.slice(2)) {
  const o = parseArgs(argv);
  if (o.help) {
    console.log(USAGE);
    return 0;
  }
  const catalog = JSON.parse(await readFile(o.catalog, 'utf8'));
  const problems = validateCatalog(catalog);
  if (problems.length) {
    console.error(`check-apis: ${o.catalog} has ${problems.length} problem(s):`);
    for (const p of problems) console.error(`  - ${p}`);
    return o.validate ? 1 : 2;
  }
  if (o.validate) {
    console.log(`${o.catalog}: ${catalog.apis.length} APIs, no problems`);
    return 0;
  }

  const previous = await readJsonIfPresent(o.previous);
  const prevApis = (previous && previous.apis) || {};
  const now = new Date();
  const known = new Set(catalog.apis.map((a) => a.id));
  if (o.only) {
    const unknown = o.only.filter((id) => !known.has(id));
    if (unknown.length) throw new Error(`--only: unknown id(s): ${unknown.join(', ')}`);
  }
  const todo = catalog.apis.filter((a) => !o.only || o.only.includes(a.id));

  console.log(`Checking ${todo.length} API(s) from ${SITE_ORIGIN} as ${USER_AGENT}`);
  const results = await pool(todo, o.concurrency, async (api) => {
    const rec = await checkApi(api, { timeout: o.timeout, now, previous: prevApis[api.id] });
    const verdict = rec.ok ? 'up  ' : 'DOWN';
    const detail = rec.error ? rec.error : `${rec.status}  ${rec.ms} ms  json:${rec.json}  shape:${rec.shape}  cors:${rec.cors || '-'}`;
    console.log(`  ${verdict}  ${api.id.padEnd(18)} ${detail}`);
    return [api.id, rec];
  });

  const reached = results.filter(([, r]) => r.status !== null).length;
  if (todo.length >= 3 && reached === 0) {
    console.error('check-apis: no API could be reached at all. That points at the runner\'s network, not the APIs, so nothing was written.');
    return 3;
  }

  // Carry over records for APIs we skipped (--only) so a partial run does not erase them.
  const apis = {};
  for (const a of catalog.apis) if (prevApis[a.id]) apis[a.id] = prevApis[a.id];
  for (const [id, rec] of results) apis[id] = rec;

  const all = Object.values(apis);
  const status = {
    generatedAt: now.toISOString(),
    checker: CHECKER,
    origin: SITE_ORIGIN,
    summary: { total: all.length, up: all.filter((r) => r.ok).length, down: all.filter((r) => !r.ok).length },
    apis,
  };
  const tmp = `${o.out}.tmp`;
  await writeFile(tmp, JSON.stringify(status) + '\n');
  await rename(tmp, o.out);
  console.log(`Wrote ${o.out}: ${status.summary.up} up, ${status.summary.down} down of ${status.summary.total}`);
  return 0;
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href;
if (isMain) {
  main().then(
    (code) => process.exit(code),
    (err) => {
      console.error(`check-apis: ${err.message}`);
      process.exit(2);
    },
  );
}
