// GENERATED from the original pages by the migration script; edit freely.
export type Tool = { slug:string; title:string; eyebrow:string; desc:string; blurb:string; icon:string; category:string; tags:string[] };
export type Guide = { slug:string; title:string; eyebrow:string; desc:string; icon:string; tags:string[]; kind:string; minutes:number; source:"html"|"article" };

export const TOOLS: Tool[] = [
  {
    "slug": "soql-builder",
    "title": "SOQL Query Builder",
    "eyebrow": "Interactive Tool",
    "desc": "Compose SOQL queries with best practices built in.",
    "blurb": "Build queries with best practices baked in",
    "icon": "🔍",
    "category": "Salesforce",
    "tags": [
      "SOQL",
      "Apex"
    ]
  },
  {
    "slug": "apex-builder",
    "title": "Apex Class Builder",
    "eyebrow": "Code Generator",
    "desc": "Generate production-ready Apex classes from templates. Configure class structure, methods, and best practices — then download or copy to your IDE.",
    "blurb": "Generate service, batch, REST, queueable and scheduler classes",
    "icon": "🛠️",
    "category": "Salesforce",
    "tags": [
      "Apex",
      "Generator"
    ]
  },
  {
    "slug": "api-explorer",
    "title": "Free API Explorer",
    "eyebrow": "Interactive Tool",
    "desc": "Public APIs that need no sign-up, each with a nightly status check, a Try it box and ready-to-paste cURL, JavaScript, Apex and Mule 4 code. Useful for test data, quick prototypes and practising HTTP callouts.",
    "blurb": "Free public APIs with live status and ready-made code",
    "icon": "🌐",
    "category": "Integration",
    "tags": [
      "REST",
      "MuleSoft",
      "Apex"
    ]
  }
];

