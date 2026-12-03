/* Architecture Diagram Builder — in-browser, SVG-based */
(function () {
  'use strict';

  var NW = 64, NH = 64; // icon node bounding box (circle inside)

  /* ── Component catalogue ── */
  var COMPS = {
    salesforce:   { label: 'Salesforce',    icon: '☁️',  color: '#1b96ff', cat: 'CRM' },
    mulesoft:     { label: 'MuleSoft',      icon: '⚡',  color: '#00A0DF', cat: 'Integration' },
    sql:          { label: 'SQL Database',  icon: '🗄️',  color: '#5B9BD5', cat: 'Database' },
    rest:         { label: 'REST API',      icon: '🌐',  color: '#66BB6A', cat: 'API' },
    soap:         { label: 'SOAP Service',  icon: '🔌',  color: '#A1887F', cat: 'Legacy' },
    kafka:        { label: 'Kafka / MQ',    icon: '📨',  color: '#EF5350', cat: 'Messaging' },
    storage:      { label: 'Cloud Storage', icon: '🗃️',  color: '#FFA726', cat: 'Files' },
    sap:          { label: 'SAP',           icon: '🔷',  color: '#0070F2', cat: 'ERP' },
    servicenow:   { label: 'ServiceNow',    icon: '🎫',  color: '#4CAF50', cat: 'ITSM' },
    heroku:       { label: 'Heroku',        icon: '🟣',  color: '#7B61FF', cat: 'Platform' },
    notification: { label: 'Notifications', icon: '🔔',  color: '#FF7043', cat: 'Output' },
    ldap:         { label: 'LDAP / AD',     icon: '🔑',  color: '#8D6E63', cat: 'Identity' },
  };

  /* ── Best practices per connection pair ── */
  var BP = {
    'mulesoft|salesforce': {
      title: 'MuleSoft ↔ Salesforce',
      dos: [
        'Use JWT Bearer Token OAuth 2.0 for server-to-server auth',
        'Prefer Bulk API v2 for datasets larger than 200 records',
        'Configure reconnection strategy in the global Salesforce config',
        'Use Anypoint Connector for Salesforce instead of raw HTTP calls',
        'Paginate large results using query locator (not SOQL OFFSET)',
        'Set a connection timeout — the default is infinite',
        'Use Platform Events as triggers into MuleSoft for event-driven flows',
      ],
      donts: [
        "Never hardcode credentials — use Secure Properties Tool",
        "Don't ignore Salesforce governor limits when designing flows",
        "Avoid DML in real-time synchronous flows for bulk data",
        "Don't skip null-checking on optional Salesforce fields before DML",
        "Avoid composite API requests when individual calls are sufficient",
      ],
    },
    'mulesoft|sql': {
      title: 'MuleSoft ↔ SQL Database',
      dos: [
        'Use connection pooling — tune min/max pool size to expected load',
        'Always use parameterized queries to prevent SQL injection',
        'Set a query timeout to prevent flows from blocking indefinitely',
        'Use Database Connector Bulk operations for large inserts/updates',
        'Index all foreign keys and columns used in WHERE clauses',
        'Handle empty result sets explicitly in DataWeave transforms',
      ],
      donts: [
        "Never use SELECT * — name each column explicitly",
        "Don't open DB connections inside synchronous Salesforce transactions",
        "Avoid long-running transactions that lock rows for other processes",
        "Don't swallow exceptions — log and re-throw or handle in error handler",
      ],
    },
    'mulesoft|rest': {
      title: 'MuleSoft ↔ REST API',
      dos: [
        'Define the API contract (RAML / OAS 3) before building',
        'Use retry policy with exponential backoff for transient failures',
        'Validate request and response against the declared schema',
        'Apply circuit breaker for critical external dependencies',
        'Set explicit connect and response timeouts',
        'Apply API Manager policies: rate limiting, threat protection',
      ],
      donts: [
        "Don't ignore HTTP 4xx/5xx — map each to meaningful error responses",
        "Never hardcode base URLs — use properties per environment",
        "Don't disable TLS certificate validation in production",
        "Avoid exposing raw upstream error messages to consumers",
      ],
    },
    'mulesoft|soap': {
      title: 'MuleSoft ↔ SOAP Service',
      dos: [
        'Use Web Service Consumer connector with WSDL-generated stubs',
        'Validate responses against the XSD schema',
        'Handle SOAP faults in your error handler explicitly',
        'Cache the WSDL locally to avoid latency on each request',
        'Use WS-Security if the endpoint requires signing or encryption',
      ],
      donts: [
        "Don't manually build SOAP envelopes with string concatenation",
        "Avoid tight coupling to a specific WSDL version without versioning",
        "Don't ignore namespace collisions in complex schemas",
      ],
    },
    'mulesoft|kafka': {
      title: 'MuleSoft ↔ Kafka / MQ',
      dos: [
        'Use Anypoint MQ or Kafka Connector — not raw TCP sockets',
        'Design idempotent consumers using message keys or sequence IDs',
        'Set up a Dead Letter Queue for messages that fail after retries',
        'Define an Avro or JSON Schema for every message payload',
        'Use consumer groups for scalable parallel processing',
        'Monitor consumer lag as a health metric',
      ],
      donts: [
        "Don't produce messages without schema validation",
        "Avoid manual offset management unless strictly necessary",
        "Don't ignore partition ordering for event-ordered workflows",
        "Avoid fire-and-forget — confirm delivery for critical messages",
      ],
    },
    'mulesoft|sap': {
      title: 'MuleSoft ↔ SAP',
      dos: [
        'Use SAP Connector — choose IDoc (async) or BAPI/RFC (sync) per use case',
        'Prefer asynchronous IDocs for high-volume or non-urgent data',
        'Map SAP-specific data types explicitly (DATS, TIMS, NUMC, CURR)',
        'Log IDoc transaction IDs for end-to-end traceability',
        'Test thoroughly in a SAP sandbox before production',
      ],
      donts: [
        "Don't use synchronous RFC for high-volume real-time scenarios",
        "Never expose SAP directly — always route through the MuleSoft layer",
        "Don't skip BAPI return message handling — always check the RETURN table",
        "Avoid changing BAPI parameters without coordinating with the SAP team",
      ],
    },
    'mulesoft|storage': {
      title: 'MuleSoft ↔ Cloud Storage',
      dos: [
        'Use streaming for files larger than 10 MB to avoid OOM errors',
        'Set an explicit Content-Type when writing files',
        'Use pre-signed URLs for temporary, secure file access',
        'Verify checksum (ETag or MD5) after upload to confirm integrity',
        'Organise bucket paths by environment and date partition',
      ],
      donts: [
        "Don't load full file content into Mule payload for large files",
        "Never hardcode bucket names or access keys in the flow",
        "Don't skip error handling on partial uploads",
        "Avoid public buckets for anything sensitive",
      ],
    },
    'mulesoft|ldap': {
      title: 'MuleSoft ↔ LDAP / Active Directory',
      dos: [
        'Use LDAP Connector with connection pooling enabled',
        'Bind with a service account with least-privilege permissions',
        'Use LDAPS (port 636) or StartTLS — never plain LDAP over the network',
        'Cache directory lookups where staleness is acceptable',
        'Set a size limit on all LDAP search queries',
      ],
      donts: [
        "Don't bind as a domain admin for application queries",
        "Never store the LDAP bind password in plain text — use Secure Properties",
        "Avoid unbounded LDAP searches — always set a size limit",
      ],
    },
    'salesforce|rest': {
      title: 'Salesforce ↔ REST API',
      dos: [
        'Use Named Credentials to manage endpoint URLs and auth',
        'Handle the 100 callout per transaction limit in your design',
        'Use @future(callout=true) or Queueable for callouts from triggers',
        'Implement retry with exponential backoff for 503 / 429 responses',
        'Log raw request/response in a custom object for debugging',
        'Validate the response body before accessing fields',
      ],
      donts: [
        "Never make callouts from synchronous trigger context directly",
        "Don't ignore the 120-second callout timeout limit",
        "Avoid storing credentials in Custom Settings — use Named Credentials",
        "Don't surface upstream error messages to end users",
      ],
    },
    'salesforce|sql': {
      title: 'Salesforce ↔ SQL Database',
      dos: [
        'Route all SQL access through MuleSoft or middleware — no JDBC from Apex',
        'Consider Heroku Connect for PostgreSQL ↔ Salesforce sync',
        'Use External Objects (OData 4) for read-only SQL visibility in Salesforce',
        'Design for eventual consistency rather than real-time transactional sync',
        'Use external IDs in Salesforce to match SQL primary keys',
      ],
      donts: [
        "Don't attempt direct JDBC or raw SQL from Salesforce Apex — not supported",
        "Avoid syncing entire tables — always filter by delta field or timestamp",
        "Don't ignore field-type mapping differences between SQL and Salesforce",
      ],
    },
    'salesforce|sap': {
      title: 'Salesforce ↔ SAP',
      dos: [
        'Route through MuleSoft as the canonical integration layer',
        'Use Salesforce Platform Events as near-real-time triggers into middleware',
        'Map SAP material/customer numbers to Salesforce External IDs',
        'Define data ownership clearly — which system is master for each entity',
        'Agree on conflict-resolution strategy before build, not after',
      ],
      donts: [
        "Don't build direct Salesforce → SAP point-to-point integrations",
        "Avoid bidirectional sync without explicit conflict detection",
        "Don't duplicate business logic in both systems",
      ],
    },
    'salesforce|servicenow': {
      title: 'Salesforce ↔ ServiceNow',
      dos: [
        'Define clear sync direction and record ownership before building',
        'Use external IDs on both sides to prevent duplicate records',
        'Route through MuleSoft for transformation, error handling and retry',
        'Agree on field mapping for incident/case before development starts',
        'Use webhooks or Platform Events for near-real-time triggers',
      ],
      donts: [
        "Avoid bidirectional sync without conflict detection logic",
        "Don't sync all fields — map only what is actually needed",
        "Don't build a direct integration without middleware",
      ],
    },
    'salesforce|ldap': {
      title: 'Salesforce ↔ LDAP / Active Directory',
      dos: [
        'Use Identity Connect or SSO via SAML/OIDC — not direct LDAP from Apex',
        'Configure My Domain and SSO before enabling for users',
        'Map AD groups to Salesforce Profiles or Permission Sets via JIT provisioning',
        'Test deprovisioning — ensure disabled AD users lose Salesforce access promptly',
      ],
      donts: [
        "Don't call LDAP directly from Apex — use Salesforce Identity + SSO",
        "Don't skip testing the logout and session-timeout flow",
      ],
    },
    'kafka|storage': {
      title: 'Kafka ↔ Cloud Storage',
      dos: [
        'Use Kafka Connect S3/Blob Sink Connector for managed archival',
        'Partition files by time (hourly/daily) for efficient downstream queries',
        'Use compressed Avro or Parquet format for storage efficiency',
        'Monitor sink connector lag separately from producer lag',
      ],
      donts: [
        "Don't write individual Kafka messages as separate files — batch them",
        "Avoid uncompressed JSON files for high-volume topics",
      ],
    },
    'sql|storage': {
      title: 'SQL Database ↔ Cloud Storage',
      dos: [
        'Use scheduled exports (pg_dump, BACPAC, mysqldump) with timestamps in the path',
        'Use streaming bulk inserts (COPY, LOAD DATA) to avoid memory pressure',
        'Validate row counts after import/export',
      ],
      donts: [
        "Don't transfer large files through application memory — stream directly",
        "Avoid overwriting backup files without keeping the previous version",
      ],
    },
  };

  /* ── State (reset on each init) ── */
  var nodes = {}, conns = {}, nodeSeq = 0, connSeq = 0;
  var selected = null, dragState = null, connState = null, connHover = null;
  var svg, nodesLayer, connsLayer, tempLine;

  function resetState() {
    nodes = {}; conns = {}; nodeSeq = 0; connSeq = 0;
    selected = null; dragState = null; connState = null; connHover = null;
  }

  /* ── Helpers ── */
  function svgPt(e) {
    var r = svg.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  }

  function snap(v) { return Math.round(v / 20) * 20; }

  function bpKey(t1, t2) { return [t1, t2].sort().join('|'); }

  function getNodeAt(x, y) {
    for (var id in nodes) {
      var n = nodes[id];
      if (x >= n.x && x <= n.x + NW && y >= n.y && y <= n.y + NH) return id;
    }
    return null;
  }

  /* ── Node ── */
  function mkEl(tag, attrs) {
    var el = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (var k in attrs) el.setAttribute(k, attrs[k]);
    return el;
  }

  function addNode(type, x, y) {
    var id = 'n' + (++nodeSeq);
    var c = COMPS[type];
    var g = mkEl('g', { class: 'ab-node', 'data-id': id, 'data-type': type, transform: 'translate(' + x + ',' + y + ')' });

    // transparent hit rect for consistent mouse events
    var hitRect = mkEl('rect', { width: NW, height: NH + 20, fill: 'transparent' });

    // circle background
    var bg = mkEl('circle', { class: 'ab-node-bg', cx: NW / 2, cy: NH / 2, r: NW / 2 - 1 });
    bg.style.cssText = 'fill:rgba(10,20,42,0.95);stroke:' + c.color + ';stroke-width:2.5';

    // emoji icon centered
    var icon = mkEl('text', { x: NW / 2, y: NH / 2, 'text-anchor': 'middle', 'dominant-baseline': 'middle', 'font-size': 26 });
    icon.textContent = c.icon;

    // label below the circle
    var lbl = mkEl('text', { x: NW / 2, y: NH + 14, 'text-anchor': 'middle', 'dominant-baseline': 'middle',
      fill: '#dbe8ff', 'font-size': 10, 'font-family': 'system-ui,sans-serif', 'font-weight': 600 });
    lbl.textContent = c.label;

    // connection port on right edge
    var port = mkEl('circle', { class: 'ab-port', cx: NW, cy: NH / 2, r: 6, 'data-nid': id });
    port.style.cssText = 'fill:#4ade80;stroke:#000;stroke-width:1.5;cursor:crosshair;opacity:0;transition:opacity .15s';

    g.appendChild(hitRect); g.appendChild(bg); g.appendChild(icon); g.appendChild(lbl); g.appendChild(port);
    nodesLayer.appendChild(g);

    nodes[id] = { type: type, x: x, y: y, el: g };

    g.addEventListener('mouseenter', function () { port.style.opacity = '1'; });
    g.addEventListener('mouseleave', function () { if (!connState) port.style.opacity = '0'; });

    return id;
  }

  /* ── Connection ── */
  function pathD(x1, y1, x2, y2) {
    if (x2 >= x1) {
      var dx = Math.max(60, (x2 - x1) * 0.5);
      return 'M ' + x1 + ' ' + y1 + ' C ' + (x1 + dx) + ' ' + y1 + ' ' + (x2 - dx) + ' ' + y2 + ' ' + x2 + ' ' + y2;
    }
    // Backward — arch above
    var arch = Math.max(70, Math.abs(y2 - y1) * 0.4 + 60);
    var ay = Math.min(y1, y2) - arch;
    return 'M ' + x1 + ' ' + y1 + ' C ' + (x1 + 60) + ' ' + ay + ' ' + (x2 - 60) + ' ' + ay + ' ' + x2 + ' ' + y2;
  }

  function connEndpoints(fid, tid) {
    var f = nodes[fid], t = nodes[tid];
    return { x1: f.x + NW, y1: f.y + NH / 2, x2: t.x, y2: t.y + NH / 2 };
  }

  function addConnection(fromId, toId) {
    for (var cid in conns) {
      var c = conns[cid];
      if ((c.from === fromId && c.to === toId) || (c.from === toId && c.to === fromId)) return null;
    }
    var id = 'c' + (++connSeq);
    var ep = connEndpoints(fromId, toId);
    var d = pathD(ep.x1, ep.y1, ep.x2, ep.y2);

    var hit = mkEl('path', { d: d, stroke: 'transparent', 'stroke-width': 16, fill: 'none', class: 'ab-conn-hit', 'data-cid': id });
    hit.style.cursor = 'pointer';
    var vis = mkEl('path', { d: d, stroke: '#4B9CD3', 'stroke-width': 2.5, fill: 'none',
      class: 'ab-conn-vis', 'marker-end': 'url(#ab-arrow)', 'data-cid': id });

    connsLayer.appendChild(hit); connsLayer.appendChild(vis);
    conns[id] = { from: fromId, to: toId, vis: vis, hit: hit };
    selectConn(id);
    return id;
  }

  function updateConnsFor(nid) {
    for (var cid in conns) {
      var c = conns[cid];
      if (c.from === nid || c.to === nid) {
        var ep = connEndpoints(c.from, c.to);
        var d = pathD(ep.x1, ep.y1, ep.x2, ep.y2);
        c.vis.setAttribute('d', d); c.hit.setAttribute('d', d);
      }
    }
  }

  /* ── Selection + Info panel ── */
  function nodeBg(id) { return nodes[id].el.querySelector('.ab-node-bg'); }

  function clearSel() {
    if (!selected) return;
    if (selected.kind === 'node' && nodes[selected.id]) nodeBg(selected.id).style.strokeWidth = '2';
    if (selected.kind === 'conn' && conns[selected.id]) {
      conns[selected.id].vis.setAttribute('stroke', '#4B9CD3');
      conns[selected.id].vis.setAttribute('stroke-width', 2.5);
    }
    selected = null;
  }

  function selectNode(id) {
    clearSel(); selected = { kind: 'node', id: id };
    nodeBg(id).style.strokeWidth = '3.5';
    var c = COMPS[nodes[id].type];
    infoBody().innerHTML = '<div class="ab-info-node"><div class="ab-info-icon">' + c.icon + '</div>' +
      '<div class="ab-info-name">' + c.label + '</div><div class="ab-info-cat">' + c.cat + '</div>' +
      '<p class="ab-info-hint">Drag the <strong style="color:#4ade80">●</strong> handle on the right edge to connect to another component.</p></div>';
  }

  function selectConn(id) {
    clearSel(); selected = { kind: 'conn', id: id };
    conns[id].vis.setAttribute('stroke', '#a78bfa');
    conns[id].vis.setAttribute('stroke-width', 3);
    var ft = nodes[conns[id].from].type, tt = nodes[conns[id].to].type;
    var bp = BP[bpKey(ft, tt)];
    if (!bp) {
      infoBody().innerHTML = '<div class="ab-no-bp"><p>No specific best practices defined for this pair yet.</p>' +
        '<p class="ab-info-hint">General rule: route all integrations through MuleSoft as the middleware layer.</p></div>';
      return;
    }
    var h = '<div class="ab-bp"><div class="ab-bp-title">' + bp.title + '</div>';
    h += '<div class="ab-bp-section"><div class="ab-bp-label ab-bp-do">✅ Do\'s</div><ul class="ab-bp-list">';
    bp.dos.forEach(function (d) { h += '<li>' + d + '</li>'; });
    h += '</ul></div><div class="ab-bp-section"><div class="ab-bp-label ab-bp-dont">❌ Don\'ts</div><ul class="ab-bp-list ab-bp-dont-list">';
    bp.donts.forEach(function (d) { h += '<li>' + d + '</li>'; });
    h += '</ul></div></div>';
    infoBody().innerHTML = h;
  }

  function infoBody() { return document.getElementById('ab-info-body'); }

  function showEmpty() {
    var el = infoBody();
    if (el) el.innerHTML = '<div class="ab-info-empty"><p>Select a <strong>connection</strong> to see best practices for that integration pair.</p>' +
      '<p class="ab-info-tip">▶ Drag components onto the canvas<br>▶ Drag the ● handle to connect them<br>▶ Click a connection line to see guidance</p></div>';
  }

  /* ── Delete / clear ── */
  function deleteSel() {
    if (!selected) return;
    if (selected.kind === 'node') {
      var nid = selected.id;
      for (var cid in conns) {
        if (conns[cid].from === nid || conns[cid].to === nid) {
          connsLayer.removeChild(conns[cid].hit); connsLayer.removeChild(conns[cid].vis); delete conns[cid];
        }
      }
      nodesLayer.removeChild(nodes[nid].el); delete nodes[nid];
    } else {
      var c = conns[selected.id];
      connsLayer.removeChild(c.hit); connsLayer.removeChild(c.vis); delete conns[selected.id];
    }
    selected = null; showEmpty();
  }

  /* ── Drag from palette ── */
  function onDragOver(e) { e.preventDefault(); }
  function onDrop(e) {
    e.preventDefault();
    var type = e.dataTransfer.getData('text/plain');
    if (!COMPS[type]) return;
    var pt = svgPt(e);
    var id = addNode(type, snap(pt.x - NW / 2), snap(pt.y - NH / 2));
    selectNode(id);
  }

  /* ── Mouse events ── */
  function getNodeId(el) { var g = el.closest && el.closest('.ab-node'); return g ? g.getAttribute('data-id') : null; }
  function getConnId(el) {
    if (!el.classList) return null;
    if (el.classList.contains('ab-conn-hit') || el.classList.contains('ab-conn-vis')) return el.getAttribute('data-cid');
    return null;
  }

  function onMouseDown(e) {
    var pt = svgPt(e);

    // Port → start connection
    if (e.target.classList && e.target.classList.contains('ab-port')) {
      var fid = e.target.getAttribute('data-nid');
      connState = { fromId: fid };
      tempLine.setAttribute('x1', nodes[fid].x + NW); tempLine.setAttribute('y1', nodes[fid].y + NH / 2);
      tempLine.setAttribute('x2', pt.x); tempLine.setAttribute('y2', pt.y);
      tempLine.style.display = '';
      e.preventDefault(); return;
    }

    // Connection
    var cid = getConnId(e.target);
    if (cid && conns[cid]) { selectConn(cid); return; }

    // Node
    var nid = getNodeId(e.target);
    if (nid && nodes[nid]) {
      selectNode(nid);
      dragState = { id: nid, mx: pt.x, my: pt.y, nx: nodes[nid].x, ny: nodes[nid].y };
      e.preventDefault(); return;
    }

    clearSel(); showEmpty();
  }

  function onMouseMove(e) {
    var pt = svgPt(e);
    if (connState) {
      tempLine.setAttribute('x2', pt.x); tempLine.setAttribute('y2', pt.y);
      var hov = getNodeAt(pt.x, pt.y);
      if (hov !== connHover) {
        if (connHover && nodes[connHover]) nodeBg(connHover).style.stroke = COMPS[nodes[connHover].type].color;
        if (hov && hov !== connState.fromId && nodes[hov]) nodeBg(hov).style.stroke = '#4ade80';
        connHover = hov;
      }
      return;
    }
    if (dragState) {
      var dx = pt.x - dragState.mx, dy = pt.y - dragState.my;
      var nx = snap(dragState.nx + dx), ny = snap(dragState.ny + dy);
      var id = dragState.id;
      nodes[id].x = nx; nodes[id].y = ny;
      nodes[id].el.setAttribute('transform', 'translate(' + nx + ',' + ny + ')');
      updateConnsFor(id);
    }
  }

  function onMouseUp(e) {
    if (connState) {
      tempLine.style.display = 'none';
      if (connHover && connHover !== connState.fromId) addConnection(connState.fromId, connHover);
      if (connHover && nodes[connHover]) nodeBg(connHover).style.stroke = COMPS[nodes[connHover].type].color;
      connHover = null; connState = null;
      document.querySelectorAll('.ab-port').forEach(function (p) { p.style.opacity = '0'; });
      return;
    }
    dragState = null;
  }

  function onMouseLeave() {
    if (connState) { tempLine.style.display = 'none'; connState = null; }
    if (connHover && nodes[connHover]) { nodeBg(connHover).style.stroke = COMPS[nodes[connHover].type].color; connHover = null; }
    dragState = null;
  }

  function onKeyDown(e) {
    if ((e.key === 'Delete' || e.key === 'Backspace') && selected) {
      var tag = document.activeElement && document.activeElement.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      deleteSel();
    }
  }

  /* ── Init ── */
  function init() {
    svg = document.getElementById('ab-canvas');
    if (!svg) return;
    nodesLayer = document.getElementById('ab-nodes-layer');
    connsLayer = document.getElementById('ab-conns-layer');
    tempLine = document.getElementById('ab-temp-line');
    resetState();

    // Clear layers from previous render
    while (nodesLayer.firstChild) nodesLayer.removeChild(nodesLayer.firstChild);
    while (connsLayer.firstChild) connsLayer.removeChild(connsLayer.firstChild);

    svg.removeEventListener('dragover', onDragOver);
    svg.removeEventListener('drop', onDrop);
    svg.removeEventListener('mousedown', onMouseDown);
    svg.removeEventListener('mousemove', onMouseMove);
    svg.removeEventListener('mouseup', onMouseUp);
    svg.removeEventListener('mouseleave', onMouseLeave);
    document.removeEventListener('keydown', onKeyDown);

    svg.addEventListener('dragover', onDragOver);
    svg.addEventListener('drop', onDrop);
    svg.addEventListener('mousedown', onMouseDown);
    svg.addEventListener('mousemove', onMouseMove);
    svg.addEventListener('mouseup', onMouseUp);
    svg.addEventListener('mouseleave', onMouseLeave);
    document.addEventListener('keydown', onKeyDown);

    showEmpty();
  }

  /* ── Public API ── */
  window.AB = {
    init: init,
    deleteSelected: deleteSel,
    clearAll: function () {
      if (Object.keys(nodes).length === 0 && Object.keys(conns).length === 0) return;
      if (!confirm('Clear the canvas? This cannot be undone.')) return;
      resetState();
      while (nodesLayer.firstChild) nodesLayer.removeChild(nodesLayer.firstChild);
      while (connsLayer.firstChild) connsLayer.removeChild(connsLayer.firstChild);
      showEmpty();
    },
    paletteDragStart: function (e, type) { e.dataTransfer.setData('text/plain', type); },
    canvasDrop: onDrop,
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { window.AB && window.AB.init(); });
  } else {
    window.AB.init();
  }
})();
