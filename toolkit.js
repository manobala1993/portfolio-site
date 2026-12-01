/* SF Dev Toolkit - shared behaviour for the toolkit pages.
 *
 * The page logic below was recovered from the old single-page toolkit
 * (salesforce-dev-toolkit.html at commit 438add0). When that file was split into one page
 * per tool, the <script> blocks came out empty, so buttons, tabs and the theme toggle stopped
 * working. toggleTheme() is new: the pages already ship the markup and CSS for it.
 *
 * Changed while restoring (everything else is the original code, unchanged):
 *   - Service template: List<T> was written unescaped into innerHTML, so the browser read
 *     "<SObject>" as an HTML tag and the generics vanished from the generated Apex.
 *   - Batch template: emitted "Batchable<<sObject>>" (stray "<").
 *   - Service template: the List<T> regex had a doubled backslash (\\w) and could never match,
 *     so every method was generated as "Process SObject records".
 *   - Service template: the loop iterated over a hard-coded "records" even when the method's
 *     parameter had another name (the default method takes "accounts"), which would not compile.
 *     The parameter name is now read from the signature.
 *   - The class description is HTML-escaped before it goes into the output.
 *   - The load-time buildSOQL() call is skipped on pages that have no SOQL builder.
 *   - showPanel() is dropped: it belonged to the one-page layout and nothing calls it now.
 */

/* ---- helpers ---- */
function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

