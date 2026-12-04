import type { CareerChapter, RoleMetadata, TargetRole } from '../types/studio';

export const PRAWAL_IDENTITY = {
  name: 'Prawal Sharma',
  currentRole: 'Technology Manager · Successive Digital (Noida, India)',
  tenure: 'Aug 2017 – Present (nearly 10 years, 5 progressive roles)',
  education: 'B.Tech Computer Science, Maharshi Dayanand University (78%, 2012–2016)',
  visaNote: 'Valid U.S. B1/B2 visa with prior U.S. onsite client collaboration',
  headlineMetrics: [
    { value: '160K+', label: 'Daily banking transactions at 99.9% uptime (ACH / Payliance)' },
    { value: '90+', label: 'Enterprise data sources integrated with 1–2 day onboarding' },
    { value: '20–30%', label: 'Engineering productivity lift from AI-assisted workflows' },
    { value: '10', label: 'Company awards including ESOP Ownership (2026) & Employee of the Year (2023)' },
  ],
  certifications: [
    'Anthropic: Claude Certified Architect – Foundations (2026)',
    'AWS: Certified AI Practitioner (2025), Solutions Architect – Associate, Developer – Associate',
    'Microsoft: Azure AI, Data, Security & Azure Fundamentals (4x)',
    'Google Cloud: Cloud Digital Leader',
    'Scrum Alliance: Certified Agile Leadership Essentials (CAL-E)',
    'ICTRD: Artificial Intelligence & Machine Learning Program (2026)',
  ],
  peerEndorsements: [
    {
      author: 'Preet Saxena',
      role: 'Manager – Technology | AI & GenAI Solutions',
      excerpt: 'Strong technical expertise, ownership, and dependable leadership during critical deliveries and production challenges.',
    },
    {
      author: 'Sapna Upreti',
      role: 'VP / Senior Manager Engineering Track',
      excerpt: 'Always available, highly organized, and steady when supporting team members across deliveries.',
    },
    {
      author: 'Amit Bora',
      role: 'Specialist Engineer',
      excerpt: 'Forward-thinking technology leader with practical multi-cloud depth across Azure, AWS, and GCP.',
    },
    {
      author: 'Pranjhi Singh',
      role: 'Full Stack Developer',
      excerpt: 'Brings clarity to ambiguous challenges, keeps teams aligned, and invests deeply in individual career growth.',
    },
  ],
};

export const CAREER_CHAPTERS: CareerChapter[] = [
  {
    id: 'chapter-1',
    years: '2017–2021',
    roleTitle: 'Trainee → Associate SE → Software Engineer',
    chapterName: 'Chapter I: Full-Stack Craft & Multi-Pod Lead',
    teamScale: 'Led 4 engineers early, then 3 concurrent application pods',
    summary:
      'Built internal HR/booking tools on Laravel, grew into leading 4 engineers improving customer satisfaction by ~50%, and led 3 parallel Node.js/React/GraphQL application pods for a global advertising enterprise including Coca-Cola and Microsoft Taxonomy rules.',
    inflectionPoint:
      'Transitioned from individual ticket delivery to coordinating release dependencies across three client pods simultaneously.',
    interviewSoundbite:
      'My first four years were pure full-stack execution: shipping MERN, GraphQL, and PHP systems across three parallel pods and learning how bad abstractions hurt downstream teams.',
  },
  {
    id: 'chapter-2',
    years: '2021–2024',
    roleTitle: 'Technology Lead',
    chapterName: 'Chapter II: High-Scale Platforms Across Fintech & Media',
    teamScale: 'Team of 11 + cross-functional PM, QA, BA across US/UK',
    summary:
      'Owned architecture and end-to-end delivery for Dentsu Data Refinery (90+ OAuth data connectors, 1–2 day onboarding, AWS S3 / GCP / Azure ADLS / Snowflake Data Serve) and a white-labeled ACH Payments Platform with Plaid & Socure fraud/enrollment flows. Zero formal client escalations.',
    inflectionPoint:
      'Moved from pod-level implementation to cross-cloud system design and 99.9%-uptime regulated banking architecture.',
    interviewSoundbite:
      'Over the middle three years I owned platform architecture end-to-end: scaling an ingestion platform past 90 OAuth sources while running white-label ACH banking flows at 99.9% reliability.',
  },
  {
    id: 'chapter-3',
    years: '2024–Present',
    roleTitle: 'Technology Manager',
    chapterName: 'Chapter III: People Management, Cloud Modernization & AI Transformation',
    teamScale: '2 parallel engagements (5–12 contributors each) across US, UK, South Africa',
    summary:
      'Combines direct people management (appraisals, hiring, mentoring ~half the combined org) with cross-vendor technical leadership. Modernized Payliance ACH settlement/returns onto Azure Functions + Service Bus, lifted team output 20–30% via AI workflows, and built LLM/MCP POCs (XGBoost Datastream Intelligence, 26-tool FastMCP Server, OpsPilot AI).',
    inflectionPoint:
      'Shifted from scaling systems myself to scaling engineering judgment across vendor teams, people growth, and production AI adoption.',
    interviewSoundbite:
      'For the past two years I have operated as a hybrid EM and Architect across two global client engagements: managing appraisals and hiring, modernizing Azure payment queues, and leading pragmatic AI/MCP adoption.',
  },
];

