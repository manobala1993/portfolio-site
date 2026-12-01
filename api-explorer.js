/*!
 * Free API Explorer (api-explorer.html)
 *
 * Loads data/apis.json (the curated catalog) and, when it can, status.json from the api-status
 * branch (written nightly by .github/workflows/api-check.yml). Plain DOM, no framework, no build.
 *
 * The catalog is curated from the MIT-licensed public-api-lists project:
 * https://github.com/public-api-lists/public-api-lists
 *
 * Pure helpers (snippet builders, badge logic, filtering) are exported so they can be tested
 * without a browser: require('./api-explorer.js').
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.ApiExplorer = api;
  if (typeof document !== 'undefined') {
    const start = () => {
      if (document.getElementById('api-list')) api.init(document);
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
    else start();
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  /* =====================================================================
   * Small helpers
   * ===================================================================== */

  // Headers a browser will not let a script set. They are dropped from "Send" (and noted in snippets).
  const FORBIDDEN_HEADER =
    /^(accept-charset|accept-encoding|access-control-request-headers|access-control-request-method|connection|content-length|cookie|cookie2|date|dnt|expect|host|keep-alive|origin|referer|te|trailer|transfer-encoding|upgrade|user-agent|via|proxy-.*|sec-.*)$/i;
  const isForbiddenHeader = (name) => FORBIDDEN_HEADER.test(String(name).trim());

  /** Replace {year} with the current UTC year, the same way the nightly checker does. */
  function expandUrl(url, now) {
    const year = (now ? new Date(now) : new Date()).getUTCFullYear();
    return String(url).replace(/\{year\}/g, String(year));
  }

  function parseUrl(raw) {
    try {
      return new URL(String(raw).trim());
    } catch (e) {
      return null;
    }
  }

  /** The URL as a string if it is http(s), otherwise null. Used before turning catalog text into a link. */
  function safeWebUrl(raw) {
    const u = parseUrl(raw);
    return u && (u.protocol === 'https:' || u.protocol === 'http:') ? u.href : null;
  }

  function requestHeaders(api) {
    return Object.assign({}, (api.request && api.request.headers) || {});
  }

  function browserHeaders(headers) {
    const out = {};
    Object.keys(headers).forEach((k) => {
      if (!isForbiddenHeader(k)) out[k] = headers[k];
    });
    return out;
  }

  function relativeTime(iso, now) {
    const t = Date.parse(iso);
    if (Number.isNaN(t)) return 'unknown';
    const s = Math.max(0, Math.round(((now === undefined ? Date.now() : now) - t) / 1000));
    if (s < 90) return 'just now';
    const m = Math.round(s / 60);
    if (m < 90) return m + ' min ago';
    const h = Math.round(m / 60);
    if (h < 36) return h + ' h ago';
    return Math.round(h / 24) + ' d ago';
  }

  function formatDate(iso) {
    const t = Date.parse(iso);
    if (Number.isNaN(t)) return 'unknown';
    return new Date(t).toISOString().slice(0, 16).replace('T', ' ') + ' UTC';
  }

  function formatBytes(n) {
    if (n < 1024) return n + ' B';
    if (n < 1048576) return (n / 1024).toFixed(1) + ' KB';
    return (n / 1048576).toFixed(1) + ' MB';
  }

  /* =====================================================================
   * Code snippets: cURL, JavaScript, Apex, Mule 4
   * ===================================================================== */

  // 'single quoted' for a POSIX shell: safe against $, backticks and !
  const shq = (s) => "'" + String(s).replace(/'/g, "'\\''") + "'";

  function curlSnippet(url, headers) {
    const lines = ['curl -sS ' + shq(url)];
    Object.keys(headers).forEach((k) => lines.push('  -H ' + shq(k + ': ' + headers[k])));
    return lines.join(' \\\n');
  }

  function jsSnippet(url, headers) {
    const keys = Object.keys(headers);
    const lines = [];
    const blocked = keys.filter(isForbiddenHeader);
    if (blocked.length) lines.push('// Browsers ignore ' + blocked.join(', ') + '; Node.js sends it.');
    if (keys.length) {
      lines.push('const res = await fetch(' + JSON.stringify(url) + ', {');
      lines.push('  headers: {');
      keys.forEach((k, i) => {
        lines.push('    ' + JSON.stringify(k) + ': ' + JSON.stringify(headers[k]) + (i < keys.length - 1 ? ',' : ''));
      });
      lines.push('  },');
      lines.push('});');
    } else {
      lines.push('const res = await fetch(' + JSON.stringify(url) + ');');
    }
    lines.push('if (!res.ok) throw new Error(`HTTP ${res.status}`);');
    lines.push('const data = await res.json();');
    lines.push('console.log(data);');
    return lines.join('\n');
  }

  // 'single quoted' Apex string literal
  const apexString = (s) =>
    "'" +
    String(s)
      .replace(/\\/g, '\\\\')
      .replace(/'/g, "\\'")
      .replace(/\r/g, '\\r')
      .replace(/\n/g, '\\n') +
    "'";

  function apexSnippet(url, headers) {
    const u = parseUrl(url);
    const lines = [
      'HttpRequest req = new HttpRequest();',
      'req.setEndpoint(' + apexString(url) + ');',
      "req.setMethod('GET');",
    ];
    Object.keys(headers).forEach((k) => lines.push('req.setHeader(' + apexString(k) + ', ' + apexString(headers[k]) + ');'));
    lines.push(
      'req.setTimeout(20000);',
      '',
      'HttpResponse res = new Http().send(req);',
      'if (res.getStatusCode() == 200) {',
      '    Object data = JSON.deserializeUntyped(res.getBody());',
      '    System.debug(data);',
      '} else {',
      "    System.debug(LoggingLevel.ERROR, res.getStatusCode() + ' ' + res.getBody());",
      '}',
      '',
      '// Before this runs in an org, add ' + (u ? u.origin : 'the endpoint') + ' to Remote Site Settings,',
      '// or call it through a Named Credential instead of a hard-coded URL.'
    );
    return lines.join('\n');
  }

  const xmlAttr = (s) =>
    String(s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/\r?\n/g, '&#10;');

  // CDATA cannot contain "]]>", so split it across two sections.
  const cdata = (s) => '<![CDATA[' + String(s).replace(/\]\]>/g, ']]]]><![CDATA[>') + ']]>';

  // A DataWeave "double quoted" string. "$(" would start string interpolation, so it is escaped too.
  const dwString = (s) =>
    '"' +
    String(s)
      .replace(/\\/g, '\\\\')
      .replace(/"/g, '\\"')
      .replace(/\r/g, '\\r')
      .replace(/\n/g, '\\n')
      .replace(/\$\(/g, '\\$(') +
    '"';

  const pascalSnake = (id) =>
    String(id)
      .split(/[^A-Za-z0-9]+/)
      .filter(Boolean)
      .map((p) => p.charAt(0).toUpperCase() + p.slice(1))
      .join('_');

  /** A complete Mule 4 config file: an HTTP request config plus a sub-flow that calls the API. */
  function muleSnippet(id, url, headers) {
    const u = parseUrl(url);
    if (!u) return '<!-- Enter a full https:// URL above to generate the Mule flow. -->';
    const base = pascalSnake(id) || 'Api';
    const config = base + '_Config';
    const protocol = u.protocol === 'http:' ? 'HTTP' : 'HTTPS';
    const port = u.port || (u.protocol === 'http:' ? '80' : '443');
    const params = Array.from(u.searchParams.entries());
    const hdrs = Object.keys(headers).map((k) => [k, headers[k]]);
    const dwMap = (pairs) =>
      '#[output application/java --- { ' + pairs.map((p) => dwString(p[0]) + ': ' + dwString(p[1])).join(', ') + ' }]';

    const lines = [
      '<?xml version="1.0" encoding="UTF-8"?>',
      '<mule xmlns:ee="http://www.mulesoft.org/schema/mule/ee/core"',
      '      xmlns:http="http://www.mulesoft.org/schema/mule/http"',
      '      xmlns="http://www.mulesoft.org/schema/mule/core"',
      '      xmlns:doc="http://www.mulesoft.org/schema/mule/documentation"',
      '      xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"',
      '      xsi:schemaLocation="',
      '        http://www.mulesoft.org/schema/mule/core http://www.mulesoft.org/schema/mule/core/current/mule.xsd',
      '        http://www.mulesoft.org/schema/mule/http http://www.mulesoft.org/schema/mule/http/current/mule-http.xsd',
      '        http://www.mulesoft.org/schema/mule/ee/core http://www.mulesoft.org/schema/mule/ee/core/current/mule-ee.xsd">',
      '',
      '  <http:request-config name="' + xmlAttr(config) + '">',
      '    <http:request-connection protocol="' + protocol + '" host="' + xmlAttr(u.hostname) + '" port="' + xmlAttr(port) + '" />',
      '  </http:request-config>',
      '',
      '  <sub-flow name="call-' + xmlAttr(String(id).toLowerCase().replace(/[^a-z0-9]+/g, '-')) + '">',
    ];
    const requestOpen =
      '    <http:request method="GET" doc:name="Request" config-ref="' + xmlAttr(config) + '" path="' + xmlAttr(u.pathname || '/') + '"';
    if (hdrs.length || params.length) {
      lines.push(requestOpen + '>');
      if (hdrs.length) lines.push('      <http:headers>' + cdata(dwMap(hdrs)) + '</http:headers>');
      if (params.length) lines.push('      <http:query-params>' + cdata(dwMap(params)) + '</http:query-params>');
      lines.push('    </http:request>');
    } else {
      lines.push(requestOpen + ' />');
    }
    lines.push(
      '    <ee:transform doc:name="Keep as JSON">',
      '      <ee:message>',
      '        <ee:set-payload>' + cdata('%dw 2.0\noutput application/json\n---\npayload') + '</ee:set-payload>',
      '      </ee:message>',
      '    </ee:transform>',
      '    <logger level="INFO" doc:name="Logger" message="#[payload]" />',
      '  </sub-flow>',
      '</mule>'
    );
    return lines.join('\n');
  }

  function snippetsFor(api, url) {
    const headers = requestHeaders(api);
    return {
      curl: curlSnippet(url, headers),
      js: jsSnippet(url, headers),
      apex: apexSnippet(url, headers),
      mule: muleSnippet(api.id, url, headers),
    };
  }

  /* =====================================================================
   * What the nightly check says, and how it compares with the list
   * ===================================================================== */

  const gotResponse = (rec) => Boolean(rec) && rec.status !== null && rec.status !== undefined;

  /** Is a key needed? Prefer what the check saw, then what the list says. */
  function keyState(api, rec) {
    if (gotResponse(rec) && rec.needsKey !== null && rec.needsKey !== undefined) {
      return { state: rec.needsKey ? 'required' : 'none', source: 'check' };
    }
    if (api.listed) return { state: api.listed.auth === 'No' ? 'none' : 'required', source: 'list' };
    // Every sample request in the catalog is a keyless call by design.
    return { state: 'none', source: 'catalog' };
  }

  /** Can a browser on this site read the response? A 5xx proves nothing either way (error pages often skip CORS headers). */
  function corsState(api, rec) {
    if (gotResponse(rec) && rec.status < 500 && rec.corsOk !== null && rec.corsOk !== undefined) {
      return { state: rec.corsOk ? 'yes' : 'no', source: 'check' };
    }
    if (api.listed && api.listed.cors === 'Yes') return { state: 'yes', source: 'list' };
    if (api.listed && api.listed.cors === 'No') return { state: 'no', source: 'list' };
    return { state: 'unknown', source: 'none' };
  }

  /** Where the last check disagrees with the public-api-lists labels. Empty when it agrees or there is nothing to compare. */
  function differences(api, rec) {
    const out = [];
    const L = api.listed;
    if (!L || !gotResponse(rec) || rec.status >= 500) return out;
    if (rec.needsKey === true && L.auth === 'No') {
      out.push('The list says no key is needed, but the last check got HTTP ' + rec.status + ', which usually means a key is required (or the checker was blocked).');
    }
    if (rec.needsKey === false && rec.ok && L.auth && L.auth !== 'No') {
      out.push('The list says "' + L.auth + '", but the sample request worked with no key.');
    }
    if (L.cors === 'Yes' && rec.corsOk === false) {
      out.push('The list says CORS is supported, but the last check saw no Access-Control-Allow-Origin header allowing this site.');
    }
    if (L.cors === 'No' && rec.corsOk === true) {
      out.push('The list says CORS is not supported, but the last check saw this site allowed.');
    }
    if (L.https === false && rec.ok) {
      out.push('The list marks this API as http only, but the https request worked.');
    }
    return out;
  }

  function statusBadge(rec) {
    if (!rec) return { kind: 'unknown', text: 'Not checked', title: 'No result has been published for this API yet.' };
    if (rec.ok) return { kind: 'up', text: 'Up \u00b7 ' + rec.ms + ' ms', title: 'HTTP ' + rec.status + ' in ' + rec.ms + ' ms' };
    if (gotResponse(rec) && rec.status >= 200 && rec.status < 300) {
      return { kind: 'warn', text: 'Changed', title: 'HTTP ' + rec.status + ', but the response is not what the catalog expects. The API may have changed.' };
    }
    if (gotResponse(rec)) return { kind: 'down', text: 'Down \u00b7 HTTP ' + rec.status, title: 'The last check got HTTP ' + rec.status + '.' };
    return { kind: 'down', text: 'Down \u00b7 no response', title: rec.error || 'The last check got no response.' };
  }

  function historyStats(rec) {
    const h = rec && Array.isArray(rec.history) ? rec.history : [];
    const up = h.filter((x) => x && x.ok).length;
    return { n: h.length, up: up };
  }

  /** Does this API pass the current filters? */
  function matches(api, rec, f) {
    if (f.category && api.category !== f.category) return false;
    if (f.noKey && keyState(api, rec).state !== 'none') return false;
    if (f.cors && corsState(api, rec).state !== 'yes') return false;
    if (f.up && !(rec && rec.ok)) return false;
    const terms = String(f.q || '').toLowerCase().split(/\s+/).filter(Boolean);
    if (terms.length) {
      const hay = [api.name, api.id, api.category, api.description, (api.tags || []).join(' ')].join(' ').toLowerCase();
      if (!terms.every((t) => hay.indexOf(t) !== -1)) return false;
    }
    return true;
  }

  /** Accept only a status file that has the expected shape. */
  function normalizeStatus(json) {
    if (!json || typeof json !== 'object' || !json.apis || typeof json.apis !== 'object' || Array.isArray(json.apis)) return null;
    return { generatedAt: typeof json.generatedAt === 'string' ? json.generatedAt : null, apis: json.apis };
  }

  /* =====================================================================
   * The page
   * ===================================================================== */

  const STALE_AFTER_MS = 72 * 3600 * 1000;
  const MAX_SHOWN_CHARS = 20000;

  async function fetchJson(win, url, timeoutMs) {
    const ctl = new win.AbortController();
    const timer = win.setTimeout(() => ctl.abort(), timeoutMs);
    try {
      const res = await win.fetch(url, { signal: ctl.signal });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return await res.json();
    } finally {
      win.clearTimeout(timer);
    }
  }

  async function copyText(win, text) {
    try {
      if (win.navigator && win.navigator.clipboard && win.navigator.clipboard.writeText) {
        await win.navigator.clipboard.writeText(text);
        return true;
      }
    } catch (e) {
      /* fall through to the old way */
    }
    try {
      const doc = win.document;
      const ta = doc.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      doc.body.appendChild(ta);
      ta.select();
      const ok = doc.execCommand ? doc.execCommand('copy') : false;
      doc.body.removeChild(ta);
      return Boolean(ok);
    } catch (e) {
      return false;
    }
  }

  /**
   * Start the explorer on a document that has the expected elements (see api-explorer.html).
   * Resolves to a small controller object once the first render is done.
   * options.now: () => ms, for tests.
   */
  async function init(doc, options) {
    options = options || {};
    const win = doc.defaultView;
    const now = options.now || (() => Date.now());
    const $ = (id) => doc.getElementById(id);

    function el(tag, props, children) {
      const node = doc.createElement(tag);
      Object.keys(props || {}).forEach((k) => {
        const v = props[k];
        if (v === undefined || v === null || v === false) return;
        if (k === 'class') node.className = v;
        else if (k === 'text') node.textContent = v;
        else if (k === 'on') Object.keys(v).forEach((ev) => node.addEventListener(ev, v[ev]));
        else if (k === 'dataset') Object.keys(v).forEach((d) => (node.dataset[d] = v[d]));
        else node.setAttribute(k, v === true ? '' : String(v));
      });
      [].concat(children === undefined ? [] : children).forEach((c) => {
        if (c !== undefined && c !== null) node.append(c.nodeType ? c : doc.createTextNode(String(c)));
      });
      return node;
    }

    const list = $('api-list');
    const strip = $('api-status-strip');
    const search = $('api-search');
    const categorySelect = $('api-category');
    const count = $('api-count');
    const empty = $('api-empty');
    const chips = { noKey: $('chip-nokey'), cors: $('chip-cors'), up: $('chip-up') };
    const catalogUrl = list.getAttribute('data-catalog') || 'data/apis.json';
    const statusUrl = list.getAttribute('data-status') || '';

    const state = {
      apis: [],
      byId: new Map(),
      cards: new Map(),
      status: null,
      statusError: null,
      statusPending: true,
      filters: { q: '', category: '', noKey: false, cors: false, up: false },
    };
    const recFor = (id) => (state.status && state.status.apis[id]) || null;

    /* ----- status strip ----- */
    function renderStrip() {
      strip.textContent = '';
      strip.className = 'status-strip';
      const s = state.status;
      if (!s && state.statusPending) {
        strip.append(el('span', { class: 'status-item', text: 'Checking live status\u2026' }));
        return;
      }
      if (!s) {
        strip.classList.add('status-off');
        strip.append(el('span', { class: 'status-item', text: state.statusError || 'Live status is not available.' }));
        return;
      }
      const recs = state.apis.map((a) => recFor(a.id));
      const up = recs.filter((r) => r && r.ok).length;
      const down = recs.filter((r) => r && !r.ok).length;
      const unchecked = recs.filter((r) => !r).length;
      const age = s.generatedAt ? now() - Date.parse(s.generatedAt) : NaN;
      const stale = Number.isFinite(age) && age > STALE_AFTER_MS;
      if (stale) strip.classList.add('status-stale');
      // (Element.append(null) would print the word "null", so absent items are left out of the list.)
      [
        el('span', { class: 'status-item' }, [el('span', { class: 'status-dot' }), up + ' up']),
        el('span', { class: 'status-item' }, [el('span', { class: 'status-dot status-dot-down' }), down + ' down']),
        unchecked ? el('span', { class: 'status-item', text: unchecked + ' not checked' }) : null,
        el('span', {
          class: 'status-item',
          text: s.generatedAt
            ? (stale ? 'Last check ' + relativeTime(s.generatedAt, now()) + '. The nightly job may be paused.' : 'Checked ' + relativeTime(s.generatedAt, now()))
            : 'Check time unknown',
        }),
      ]
        .filter(Boolean)
        .forEach((item) => strip.append(item));
    }

    /* ----- badges ----- */
    function badge(kind, text, title) {
      return el('span', { class: 'badge badge-' + kind, text, title });
    }

    function renderBadges(api) {
      const rec = recFor(api.id);
      const out = [];
      const st = statusBadge(rec);
      if (state.status) out.push(badge(st.kind, st.text, st.title));
      const key = keyState(api, rec);
      out.push(
        key.state === 'none'
          ? badge('ok', 'No key', key.source === 'check' ? 'The last check worked without a key.' : key.source === 'list' ? 'The list says no key is needed.' : 'The sample request needs no key.')
          : badge('warn', 'Key needed', key.source === 'check' ? 'The last check got a 401/403 or a key-related error.' : 'The list says this API needs a key.')
      );
      const cors = corsState(api, rec);
      if (cors.state === 'yes') out.push(badge('ok', 'Browser OK', cors.source === 'check' ? 'The last check saw CORS allowing this site.' : 'The list says CORS is supported.'));
      else if (cors.state === 'no') out.push(badge('warn', 'No CORS', cors.source === 'check' ? 'The last check saw no CORS header allowing this site, so browsers will block it.' : 'The list says CORS is not supported.'));
      if (differences(api, rec).length) out.push(badge('diff', '\u2260 list', 'The last check disagrees with the public-api-lists labels. Open the card for details.'));
      return out;
    }

    /* ----- one card's body (built the first time it is opened) ----- */
    function buildObserved(api) {
      const rec = recFor(api.id);
      const box = el('div', { class: 'observed' });
      box.append(el('div', { class: 'section-label', text: 'What the nightly check saw' }));
      if (!rec) {
        box.append(el('p', { class: 'muted', text: state.status ? 'The last published status has no result for this API yet.' : 'No status data is loaded, so there is nothing to show here.' }));
        return box;
      }
      const diffs = differences(api, rec);
      diffs.forEach((d) => box.append(el('p', { class: 'diff-note', text: '\u26a0 ' + d })));

      const rows = [];
      rows.push(['Last check', formatDate(rec.checkedAt) + ' (' + relativeTime(rec.checkedAt, now()) + ')']);
      if (rec.ok) rows.push(['Result', 'Up: HTTP ' + rec.status + ' in ' + rec.ms + ' ms' + (rec.attempts > 1 ? ' (after ' + rec.attempts + ' tries)' : '')]);
      else if (gotResponse(rec)) rows.push(['Result', 'HTTP ' + rec.status + (rec.status < 300 ? ' (the response was not what the catalog expects)' : '')]);
      else rows.push(['Result', 'No response: ' + (rec.error || 'unknown error')]);
      if (gotResponse(rec)) {
        const shape = rec.json === false ? 'not JSON' : rec.json === null ? 'not parsed' : rec.shape === true ? 'JSON with the expected fields' : rec.shape === false ? 'JSON, but expected fields are missing' : 'JSON';
        rows.push(['Response', shape + (rec.contentType ? ' (' + rec.contentType + ')' : '')]);
        rows.push([
          'CORS',
          (rec.cors ? 'Access-Control-Allow-Origin: ' + rec.cors : 'no Access-Control-Allow-Origin header') +
            (rec.status >= 500 ? ' (not conclusive on a server error)' : rec.corsOk ? ': browsers on this site can read it' : ': browsers on this site are blocked'),
        ]);
        rows.push([
          'API key',
          rec.needsKey === true ? 'Probably needed: HTTP 401/403 or a key-related message (or the checker was blocked)' : rec.needsKey === false ? 'Not needed: the request worked without one' : 'Unclear',
        ]);
        if (rec.redirected && rec.finalUrl) rows.push(['Redirected to', rec.finalUrl]);
      }
      rows.push(['Last seen up', rec.lastOk ? formatDate(rec.lastOk) + ' (' + relativeTime(rec.lastOk, now()) + ')' : 'never, since checks began']);
      if (api.listed) {
        rows.push(['List says', 'auth: ' + api.listed.auth + ' \u00b7 https: ' + (api.listed.https ? 'yes' : 'no') + ' \u00b7 cors: ' + api.listed.cors]);
      }
      const dl = el('dl', { class: 'obs-grid' });
      rows.forEach((r) => dl.append(el('dt', { text: r[0] }), el('dd', { text: r[1] })));
      box.append(dl);

      const hist = Array.isArray(rec.history) ? rec.history.slice(-30) : [];
      const stats = historyStats(rec);
      const squares = el('div', { class: 'hist', role: 'img', 'aria-label': stats.up + ' of the last ' + stats.n + ' checks were up' });
      for (let i = 0; i < 30 - hist.length; i++) squares.append(el('span', { class: 'hist-sq hist-none' }));
      hist.forEach((h) =>
        squares.append(
          el('span', {
            class: 'hist-sq ' + (h.ok ? 'hist-ok' : 'hist-bad'),
            title: formatDate(h.t) + ': ' + (h.status ? 'HTTP ' + h.status : 'no response') + (h.ms ? ', ' + h.ms + ' ms' : ''),
          })
        )
      );
      box.append(el('div', { class: 'obs-hist' }, [el('span', { class: 'muted', text: 'Recent checks' }), squares, el('span', { class: 'muted', text: stats.up + ' of ' + stats.n + ' up' })]));
      return box;
    }

    function buildBody(api, card) {
      const headers = requestHeaders(api);
      const defaultUrl = expandUrl(api.request.url, now());
      let tab = 'curl';

      /* about */
      const copyLinkBtn = el('button', { type: 'button', class: 'linkish', text: 'Copy link' });
      copyLinkBtn.addEventListener('click', async () => {
        const url = win.location.origin + win.location.pathname + '#api-' + api.id;
        const ok = await copyText(win, win.location.protocol === 'file:' ? '#api-' + api.id : url);
        copyLinkBtn.textContent = ok ? 'Copied' : 'Copy failed';
        win.setTimeout(() => (copyLinkBtn.textContent = 'Copy link'), 1500);
      });
      const about = el('div', { class: 'api-about' }, [
        el('p', { text: api.description }),
        el('p', { class: 'api-links' }, [
          safeWebUrl(api.docs)
            ? el('a', { href: safeWebUrl(api.docs), target: '_blank', rel: 'noopener', text: 'Documentation \u2197' })
            : el('span', { class: 'muted', text: api.docs ? 'Documentation: ' + api.docs : 'No documentation link' }),
          el('span', { class: 'sep', text: '\u00b7' }),
          el('span', { class: 'muted', text: api.inList ? 'Listed in public-api-lists' : 'Added here, not in public-api-lists' }),
          el('span', { class: 'sep', text: '\u00b7' }),
          copyLinkBtn,
        ]),
        api.note ? el('p', { class: 'api-note', text: api.note }) : null,
      ]);

      /* try it */
      const input = el('input', {
        class: 'field-input url-input',
        id: 'url-' + api.id,
        type: 'text',
        value: defaultUrl,
        spellcheck: 'false',
        autocomplete: 'off',
        'aria-label': 'Request URL',
      });
      const sendBtn = el('button', { type: 'button', class: 'gen-btn send-btn', text: 'Send' });
      const resetBtn = el('button', { type: 'button', class: 'copy-btn', text: 'Reset URL' });
      const resp = el('div', { class: 'resp', hidden: true, 'aria-live': 'polite' });
      const respLine = el('div', { class: 'resp-line' });
      const respBody = el('pre', { class: 'resp-body' });
      const respCopy = el('button', { type: 'button', class: 'copy-btn', text: 'Copy response' });
      resp.append(el('div', { class: 'resp-head' }, [respLine, respCopy]), respBody);

      const tryNoteBox = el('div', { class: 'try-note-holder' });
      function fillTryNote() {
        tryNoteBox.textContent = '';
        const cors = corsState(api, recFor(api.id));
        const note =
          cors.state === 'no'
            ? 'The ' + (cors.source === 'check' ? 'last nightly check' : 'list') + ' says browsers are blocked from reading this API (no CORS), so Send will probably fail. The cURL, Apex and Mule snippets do not go through a browser.'
            : cors.state === 'unknown'
              ? 'Not sure whether browsers are allowed to read this API. Send will find out.'
              : '';
        if (note) tryNoteBox.append(el('div', { class: 'try-note', text: note }));
      }
      fillTryNote();
      const tryBox = el('div', { class: 'try' }, [
        el('div', { class: 'section-label', text: 'Try it' }),
        el('div', { class: 'try-caption muted', text: 'Sample request: ' + (api.request.label || api.name) + '. Edit the URL to try something else.' }),
        el('div', { class: 'try-row' }, [el('span', { class: 'method', text: api.request.method || 'GET' }), input, sendBtn, resetBtn]),
        tryNoteBox,
        resp,
      ]);

      let lastShown = '';
      function showResponse(lineText, bodyText, isError) {
        resp.hidden = false;
        resp.classList.toggle('resp-error', Boolean(isError));
        respLine.textContent = lineText;
        let shown = bodyText;
        if (shown.length > MAX_SHOWN_CHARS) shown = shown.slice(0, MAX_SHOWN_CHARS) + '\n\n\u2026 truncated (' + (bodyText.length - MAX_SHOWN_CHARS) + ' more characters)';
        respBody.textContent = shown;
        lastShown = bodyText;
        respCopy.hidden = !bodyText;
      }

      async function send() {
        const url = input.value.trim();
        const u = parseUrl(url);
        if (!u || u.protocol !== 'https:') {
          showResponse('Enter a full https:// URL first.', '', true);
          return;
        }
        sendBtn.disabled = true;
        sendBtn.textContent = 'Sending\u2026';
        const ctl = new win.AbortController();
        const timer = win.setTimeout(() => ctl.abort(), 20000);
        const t0 = win.performance.now();
        try {
          const res = await win.fetch(url, { headers: browserHeaders(headers), signal: ctl.signal });
          const text = await res.text();
          const ms = Math.round(win.performance.now() - t0);
          let pretty = text;
          try {
            pretty = JSON.stringify(JSON.parse(text), null, 2);
          } catch (e) {
            /* not JSON: show it as it came */
          }
          const type = res.headers && res.headers.get ? res.headers.get('content-type') : null;
          showResponse(
            'HTTP ' + res.status + (res.statusText ? ' ' + res.statusText : '') + ' \u00b7 ' + ms + ' ms \u00b7 ' + formatBytes(text.length) + (type ? ' \u00b7 ' + type : ''),
            pretty,
            !res.ok
          );
        } catch (err) {
          const aborted = err && err.name === 'AbortError';
          const r = recFor(api.id);
          const seen = r && gotResponse(r) ? ' The last nightly check ' + (r.corsOk ? 'saw CORS allowing this site, so this may be a network problem.' : 'saw no CORS header allowing this site.') : '';
          showResponse(
            aborted ? 'No answer within 20 seconds.' : 'The browser could not read a response.',
            aborted
              ? 'The API did not respond in time. Try again, or use a snippet from a server.'
              : 'Either you are offline, the API is down, or it does not allow browser requests from this site (CORS).' + seen + '\n\nThe cURL, Apex and Mule 4 snippets below do not go through a browser.',
            true
          );
        } finally {
          win.clearTimeout(timer);
          sendBtn.disabled = false;
          sendBtn.textContent = 'Send';
        }
      }
      sendBtn.addEventListener('click', send);
      input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') send();
      });
      respCopy.addEventListener('click', async () => {
        const ok = await copyText(win, lastShown);
        respCopy.textContent = ok ? 'Copied' : 'Copy failed';
        win.setTimeout(() => (respCopy.textContent = 'Copy response'), 1500);
      });

      /* snippets */
      const code = el('pre', { class: 'snippet' });
      const snipCopy = el('button', { type: 'button', class: 'copy-btn', text: 'Copy' });
      const tabDefs = [
        ['curl', 'cURL'],
        ['js', 'JavaScript'],
        ['apex', 'Apex'],
        ['mule', 'Mule 4'],
      ];
      const tabBtns = tabDefs.map((d) =>
        el('button', { type: 'button', class: 'snip-tab', role: 'tab', dataset: { tab: d[0] }, text: d[1], on: { click: () => { tab = d[0]; refresh(); } } })
      );
      function refresh() {
        const snippets = snippetsFor(api, input.value.trim());
        code.textContent = snippets[tab];
        tabBtns.forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === tab)));
      }
      input.addEventListener('input', refresh);
      resetBtn.addEventListener('click', () => {
        input.value = defaultUrl;
        refresh();
      });
      snipCopy.addEventListener('click', async () => {
        const ok = await copyText(win, code.textContent);
        snipCopy.textContent = ok ? 'Copied' : 'Copy failed';
        win.setTimeout(() => (snipCopy.textContent = 'Copy'), 1500);
      });
      refresh();
      const snippetBox = el('div', { class: 'snippets' }, [
        el('div', { class: 'section-label', text: 'Use it' }),
        el('div', { class: 'snip-bar' }, [el('div', { class: 'snip-tabs', role: 'tablist' }, tabBtns), snipCopy]),
        code,
      ]);

      const observedHolder = el('div', { class: 'observed-holder' }, [buildObserved(api)]);
      card.refresh = () => {
        observedHolder.textContent = '';
        observedHolder.append(buildObserved(api));
        fillTryNote();
      };
      return el('div', { class: 'api-body-inner' }, [about, tryBox, snippetBox, observedHolder]);
    }

    /* ----- cards ----- */
    function buildCard(api) {
      const badgesEl = el('span', { class: 'api-badges' }, renderBadges(api));
      const head = el(
        'button',
        { type: 'button', class: 'api-head', id: 'api-head-' + api.id, 'aria-expanded': 'false', 'aria-controls': 'api-body-' + api.id },
        [
          el('span', { class: 'api-title' }, [el('span', { class: 'api-name', text: api.name }), el('span', { class: 'api-cat', text: api.category })]),
          el('span', { class: 'api-desc', text: api.description }),
          badgesEl,
          el('span', { class: 'api-chev', 'aria-hidden': 'true', text: '\u25be' }),
        ]
      );
      const body = el('div', { class: 'api-body', id: 'api-body-' + api.id, role: 'region', 'aria-labelledby': 'api-head-' + api.id, hidden: true });
      const root = el('article', { class: 'api-card', id: 'api-' + api.id }, [head, body]);
      head.addEventListener('click', () => toggle(api.id));
      return { root, head, body, badgesEl, built: false, refresh: null };
    }

    const hashId = () => {
      const m = /^#api-(.+)$/.exec(win.location.hash || '');
      if (!m) return null;
      try {
        return decodeURIComponent(m[1]);
      } catch (e) {
        return m[1];
      }
    };
    function setHash(id) {
      try {
        win.history.replaceState(null, '', '#api-' + id);
      } catch (e) {
        /* about:blank or sandboxed: no deep link, no problem */
      }
    }
    function clearHash() {
      try {
        win.history.replaceState(null, '', win.location.pathname + win.location.search);
      } catch (e) {
        /* ignore */
      }
    }

    function toggle(id, force) {
      const card = state.cards.get(id);
      if (!card) return;
      const open = force === undefined ? card.head.getAttribute('aria-expanded') !== 'true' : force;
      if (open && !card.built) {
        card.body.append(buildBody(state.byId.get(id), card));
        card.built = true;
      }
      card.head.setAttribute('aria-expanded', String(open));
      card.body.hidden = !open;
      card.root.classList.toggle('open', open);
      if (open) setHash(id);
      else if (hashId() === id) clearHash();
    }

    /* ----- filters ----- */
    function applyFilters() {
      let shown = 0;
      state.cards.forEach((card, id) => {
        const ok = matches(state.byId.get(id), recFor(id), state.filters);
        card.root.hidden = !ok;
        if (ok) shown += 1;
      });
      const total = state.apis.length;
      count.textContent = shown === total ? total + ' APIs' : shown + ' of ' + total + ' APIs';
      empty.hidden = shown !== 0 || total === 0;
    }

    function resetFilters() {
      state.filters = { q: '', category: '', noKey: false, cors: false, up: false };
      search.value = '';
      categorySelect.value = '';
      Object.keys(chips).forEach((k) => chips[k].setAttribute('aria-pressed', 'false'));
      applyFilters();
    }

    function openFromHash() {
      const id = hashId();
      if (!id || !state.cards.has(id)) return;
      if (state.cards.get(id).root.hidden) resetFilters();
      toggle(id, true);
      const root = state.cards.get(id).root;
      if (root.scrollIntoView) root.scrollIntoView({ block: 'start' });
    }

    /* ----- wiring ----- */
    search.addEventListener('input', () => {
      state.filters.q = search.value;
      applyFilters();
    });
    categorySelect.addEventListener('change', () => {
      state.filters.category = categorySelect.value;
      applyFilters();
    });
    Object.keys(chips).forEach((key) => {
      chips[key].addEventListener('click', () => {
        if (chips[key].disabled) return;
        state.filters[key] = !state.filters[key];
        chips[key].setAttribute('aria-pressed', String(state.filters[key]));
        applyFilters();
      });
    });
    win.addEventListener('hashchange', openFromHash);
    const clearBtn = $('api-clear');
    if (clearBtn) clearBtn.addEventListener('click', resetFilters);

    /* ----- status arrives (or fails) after the catalog is already on screen ----- */
    function setStatus(json, failureText) {
      state.statusPending = false;
      const failed = typeof failureText === 'string'; // a body of null, 0 or "" is still a body, just a wrong one
      state.status = failed ? null : normalizeStatus(json);
      state.statusError = state.status
        ? null
        : failed
          ? failureText
          : 'Live status is not available: the status file was not in the expected format.';
      chips.up.disabled = !state.status;
      chips.up.title = state.status ? '' : 'Needs live status data, which is not available right now.';
      if (!state.status && state.filters.up) {
        state.filters.up = false;
        chips.up.setAttribute('aria-pressed', 'false');
      }
      renderStrip();
      state.cards.forEach((card, id) => {
        card.badgesEl.textContent = '';
        renderBadges(state.byId.get(id)).forEach((b) => card.badgesEl.append(b));
        if (card.refresh) card.refresh();
      });
      applyFilters();
    }

    /* ----- load ----- */
    list.textContent = '';
    list.append(el('p', { class: 'muted', text: 'Loading the catalog\u2026' }));
    count.textContent = '';
    chips.up.disabled = true;
    chips.up.title = 'Waiting for live status\u2026';
    const onFile = win.location.protocol === 'file:';
    const fileHint =
      'This page was opened from a file, so the browser blocks its data files. Run python3 -m http.server in the project folder and open http://localhost:8000/api-explorer.html.';

    // Ask for both at once, but draw the catalog as soon as it is here; the status folds in when it lands.
    const catalogP = fetchJson(win, catalogUrl, 15000);
    const statusP = statusUrl && !onFile ? fetchJson(win, statusUrl, 8000) : Promise.reject(new Error('no status'));
    statusP.catch(() => {}); // handled below; stops a failed status being reported as unhandled if the catalog fails first
    renderStrip();

    let catalog = null;
    try {
      catalog = await catalogP;
      if (!catalog || !Array.isArray(catalog.apis)) throw new Error('not a catalog');
    } catch (e) {
      list.textContent = '';
      list.append(
        el('div', { class: 'load-error' }, [
          el('strong', { text: 'The API catalog could not be loaded.' }),
          el('p', { text: onFile ? fileHint : 'Check your connection and reload the page. (Looked for ' + catalogUrl + '.)' }),
        ])
      );
      state.statusPending = false;
      state.statusError = onFile ? fileHint : 'Live status is not available.';
      renderStrip();
      return { state: state, toggle: toggle, applyFilters: applyFilters, resetFilters: resetFilters, failed: true, statusReady: Promise.resolve() };
    }

    state.apis = catalog.apis.slice().sort((a, b) => a.category.localeCompare(b.category) || a.name.localeCompare(b.name));
    state.apis.forEach((a) => state.byId.set(a.id, a));
    Array.from(new Set(state.apis.map((a) => a.category))).forEach((c) => categorySelect.append(el('option', { value: c, text: c })));

    list.textContent = '';
    state.apis.forEach((a) => {
      const card = buildCard(a);
      state.cards.set(a.id, card);
      list.append(card.root);
    });
    applyFilters();
    openFromHash();

    const statusReady = statusP.then(
      (json) => setStatus(json),
      () => setStatus(null, onFile ? fileHint : 'Live status is not available right now. Badges show what the public-api-lists labels say; the snippets and Try it still work.')
    );
    return { state: state, toggle: toggle, applyFilters: applyFilters, resetFilters: resetFilters, failed: false, statusReady: statusReady };
  }

  return {
    // pure helpers
    expandUrl, parseUrl, safeWebUrl, isForbiddenHeader, requestHeaders, browserHeaders, relativeTime, formatDate, formatBytes,
    curlSnippet, jsSnippet, apexSnippet, muleSnippet, snippetsFor,
    keyState, corsState, differences, statusBadge, historyStats, matches, normalizeStatus,
    // page
    init,
  };
});
