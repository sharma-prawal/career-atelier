import type { StoryCard } from '../types/studio';

export const INITIAL_STORIES: StoryCard[] = [
  {
    id: 'story-payliance-ach',
    title: 'Modernizing 160K+ Daily ACH Settlements Without Dropping Uptime',
    domain: 'Fintech & Payments',
    roles: ['em', 'tech-lead', 'architect'],
    sourceProject: 'ACH Payments Platform (Payliance / US Bank)',
    metrics: ['160K+ daily transactions', '99.9% uptime', 'Phased zero-escalation onboarding'],
    situation:
      'Our white-labeled US banking ACH enrollment and settlement platform needed modernization for Payliance settlement and return processing while continuing to clear 160K+ daily transactions reliably.',
    task:
      'Lead the architectural shift to Azure Functions and Azure Service Bus with resilient retry/dead-letter handling, secure config management, and zero disruption to live merchants.',
    action:
      'Designed event-driven settlement and return queues with explicit retry policies and dead-letter inspection, enforced idempotent consumer checks so duplicate webhook/batch events never double-settled, coordinated API, UI, and QA production-readiness reviews, and rolled out merchant onboarding in controlled phases.',
    result:
      'Sustained 99.9% production uptime across 160K+ daily banking transactions with clean operational recovery and smooth phased merchant cutovers.',
    leadershipLesson:
      'In payments, reliability comes from boring, explicit invariants (idempotency, DLQs, phased rollouts, and pre-release checklists) rather than big-bang rewrites.',
    executivePitch90s:
      'On our white-labeled US banking platform handling 160K+ daily ACH transactions, we needed to modernize legacy settlement and return flows onto Azure Functions and Service Bus without risking live merchant payouts. I owned the architectural design and phased rollout: we introduced idempotent message consumers, exponential retry plus dead-letter handling, secure key configuration, and joint API/QA production-readiness reviews. We migrated merchants in waves and held 99.9% uptime with zero client escalations.',
    toughFollowUps: [
      'How did you guarantee idempotency if an Azure Function crashed mid-settlement after calling Payliance?',
      'Why choose Azure Service Bus over Kafka or Event Hubs for this workload?',
      'What happened when a merchant batch failed partway through, and how did ops recover it?',
    ],
    confidence: 4,
    rehearsalCount: 0,
    customNotes: '',
  },
  {
    id: 'story-data-refinery',
    title: 'Scaling Data Refinery Past 90+ Connectors With 1–2 Day Onboarding',
    domain: 'Media Data & Cloud',
    roles: ['tech-lead', 'architect', 'em'],
    sourceProject: 'Data Refinery & Data Serve (Dentsu International)',
    metrics: ['90+ data sources', '1–2 day source onboarding', 'Team of 11', 'AWS / GCP / Azure / Snowflake'],
    situation:
      'Global advertising teams needed governed ingestion from dozens of disparate ad platforms (Facebook Ads, Google Campaign Manager, etc.) delivered reliably across AWS S3, Google Cloud, Azure ADLS, and Snowflake.',
    task:
      'Architect a standardized connector platform and lead a cross-functional team of 11 (engineers, PM, QA, BA) so new sources stopped requiring bespoke multi-week engineering work.',
    action:
      'Standardized OAuth credential lifecycles, templated ingestion schedules, Trifacta transformation handoffs, and multi-cloud Data Serve routing rules; established clear contract tests and shared templates across the pod.',
    result:
      'Integrated 90+ data sources with repeatable 1–2 day onboarding and maintained 100% client satisfaction with zero formal escalations across multi-year delivery.',
    leadershipLesson:
      'Turning repetitive custom integration requests into a configuration-driven platform multiplies both engineering capacity and client trust.',
    executivePitch90s:
      'At Dentsu International, integrating each new ad platform used to eat weeks of engineering time. Leading a cross-functional team of 11, I unified OAuth handling, scheduled ingestion, and multi-cloud Data Serve delivery across AWS S3, GCP, Azure ADLS, and Snowflake behind standardized connector contracts. That dropped new source onboarding to 1–2 days, scaled the platform past 90+ integrations, and earned zero escalations across multi-year engagements.',
    toughFollowUps: [
      'How did you handle wildly different API rate limits and breaking schema changes across 90+ third-party APIs?',
      'What was your cross-cloud data egress and retry strategy when Snowflake or ADLS throttled?',
      'How did you manage technical debt while the client kept asking for more connectors?',
    ],
    confidence: 4,
    rehearsalCount: 0,
    customNotes: '',
  },
  {
    id: 'story-ten-year-tenure',
    title: 'Answering "Why 10 Years at One Company, and Why Leave Now?"',
    domain: 'People & Delivery',
    roles: ['em', 'tech-lead', 'ai-lead', 'architect'],
    sourceProject: 'Successive Digital (2017–Present, 5 Roles)',
    metrics: ['5 promotions', '2 industries', '3 client regions', '10 company awards + ESOP'],
    situation:
      'Almost a decade at one engineering consultancy can make Big Tech panels wonder if your thinking stayed single-environment or comfortable.',
    task:
      'Present your 10-year progression authentically as three high-growth chapters across diverse global client stacks, then frame your next move toward larger product scale with confidence.',
    action:
      'Structure your story around compounding scope: Chapter 1 (full-stack pod builder across 3 pods), Chapter 2 (platform architect on 90+ connectors and 160K/day banking), Chapter 3 (Technology Manager running two parallel US/UK/SA engagements, appraisals, and AI/MCP transformation).',
    result:
      'Demonstrates rare multi-year accountability (living with your own architectural trade-offs), loyalty without stagnation, and readiness for Tier-1 product scale.',
    leadershipLesson:
      'Staying for 10 years while earning 5 role progressions and ESOP recognition proves you fix hard problems instead of outrunning them.',
    executivePitch90s:
      'I joined Successive straight out of college in 2017, and honestly the reason I stayed nearly ten years is that my scope reinvented itself every two to three years. I grew from building full-stack modules to leading three application pods, then architecting multi-cloud data platforms and a 160K-transaction-per-day US banking system, and most recently managing two parallel global client engagements while driving AI-assisted engineering. Having earned ESOP ownership and Employee of the Year, I feel proud of what I built there, and now I want to bring that long-term ownership mindset into a high-scale product engineering org.',
    toughFollowUps: [
      'How do you know your architecture standards match Tier-1 product companies and not just consulting clients?',
      'Consultancy delivery vs long-term product ownership: what will feel hardest for you in Month 1 here?',
    ],
    confidence: 3,
    rehearsalCount: 0,
    customNotes: '',
  },
  {
    id: 'story-ai-productivity',
    title: 'Driving 20–30% Team Productivity With AI Without Losing Judgment',
    domain: 'AI & MCP',
    roles: ['em', 'ai-lead', 'tech-lead'],
    sourceProject: 'AI Engineering Leadership Framework & Delivery Rollout',
    metrics: ['20–30% productivity lift', '4-pillar adoption model', 'Zero quality regression'],
    situation:
      'Teams across regulated fintech and complex data pipelines wanted AI speedups, but blind code generation risked subtle security, compliance, and architectural drift.',
    task:
      'Operationalize practical AI-assisted engineering and documentation workflows across squads while preserving human review rigor and production reliability.',
    action:
      'Formalized a 4-pillar framework (Clarify leverage, Protect judgment, Operationalize adoption, Prove outcomes), standardized PR review checklists where AI drafts scaffolding/tests while engineers own invariants and edge cases, and built internal schedule-intelligence and MCP proof-of-concepts.',
    result:
      'Delivered a 20–30% productivity improvement in delivery and documentation speed without sacrificing review quality or uptime.',
    leadershipLesson:
      'AI multiplies team velocity only when paired with sharper architectural boundaries and human accountability at code review.',
    executivePitch90s:
      'When I introduced AI-assisted development across my teams, the main failure mode I guarded against was engineers accepting plausible code they could not debug at 3 AM. I rolled out a four-part operating model: target boilerplate, tests, and runbooks first; keep architectural invariants and security boundaries strictly human-reviewed; embed shared prompt templates into our PR workflow; and measure cycle-time alongside defect rates. That drove a consistent 20–30% delivery lift with zero quality regressions.',
    toughFollowUps: [
      'How exactly did you measure 20–30% productivity without falling for vanity lines-of-code metrics?',
      'Give an example where an AI tool subtly misled an engineer on your team and how you caught it.',
    ],
    confidence: 4,
    rehearsalCount: 0,
    customNotes: '',
  },
  {
    id: 'story-people-appraisals',
    title: 'Managing Appraisals, Coaching & Growing Engineers Across Global Pods',
    domain: 'People & Delivery',
    roles: ['em', 'tech-lead'],
    sourceProject: 'Technology Manager (Successive Digital)',
    metrics: ['Direct manager for ~50% of 10–24 team', '15 peer recommendations', '~50% earlier CSAT lift'],
    situation:
      'Transitioning into Technology Manager meant owning formal appraisals, career progression, and hiring decisions across two concurrent engagements while staying deeply technical.',
    task:
      'Build high-ownership engineers who do not rely on heroics from their manager to unblock everyday architectural or client decisions.',
    action:
      'Ran structured 1-on-1 growth plans connecting daily deliverables to next-level expectations, delegated ownership of sub-domains early with safe guardrails, gave timely direct feedback before formal review cycles, and calibrated hiring panels on system reasoning plus empathy.',
    result:
      'Coached multiple junior/associate engineers into confident independent owners and maintained cohesive delivery across US, UK, and South African stakeholder rhythms.',
    leadershipLesson:
      'Clarity and availability build safety, while delegating real ownership (with post-incident safety) is what turns solid coders into leads.',
    executivePitch90s:
      'Across two concurrent engagements of 5–12 contributors each, I directly manage roughly half the engineers across mentoring, appraisals, and hiring. My habit is never letting feedback wait for an annual review. I tie each engineer’s quarterly growth goal directly to a real ownership slice, like leading a production-readiness review or owning a connector family, while staying calm and accessible when stakes spike. Seeing engineers I mentored grow into independent leads has been the strongest signal that the system works.',
    toughFollowUps: [
      'Tell me about a time you had to deliver genuinely hard performance feedback or put someone on a growth plan.',
      'How do you decide when to step in technically vs let a senior engineer struggle and learn?',
    ],
    confidence: 3,
    rehearsalCount: 0,
    customNotes: '',
  },
  {
    id: 'story-cross-vendor',
    title: 'Aligning Partner-Vendor Engineers Across US, UK & South Africa',
    domain: 'People & Delivery',
    roles: ['em', 'tech-lead', 'architect'],
    sourceProject: 'Multi-Engagement Delivery & U.S. Onsite Collaboration',
    metrics: ['3 time zones (US / UK / SA)', '2 concurrent engagements', '100% client satisfaction'],
    situation:
      'On enterprise client accounts, half the contributors belonged to partner-vendor engineering teams outside my direct reporting line across staggered time zones.',
    task:
      'Keep architecture coherent, sprint commitments predictable, and production readiness high without formal HR authority over partner engineers.',
    action:
      'Shifted from command-and-control to crisp written specs, shared API/schema contracts, async handoff checklists tailored to time-zone overlaps, and collaborative production-readiness reviews where partner leads co-owned quality gates.',
    result:
      'Eliminated cross-team finger-pointing during releases and kept both fintech and media-data roadmaps moving smoothly with zero escalations.',
    leadershipLesson:
      'Influence without authority runs on clarity of interfaces, shared credit, and removing friction from cross-timezone handoffs.',
    executivePitch90s:
      'Half the engineers on my engagements are partner-vendor developers across different time zones whom I do not directly manage on paper. Rather than pushing harder in status calls, I earned technical alignment through clear written architecture boundaries, shared contract tests, and co-owned release checklists that respected their autonomy. That kept delivery calm and predictable across US, UK, and South African stakeholders.',
    toughFollowUps: [
      'Describe a major technical disagreement with a partner lead and how you resolved it.',
      'What happens when a partner vendor misses a critical dependency right before your sprint release?',
    ],
    confidence: 3,
    rehearsalCount: 0,
    customNotes: '',
  },
  {
    id: 'story-fraud-compliance',
    title: 'Coordinating Fraud Scoring, Plaid & Socure Flows Across API, UI & QA',
    domain: 'Fintech & Payments',
    roles: ['em', 'architect', 'tech-lead'],
    sourceProject: 'Enrollment & Transactions (US Banking)',
    metrics: ['Plaid + Socure KYC', 'Fraud scoring & compliance', 'Multi-team readiness gates'],
    situation:
      'White-label ACH banking enrollment required coordinating sensitive identity verification (Plaid, Socure), fraud scoring rules, and compliance reporting across separate API, UI, and QA tracks.',
    task:
      'Ensure frictionless legitimate merchant onboarding without opening gaps in fraud controls or audit compliance.',
    action:
      'Orchestrated unified state machines across API/UI teams for step-up identity checks, built deterministic failure states and compliance logs, and instituted production-readiness reviews simulating edge cases like partial KYC timeouts.',
    result:
      'Strengthened fraud-control posture while keeping enrollment conversion reliable and auditable for US banking partners.',
    leadershipLesson:
      'Security and user experience conflict only when failure states are designed late; explicit state machines align API, UI, and compliance early.',
    executivePitch90s:
      'In banking enrollment, tightening fraud controls often breaks onboarding UX across API and frontend boundaries. While coordinating enrollment and fraud-control upgrades with Plaid and Socure integrations, I aligned our API, UI, and QA leads around one explicit verification state machine and automated audit trail. Running joint pre-production failure drills caught edge-case timeouts before merchants ever saw them.',
    toughFollowUps: [
      'How did you model step-up verification when Socure returned an ambiguous risk score or timed out?',
      'How do you log enough telemetry for fraud audits while keeping PII strictly protected?',
    ],
    confidence: 4,
    rehearsalCount: 0,
    customNotes: '',
  },
  {
    id: 'story-mcp-xgboost',
    title: 'Building Explainable ML + Read-Only MCP Tools Without Over-Engineering',
    domain: 'AI & MCP',
    roles: ['ai-lead', 'architect', 'tech-lead'],
    sourceProject: 'AI Datastream Intelligence & 26-Tool FastMCP Server',
    metrics: ['26 MCP tools (21 read, 5 write)', 'XGBoost explainability', 'Okta + Databricks Apps'],
    situation:
      'Operations teams wanted AI help diagnosing risky data-pipeline schedules and managing connectors across 5 APIs (including Adverity GraphQL) without granting autonomous agents unchecked write access.',
    task:
      'Prototype pragmatic intelligence tools that respect enterprise permissions and pick the right model family for each job.',
    action:
      'Used explainable XGBoost on historical pipeline telemetry (instead of an expensive LLM) to predict schedule/config risk, paired with read-only MCP exposure; separately designed a 26-tool FastMCP/FastAPI server over 5 APIs separating 21 read tools from 5 gated write tools behind Okta auth.',
    result:
      'Proved practical AI utility to stakeholders while keeping governance crisp and clearly distinguishing experimental POCs from production guarantees.',
    leadershipLesson:
      'Strong AI leadership is knowing when classical ML beats an LLM, and building least-privilege MCP tool boundaries before agents ever touch write APIs.',
    executivePitch90s:
      'Stakeholders often ask for "an LLM for everything," even when structured tabular signals are faster and cheaper. For datastream risk prediction, Amit Bora and I paired explainable XGBoost on historical run telemetry with a strictly read-only MCP layer. Separately, in a 26-tool FastMCP hackathon build across five APIs, I enforced clean separation between 21 read tools and 5 permission-gated write operations behind Okta. That combination of ML pragmatism and MCP security boundary design really resonates in AI Lead loops.',
    toughFollowUps: [
      'How would you harden that 5-write-tool MCP server before letting real operators run it in production?',
      'How do you evaluate whether an XGBoost feature drift or LLM prompt change degraded precision?',
    ],
    confidence: 4,
    rehearsalCount: 0,
    customNotes: '',
  },
  {
    id: 'story-taxonomy-enterprise',
    title: 'Shipping High-Constraint Taxonomy Rules for Coca-Cola & Microsoft',
    domain: 'Media Data & Cloud',
    roles: ['tech-lead', 'architect'],
    sourceProject: 'Taxonomy (Global Advertising Enterprise)',
    metrics: ['Coca-Cola & Microsoft partners', 'React + GraphQL + MongoDB', 'Rule dependency engine'],
    situation:
      'Global brand partners like Coca-Cola and Microsoft required strict campaign identifier taxonomies where one attribute dynamically constrained dozens of downstream fields.',
    task:
      'Deliver an intuitive spreadsheet-like interface (Handsontable) backed by deterministic validation rules across React, GraphQL, Node.js, and MongoDB.',
    action:
      'Modeled dependency rules cleanly so validation logic ran consistently on interactive grid edits and GraphQL mutations, eliminating malformed campaign IDs at entry time.',
    result:
      'Enabled global enterprise media teams to generate clean, compliant campaign taxonomies quickly without back-and-forth manual QA.',
    leadershipLesson:
      'Complex enterprise domain rules belong in explicit schema contracts shared across client validation and API mutation boundaries.',
    executivePitch90s:
      'Before my Data Refinery work, I led core delivery on Taxonomy for global advertising partners including Coca-Cola and Microsoft. Marketing ops teams needed spreadsheet-level speed without violating complex campaign ID dependency rules. I architected dynamic Handsontable rule validation backed by GraphQL, Node.js, and MongoDB so invalid combinations were caught interactively before corrupting downstream analytics.',
    toughFollowUps: [
      'How did you keep Handsontable performant when a rule change cascaded across hundreds of rows?',
      'How did you version taxonomy schema rules without breaking historical campaign records?',
    ],
    confidence: 4,
    rehearsalCount: 0,
    customNotes: '',
  },
  {
    id: 'story-hands-on-builder',
    title: 'Staying Hands-On as an Engineering Manager Through Agentic Side Builds',
    domain: 'Open Source & Craft',
    roles: ['ai-lead', 'em', 'tech-lead', 'architect'],
    sourceProject: 'OpsPilot AI · J.A.R.V.I.S. · AI Brand Assistant · PySprout',
    metrics: ['32 GitHub repos', '860 contributions/yr', 'LangGraph + pgvector + Groq + Vite'],
    situation:
      'At 10 years and Technology Manager level, many managers drift so far from code that their architectural intuition becomes purely slide-ware.',
    task:
      'Keep sharp hands-on judgment across modern TypeScript, Python, RAG retrieval, and agent orchestration outside client hours.',
    action:
      'Built OpsPilot AI (LangGraph + MCP + pgvector hybrid RAG with human-approved sandbox remediation on local Ollama), J.A.R.V.I.S. daily briefing agent (FastAPI + Playwright + Groq), a Groq-powered RAG portfolio assistant, and PySprout learning studio.',
    result:
      'Gives you firsthand fluency with embedding trade-offs, local vs cloud inference latency, streaming UX, and safe human-in-the-loop agent design.',
    leadershipLesson:
      'You do not write production sprints to stay credible as an EM/Architect; building focused, principled prototypes keeps your judgment honest.',
    executivePitch90s:
      'Even while managing two enterprise client accounts, I deliberately keep my hands close to code through focused builds. Most recently I built OpsPilot AI (a local-first incident investigation agent using LangGraph, MCP, and pgvector with explicit human-in-the-loop approval before any remediation runs) alongside a Groq-powered RAG assistant on my portfolio. Touching those failure modes firsthand makes me a much sharper reviewer for my teams.',
    toughFollowUps: [
      'What broke in OpsPilot’s agent loop during testing that changed how you think about autonomous remediation?',
      'Why combine keyword and vector search (hybrid RAG) instead of pure vector similarity?',
    ],
    confidence: 5,
    rehearsalCount: 0,
    customNotes: '',
  },
];
