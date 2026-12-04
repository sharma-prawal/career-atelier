import type { CompanyLoop, WeekMilestone } from '../types/studio';

export const TWELVE_WEEK_ATLAS: WeekMilestone[] = [
  {
    week: 1,
    phase: 1,
    phaseTitle: 'Phase I: Reset Rust, Patterns & Story Hooks (Weeks 1–4)',
    theme: 'Reset the Inner Narrative & Warm Up Core Patterns',
    calmGoal: 'Turn "10 years at one company" into your clearest strength while running 2 gentle coding warmups.',
    tasks: [
      { id: 'w1-t1', label: 'Draft and speak your 90s "3 Chapters in 1 Company" pitch twice', minutes: 20, room: 'desk' },
      { id: 'w1-t2', label: 'Solve Merge Intervals & Longest Unique Window in the DSA Dojo', minutes: 25, room: 'dsa' },
      { id: 'w1-t3', label: 'Rehearse Payliance ACH & Data Refinery STAR cards in Story Vault', minutes: 25, room: 'stories' },
    ],
  },
  {
    week: 2,
    phase: 1,
    phaseTitle: 'Phase I: Reset Rust, Patterns & Story Hooks (Weeks 1–4)',
    theme: 'MERN Internals + People Leadership Stories',
    calmGoal: 'Refresh Node.js event loop, React concurrency, and crisp management stories.',
    tasks: [
      { id: 'w2-t1', label: 'Complete Node Event Loop & React Closure quizzes in MERN & Stack', minutes: 20, room: 'mern' },
      { id: 'w2-t2', label: 'Rehearse Appraisals & Cross-Vendor STAR cards aloud with timer', minutes: 25, room: 'stories' },
      { id: 'w2-t3', label: 'Run 1 low-stakes Warm Coach session in Groq Buddy', minutes: 20, room: 'rehearsal' },
    ],
  },
  {
    week: 3,
    phase: 1,
    phaseTitle: 'Phase I: Reset Rust, Patterns & Story Hooks (Weeks 1–4)',
    theme: 'Graphs, Caching & Your Live System Blueprints',
    calmGoal: 'Connect DAGs/LRU patterns directly to Taxonomy, Data Refinery, and ACH.',
    tasks: [
      { id: 'w3-t1', label: 'Pass Topological Sort & O(1) LRU Cache tests in DSA Dojo', minutes: 30, room: 'dsa' },
      { id: 'w3-t2', label: 'Walk Payliance ACH & Data Refinery blueprints + Stress Mode', minutes: 25, room: 'systems' },
      { id: 'w3-t3', label: 'Complete the Payliance Settlement PR Audit in System Design', minutes: 20, room: 'systems' },
    ],
  },
  {
    week: 4,
    phase: 1,
    phaseTitle: 'Phase I: Reset Rust, Patterns & Story Hooks (Weeks 1–4)',
    theme: 'Lock Your Primary Track & Month-1 Baseline',
    calmGoal: 'Commit primary vs secondary roles so prep stays focused and calm.',
    tasks: [
      { id: 'w4-t1', label: 'Solve Token Bucket Rate Limiter & Async Worker Pool in DSA Dojo', minutes: 30, room: 'dsa' },
      { id: 'w4-t2', label: 'Flip 4 GraphQL / Postgres / MongoDB flashcards in MERN & Stack', minutes: 20, room: 'mern' },
      { id: 'w4-t3', label: 'Run a scored Groq Warm Coach round to log Month-1 baseline', minutes: 25, room: 'rehearsal' },
    ],
  },
  {
    week: 5,
    phase: 2,
    phaseTitle: 'Phase II: Distributed Scale, GenAI Rigor & Concurrency (Weeks 5–8)',
    theme: 'Tier-1 Fintech Scale Math & Streams',
    calmGoal: 'Make QPS estimation, double-entry SQL locking, and 50K TPS fraud second nature.',
    tasks: [
      { id: 'w5-t1', label: 'Use live QPS capacity sliders on 50K TPS Fraud Engine in System Design', minutes: 30, room: 'systems' },
      { id: 'w5-t2', label: 'Pass SQL Read-Committed & GraphQL DataLoader quizzes in MERN & Stack', minutes: 20, room: 'mern' },
      { id: 'w5-t3', label: 'Solve Merge K Sorted Streams & Prefix Sum Subarray = K in DSA Dojo', minutes: 30, room: 'dsa' },
    ],
  },
  {
    week: 6,
    phase: 2,
    phaseTitle: 'Phase II: Distributed Scale, GenAI Rigor & Concurrency (Weeks 5–8)',
    theme: 'GenAI Architecture Rigor: RAG, MCP Governance & Evals',
    calmGoal: 'Elevate AI discussions from POC demos to eval harnesses, KV-cache latency, and MCP security.',
    tasks: [
      { id: 'w6-t1', label: 'Test RAG TTFT & Semantic Cache cost simulator in GenAI & MCP', minutes: 25, room: 'genai' },
      { id: 'w6-t2', label: 'Master all 8 GenAI/MCP flashcards & RAG/Injection bug quizzes', minutes: 25, room: 'genai' },
      { id: 'w6-t3', label: 'Run AI Lead Panelist mock defending XGBoost vs LLM & 26-tool FastMCP', minutes: 30, room: 'rehearsal' },
    ],
  },
  {
    week: 7,
    phase: 2,
    phaseTitle: 'Phase II: Distributed Scale, GenAI Rigor & Concurrency (Weeks 5–8)',
    theme: 'Strangler Migrations, DP Essentials & Org Alignment',
    calmGoal: 'Round out DP fundamentals and how Senior EMs pitch debt paydown to Product.',
    tasks: [
      { id: 'w7-t1', label: 'Solve Coin Change & Word Break DP patterns in DSA Dojo', minutes: 30, room: 'dsa' },
      { id: 'w7-t2', label: 'Study Zero-Downtime Strangler blueprint + Expand-Contract card', minutes: 25, room: 'systems' },
      { id: 'w7-t3', label: 'Rehearse 20–30% AI productivity story against Bar Raiser probes', minutes: 25, room: 'rehearsal' },
    ],
  },
  {
    week: 8,
    phase: 2,
    phaseTitle: 'Phase II: Distributed Scale, GenAI Rigor & Concurrency (Weeks 5–8)',
    theme: 'Mid-Point Full Simulation & Confidence Audit',
    calmGoal: 'Simulate consecutive behavioral + architecture loops cleanly.',
    tasks: [
      { id: 'w8-t1', label: 'Run a 40m Groq EM Bar Raiser behavioral loop and save scorecard', minutes: 40, room: 'rehearsal' },
      { id: 'w8-t2', label: 'Run a 40m Groq Principal Architect loop on LLM Gateway & Caching', minutes: 40, room: 'rehearsal' },
      { id: 'w8-t3', label: 'Review Story Vault confidence meters and strengthen any card < 4', minutes: 20, room: 'stories' },
    ],
  },
  {
    week: 9,
    phase: 3,
    phaseTitle: 'Phase III: Big Company Loops & Executive Polish (Weeks 9–12)',
    theme: 'Fintech & Payments Target Loops (Stripe / Razorpay / PhonePe)',
    calmGoal: 'Align your ACH + Plaid/Socure + Node/TS debugging instincts directly to payment loops.',
    tasks: [
      { id: 'w9-t1', label: 'Review Razorpay, PhonePe & Stripe dossiers in Company Loops', minutes: 20, room: 'stories' },
      { id: 'w9-t2', label: 'Launch a Stripe/Razorpay style mock loop via Groq Buddy', minutes: 35, room: 'rehearsal' },
      { id: 'w9-t3', label: 'Re-run Bounded Async Pool & LRU Cache cleanly under a 20m timer', minutes: 25, room: 'dsa' },
    ],
  },
  {
    week: 10,
    phase: 3,
    phaseTitle: 'Phase III: Big Company Loops & Executive Polish (Weeks 9–12)',
    theme: 'Global Big Tech Calibration (Microsoft / Google / Amazon / Atlassian)',
    calmGoal: 'Master Amazon LPs, Google technical breadth, and Microsoft multi-org clarity.',
    tasks: [
      { id: 'w10-t1', label: 'Study Microsoft, Google & Atlassian loop notes in Company Loops', minutes: 20, room: 'stories' },
      { id: 'w10-t2', label: 'Practice tough conflict & hiring-bar follow-ups with Groq Bar Raiser', minutes: 35, room: 'rehearsal' },
      { id: 'w10-t3', label: 'Review Cloud/Auth/Distributed Lock cards in MERN & Stack', minutes: 20, room: 'mern' },
    ],
  },
  {
    week: 11,
    phase: 3,
    phaseTitle: 'Phase III: Big Company Loops & Executive Polish (Weeks 9–12)',
    theme: 'Warmup Applications & Live Calibration',
    calmGoal: 'Use 1–2 lower-pressure interviews to calibrate real-room timing before dream targets.',
    tasks: [
      { id: 'w11-t1', label: 'Run a voice-only 20m Groq rapid-fire story & architecture check', minutes: 25, room: 'rehearsal' },
      { id: 'w11-t2', label: 'Polish your 3-Chapter intro & role narrative on Studio Desk', minutes: 20, room: 'desk' },
      { id: 'w11-t3', label: 'Debrief first live screening call inside Progress Journal', minutes: 20, room: 'stories' },
    ],
  },
  {
    week: 12,
    phase: 3,
    phaseTitle: 'Phase III: Big Company Loops & Executive Polish (Weeks 9–12)',
    theme: 'Leveling Defense & Calm Onsite Readiness',
    calmGoal: 'Walk into final Big Tech loops composed, fluent across code, systems, AI, and people.',
    tasks: [
      { id: 'w12-t1', label: 'Rehearse level-calibration narratives (EM2 / Staff / AI Lead)', minutes: 25, room: 'rehearsal' },
      { id: 'w12-t2', label: 'Export your 12-Week Progress Journal JSON snapshot', minutes: 10, room: 'stories' },
      { id: 'w12-t3', label: 'Final calm confidence walkthrough before target interviews', minutes: 20, room: 'desk' },
    ],
  },
];

