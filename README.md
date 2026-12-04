# Career Atelier — 12-Week Interview Rehearsal Studio

> A calm, tactile 1–3 month interview preparation studio tailored for senior engineers and leaders targeting **Engineering Manager**, **Tech Lead / Staff**, **AI Lead**, and **Principal Architect** loops — with a live runnable DSA dojo, interactive system blueprints, GenAI & MERN labs, and a Groq-powered AI buddy.

**Live:** [career-atelier.vercel.app](https://career-atelier.vercel.app)

<p align="center">
  <img src="docs/screenshots/desktop-desk.png" width="48%" alt="Studio Desk with 5-Pillar Readiness Constellation and Verified Production Ledger" />
  <img src="docs/screenshots/desktop-dsa.png" width="48%" alt="DSA Dojo with live in-browser JavaScript test runner" />
</p>

Built to bridge the gap between **10 years of real production delivery** and **live interview-room fluency** — without generic dashboard noise, streak shaming, or 500-problem grind.

## What’s inside

| Room | What it covers |
|---|---|
| **Desk** | 5-Pillar interactive Readiness Constellation SVG, role calibration across EM / Tech Lead / AI Lead / Principal Architect, energy-adaptive daily focus (`15m Light`, `35m Steady`, `55m Deep`), and the 3-Chapter 10-Year Narrative builder |
| **DSA Dojo** | 15 high-ROI patterns from Foundation warmups (*Two Sum*, *Valid Parentheses*, *Binary Search*) through *Merge Intervals*, *Topological Sort*, *O(1) LRU Cache*, *Token Bucket*, *Bounded Async Pool*, and *Core DP* with live in-browser test execution + 8 DSA Fundamentals definitions |
| **System Design** | 6 interactive animated SVG topologies with **10x Stress Mode**, live Back-of-the-Envelope Scale & Capacity Estimator sliders, 5 senior PR/concurrency audits, and 9 Networking & Distributed Systems fundamentals |
| **GenAI & MCP** | Interactive RAG Latency & FinOps simulator (`TTFT`, chunk size, semantic caching, model tier), 8 tactile 3D-flipping concept cards (*Hybrid RAG + RRF*, *RAGAS Evals*, *MCP Security*, *KV-Cache*, *XGBoost vs LLM*), RAG/injection security quizzes, and 7 AI & ML basics |
| **MERN & Cloud** | Interactive *"Predict the Output & Spot Bugs"* labs (Node.js Event Loop, React stale closures, SQL MVCC locks, GraphQL `DataLoader`), 8 deep-internals 3D flashcards, and 9 JS / React / SQL / Web Security basics |
| **Stories & Atlas** | 10 STAR+L story cards with a 90-second Executive Pacing Arc & Whisper voice capture, a 12-week phased roadmap, 10 target company loop dossiers, 6 EM definitions, and JSON progress export/restore |
| **Groq Stage & Coach Drawer** | 4 interviewer/coach personas (*Warm Mentor*, *EM Bar Raiser*, *Principal Architect*, *AI Lead Panelist*) accessible both full-stage and as an instant slide-over **Ask Buddy** drawer from any coding challenge or card, with 5-axis rubric scoring |

## Highlights

- **In-Browser DSA Code Sandbox:** Write JavaScript solutions directly in the browser and execute real unit test suites with per-case pass/fail diffs and timing.
- **Tactile Editorial Aesthetic:** Warm Limestone Travertine (`#EBE7DE`), Carbon Ink (`#141517`), and Klein Ultramarine (`#1539C7`) with self-hosted `Bricolage Grotesque`, `Geist`, and `JetBrains Mono` typography, 3D CSS card flips, and floating studio dock navigation.
- **10-Year Rust Remover Fundamentals:** 39 concise definitions embedded inside every pillar (*Big-O*, *CAP/PACELC*, *Isolation Levels*, *Attention & AUC-ROC*, *Closures/TDZ*, *DORA Metrics*) tracking refreshed topics into the Readiness Constellation.
- **Environment-First Groq Proxy:** Local Vite middleware (`vite.config.ts`) and Vercel Serverless Function ([`api/groq.ts`](api/groq.ts)) read `GROQ_API_KEY` server-side so streaming SSE chat, live model discovery, and `whisper-large-v3-turbo` voice transcription work without CORS issues or exposing secrets.
- **Portable Local Persistence:** All story ratings, DSA drafts, mastered flashcards, refreshed fundamentals, mock scorecards, and roadmap progress persist in `localStorage` with one-click JSON export/restore.

## Built with

React 19 · TypeScript · Vite 8 · Tailwind CSS v4 · Motion · Phosphor Icons · Groq API (`openai/gpt-oss-120b`, `whisper-large-v3-turbo`) · Vercel Serverless Functions

## Run locally

```bash
npm install
npm run dev
```

To typecheck and build for production:

```bash
npm run typecheck
npm run build
```

## Environment variables

- **Vercel (production & preview):** Add `GROQ_API_KEY` (and optionally `GROQ_MODEL`, defaulting to `openai/gpt-oss-120b`) under **Project Settings → Environment Variables**. [`api/groq.ts`](api/groq.ts) proxies `/api/groq/*` server-side so your key stays private.
- **Local Vite dev:** Create `.env.local` (see [`.env.example`](.env.example)) with `GROQ_API_KEY=gsk_...`, or export `GROQ_API_KEY` in your shell before running `npm run dev`. Without a key configured, Groq Buddy runs in offline Preview Mode.

## License

Code is released under the [MIT License](LICENSE).