export const ROLE_CALIBRATION: Record<TargetRole, RoleMetadata> = {
  em: {
    id: 'em',
    title: 'Engineering Manager',
    shortTitle: 'Engineering Manager',
    tagline: 'Direct people leadership + reliable global delivery + technical judgment',
    fitHeadline: 'Your strongest immediate match: you already run two 5–12 person engagements with appraisals, hiring, and 99.9% banking SLAs.',
    evidenceScore: 88,
    articulationFocus:
      'Sharpen concise behavioral stories around tough performance conversations, hiring bars, cross-team trade-offs, and framing 10 years at one company as three distinct scale chapters.',
    loopBreakdown: [
      {
        dimension: 'People Management & Growth',
        weight: 35,
        evidenceNote: 'Direct appraisals, mentoring, hiring decisions across ~50% of combined 10–24 staff; 15 peer recommendations.',
        drillFocus: 'Prepare crisp stories on coaching an underperformer, promoting a senior engineer, and resolving cross-vendor conflict.',
      },
      {
        dimension: 'Execution & Delivery Discipline',
        weight: 25,
        evidenceNote: 'Zero formal escalations across multi-year US/UK/SA engagements; phased merchant onboarding.',
        drillFocus: 'Explain how you measure delivery health without micromanaging (DORA/lead time/incident ratios, production-readiness gates).',
      },
      {
        dimension: 'Architecture & Technical Credibility',
        weight: 25,
        evidenceNote: 'Azure Functions/Service Bus ACH modernization, multi-cloud Data Refinery, 160K+ daily txns.',
        drillFocus: 'Practice 45-minute System Design whiteboards where you explicitly call out team boundaries and operational cost.',
      },
      {
        dimension: 'Strategy & AI Productivity',
        weight: 15,
        evidenceNote: '20–30% productivity lift + 4-pillar AI Leadership Framework + ESOP ownership award.',
        drillFocus: 'Articulate how you proved AI ROI safely without shipping unreviewed hallucinations into banking codebases.',
      },
    ],
    bridgeChecklist: [
      'Quantify team turnover, promotions coached, and hiring bar rubric you used.',
      'Rehearse the 60-second answer to "Why leave Successive Digital after 10 years?"',
      'Practice 1 high-level system design + 1 practical code/PR review critique per week.',
    ],
  },
  'tech-lead': {
    id: 'tech-lead',
    title: 'Tech Lead / Staff Engineer',
    shortTitle: 'Tech Lead / Staff',
    tagline: 'Hands-on distributed systems + cross-pod technical direction + high craft',
    fitHeadline: 'High natural overlap: 32 public GitHub repos, 90+ connector architecture, and cross-vendor technical authority.',
    evidenceScore: 82,
    articulationFocus:
      'Refresh live problem-solving articulation (concurrency, rate limiting, caching, idempotency) and speaking with precision about deep technical trade-offs.',
    loopBreakdown: [
      {
        dimension: 'System Design & Scale Trade-offs',
        weight: 35,
        evidenceNote: 'ACH 160K+ daily txns on Service Bus, 90+ OAuth connectors with 1–2 day onboarding, Snowflake/S3/ADLS.',
        drillFocus: 'Defend idempotency keys, outbox patterns, backpressure, and shard/partition keys at 10x scale.',
      },
      {
        dimension: 'Hands-On Coding & Critique Fluency',
        weight: 30,
        evidenceNote: 'Active TypeScript/React/Python/Node/GraphQL builder (OpsPilot, PySprout, The Series, FastMCP).',
        drillFocus: 'Rehearse clean 35-minute practical coding (Token Bucket, LRU, Async Worker Pool) while narrating invariants aloud.',
      },
      {
        dimension: 'Cross-Team Technical Influence',
        weight: 20,
        evidenceNote: 'Technical lead over partner-vendor engineers and PM/QA/BA across 3 global time zones.',
        drillFocus: 'Show RFC/ADR persuasion: how you aligned reluctant vendor or client teams without line authority.',
      },
      {
        dimension: 'Production Reliability & RCA',
        weight: 15,
        evidenceNote: '99.9% payment uptime, Payliance retry/DLQ patterns, OpsPilot incident investigation concepts.',
        drillFocus: 'Walk cleanly through a tense P1 failure, blameless postmortem, and permanent systemic fix.',
      },
    ],
    bridgeChecklist: [
      'Do 2 practical concurrency/data-structure problems weekly with calm out-loud narration.',
      'Practice deep-diving any component in your ACH or Data Refinery stack down to wire protocols and DB locks.',
      'Turn your OpsPilot / Datastream RFC instincts into structured 5-minute whiteboard explanations.',
    ],
  },
  'ai-lead': {
    id: 'ai-lead',
    title: 'AI Lead / GenAI Engineering Lead',
    shortTitle: 'AI Lead',
    tagline: 'Production RAG, MCP tool governance, hybrid ML + LLM reliability & cost math',
    fitHeadline: 'Standout 2026 differentiator: Claude Certified Architect + AWS AI Practitioner + MCP servers + XGBoost + LangGraph.',
    evidenceScore: 84,
    articulationFocus:
      'Separate experimental POCs honestly from production engineering rigor: focus hard on eval harnesses, latency/token economics, guardrails, and human-in-the-loop safety.',
    loopBreakdown: [
      {
        dimension: 'Agentic, RAG & MCP System Design',
        weight: 35,
        evidenceNote: '26-tool FastMCP Server (Okta/Databricks), OpsPilot AI (LangGraph + pgvector), Personal Brand RAG (Groq).',
        drillFocus: 'Explain hybrid search, chunking/reranking, read-vs-write MCP authorization scopes, and prompt injection defenses.',
      },
      {
        dimension: 'Evals, Guardrails & Cost/Latency Math',
        weight: 25,
        evidenceNote: 'AI Engineering Leadership Framework ("Protect judgment", "Prove outcomes") + Groq streaming experience.',
        drillFocus: 'Calculate tokens/sec, semantic caching hit rates, small-vs-frontier routing, and deterministic eval suites.',
      },
      {
        dimension: 'Classical ML & Data Pipeline Judgment',
        weight: 20,
        evidenceNote: 'XGBoost schedule/config-risk POC + 90+ connector Data Refinery + Snowflake/ADLS.',
        drillFocus: 'Show maturity: know when XGBoost beats an LLM on latency, explainability, and unit cost.',
      },
      {
        dimension: 'Org AI Adoption & Product Alignment',
        weight: 20,
        evidenceNote: 'Drove 20–30% productivity lift across teams + AI Impact Summit + Dentsu GenAI Hackathon.',
        drillFocus: 'Describe how you rolled out AI coding/review workflows with measurable quality guardrails.',
      },
    ],
    bridgeChecklist: [
      'Always label POCs honestly while showing how you would harden them for 100K+ prod users.',
      'Master RAG evaluation metrics (faithfulness, groundedness, context recall, p95 TTFT).',
      'Be ready to sketch an end-to-end Enterprise AI Gateway with PII redaction, fallback providers, and audit logs.',
    ],
  },
  architect: {
    id: 'architect',
    title: 'Solutions / Principal Architect',
    shortTitle: 'Principal Architect',
    tagline: 'Multi-cloud event-driven design, compliance, migrations & executive alignment',
    fitHeadline: 'Deep multi-cloud proof: AWS + Azure + GCP certified with live regulated fintech and multi-cloud data pipelines.',
    evidenceScore: 86,
    articulationFocus:
      'Highlight domain modeling, legacy-to-cloud strangler migrations, compliance boundaries (ACH/Plaid/Socure), and build-vs-buy TCO reasoning.',
    loopBreakdown: [
      {
        dimension: 'Multi-Cloud & Event-Driven Architecture',
        weight: 40,
        evidenceNote: 'Azure Functions/Service Bus, AWS S3, GCP, Azure ADLS, Snowflake; certified across AWS, Azure, GCP, Claude.',
        drillFocus: 'Compare event buses, outbox patterns, exactly-once semantics vs idempotent consumers, and cross-cloud egress costs.',
      },
      {
        dimension: 'Domain Modeling, Security & Compliance',
        weight: 25,
        evidenceNote: 'US banking ACH debit/returns, Plaid/Socure KYC/fraud scoring, Microsoft SC-900 Security & Compliance.',
        drillFocus: 'Walk clearly through PII tokenization, audit trails, OAuth secret rotation, and regulatory blast radius.',
      },
      {
        dimension: 'Legacy Modernization & Build vs. Buy',
        weight: 20,
        evidenceNote: 'Phased Payliance merchant onboarding, Trifacta/Adverity integrations, cross-vendor refactoring.',
        drillFocus: 'Structure strangler-fig migrations with shadow traffic, dual-writes, and zero-downtime cutovers.',
      },
      {
        dimension: 'Executive & Client Stakeholder Advisory',
        weight: 15,
        evidenceNote: 'U.S. onsite experience, US/UK/South Africa client leadership, zero escalations over multi-year contracts.',
        drillFocus: 'Practice framing architecture options as 2-option business risk/TCO memos for VPs and CTOs.',
      },
    ],
    bridgeChecklist: [
      'Rehearse quantifying infrastructure cost vs reliability trade-offs (99.9% vs 99.99% cost jump).',
      'Prepare a clean 10-minute whiteboard breakdown of both Payliance ACH and Data Refinery.',
      'Practice executive pushback scenarios where product asks for a risky shortcut.',
    ],
  },
};