/* ---- theme (dark by default, remembered per browser) ---- */
(function () {
  var KEY = 'sfToolkitTheme';

  function apply(light) {
    document.body.classList.toggle('light-theme', light);
    var icon = document.getElementById('theme-icon');
    if (icon) icon.textContent = light ? '🌙' : '☀️';
  }

  function init() {
    var saved = null;
    try { saved = localStorage.getItem(KEY); } catch (e) { /* storage blocked: stay on default */ }
    apply(saved === 'light');
  }

  window.toggleTheme = function () {
    var light = !document.body.classList.contains('light-theme');
    apply(light);
    try { localStorage.setItem(KEY, light ? 'light' : 'dark'); } catch (e) { /* ignore */ }
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();

/* ---- SOQL builder ---- */
function buildSOQL() {
  const obj = document.getElementById('soql-obj').value;
  const fields = document.getElementById('soql-fields').value.trim() || 'Id, Name';
  const where = document.getElementById('soql-where').value.trim();
  const order = document.getElementById('soql-order').value.trim();
  const limit = document.getElementById('soql-limit').value;
  const mode = document.getElementById('soql-mode').value;

  let soql = `SELECT ${fields}\nFROM ${obj}`;
  if (where) soql += `\nWHERE ${where}`;
  if (order) soql += `\nORDER BY ${order}`;
  if (limit) soql += `\nLIMIT ${limit}`;

  let output = '';
  if (mode === 'list') {
    output = `List<${obj}> results = [\n    ${soql.replace(/\n/g, '\n    ')}\n];`;
  } else if (mode === 'map') {
    output = `Map<Id, ${obj}> resultMap = new Map<Id, ${obj}>([\n    ${soql.replace(/\n/g, '\n    ')}\n]);`;
  } else {
    output = soql;
  }

  document.getElementById('soql-output').textContent = output;
}

function copySOQL() {
  const text = document.getElementById('soql-output').textContent;
  if (text && text !== "Click \"Generate Query →\" to build your SOQL") {
    navigator.clipboard.writeText(text).then(() => {
      const btn = document.getElementById('copy-soql-btn');
      btn.textContent = 'COPIED!';
      btn.classList.add('copied');
      setTimeout(() => {
        btn.textContent = 'COPY';
        btn.classList.remove('copied');
      }, 2000);
    });
  }
}

/* ---- tabs (Integration Patterns and others) ---- */
function showTab(id, el) {
  const panel = el.closest('.panel');
  panel.querySelectorAll('.tab-content').forEach(t => t.classList.remove('active'));
  panel.querySelectorAll('.tab-pill').forEach(t => t.classList.remove('active'));
  document.getElementById('tab-' + id).classList.add('active');
  el.classList.add('active');
}

/* ---- Apex builder ---- */
let currentTemplate = 'service';
let methodCounter = 1;

function selectTemplate(type, el) {
  currentTemplate = type;
  document.querySelectorAll('.template-card').forEach(c => c.classList.remove('selected'));
  el.classList.add('selected');

  // Show/hide relevant config sections
  document.getElementById('method-config').style.display = type === 'service' || type === 'controller' ? 'block' : 'none';
  document.getElementById('batch-config').style.display = type === 'batch' ? 'block' : 'none';
  document.getElementById('rest-config').style.display = type === 'rest' ? 'block' : 'none';
}

function addMethod() {
  methodCounter++;
  const methodList = document.getElementById('method-list');
  const methodItem = document.createElement('div');
  methodItem.className = 'method-item';
  methodItem.innerHTML = `
      <div class="method-sig">public static void processRecords${methodCounter}(List&lt;SObject&gt; records)</div>
      <button class="method-remove" onclick="removeMethod(this)">REMOVE</button>
    `;
  methodList.appendChild(methodItem);
}

function removeMethod(btn) {
  btn.parentElement.remove();
}

function generateApexClass() {
  const className = document.getElementById('apex-class-name').value || 'MyClass';
  const desc = document.getElementById('apex-class-desc').value || 'Generated Apex class';
  const sharing = document.getElementById('apex-sharing').value;
  const access = document.getElementById('apex-access').value;
  const errorHandling = document.getElementById('feat-error').checked;
  const limitChecks = document.getElementById('feat-limits').checked;
  const logging = document.getElementById('feat-logging').checked;

  let code = '';

  // Header comment
  code += `<span class="cmt">/**\n * ${esc(desc)}\n * @author ${new Date().toLocaleDateString()}\n */</span>\n`;

  // Template-specific generation
  if (currentTemplate === 'service') {
    code += generateServiceClass(className, sharing, access, errorHandling, limitChecks, logging);
  } else if (currentTemplate === 'batch') {
    code += generateBatchClass(className, sharing, access, errorHandling, logging);
  } else if (currentTemplate === 'rest') {
    code += generateRestClass(className, errorHandling, logging);
  } else if (currentTemplate === 'queueable') {
    code += generateQueueableClass(className, sharing, access, errorHandling, logging);
  } else if (currentTemplate === 'controller') {
    code += generateControllerClass(className, sharing, access, errorHandling, logging);
  } else if (currentTemplate === 'scheduler') {
    code += generateSchedulerClass(className, errorHandling, logging);
  }

  document.getElementById('apex-output').innerHTML = code;
}

function generateServiceClass(className, sharing, access, errorHandling, limitChecks, logging) {
  const methods = Array.from(document.querySelectorAll('#method-list .method-sig')).map(m => m.textContent);

  let code = `<span class="ann">${access} ${sharing} class</span> <span class="cls">${className}</span> {\n\n`;

  methods.forEach(methodSig => {
    const methodName = methodSig.match(/void (\w+)/)?.[1] || 'processRecords';
    const paramMatch = methodSig.match(/List<(\w+)>\s+(\w+)/);
    const objType = paramMatch ? paramMatch[1] : 'SObject';
    const paramName = paramMatch ? paramMatch[2] : 'records';

    code += `    <span class="cmt">/**\n     * Process ${objType} records with business logic\n     * @param ${paramName} List of ${objType} to process\n     */</span>\n`;
    code += `    <span class="ann">${esc(methodSig)}</span> {\n`;

    if (errorHandling) {
      code += `        <span class="kw">try</span> {\n`;
    }

    if (limitChecks) {
      code += `            <span class="cmt">// Check governor limits before processing</span>\n`;
      code += `            <span class="kw">if</span> (Limits.getDmlStatements() &gt;= Limits.getLimitDmlStatements() - <span class="num">10</span>) {\n`;
      code += `                <span class="kw">throw new</span> <span class="cls">LimitException</span>(<span class="str">'Approaching DML limit'</span>);\n`;
      code += `            }\n\n`;
    }

    if (logging) {
      code += `            System.<span class="met">debug</span>(<span class="str">'Processing '</span> + records.<span class="met">size</span>() + <span class="str">' records'</span>);\n`;
    }

    code += `            <span class="cmt">// TODO: Implement business logic here</span>\n`;
    code += `            List&lt;${objType}&gt; toUpdate = <span class="kw">new</span> List&lt;${objType}&gt;();\n`;
    code += `            <span class="kw">for</span> (${objType} record : ${paramName}) {\n`;
    code += `                <span class="cmt">// Process each record</span>\n`;
    code += `                toUpdate.<span class="met">add</span>(record);\n`;
    code += `            }\n\n`;
    code += `            <span class="kw">if</span> (!toUpdate.<span class="met">isEmpty</span>()) {\n`;
    code += `                <span class="met">update</span> toUpdate;\n`;
    code += `            }\n`;

    if (errorHandling) {
      code += `        } <span class="kw">catch</span> (<span class="cls">Exception</span> e) {\n`;
      code += `            System.<span class="met">debug</span>(<span class="cls">LoggingLevel</span>.ERROR, <span class="str">'Error in ${methodName}: '</span> + e.getMessage());\n`;
      code += `            <span class="kw">throw</span> e;\n`;
      code += `        }\n`;
    }

    code += `    }\n\n`;
  });

  code += `}`;
  return code;
}

function generateBatchClass(className, sharing, access, errorHandling, logging) {
  const obj = document.getElementById('batch-object').value;
  const batchSize = document.getElementById('batch-size').value;

  let code = `<span class="ann">${access} ${sharing} class</span> <span class="cls">${className}</span> <span class="kw">implements</span> Database.<span class="cls">Batchable</span>&lt;<span class="cls">sObject</span>&gt;, Database.<span class="cls">Stateful</span> {\n\n`;
  code += `    <span class="kw">private</span> Integer recordsProcessed = <span class="num">0</span>;\n\n`;
  code += `    <span class="ann">public</span> Database.<span class="cls">QueryLocator</span> <span class="met">start</span>(Database.<span class="cls">BatchableContext</span> bc) {\n`;
  if (logging) code += `        System.<span class="met">debug</span>(<span class="str">'Batch starting'</span>);\n`;
  code += `        <span class="kw">return</span> Database.<span class="met">getQueryLocator</span>([\n`;
  code += `            <span class="kw">SELECT</span> Id, Name <span class="kw">FROM</span> ${obj}\n`;
  code += `            <span class="kw">WHERE</span> CreatedDate = TODAY\n`;
  code += `        ]);\n`;
  code += `    }\n\n`;
  code += `    <span class="ann">public void</span> <span class="met">execute</span>(Database.<span class="cls">BatchableContext</span> bc, List&lt;<span class="cls">${obj}</span>&gt; scope) {\n`;
  if (errorHandling) code += `        <span class="kw">try</span> {\n`;
  if (logging) code += `            System.<span class="met">debug</span>(<span class="str">'Processing batch of '</span> + scope.<span class="met">size</span>() + <span class="str">' records'</span>);\n`;
  code += `            <span class="cmt">// TODO: Process records in scope</span>\n`;
  code += `            recordsProcessed += scope.<span class="met">size</span>();\n`;
  if (errorHandling) {
    code += `        } <span class="kw">catch</span> (<span class="cls">Exception</span> e) {\n`;
    code += `            System.<span class="met">debug</span>(<span class="cls">LoggingLevel</span>.ERROR, <span class="str">'Batch error: '</span> + e.getMessage());\n`;
    code += `        }\n`;
  }
  code += `    }\n\n`;
  code += `    <span class="ann">public void</span> <span class="met">finish</span>(Database.<span class="cls">BatchableContext</span> bc) {\n`;
  if (logging) code += `        System.<span class="met">debug</span>(<span class="str">'Batch complete. Processed: '</span> + recordsProcessed);\n`;
  code += `        <span class="cmt">// TODO: Send notification, chain another batch, etc.</span>\n`;
  code += `    }\n`;
  code += `}\n\n`;
  code += `<span class="cmt">// Execute: Database.executeBatch(new ${className}(), ${batchSize});</span>`;
  return code;
}

function generateRestClass(className, errorHandling, logging) {
  const urlMapping = document.getElementById('rest-url').value;
  const hasGet = document.getElementById('http-get').checked;
  const hasPost = document.getElementById('http-post').checked;
  const hasPatch = document.getElementById('http-patch').checked;
  const hasDelete = document.getElementById('http-delete').checked;

  let code = `<span class="ann">@RestResource</span>(urlMapping=<span class="str">'${urlMapping}'</span>)\n`;
  code += `<span class="ann">global with sharing class</span> <span class="cls">${className}</span> {\n\n`;

  if (hasGet) {
    code += `    <span class="ann">@HttpGet</span>\n`;
    code += `    <span class="ann">global static</span> <span class="cls">Response</span> <span class="met">doGet</span>() {\n`;
    if (errorHandling) code += `        <span class="kw">try</span> {\n`;
    code += `            <span class="cls">RestRequest</span> req = RestContext.request;\n`;
    code += `            String recordId = req.requestURI.<span class="met">substringAfterLast</span>(<span class="str">'/'</span>);\n`;
    if (logging) code += `            System.<span class="met">debug</span>(<span class="str">'GET request for: '</span> + recordId);\n`;
    code += `            <span class="cmt">// TODO: Query and return data</span>\n`;
    code += `            RestContext.response.statusCode = <span class="num">200</span>;\n`;
    code += `            <span class="kw">return new</span> <span class="cls">Response</span>(<span class="kw">true</span>, <span class="str">'Success'</span>, <span class="kw">null</span>);\n`;
    if (errorHandling) {
      code += `        } <span class="kw">catch</span> (<span class="cls">Exception</span> e) {\n`;
      code += `            RestContext.response.statusCode = <span class="num">500</span>;\n`;
      code += `            <span class="kw">return new</span> <span class="cls">Response</span>(<span class="kw">false</span>, <span class="kw">null</span>, e.getMessage());\n`;
      code += `        }\n`;
    }
    code += `    }\n\n`;
  }

  if (hasPost) {
    code += `    <span class="ann">@HttpPost</span>\n`;
    code += `    <span class="ann">global static</span> <span class="cls">Response</span> <span class="met">doPost</span>() {\n`;
    if (errorHandling) code += `        <span class="kw">try</span> {\n`;
    code += `            <span class="cls">RestRequest</span> req = RestContext.request;\n`;
    code += `            <span class="cmt">// TODO: Deserialize payload and create record</span>\n`;
    code += `            RestContext.response.statusCode = <span class="num">201</span>;\n`;
    code += `            <span class="kw">return new</span> <span class="cls">Response</span>(<span class="kw">true</span>, <span class="str">'Created'</span>, <span class="kw">null</span>);\n`;
    if (errorHandling) {
      code += `        } <span class="kw">catch</span> (<span class="cls">Exception</span> e) {\n`;
      code += `            RestContext.response.statusCode = <span class="num">500</span>;\n`;
      code += `            <span class="kw">return new</span> <span class="cls">Response</span>(<span class="kw">false</span>, <span class="kw">null</span>, e.getMessage());\n`;
      code += `        }\n`;
    }
    code += `    }\n\n`;
  }

  code += `    <span class="ann">global class</span> <span class="cls">Response</span> {\n`;
  code += `        <span class="ann">global</span> Boolean success;\n`;
  code += `        <span class="ann">global</span> String data;\n`;
  code += `        <span class="ann">global</span> String error;\n`;
  code += `        <span class="ann">global</span> <span class="cls">Response</span>(Boolean s, String d, String e) {\n`;
  code += `            this.success = s; this.data = d; this.error = e;\n`;
  code += `        }\n`;
  code += `    }\n`;
  code += `}`;
  return code;
}

function generateQueueableClass(className, sharing, access, errorHandling, logging) {
  let code = `<span class="ann">${access} ${sharing} class</span> <span class="cls">${className}</span> <span class="kw">implements</span> Queueable {\n\n`;
  code += `    <span class="kw">private</span> List&lt;Id&gt; recordIds;\n\n`;
  code += `    <span class="ann">public</span> <span class="cls">${className}</span>(List&lt;Id&gt; ids) {\n`;
  code += `        this.recordIds = ids;\n`;
  code += `    }\n\n`;
  code += `    <span class="ann">public void</span> <span class="met">execute</span>(QueueableContext context) {\n`;
  if (errorHandling) code += `        <span class="kw">try</span> {\n`;
  if (logging) code += `            System.<span class="met">debug</span>(<span class="str">'Queueable processing '</span> + recordIds.<span class="met">size</span>() + <span class="str">' records'</span>);\n`;
  code += `            <span class="cmt">// TODO: Implement async logic here</span>\n\n`;
  code += `            <span class="cmt">// Optional: Chain another queueable</span>\n`;
  code += `            <span class="cmt">// System.enqueueJob(new AnotherQueueable());</span>\n`;
  if (errorHandling) {
    code += `        } <span class="kw">catch</span> (<span class="cls">Exception</span> e) {\n`;
    code += `            System.<span class="met">debug</span>(<span class="cls">LoggingLevel</span>.ERROR, <span class="str">'Queueable error: '</span> + e.getMessage());\n`;
    code += `        }\n`;
  }
  code += `    }\n`;
  code += `}\n\n`;
  code += `<span class="cmt">// Execute: System.enqueueJob(new ${className}(recordIdList));</span>`;
  return code;
}

function generateControllerClass(className, sharing, access, errorHandling, logging) {
  let code = `<span class="ann">${access} ${sharing} class</span> <span class="cls">${className}</span> {\n\n`;
  code += `    <span class="ann">@AuraEnabled(cacheable=true)</span>\n`;
  code += `    <span class="ann">public static</span> List&lt;Account&gt; <span class="met">getAccounts</span>() {\n`;
  if (errorHandling) code += `        <span class="kw">try</span> {\n`;
  code += `            <span class="kw">return</span> [<span class="kw">SELECT</span> Id, Name <span class="kw">FROM</span> Account <span class="kw">LIMIT</span> <span class="num">10</span>];\n`;
  if (errorHandling) {
    code += `        } <span class="kw">catch</span> (<span class="cls">Exception</span> e) {\n`;
    code += `            <span class="kw">throw new</span> <span class="cls">AuraHandledException</span>(e.getMessage());\n`;
    code += `        }\n`;
  }
  code += `    }\n\n`;
  code += `    <span class="ann">@AuraEnabled</span>\n`;
  code += `    <span class="ann">public static</span> String <span class="met">updateRecord</span>(Id recordId, String newValue) {\n`;
  if (errorHandling) code += `        <span class="kw">try</span> {\n`;
  code += `            <span class="cmt">// TODO: Update logic</span>\n`;
  code += `            <span class="kw">return</span> <span class="str">'Success'</span>;\n`;
  if (errorHandling) {
    code += `        } <span class="kw">catch</span> (<span class="cls">Exception</span> e) {\n`;
    code += `            <span class="kw">throw new</span> <span class="cls">AuraHandledException</span>(e.getMessage());\n`;
    code += `        }\n`;
  }
  code += `    }\n`;
  code += `}`;
  return code;
}

function generateSchedulerClass(className, errorHandling, logging) {
  let code = `<span class="ann">public class</span> <span class="cls">${className}</span> <span class="kw">implements</span> Schedulable {\n\n`;
  code += `    <span class="ann">public void</span> <span class="met">execute</span>(SchedulableContext sc) {\n`;
  if (errorHandling) code += `        <span class="kw">try</span> {\n`;
  if (logging) code += `            System.<span class="met">debug</span>(<span class="str">'Scheduled job running'</span>);\n`;
  code += `            <span class="cmt">// TODO: Implement scheduled logic</span>\n`;
  code += `            <span class="cmt">// Typically executes a batch or queueable</span>\n`;
  code += `            Database.<span class="met">executeBatch</span>(<span class="kw">new</span> <span class="cls">MyBatchClass</span>(), <span class="num">200</span>);\n`;
  if (errorHandling) {
    code += `        } <span class="kw">catch</span> (<span class="cls">Exception</span> e) {\n`;
    code += `            System.<span class="met">debug</span>(<span class="cls">LoggingLevel</span>.ERROR, <span class="str">'Scheduler error: '</span> + e.getMessage());\n`;
    code += `        }\n`;
  }
  code += `    }\n`;
  code += `}\n\n`;
  code += `<span class="cmt">// Schedule: System.schedule('Job Name', '0 0 2 * * ?', new ${className}());</span>\n`;
  code += `<span class="cmt">// Cron: '0 0 2 * * ?' = Daily at 2:00 AM</span>`;
  return code;
}

function copyApexCode() {
  const output = document.getElementById('apex-output');
  const text = output.innerText || output.textContent;
  if (text && !text.includes('Click "Generate')) {
    navigator.clipboard.writeText(text).then(() => {
      const btn = document.getElementById('copy-apex-btn');
      btn.textContent = 'COPIED!';
      btn.classList.add('copied');
      setTimeout(() => {
        btn.textContent = 'COPY';
        btn.classList.remove('copied');
      }, 2000);
    });
  }
}

/* ---- MuleSoft handbook: toggle between solutions ---- */
function toggleSolution(tabEl, solutionId) {
  const card = tabEl.closest('.edge-case-card');
  card.querySelectorAll('.solution-tab').forEach(t => t.classList.remove('active'));
  card.querySelectorAll('.solution-content').forEach(c => c.classList.remove('active'));
  tabEl.classList.add('active');
  card.querySelector(`[data-solution="${solutionId}"]`).classList.add('active');
}

/* ---- initial state: show a default SOQL query on the SOQL Builder page ---- */
(function () {
  function init() {
    if (document.getElementById('soql-output') && document.getElementById('soql-obj')) buildSOQL();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
