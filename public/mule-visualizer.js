/* MuleSoft XML Flow Visualizer */
(function () {
  'use strict';

  /* ── Component catalogue ── */
  var COMPS = {
    // Sources
    'http:listener':           { label: 'HTTP Listener',     icon: '🌐', color: '#4a9eff', kind: 'source' },
    'scheduler':               { label: 'Scheduler',         icon: '⏰', color: '#8BC34A', kind: 'source' },
    'mq:listener':             { label: 'MQ Listener',       icon: '📨', color: '#EF5350', kind: 'source' },
    'anypoint-mq:subscriber':  { label: 'MQ Subscriber',     icon: '📨', color: '#EF5350', kind: 'source' },
    'kafka:message-listener':  { label: 'Kafka Listener',    icon: '📨', color: '#EF5350', kind: 'source' },
    'vm:listener':             { label: 'VM Listener',       icon: '📬', color: '#8D6E63', kind: 'source' },
    'jms:listener':            { label: 'JMS Listener',      icon: '📨', color: '#EF5350', kind: 'source' },
    'sftp:listener':           { label: 'SFTP Listener',     icon: '📁', color: '#78909c', kind: 'source' },
    'ftp:listener':            { label: 'FTP Listener',      icon: '📁', color: '#78909c', kind: 'source' },
    'file:listener':           { label: 'File Listener',     icon: '📁', color: '#78909c', kind: 'source' },
    // HTTP
    'http:request':            { label: 'HTTP Request',      icon: '🌐', color: '#4a9eff', kind: 'processor' },
    // Salesforce
    'salesforce:query':                     { label: 'SF Query',          icon: '☁️', color: '#00A0DF', kind: 'processor' },
    'salesforce:create':                    { label: 'SF Create',         icon: '☁️', color: '#00A0DF', kind: 'processor' },
    'salesforce:update':                    { label: 'SF Update',         icon: '☁️', color: '#00A0DF', kind: 'processor' },
    'salesforce:upsert':                    { label: 'SF Upsert',         icon: '☁️', color: '#00A0DF', kind: 'processor' },
    'salesforce:delete':                    { label: 'SF Delete',         icon: '☁️', color: '#00A0DF', kind: 'processor' },
    'salesforce:retrieve':                  { label: 'SF Retrieve',       icon: '☁️', color: '#00A0DF', kind: 'processor' },
    'salesforce:invoke-apex-rest-method':   { label: 'SF Apex REST',      icon: '☁️', color: '#00A0DF', kind: 'processor' },
    'salesforce:subscribe-topic':           { label: 'SF Subscribe',      icon: '☁️', color: '#00A0DF', kind: 'source'    },
    'salesforce:replay-topic':              { label: 'SF Replay',         icon: '☁️', color: '#00A0DF', kind: 'source'    },
    // DB
    'db:select':          { label: 'DB Select',       icon: '🗄️', color: '#26a69a', kind: 'processor' },
    'db:insert':          { label: 'DB Insert',       icon: '🗄️', color: '#26a69a', kind: 'processor' },
    'db:update':          { label: 'DB Update',       icon: '🗄️', color: '#26a69a', kind: 'processor' },
    'db:delete':          { label: 'DB Delete',       icon: '🗄️', color: '#26a69a', kind: 'processor' },
    'db:stored-procedure':{ label: 'DB Proc',         icon: '🗄️', color: '#26a69a', kind: 'processor' },
    'db:bulk-insert':     { label: 'DB Bulk Insert',  icon: '🗄️', color: '#26a69a', kind: 'processor' },
    // Core transforms
    'logger':             { label: 'Logger',          icon: '📋', color: '#78909c', kind: 'processor' },
    'set-payload':        { label: 'Set Payload',     icon: '📄', color: '#546e7a', kind: 'processor' },
    'set-variable':       { label: 'Set Variable',    icon: '📌', color: '#546e7a', kind: 'processor' },
    'remove-variable':    { label: 'Remove Variable', icon: '🗑️', color: '#546e7a', kind: 'processor' },
    'ee:transform':       { label: 'Transform',       icon: '🔄', color: '#7B61FF', kind: 'processor' },
    'flow-ref':           { label: 'Flow Ref',        icon: '🔗', color: '#FFA726', kind: 'processor' },
    'raise-error':        { label: 'Raise Error',     icon: '⚠️', color: '#EF5350', kind: 'processor' },
    // Scopes / routers
    'choice':              { label: 'Choice',              icon: '⑂',  color: '#FFD600', kind: 'scope' },
    'for-each':            { label: 'For Each',            icon: '🔁', color: '#66BB6A', kind: 'scope' },
    'parallel-for-each':   { label: 'Parallel For Each',   icon: '⚡', color: '#66BB6A', kind: 'scope' },
    'scatter-gather':      { label: 'Scatter-Gather',      icon: '🔀', color: '#FFD600', kind: 'scope' },
    'async':               { label: 'Async',               icon: '⚡', color: '#5C6BC0', kind: 'scope' },
    'try':                 { label: 'Try',                 icon: '🛡️', color: '#5C6BC0', kind: 'scope' },
    'until-successful':    { label: 'Until Successful',    icon: '🔄', color: '#5C6BC0', kind: 'scope' },
    'first-successful':    { label: 'First Successful',    icon: '✅', color: '#5C6BC0', kind: 'scope' },
    'round-robin':         { label: 'Round Robin',         icon: '🔀', color: '#5C6BC0', kind: 'scope' },
    // Error handling
    'error-handler':       { label: 'Error Handler',       icon: '🛡️', color: '#EF5350', kind: 'error' },
    'on-error-propagate':  { label: 'On Error Propagate',  icon: '❌', color: '#EF5350', kind: 'error' },
    'on-error-continue':   { label: 'On Error Continue',   icon: '✅', color: '#4CAF50', kind: 'error' },
    // Messaging
    'mq:publish':          { label: 'MQ Publish',          icon: '📨', color: '#EF5350', kind: 'processor' },
    'anypoint-mq:publish': { label: 'MQ Publish',          icon: '📨', color: '#EF5350', kind: 'processor' },
    'kafka:publish':       { label: 'Kafka Publish',       icon: '📨', color: '#EF5350', kind: 'processor' },
    'vm:publish':          { label: 'VM Publish',          icon: '📬', color: '#8D6E63', kind: 'processor' },
    'jms:publish':         { label: 'JMS Publish',         icon: '📨', color: '#EF5350', kind: 'processor' },
    // Object store
    'os:store':            { label: 'OS Store',            icon: '📦', color: '#FFA726', kind: 'processor' },
    'os:retrieve':         { label: 'OS Retrieve',         icon: '📦', color: '#FFA726', kind: 'processor' },
    'os:remove':           { label: 'OS Remove',           icon: '📦', color: '#FFA726', kind: 'processor' },
    'os:contains':         { label: 'OS Contains',         icon: '📦', color: '#FFA726', kind: 'processor' },
    // File / SFTP
    'file:write':          { label: 'File Write',          icon: '📁', color: '#78909c', kind: 'processor' },
    'file:read':           { label: 'File Read',           icon: '📁', color: '#78909c', kind: 'processor' },
    'sftp:write':          { label: 'SFTP Write',          icon: '📁', color: '#78909c', kind: 'processor' },
    'sftp:read':           { label: 'SFTP Read',           icon: '📁', color: '#78909c', kind: 'processor' },
    // Email
    'email:send':          { label: 'Email Send',          icon: '📧', color: '#EF5350', kind: 'processor' },
    // SAP
    'sap:invoke':          { label: 'SAP Invoke',          icon: '🔷', color: '#0070F2', kind: 'processor' },
    'sap:send':            { label: 'SAP Send IDoc',       icon: '🔷', color: '#0070F2', kind: 'processor' },
    // Validation
    'validation:is-not-null':             { label: 'Validate Not Null',  icon: '✅', color: '#26a69a', kind: 'processor' },
    'validation:is-not-empty-collection': { label: 'Validate Not Empty', icon: '✅', color: '#26a69a', kind: 'processor' },
    'validation:is-true':                 { label: 'Validate True',      icon: '✅', color: '#26a69a', kind: 'processor' },
    // WSC
    'wsc:consume':         { label: 'Web Service',         icon: '🔌', color: '#A1887F', kind: 'processor' },
    // Idempotent
    'idempotent-message-validator': { label: 'Idempotent',  icon: '🔑', color: '#5C6BC0', kind: 'processor' },
  };

  /* Fallbacks by namespace prefix */
  var NS_DEFAULTS = {
    'salesforce':  { icon: '☁️',  color: '#00A0DF' },
    'db':          { icon: '🗄️',  color: '#26a69a' },
    'http':        { icon: '🌐', color: '#4a9eff' },
    'ee':          { icon: '🔄', color: '#7B61FF' },
    'mq':          { icon: '📨', color: '#EF5350' },
    'anypoint-mq': { icon: '📨', color: '#EF5350' },
    'kafka':       { icon: '📨', color: '#EF5350' },
    'jms':         { icon: '📨', color: '#EF5350' },
    'vm':          { icon: '📬', color: '#8D6E63' },
    'os':          { icon: '📦', color: '#FFA726' },
    'validation':  { icon: '✅', color: '#26a69a' },
    'sap':         { icon: '🔷', color: '#0070F2' },
    'email':       { icon: '📧', color: '#EF5350' },
    'ftp':         { icon: '📁', color: '#78909c' },
    'sftp':        { icon: '📁', color: '#78909c' },
    'file':        { icon: '📁', color: '#78909c' },
    'wsc':         { icon: '🔌', color: '#A1887F' },
    'oauth':       { icon: '🔐', color: '#FF7043' },
    'crypto':      { icon: '🔐', color: '#FF7043' },
  };

  /* Which scopes have named branch children vs. a plain body chain */
  var SCOPE_BRANCHES = {
    'choice':         ['when', 'otherwise'],
    'scatter-gather': ['route'],
    'first-successful': ['route'],
    'round-robin':    ['route'],
  };

  /* ── Utilities ── */
  function elLocalName(el) { return (el.localName || el.nodeName.split(':').pop()); }
  function elPrefix(el) { var n = el.nodeName; return n.includes(':') ? n.split(':')[0] : ''; }
  function docName(el) { return el.getAttribute('doc:name') || el.getAttributeNS('http://www.mulesoft.org/schema/mule/documentation', 'name') || ''; }
  function elDisplayLabel(el) {
    var d = docName(el); if (d) return d;
    var n = el.getAttribute('name'); if (n) return n;
    return '';
  }
  function titleCase(str) {
    return str.replace(/-([a-z])/g, function (m, l) { return ' ' + l.toUpperCase(); })
              .replace(/^(.)/, function (c) { return c.toUpperCase(); });
  }
  function esc(s) {
    return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
  }
  function childElements(el) {
    return Array.from(el.childNodes).filter(function (n) { return n.nodeType === 1; });
  }
  function isDocEl(el) {
    var ln = elLocalName(el);
    return ln === 'documentation' || ln === 'description';
  }

  /* ── Component resolution ── */
  function resolveComp(el) {
    var ln = elLocalName(el), pfx = elPrefix(el);
    var key = pfx ? pfx + ':' + ln : ln;
    if (COMPS[key]) {
      var base = COMPS[key];
      var label = elDisplayLabel(el) || base.label;
      if (ln === 'flow-ref') {
        var target = el.getAttribute('name');
        if (target && target !== label) label = label + ' → ' + target;
      }
      return Object.assign({}, base, { label: label });
    }
    // Namespace fallback
    var nd = pfx && NS_DEFAULTS[pfx];
    var label = elDisplayLabel(el) || titleCase(ln);
    if (nd) return { label: label, icon: nd.icon, color: nd.color, kind: 'processor' };
    // Generic
    return { label: label, icon: '⚙️', color: '#546e7a', kind: 'processor' };
  }

  /* ── Rendering ── */
  function mkDiv(cls) { var d = document.createElement('div'); d.className = cls; return d; }

  function renderSimpleNode(el) {
    var comp = resolveComp(el);
    var node = mkDiv('mv-node mv-kind-' + comp.kind);
    node.style.borderLeftColor = comp.color;
    node.innerHTML = '<span class="mv-node-icon">' + comp.icon + '</span>' +
                     '<span class="mv-node-label">' + esc(comp.label) + '</span>';
    return node;
  }

  function renderChain(elements) {
    var chain = mkDiv('mv-chain');
    var first = true;
    elements.forEach(function (child) {
      if (isDocEl(child)) return;
      var ln = elLocalName(child);
      if (ln === 'error-handler') return; // handled separately
      if (!first) { var arr = mkDiv('mv-arrow'); arr.textContent = '→'; chain.appendChild(arr); }
      first = false;
      chain.appendChild(renderNode(child));
    });
    if (first) { var em = mkDiv('mv-chain-empty'); em.textContent = '(empty)'; chain.appendChild(em); }
    return chain;
  }

  function renderScope(el) {
    var comp = resolveComp(el);
    var ln = elLocalName(el);
    var wrap = mkDiv('mv-scope');
    wrap.style.borderColor = comp.color;

    var hdr = mkDiv('mv-scope-header');
    hdr.style.background = hexAlpha(comp.color, 0.15);
    hdr.style.color = comp.color;
    hdr.innerHTML = '<span class="mv-scope-icon">' + comp.icon + '</span>' +
                    '<span class="mv-scope-title">' + esc(comp.label) + '</span>';
    wrap.appendChild(hdr);

    var body = mkDiv('mv-scope-body');
    var branchTags = SCOPE_BRANCHES[ln];
    var children = childElements(el).filter(function (c) { return !isDocEl(c); });

    if (branchTags) {
      // Named branches (when/otherwise, route, etc.)
      children.forEach(function (child) {
        var cln = elLocalName(child);
        if (!branchTags.includes(cln)) return;
        var branch = mkDiv('mv-branch');
        var blabel = mkDiv('mv-branch-label');
        if (cln === 'when') {
          blabel.textContent = 'when: ' + (child.getAttribute('expression') || '');
        } else if (cln === 'otherwise') {
          blabel.textContent = 'otherwise';
        } else {
          blabel.textContent = docName(child) || cln;
        }
        branch.appendChild(blabel);
        var grandkids = childElements(child).filter(function (c) { return !isDocEl(c); });
        branch.appendChild(renderChain(grandkids));
        body.appendChild(branch);
      });
      // Also render any direct non-branch children (e.g. try body before error-handler)
      var nonBranch = children.filter(function (c) {
        var cln = elLocalName(c);
        return !branchTags.includes(cln) && cln !== 'error-handler';
      });
      if (nonBranch.length) body.appendChild(renderChain(nonBranch));
    } else {
      // Single body chain (for-each, async, try, etc.)
      var bodyKids = children.filter(function (c) { return elLocalName(c) !== 'error-handler'; });
      body.appendChild(renderChain(bodyKids));
    }

    // Nested error handler inside scope (e.g. inside <try>)
    var errHandler = children.find(function (c) { return elLocalName(c) === 'error-handler'; });
    if (errHandler) body.appendChild(renderErrorZone(errHandler));

    wrap.appendChild(body);
    return wrap;
  }

  function renderNode(el) {
    var ln = elLocalName(el);
    var comp = COMPS[elPrefix(el) ? elPrefix(el) + ':' + ln : ln];
    if (comp && comp.kind === 'scope') return renderScope(el);
    var sc = SCOPE_BRANCHES.hasOwnProperty(ln) || ['for-each','parallel-for-each','async','try','until-successful','first-successful','round-robin'].includes(ln);
    if (sc) return renderScope(el);
    return renderSimpleNode(el);
  }

  function renderErrorZone(errHandler) {
    var zone = mkDiv('mv-error-zone');
    var zlabel = mkDiv('mv-error-zone-label');
    zlabel.innerHTML = '🛡️ Error Handler';
    zone.appendChild(zlabel);
    var rows = mkDiv('mv-error-rows');
    childElements(errHandler).filter(function (c) { return !isDocEl(c); }).forEach(function (handler) {
      var ln = elLocalName(handler);
      var comp = COMPS[ln] || (ln === 'on-error-propagate'
        ? { label: 'On Error Propagate', icon: '❌', color: '#EF5350', kind: 'error' }
        : { label: 'On Error Continue',  icon: '✅', color: '#4CAF50', kind: 'error' });
      var label = elDisplayLabel(handler) || comp.label;
      var errType = handler.getAttribute('type') || '';
      var row = mkDiv('mv-error-row');
      row.style.borderLeftColor = comp.color;
      row.innerHTML = '<span class="mv-error-icon">' + comp.icon + '</span>' +
                      '<span class="mv-error-label">' + esc(label) +
                      (errType ? ' <span class="mv-error-type">' + esc(errType) + '</span>' : '') + '</span>';
      // Show child processors of the error handler branch
      var kids = childElements(handler).filter(function (c) { return !isDocEl(c); });
      if (kids.length) {
        var inner = mkDiv('mv-error-chain');
        inner.appendChild(renderChain(kids));
        row.appendChild(inner);
      }
      rows.appendChild(row);
    });
    zone.appendChild(rows);
    return zone;
  }

  function renderFlow(flowEl) {
    var ln = elLocalName(flowEl);
    var name = flowEl.getAttribute('name') || '(unnamed)';
    var card = mkDiv('mv-flow');

    var hdr = mkDiv('mv-flow-header');
    var badge = mkDiv('mv-flow-badge' + (ln === 'sub-flow' ? ' mv-flow-badge-sub' : ''));
    badge.textContent = ln === 'sub-flow' ? 'Sub Flow' : 'Flow';
    var title = mkDiv('mv-flow-name');
    title.textContent = name;
    hdr.appendChild(badge); hdr.appendChild(title);
    card.appendChild(hdr);

    var children = childElements(flowEl).filter(function (c) { return !isDocEl(c); });
    var bodyKids = children.filter(function (c) { return elLocalName(c) !== 'error-handler'; });
    var errHandler = children.find(function (c) { return elLocalName(c) === 'error-handler'; });

    card.appendChild(renderChain(bodyKids));
    if (errHandler) card.appendChild(renderErrorZone(errHandler));

    return card;
  }

  /* ── Parse ── */
  function parse(xmlText) {
    var parser = new DOMParser();
    var doc = parser.parseFromString(xmlText.trim(), 'application/xml');
    var perr = doc.querySelector('parsererror');
    if (perr) return { error: perr.textContent.trim() };
    var root = doc.documentElement;
    var ln = elLocalName(root);
    if (ln !== 'mule') return { error: 'Root element must be <mule> — got <' + esc(root.nodeName) + '>.' };
    var flows = childElements(root).filter(function (c) {
      var cln = elLocalName(c);
      return cln === 'flow' || cln === 'sub-flow';
    });
    if (!flows.length) return { error: 'No <flow> or <sub-flow> elements found in this document.' };
    return { flows: flows };
  }

  function visualize(xmlText) {
    var out = document.getElementById('mv-output');
    if (!out) return;
    out.innerHTML = '';

    var result = parse(xmlText);
    if (result.error) {
      var err = mkDiv('mv-parse-error');
      err.innerHTML = '<strong>Parse error:</strong> ' + esc(result.error);
      out.appendChild(err); return;
    }

    var summary = mkDiv('mv-summary');
    summary.textContent = result.flows.length + ' flow' + (result.flows.length === 1 ? '' : 's') + ' found';
    out.appendChild(summary);

    result.flows.forEach(function (f) { out.appendChild(renderFlow(f)); });
  }

  /* ── Helper ── */
  function hexAlpha(hex, a) {
    var r = parseInt(hex.slice(1,3),16), g = parseInt(hex.slice(3,5),16), b = parseInt(hex.slice(5,7),16);
    return 'rgba(' + r + ',' + g + ',' + b + ',' + a + ')';
  }

  /* ── UI ── */
  var activeTab = 'paste';

  function switchTab(tab, btn) {
    activeTab = tab;
    document.querySelectorAll('.mv-tab').forEach(function (t) { t.classList.remove('mv-tab-active'); });
    btn.classList.add('mv-tab-active');
    document.getElementById('mv-paste-panel').style.display = tab === 'paste' ? '' : 'none';
    document.getElementById('mv-upload-panel').style.display = tab === 'upload' ? '' : 'none';
  }

  function parseInput() {
    var ta = document.getElementById('mv-xml-input');
    var xml = ta ? ta.value.trim() : '';
    if (!xml) { alert('Paste some MuleSoft XML first.'); return; }
    visualize(xml);
    document.getElementById('mv-output').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function handleFile(input) {
    var file = input.files && input.files[0];
    if (!file) return;
    var label = document.getElementById('mv-upload-label-text');
    if (label) label.textContent = file.name;
    var reader = new FileReader();
    reader.onload = function (e) {
      visualize(e.target.result);
      document.getElementById('mv-output').scrollIntoView({ behavior: 'smooth', block: 'start' });
    };
    reader.readAsText(file);
  }

  function handleDrop(e) {
    e.preventDefault();
    var file = e.dataTransfer.files && e.dataTransfer.files[0];
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function (ev) { visualize(ev.target.result); };
    reader.readAsText(file);
  }

  function handlePasteKey(e) {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); parseInput(); }
  }

  function init() {
    var ta = document.getElementById('mv-xml-input');
    if (ta) ta.addEventListener('keydown', handlePasteKey);
    var zone = document.getElementById('mv-upload-zone');
    if (zone) {
      zone.addEventListener('dragover', function (e) { e.preventDefault(); zone.classList.add('mv-drop-hover'); });
      zone.addEventListener('dragleave', function () { zone.classList.remove('mv-drop-hover'); });
      zone.addEventListener('drop', function (e) { zone.classList.remove('mv-drop-hover'); handleDrop(e); });
    }
    document.getElementById('mv-output') && (document.getElementById('mv-output').innerHTML = '');
  }

  window.MV = {
    init: init,
    switchTab: switchTab,
    parseInput: parseInput,
    handleFile: handleFile,
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { window.MV && window.MV.init(); });
  } else {
    window.MV.init();
  }
})();
