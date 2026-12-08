export type Tool = { slug:string; title:string; eyebrow:string; desc:string; blurb:string; icon:string; category:string; tags:string[] };
export type Guide = { slug:string; title:string; eyebrow:string; desc:string; icon:string; tags:string[]; kind:string; minutes:number; source:"html"|"article"; date?:string };

export const TOOLS: Tool[] = [
  {
    slug: "soql-builder",
    title: "SOQL Query Builder",
    eyebrow: "Interactive Tool",
    desc: "Compose SOQL queries with best practices built in.",
    blurb: "Build queries with best practices baked in",
    icon: "🔍",
    category: "Salesforce",
    tags: ["SOQL", "Apex"]
  },
  {
    slug: "apex-builder",
    title: "Apex Class Builder",
    eyebrow: "Code Generator",
    desc: "Generate production-ready Apex classes from templates. Configure class structure, methods, and best practices — then download or copy to your IDE.",
    blurb: "Generate service, batch, REST, queueable and scheduler classes",
    icon: "🛠️",
    category: "Salesforce",
    tags: ["Apex", "Generator"]
  },
  {
    slug: "api-explorer",
    title: "Free API Explorer",
    eyebrow: "Interactive Tool",
    desc: "Public APIs that need no sign-up, each with a nightly status check, a Try it box and ready-to-paste cURL, JavaScript, Apex and Mule 4 code. Useful for test data, quick prototypes and practising HTTP callouts.",
    blurb: "Free public APIs with live status and ready-made code",
    icon: "🌐",
    category: "Integration",
    tags: ["REST", "MuleSoft", "Apex"]
  },
  {
    slug: "file-converter",
    title: "File Converter & Generator",
    eyebrow: "QA & Testing Utility",
    desc: "Generate dummy files of any size for upload testing, convert images between formats, and transform CSV↔JSON. Everything runs in your browser — nothing is uploaded.",
    blurb: "Dummy files, image conversion and CSV↔JSON — all in-browser",
    icon: "🗂️",
    category: "Testing",
    tags: ["QA", "Testing", "Files"]
  },
  {
    slug: "arch-builder",
    title: "Architecture Diagram Builder",
    eyebrow: "Design & Planning Tool",
    desc: "Drag and drop platform components — Salesforce, MuleSoft, SQL, Kafka and more — onto a canvas, connect them, and instantly see integration best practices and do's & don'ts for each connection.",
    blurb: "Visual architecture diagrams with built-in integration best practices",
    icon: "🏗️",
    category: "Architecture",
    tags: ["Architecture", "MuleSoft", "Salesforce", "Design"]
  },
  {
    slug: "mule-visualizer",
    title: "Mule Flow Visualizer",
    eyebrow: "MuleSoft Developer Tool",
    desc: "Paste or upload a Mule 4 XML file and instantly see your flows rendered as visual processor chains — sources, transforms, routers, error handlers and all. No sign-in, nothing uploaded.",
    blurb: "Render Mule 4 XML flows as visual processor diagrams in-browser",
    icon: "⚡",
    category: "MuleSoft",
    tags: ["MuleSoft", "XML", "Visualizer", "Integration"]
  }
];