export const TEN_YEAR_TENURE_GUIDE = {
  whyInterviewersAsk:
    'With nearly 10 years at Successive Digital, big-company panels check two things: whether your standards evolved beyond one company culture, and whether you stayed because it was comfortable or because your scope kept compounding.',
  yourWinningReframe:
    'You did not repeat Year 1 ten times. You lived three distinct career chapters across two industries (US banking payments + global advertising data), three regions (US, UK, South Africa), and five promotions culminating in AI transformation and ESOP ownership.',
  fiveMustHitPoints: [
    'Frame it as 3 chapters: Builder & 3-Pod Lead (2017–2021) → Multi-Cloud & Fintech Tech Lead (2021–2024) → Technology Manager & AI Adoption Lead (2024–Present).',
    'Point to living with your own architecture: unlike 18-month job hoppers, you lived with multi-year technical debt, migrated legacy jobs to Azure Service Bus, and kept 99.9% uptime with zero client escalations.',
    'Prove external calibration: cite Anthropic Claude Certified Architect, AWS/Azure/GCP certs, 32 public GitHub experiments, and industry engineering management frameworks.',
    'Explain "Why now?" positively: you hit a meaningful ceiling of impact (ESOP award, multi-engagement leadership) and want to test your judgment on larger product scale and high-bar engineering peers.',
    'Anchor on longitudinal people proof: engineers you coached from associates into full-stack/specialist leads are your strongest evidence of leadership.',
  ],
};