export const COMPANY_LOOPS: CompanyLoop[] = [
  {
    id: 'comp-razorpay',
    company: 'Razorpay',
    tier: 'Fintech & Payments',
    locationContext: 'Bangalore / Hybrid · Strong fintech fit',
    bestFitRoles: ['em', 'tech-lead', 'architect'],
    yourUnfairAdvantage:
      'Live white-label US ACH settlement experience (160K+ daily txns, 99.9% uptime), Payliance retries/DLQ, and Plaid/Socure fraud workflows translate directly to payment gateway reliability.',
    watchOutFor:
      'High-concurrency Indian UPI/card bursts (orders of magnitude higher QPS than ACH batches) plus deep questions on ledger consistency and idempotency under DB contention.',
    loopStages: [
      'Recruiter & Hiring Manager alignment (delivery scope + team size)',
      'Machine Coding / Practical Architecture Critique',
      'High-Scale Payment System Design (idempotency, ledger, settlement)',
      'EM / Leadership & Stakeholder Bar Raiser',
    ],
    samplePrompt:
      'Design a multi-bank payment retry and settlement reconciliation engine handling 25K TPS during a flash sale with zero double debits.',
  },
  {
    id: 'comp-phonepe',
    company: 'PhonePe',
    tier: 'Fintech & Payments',
    locationContext: 'Bangalore / Pune · Extreme scale fintech',
    bestFitRoles: ['em', 'architect', 'tech-lead'],
    yourUnfairAdvantage:
      'Proven ownership of regulated banking uptime, fraud-control coordination across API/UI/QA, and steady incident composure praised across 15 peer endorsements.',
    watchOutFor:
      'Expect intense depth on distributed locking, asynchronous reconciliation, and how you enforce engineering rigor across large multi-squad pods.',
    loopStages: [
      'Technical Breadth + Practical Problem Solving / Architecture',
      'Distributed Systems & Reliability Deep-Dive',
      'Engineering Management / People & Execution Round',
      'Senior Leadership Culture & Scale Calibration',
    ],
    samplePrompt:
      'Walk me through your Payliance ACH modernization, then redesign it for 100x burst traffic with strict double-entry ledger auditability.',
  },
  {
    id: 'comp-stripe',
    company: 'Stripe',
    tier: 'Fintech & Payments',
    locationContext: 'Bangalore / Global Remote · Gold standard for payments',
    bestFitRoles: ['em', 'tech-lead', 'architect'],
    yourUnfairAdvantage:
      'U.S. banking ACH + Plaid/Socure integration fluency, prior U.S. onsite experience, and writing-first architectural clarity.',
    watchOutFor:
      'Stripe tests practical debugging/integration coding (API bugs, webhook verification, readable tests) rather than trick LeetCode, plus ruthless API design taste and metric ownership.',
    loopStages: [
      'Manager / Practical Tech Screen',
      'Bug Smash / Integration Coding (realistic multi-file debugging)',
      'Payments System Architecture',
      'Leadership / Manager Experience & Integration Past-Work Deep Dive',
    ],
    samplePrompt:
      'Tell me about the gnarliest settlement or webhook edge case in your ACH platform, how you debugged it, and what invariant prevented recurrence.',
  },
  {
    id: 'comp-microsoft',
    company: 'Microsoft (India IDC / Noida & Hyderabad)',
    tier: 'Global Big Tech',
    locationContext: 'Noida / Gurgaon / Bangalore · Right in your NCR backyard',
    bestFitRoles: ['em', 'ai-lead', 'architect'],
    yourUnfairAdvantage:
      'Deep hands-on Azure Functions + Azure Service Bus + Azure ADLS + 4x Azure certifications + Snowflake + Claude/AI productivity transformation at enterprise scale.',
    watchOutFor:
      'Microsoft Principal / EM loops probe heavily for cross-org ambiguity, customer-zero empathy, and proving you drive clarity across 20–50+ engineer ecosystems.',
    loopStages: [
      'Initial Hiring Manager Screen',
      'System Design & Azure/Cloud Architecture',
      'Coding / Engineering Judgment (clean modular problem solving)',
      'EM People Growth & "As Appropriate" (VP/Partner) Bar Raiser',
    ],
    samplePrompt:
      'How would you architect an enterprise Copilot/MCP platform on Azure for regulated banking teams with strict RBAC, audit trails, and fallback latency SLAs?',
  },
  {
    id: 'comp-google',
    company: 'Google (Bangalore / Gurgaon / Hyderabad)',
    tier: 'Global Big Tech',
    locationContext: 'Gurgaon / Bangalore · High technical & GCA bar',
    bestFitRoles: ['em', 'tech-lead', 'ai-lead'],
    yourUnfairAdvantage:
      'Multi-cloud breadth (GCP, AWS, Azure), large-scale data ingestion (Data Refinery 90+ sources), and clear AI/ML pragmatism (knowing when XGBoost beats LLMs).',
    watchOutFor:
      'Google EM/Staff loops still include structured Coding/Algorithmic fluency (or deep Systems Coding for EMs) plus structured General Cognitive Ability (GCA) open-ended scenarios.',
    loopStages: [
      'Technical Phone Screen (Coding or System Design depending on track)',
      '2x System / AI Architecture & Technical Judgment',
      'People & Googleyness Leadership Loops',
      'Coding / Code-Review Fluency Check',
    ],
    samplePrompt:
      'Design a multi-tenant data ingestion and transformation scheduler that onboards 1,000 third-party APIs safely without cascading OAuth or quota failures.',
  },
  {
    id: 'comp-amazon',
    company: 'Amazon / AWS (NCR / Bangalore)',
    tier: 'Global Big Tech',
    locationContext: 'Gurgaon / Bangalore · Leadership Principles driven',
    bestFitRoles: ['em', 'architect', 'tech-lead'],
    yourUnfairAdvantage:
      '3x AWS certs (AI Practitioner, Developer, Solutions Architect), 10-year Ownership & Deliver Results proof, Customer Obsession (~50% CSAT lift), and zero client escalations.',
    watchOutFor:
      'Amazon Bar Raisers dissect every STAR story for YOUR individual "I" decisions (not "we"), concrete failure/regret stories, and writing crisp 1-page narratives.',
    loopStages: [
      'Online / Phone Screen (Architecture + LPs)',
      '5-Round Loop: Every interviewer tests 2 Leadership Principles + 1 Tech/System pillar',
      'Dedicated Bar Raiser round (strict scope + "disagree and commit" probe)',
    ],
    samplePrompt:
      'Tell me about a time you disagreed strongly with a senior client or partner-vendor lead over an architectural trade-off. What data did you use and what happened?',
  },
  {
    id: 'comp-atlassian',
    company: 'Atlassian (Remote India / Bangalore)',
    tier: 'Global Big Tech',
    locationContext: 'Remote-friendly India · Strong Craft & Values fit',
    bestFitRoles: ['em', 'tech-lead'],
    yourUnfairAdvantage:
      'Async US/UK/SA remote leadership experience, zero-escalation delivery track record, and genuine builder craft across developer tooling (OpsPilot, PySprout).',
    watchOutFor:
      'Values & Management Craft interviews emphasize psychological safety, transparent async decision logs, and coaching struggling engineers with direct kindness.',
    loopStages: [
      'Code Design / Practical Architecture Critique',
      'System Design (collab tools / workflow reliability)',
      'Management & People Practices Deep-Dive',
      'Atlassian Values Interview',
    ],
    samplePrompt:
      'Describe how you led cross-timezone partner-vendor squads without formal reporting authority: what failed first and how did you fix your operating cadence?',
  },
  {
    id: 'comp-amex-jpm',
    company: 'Amex / JPMorgan Chase Tech (Gurgaon / Bangalore)',
    tier: 'Fintech & Payments',
    locationContext: 'Gurgaon (right near Noida/Delhi) · Enterprise FinTech GCC',
    bestFitRoles: ['em', 'architect', 'ai-lead'],
    yourUnfairAdvantage:
      'Near-exact domain match: US banking payments, Plaid/Socure fraud controls, multi-cloud governance, and executive-ready U.S. stakeholder presence.',
    watchOutFor:
      'Heavy scrutiny on regulatory compliance, PII boundaries in GenAI, auditability, and long-horizon vendor/stakeholder governance.',
    loopStages: [
      'Architecture & FinTech Domain Screen',
      'AI/Cloud Modernization & Risk Architecture',
      'VP/Director Leadership & Delivery Governance',
    ],
    samplePrompt:
      'How do you deploy LLM-assisted incident triage or customer support inside a regulated US bank without exposing PII or risking unverified actions?',
  },
  {
    id: 'comp-databricks-servicenow',
    company: 'Databricks / ServiceNow / Snowflake Ecosystem',
    tier: 'AI & Cloud GCC',
    locationContext: 'Bangalore / Hyderabad / NCR · Data + Enterprise Agentic AI',
    bestFitRoles: ['ai-lead', 'architect', 'em'],
    yourUnfairAdvantage:
      'You already built a 26-tool FastMCP Server on Databricks Apps + Okta + Snowflake Data Serve + 90+ OAuth connectors + Claude Certified Architect.',
    watchOutFor:
      'Expect deep probing on lakehouse governance, enterprise MCP authorization (OAuth/Okta token delegation), and separating POC demos from multi-tenant SLAs.',
    loopStages: [
      'Platform & Data Architecture Round',
      'Agentic / MCP & RAG Reliability Deep-Dive',
      'Cross-Functional Leadership & Customer Advisory',
    ],
    samplePrompt:
      'Walk through your 26-tool FastMCP server on Databricks Apps: how would you enforce per-user Okta RBAC across 5 downstream APIs in multi-tenant production?',
  },
  {
    id: 'comp-sarvam-ai',
    company: 'High-Velocity AI Product Startups (Sarvam / Krutrim / Global AI-Native)',
    tier: 'AI & Cloud GCC',
    locationContext: 'Bangalore / Remote · Fast-paced Agentic Builders',
    bestFitRoles: ['ai-lead', 'tech-lead'],
    yourUnfairAdvantage:
      'Proven shipping velocity (32 GitHub repos, OpsPilot, J.A.R.V.I.S., Groq streaming RAG) paired with mature 10-year production reliability instincts.',
    watchOutFor:
      'Must actively shatter the "slow consultancy manager" stereotype: lead with shipping speed, prototype rigor, token economics, and high-agency execution.',
    loopStages: [
      'Hands-On AI Architecture & Eval Design',
      'Live Technical Build / Code & Latency Critique',
      'Founder / Head of Engineering Velocity & Culture Fit',
    ],
    samplePrompt:
      'Design a voice-and-RAG customer workflow platform using fast open-weight inference + fallback routing with sub-500ms first audio/token latency.',
  },
];