export const GUIDES: Guide[] = [
  {
    slug: "mulesoft-salesforce-oauth",
    title: "OAuth 2.0 Authentication Between MuleSoft and Salesforce",
    eyebrow: "MuleSoft + Salesforce",
    desc: "Connected App setup, the JWT Bearer Token flow and the common authentication errors, with code samples.",
    icon: "🔐",
    tags: ["MuleSoft", "Salesforce", "OAuth", "Integration"],
    kind: "Featured article",
    minutes: 8,
    source: "article",
    date: "2026-01-03"
  },
  {
    slug: "governor-limits",
    title: "Governor Limits Reference",
    eyebrow: "Salesforce Platform",
    desc: "Per-transaction execution limits enforced by the Salesforce runtime. Exceeding these throws a LimitException. Design all Apex with bulkification in mind.",
    icon: "⚡",
    tags: ["Salesforce", "Apex", "Reference"],
    kind: "Reference",
    minutes: 4,
    source: "html",
    date: "2025-08-15"
  },
  {
    slug: "order-of-execution",
    title: "Order of Execution",
    eyebrow: "Salesforce Platform",
    desc: "The complete transaction lifecycle, from record load to commit.",
    icon: "🔁",
    tags: ["Salesforce", "Apex", "Reference"],
    kind: "Reference",
    minutes: 6,
    source: "html",
    date: "2025-08-20"
  },
  {
    slug: "apex-patterns",
    title: "Apex Design Patterns",
    eyebrow: "Best Practices",
    desc: "Production-grade patterns for bulkification, error handling, and scalable architecture.",
    icon: "🧩",
    tags: ["Apex", "Patterns"],
    kind: "Best practice",
    minutes: 9,
    source: "html",
    date: "2025-09-01"
  },
  {
    slug: "decision-matrix",
    title: "Flow vs. Apex vs. MuleSoft — Decision Matrix",
    eyebrow: "Architecture Decisions",
    desc: "A practical guide for admins and architects to choose the right tool for automation. This decision tree covers common use cases with clear recommendations based on complexity, maintainability, and scalability.",
    icon: "⚖️",
    tags: ["Architecture", "MuleSoft", "Flow"],
    kind: "Decision guide",
    minutes: 10,
    source: "html",
    date: "2025-09-15"
  },
  {
    slug: "trigger-framework",
    title: "Trigger Framework",
    eyebrow: "Architecture",
    desc: "One trigger per object. All logic delegated to handler classes. No business logic in .trigger files.",
    icon: "🪝",
    tags: ["Apex", "Architecture"],
    kind: "Pattern",
    minutes: 7,
    source: "html",
    date: "2025-09-22"
  },
  {
    slug: "lwc-patterns",
    title: "LWC Patterns & Lifecycle",
    eyebrow: "Lightning Web Components",
    desc: "Modern LWC patterns covering lifecycle hooks, wire adapters, reactive properties, events, and performance optimization.",
    icon: "🧱",
    tags: ["LWC", "Patterns"],
    kind: "Pattern",
    minutes: 11,
    source: "html",
    date: "2025-10-01"
  },
  {
    slug: "code-review",
    title: "Code Review Checklist",
    eyebrow: "Quality Gate",
    desc: "Run through this before every PR. Catches the most common Salesforce-specific issues.",
    icon: "✅",
    tags: ["Quality", "Apex"],
    kind: "Checklist",
    minutes: 6,
    source: "html",
    date: "2025-10-10"
  },
  {
    slug: "test-patterns",
    title: "Test Class Patterns",
    eyebrow: "Testing",
    desc: "Salesforce requires 75% code coverage for production deployment. Aim for meaningful tests, not line-filling.",
    icon: "🧪",
    tags: ["Testing", "Apex"],
    kind: "Pattern",
    minutes: 8,
    source: "html",
    date: "2025-10-20"
  },
  {
    slug: "mulesoft-handbook",
    title: "MuleSoft ↔ Salesforce Handbook",
    eyebrow: "Integration Deep Dive",
    desc: "Edge cases, pitfalls, and battle-tested patterns for MuleSoft-Salesforce integrations. What to solve in Mule vs. Salesforce, and how to avoid the common traps.",
    icon: "📡",
    tags: ["MuleSoft", "Integration"],
    kind: "Handbook",
    minutes: 14,
    source: "html",
    date: "2025-11-01"
  },
  {
    slug: "metadata-api",
    title: "Metadata API Reference",
    eyebrow: "Deployment & Configuration",
    desc: "The Metadata API lets you retrieve, deploy, create, update, or delete customizations in your Salesforce org — the foundation of every CI/CD pipeline.",
    icon: "📦",
    tags: ["DevOps", "Metadata"],
    kind: "Reference",
    minutes: 9,
    source: "html",
    date: "2025-11-15"
  },
  {
    slug: "flow-debugging",
    title: "Flow Debugging Tips",
    eyebrow: "Declarative Automation",
    desc: "Flows are the #1 source of mysterious bugs in Salesforce orgs. Here's a systematic approach to finding and fixing them.",
    icon: "🐞",
    tags: ["Flow", "Debugging"],
    kind: "Guide",
    minutes: 8,
    source: "html",
    date: "2025-11-20"
  },
  {
    slug: "integration-patterns",
    title: "Integration Patterns",
    eyebrow: "Enterprise Integration",
    desc: "Patterns for connecting Salesforce with MuleSoft, REST/SOAP APIs, ETL tools, and event-driven third-party systems.",
    icon: "🔗",
    tags: ["Integration", "MuleSoft", "Architecture"],
    kind: "Patterns",
    minutes: 13,
    source: "html",
    date: "2025-12-01"
  }
];

export const ALL_TAGS = Array.from(new Set(GUIDES.flatMap(g=>g.tags))).sort();