export const GUIDES: Guide[] = [
  {
    "slug": "mulesoft-salesforce-oauth",
    "title": "OAuth 2.0 Authentication Between MuleSoft and Salesforce",
    "eyebrow": "MuleSoft + Salesforce",
    "desc": "Connected App setup, the JWT Bearer Token flow and the common authentication errors, with code samples.",
    "icon": "🔐",
    "tags": [
      "MuleSoft",
      "Salesforce",
      "OAuth",
      "Integration"
    ],
    "kind": "Featured article",
    "minutes": 8,
    "source": "article"
  },
  {
    "slug": "governor-limits",
    "title": "Governor Limits Reference",
    "eyebrow": "Salesforce Platform",
    "desc": "Per-transaction execution limits enforced by the Salesforce runtime. Exceeding these throws a LimitException. Design all Apex with bulkification in mind.",
    "icon": "⚡",
    "tags": [
      "Salesforce",
      "Apex",
      "Reference"
    ],
    "kind": "Reference",
    "minutes": 4,
    "source": "html"
  },
  {
    "slug": "order-of-execution",
    "title": "Order of Execution",
    "eyebrow": "Salesforce Platform",
    "desc": "The complete transaction lifecycle, from record load to commit.",
    "icon": "🔁",
    "tags": [
      "Salesforce",
      "Apex",
      "Reference"
    ],
    "kind": "Reference",
    "minutes": 6,
    "source": "html"
  },
  {
    "slug": "apex-patterns",
    "title": "Apex Design Patterns",
    "eyebrow": "Best Practices",
    "desc": "Production-grade patterns for bulkification, error handling, and scalable architecture.",
    "icon": "🧩",
    "tags": [
      "Apex",
      "Patterns"
    ],
    "kind": "Best practice",
    "minutes": 9,
    "source": "html"
  },
  {
    "slug": "decision-matrix",
    "title": "Flow vs. Apex vs. MuleSoft — Decision Matrix",
    "eyebrow": "Architecture Decisions",
    "desc": "A practical guide for admins and architects to choose the right tool for automation. This decision tree covers common use cases with clear recommendations based on complexity, maintainability, and scalability.",
    "icon": "⚖️",
    "tags": [
      "Architecture",
      "MuleSoft",
      "Flow"
    ],
    "kind": "Decision guide",
    "minutes": 10,
    "source": "html"
  },
  {
    "slug": "trigger-framework",
    "title": "Trigger Framework",
    "eyebrow": "Architecture",
    "desc": "One trigger per object. All logic delegated to handler classes. No business logic in .trigger files.",
    "icon": "🪝",
    "tags": [
      "Apex",
      "Architecture"
    ],
    "kind": "Pattern",
    "minutes": 7,
    "source": "html"
  },
  {
    "slug": "lwc-patterns",
    "title": "LWC Patterns & Lifecycle",
    "eyebrow": "Lightning Web Components",
    "desc": "Modern LWC patterns covering lifecycle hooks, wire adapters, reactive properties, events, and performance optimization.",
    "icon": "🧱",
    "tags": [
      "LWC",
      "Patterns"
    ],
    "kind": "Pattern",
    "minutes": 11,
    "source": "html"
  },
  {
    "slug": "code-review",
    "title": "Code Review Checklist",
    "eyebrow": "Quality Gate",
    "desc": "Run through this before every PR. Catches the most common Salesforce-specific issues.",
    "icon": "✅",
    "tags": [
      "Quality",
      "Apex"
    ],
    "kind": "Checklist",
    "minutes": 6,
    "source": "html"
  },
  {
    "slug": "test-patterns",
    "title": "Test Class Patterns",
    "eyebrow": "Testing",
    "desc": "Salesforce requires 75% code coverage for production deployment. Aim for meaningful tests, not line-filling.",
    "icon": "🧪",
    "tags": [
      "Testing",
      "Apex"
    ],
    "kind": "Pattern",
    "minutes": 8,
    "source": "html"
  },
  {
    "slug": "mulesoft-handbook",
    "title": "MuleSoft ↔ Salesforce Handbook",
    "eyebrow": "Integration Deep Dive",
    "desc": "Edge cases, pitfalls, and battle-tested patterns for MuleSoft-Salesforce integrations. What to solve in Mule vs. Salesforce, and how to avoid the common traps.",
    "icon": "📡",
    "tags": [
      "MuleSoft",
      "Integration"
    ],
    "kind": "Handbook",
    "minutes": 14,
    "source": "html"
  },
  {
    "slug": "metadata-api",
    "title": "Metadata API Reference",
    "eyebrow": "Deployment & Configuration",
    "desc": "The Metadata API lets you retrieve, deploy, create, update, or delete customizations in your Salesforce org — the foundation of every CI/CD pipeline.",
    "icon": "📦",
    "tags": [
      "DevOps",
      "Metadata"
    ],
    "kind": "Reference",
    "minutes": 9,
    "source": "html"
  },
  {
    "slug": "flow-debugging",
    "title": "Flow Debugging Tips",
    "eyebrow": "Declarative Automation",
    "desc": "Flows are the #1 source of mysterious bugs in Salesforce orgs. Here's a systematic approach to finding and fixing them.",
    "icon": "🐞",
    "tags": [
      "Flow",
      "Debugging"
    ],
    "kind": "Guide",
    "minutes": 8,
    "source": "html"
  },
  {
    "slug": "integration-patterns",
    "title": "Integration Patterns",
    "eyebrow": "Enterprise Integration",
    "desc": "Patterns for connecting Salesforce with MuleSoft, REST/SOAP APIs, ETL tools, and event-driven third-party systems.",
    "icon": "🔗",
    "tags": [
      "Integration",
      "MuleSoft",
      "Architecture"
    ],
    "kind": "Patterns",
    "minutes": 13,
    "source": "html"
  }
];

export const ALL_TAGS = Array.from(new Set(GUIDES.flatMap(g=>g.tags))).sort();
