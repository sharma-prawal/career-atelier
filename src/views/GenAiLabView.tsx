import { Atom, BookOpen, CheckCircle, Sparkle, WarningCircle } from '@phosphor-icons/react';
import { useMemo, useState } from 'react';
import { FlipCard } from '../components/FlipCard';
import { FundamentalsSheet } from '../components/FundamentalsSheet';
import { InlineCodeText } from '../components/InlineCodeText';
import { FUNDAMENTAL_TOPICS } from '../data/fundamentals';
import { STACK_BUG_QUIZZES, TECH_FLASHCARDS } from '../data/techDeepDives';
import type { RehearsalLaunchIntent } from '../services/storage';

interface GenAiLabViewProps {
  masteredCardIds: string[];
  solvedQuizIds: string[];
  refreshedFundamentalIds: string[];
  onToggleFundamental: (id: string) => void;
  onToggleMastered: (id: string) => void;
  onSolveQuiz: (id: string) => void;
  onLaunchRehearsal: (intent: Omit<RehearsalLaunchIntent, 'nonce'>) => void;
}

export function GenAiLabView({
  masteredCardIds,
  solvedQuizIds,
  refreshedFundamentalIds,
  onToggleFundamental,
  onToggleMastered,
  onSolveQuiz,
  onLaunchRehearsal,
}: GenAiLabViewProps) {
  const [modeTab, setModeTab] = useState<'lab' | 'fundamentals'>('lab');
  const [selectedAiCategory, setSelectedAiCategory] = useState<string>('All');
  const aiCards = useMemo(() => TECH_FLASHCARDS.filter((c) => c.track === 'genai'), []);
  const aiCategories = useMemo(
    () => ['All', ...Array.from(new Set(aiCards.map((c) => c.category)))],
    [aiCards],
  );
  const filteredAiCards = useMemo(
    () =>
      selectedAiCategory === 'All'
        ? aiCards
        : aiCards.filter((c) => c.category === selectedAiCategory),
    [aiCards, selectedAiCategory],
  );
  const aiQuizzes = useMemo(() => STACK_BUG_QUIZZES.filter((q) => q.track === 'genai'), []);
  const aiFundamentals = useMemo(
    () => FUNDAMENTAL_TOPICS.filter((t) => t.pillar === 'genai'),
    [],
  );

  // Interactive RAG + Inference Simulator state
  const [chunkTokens, setChunkTokens] = useState(400);
  const [topK, setTopK] = useState(6);
  const [useReranker, setUseReranker] = useState(true);
  const [cacheHitPct, setCacheHitPct] = useState(30);
  const [dailyQueries, setDailyQueries] = useState(50000);
  const [modelTier, setModelTier] = useState<'fast-20b' | '70b' | 'frontier'>('fast-20b');

  // Quiz selections
  const [quizChoice, setQuizChoice] = useState<Record<string, number>>({});

  const simMetrics = useMemo(() => {
    const systemAndQueryTokens = 650;
    const contextTokens = chunkTokens * topK;
    const totalInputTokens = systemAndQueryTokens + contextTokens;
    const outputTokens = 280;

    const embedMs = 28;
    const retrievalMs = 45 + topK * 4;
    const rerankMs = useReranker ? 95 : 0;
    const prefillBase = modelTier === 'fast-20b' ? 140 : modelTier === '70b' ? 320 : 620;
    const prefillMs = Math.round(prefillBase + totalInputTokens * 0.035);
    const ttftUncachedMs = Math.round(embedMs + retrievalMs + rerankMs + prefillMs);
    const cacheLatencyMs = 32;
    const blendedP50Ms = Math.round(
      (cacheHitPct / 100) * cacheLatencyMs + (1 - cacheHitPct / 100) * ttftUncachedMs,
    );

    // Blended token pricing per 1M tokens (illustrative planning estimate)
    const ratePer1MIn = modelTier === 'fast-20b' ? 0.1 : modelTier === '70b' ? 0.6 : 3.0;
    const ratePer1MOut = modelTier === 'fast-20b' ? 0.25 : modelTier === '70b' ? 0.9 : 15.0;

    const billableQueries = dailyQueries * (1 - cacheHitPct / 100) * 30;
    const monthlyInputCost = (billableQueries * totalInputTokens * ratePer1MIn) / 1_000_000;
    const monthlyOutputCost = (billableQueries * outputTokens * ratePer1MOut) / 1_000_000;
    const monthlyCost = Math.round(monthlyInputCost + monthlyOutputCost);

    return {
      totalInputTokens,
      ttftUncachedMs,
      blendedP50Ms,
      monthlyCost,
      embedMs,
      retrievalMs,
      rerankMs,
      prefillMs,
    };
  }, [chunkTokens, topK, useReranker, cacheHitPct, dailyQueries, modelTier]);

  const masteredCount = aiCards.filter((c) => masteredCardIds.includes(c.id)).length;

  return (
    <div className="space-y-8">
      {/* Editorial Section Intro */}
      <div className="border-b border-[var(--line-hairline)] pb-5 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <div className="font-mono-data text-[11.5px] text-[var(--accent-cobalt)] font-semibold">
            GenAI, RAG, MCP & Applied ML · {masteredCount}/{aiCards.length} concepts mastered
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[var(--ink-primary)]">
            Move Beyond Demos Into Production AI Systems
          </h1>
          <p className="text-[14.5px] text-[var(--ink-secondary)] max-w-[68ch]">
            Connect your real builds (Claude Certified Architect, OpsPilot LangGraph, 26-tool FastMCP, XGBoost Datastream Intelligence, and Groq RAG) directly to Tier-1 production questions on evals, KV-cache latency, MCP security, and unit economics.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <div className="flex gap-1 border border-[var(--line-hairline)] rounded-[5px] p-1 bg-[var(--bg-recess)]">
            <button
              type="button"
              onClick={() => setModeTab('lab')}
              className={`btn-tactile px-3 py-1.5 rounded-[4px] text-[12.5px] font-medium inline-flex items-center gap-1.5 cursor-pointer ${
                modeTab === 'lab'
                  ? 'bg-[var(--bg-folio)] text-[var(--accent-cobalt)] border border-[var(--line-hairline)]'
                  : 'text-[var(--ink-secondary)]'
              }`}
            >
              <Atom size={15} weight={modeTab === 'lab' ? 'fill' : 'regular'} />
              <span>Simulator & Prod Lab</span>
            </button>
            <button
              type="button"
              onClick={() => setModeTab('fundamentals')}
              className={`btn-tactile px-3 py-1.5 rounded-[4px] text-[12.5px] font-medium inline-flex items-center gap-1.5 cursor-pointer ${
                modeTab === 'fundamentals'
                  ? 'bg-[var(--bg-folio)] text-[var(--accent-cobalt)] border border-[var(--line-hairline)]'
                  : 'text-[var(--ink-secondary)]'
              }`}
            >
              <BookOpen size={15} weight={modeTab === 'fundamentals' ? 'fill' : 'regular'} />
              <span>AI & ML Basics ({aiFundamentals.length})</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() =>
              onLaunchRehearsal({
                persona: 'ai-panelist',
                topic: 'GenAI & MCP Production Architecture Loop',
                initialDraft:
                  'Test me like a Staff AI Lead interviewing me on OpsPilot AI, my 26-tool FastMCP Server, and why I picked XGBoost for Datastream risk.',
                contextNote:
                  'Probe RAG evals, pgvector HNSW vs hybrid BM25, MCP prompt injection safety, and token economics.',
                openDrawerOnly: true,
              })
            }
            className="btn-tactile px-4 py-2 rounded-[5px] text-[13px] font-medium bg-[var(--accent-cobalt)] text-white hover:bg-[var(--accent-cobalt-bright)] inline-flex items-center gap-2 shrink-0 cursor-pointer"
          >
            <Sparkle size={15} weight="fill" />
            <span>Run AI Lead Probe</span>
          </button>
        </div>
      </div>

      {modeTab === 'fundamentals' ? (
        <FundamentalsSheet
          title="LLM Mechanics, Vector Math & ML Fundamentals"
          subtitle="Tight definitions for tokenization, attention, sampling parameters, similarity metrics, Precision/Recall/AUC-ROC, and Bias-Variance."
          topics={aiFundamentals}
          refreshedIds={refreshedFundamentalIds}
          onToggleRefreshed={onToggleFundamental}
          defaultPersona="ai-panelist"
          onLaunchRehearsal={onLaunchRehearsal}
        />
      ) : (
        <>

      {/* Interactive RAG & Inference Economics Simulator */}
      <section className="folio-surface p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--line-hairline)] pb-3">
          <div>
            <h2 className="font-display text-xl font-semibold text-[var(--ink-primary)] flex items-center gap-2">
              <Atom size={20} className="text-[var(--accent-cobalt)]" weight="fill" />
              <span>Interactive RAG Latency & FinOps Simulator</span>
            </h2>
            <p className="text-[13px] text-[var(--ink-secondary)] mt-0.5">
              Slide retrieval and routing knobs to build intuition for whiteboard AI system design trade-offs (illustrative planning model).
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block space-y-1.5">
              <div className="flex justify-between text-[12.5px] font-medium">
                <span>Chunk Size (tokens)</span>
                <span className="font-mono-data text-[var(--accent-cobalt)]">{chunkTokens}</span>
              </div>
              <input
                type="range"
                min={150}
                max={1200}
                step={50}
                value={chunkTokens}
                onChange={(e) => setChunkTokens(Number(e.target.value))}
                className="w-full accent-[var(--accent-cobalt)]"
              />
            </label>

            <label className="block space-y-1.5">
              <div className="flex justify-between text-[12.5px] font-medium">
                <span>Top-K Chunks Injected</span>
                <span className="font-mono-data text-[var(--accent-cobalt)]">{topK}</span>
              </div>
              <input
                type="range"
                min={2}
                max={20}
                step={1}
                value={topK}
                onChange={(e) => setTopK(Number(e.target.value))}
                className="w-full accent-[var(--accent-cobalt)]"
              />
            </label>

            <label className="block space-y-1.5">
              <div className="flex justify-between text-[12.5px] font-medium">
                <span>Semantic Cache Hit Rate</span>
                <span className="font-mono-data text-[var(--accent-cobalt)]">{cacheHitPct}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={75}
                step={5}
                value={cacheHitPct}
                onChange={(e) => setCacheHitPct(Number(e.target.value))}
                className="w-full accent-[var(--accent-cobalt)]"
              />
            </label>

            <label className="block space-y-1.5">
              <div className="flex justify-between text-[12.5px] font-medium">
                <span>Daily Queries</span>
                <span className="font-mono-data text-[var(--accent-cobalt)]">
                  {dailyQueries.toLocaleString()}
                </span>
              </div>
              <input
                type="range"
                min={5000}
                max={300000}
                step={5000}
                value={dailyQueries}
                onChange={(e) => setDailyQueries(Number(e.target.value))}
                className="w-full accent-[var(--accent-cobalt)]"
              />
            </label>

            <div className="sm:col-span-2 flex flex-wrap items-center justify-between gap-3 pt-1">
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    { id: 'fast-20b', label: 'Fast 20B (Groq LPU)' },
                    { id: '70b', label: 'Mid 70B Tier' },
                    { id: 'frontier', label: 'Frontier Reasoning' },
                  ] as const
                ).map((tier) => (
                  <button
                    key={tier.id}
                    type="button"
                    onClick={() => setModelTier(tier.id)}
                    className={`btn-tactile px-3 py-1 rounded-[4px] text-[12px] font-medium border cursor-pointer ${
                      modelTier === tier.id
                        ? 'bg-[var(--bg-ink)] text-[var(--ink-on-dark)] border-[var(--bg-ink)]'
                        : 'bg-[var(--bg-desk)] border-[var(--line-hairline)] text-[var(--ink-secondary)]'
                    }`}
                  >
                    {tier.label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setUseReranker((v) => !v)}
                className={`btn-tactile px-3 py-1 rounded-[4px] text-[12px] font-medium border cursor-pointer ${
                  useReranker
                    ? 'bg-[var(--accent-cobalt-soft)] border-[var(--accent-cobalt)]/35 text-[var(--accent-cobalt)]'
                    : 'bg-[var(--bg-desk)] border-[var(--line-hairline)] text-[var(--ink-secondary)]'
                }`}
              >
                Cross-Encoder Reranker: {useReranker ? 'ON (+95ms)' : 'OFF'}
              </button>
            </div>
          </div>

          {/* Live Readout Block + Animated TTFT Stage Waterfall */}
          <div className="lg:col-span-5 p-5 rounded-[6px] bg-[var(--bg-ink)] text-[var(--ink-on-dark)] space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <div className="text-[11px] font-mono-data text-stone-400">Context / Prompt</div>
                <div className="font-mono-data text-2xl font-semibold mt-0.5 tabular-nums">
                  {simMetrics.totalInputTokens.toLocaleString()} tok
                </div>
              </div>
              <div>
                <div className="text-[11px] font-mono-data text-stone-400">Uncached TTFT</div>
                <div className="font-mono-data text-2xl font-semibold mt-0.5 tabular-nums">
                  {simMetrics.ttftUncachedMs} ms
                </div>
              </div>
              <div>
                <div className="text-[11px] font-mono-data text-stone-400">Blended P50 TTFT</div>
                <div className="font-mono-data text-2xl font-semibold text-emerald-300 mt-0.5 tabular-nums">
                  {simMetrics.blendedP50Ms} ms
                </div>
              </div>
              <div>
                <div className="text-[11px] font-mono-data text-stone-400">Est. Monthly Spend</div>
                <div className="font-mono-data text-2xl font-semibold text-amber-300 mt-0.5 tabular-nums">
                  ${simMetrics.monthlyCost.toLocaleString()}/mo
                </div>
              </div>
            </div>

            {/* Proportional Uncached Latency Stage Bar */}
            <div className="pt-3 border-t border-white/10 space-y-1.5">
              <div className="flex justify-between text-[10.5px] font-mono-data text-stone-400">
                <span>TTFT Breakdown (Uncached)</span>
                <span>{simMetrics.ttftUncachedMs} ms total</span>
              </div>
              <div className="h-2.5 w-full rounded-[3px] overflow-hidden flex bg-white/10">
                <div
                  style={{ width: `${(simMetrics.embedMs / simMetrics.ttftUncachedMs) * 100}%` }}
                  title={`Embed ${simMetrics.embedMs}ms`}
                  className="bg-sky-400 transition-all duration-200"
                />
                <div
                  style={{ width: `${(simMetrics.retrievalMs / simMetrics.ttftUncachedMs) * 100}%` }}
                  title={`Vector Search ${simMetrics.retrievalMs}ms`}
                  className="bg-teal-400 transition-all duration-200"
                />
                {simMetrics.rerankMs > 0 && (
                  <div
                    style={{ width: `${(simMetrics.rerankMs / simMetrics.ttftUncachedMs) * 100}%` }}
                    title={`Cross-Encoder Rerank ${simMetrics.rerankMs}ms`}
                    className="bg-amber-400 transition-all duration-200"
                  />
                )}
                <div
                  style={{ width: `${(simMetrics.prefillMs / simMetrics.ttftUncachedMs) * 100}%` }}
                  title={`LLM Prefill ${simMetrics.prefillMs}ms`}
                  className="bg-indigo-400 transition-all duration-200"
                />
              </div>
              <div className="flex flex-wrap gap-x-3 gap-y-1 text-[10.5px] font-mono-data text-stone-300">
                <span className="inline-flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-sky-400" />
                  Embed {simMetrics.embedMs}ms
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-teal-400" />
                  Vector {simMetrics.retrievalMs}ms
                </span>
                {simMetrics.rerankMs > 0 && (
                  <span className="inline-flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-amber-400" />
                    Rerank {simMetrics.rerankMs}ms
                  </span>
                )}
                <span className="inline-flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-indigo-400" />
                  Prefill {simMetrics.prefillMs}ms
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3D Flip Flashcards Grid with Category Filters */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl font-semibold text-[var(--ink-primary)]">
              Core GenAI, RAG, MCP & ML Concept Deck
            </h2>
            <p className="text-[12px] font-mono-data text-[var(--ink-muted)] mt-0.5">
              Click any card face to flip and check your production depth
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {aiCategories.map((cat) => {
              const active = selectedAiCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedAiCategory(cat)}
                  className={`btn-tactile px-2.5 py-1 rounded-[4px] text-[11.5px] font-medium border cursor-pointer ${
                    active
                      ? 'bg-[var(--bg-ink)] border-[var(--bg-ink)] text-[var(--ink-on-dark)]'
                      : 'bg-[var(--bg-folio)] border-[var(--line-hairline)] text-[var(--ink-secondary)]'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filteredAiCards.map((card) => (
            <FlipCard
              key={card.id}
              card={card}
              isMastered={masteredCardIds.includes(card.id)}
              onToggleMastered={() => onToggleMastered(card.id)}
              onGrillWithGroq={() =>
                onLaunchRehearsal({
                  persona: 'ai-panelist',
                  topic: card.category,
                  initialDraft: `Ask me to explain: "${card.question}" and probe me with follow-ups like "${card.interviewerFollowUp}".`,
                  contextNote: `Reference anchor: ${card.anchorProject}. Core technical points: ${card.coreAnswer}`,
                  openDrawerOnly: true,
                })
              }
            />
          ))}
        </div>
      </section>

      {/* Production AI Bug Diagnostics */}
      <section className="space-y-4">
        <h2 className="font-display text-2xl font-semibold text-[var(--ink-primary)]">
          Spot the Production RAG & MCP Security Flaw
        </h2>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {aiQuizzes.map((quiz) => {
            const chosen = quizChoice[quiz.id];
            const isCorrect = chosen === quiz.correctIndex;
            const solved = solvedQuizIds.includes(quiz.id);

            return (
              <div key={quiz.id} className="folio-surface p-5 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono-data text-[11px] font-semibold text-[var(--accent-cobalt)]">
                    {quiz.category}
                  </span>
                  {solved && (
                    <span className="text-[11.5px] font-medium text-[var(--state-verified)] inline-flex items-center gap-1">
                      <CheckCircle size={14} weight="fill" />
                      <span>Cleared</span>
                    </span>
                  )}
                </div>

                <h3 className="font-display text-[17px] font-semibold text-[var(--ink-primary)]">
                  {quiz.title}
                </h3>

                <pre className="p-3.5 rounded-[5px] bg-[var(--bg-ink)] text-[#f3f0e8] font-mono-data text-[12px] overflow-x-auto m-0">
                  <code>{quiz.snippet}</code>
                </pre>

                <p className="text-[13.5px] font-medium text-[var(--ink-primary)]">
                  <InlineCodeText text={quiz.question} />
                </p>

                <div className="space-y-2">
                  {quiz.options.map((opt, idx) => {
                    const selected = chosen === idx;
                    const highlightCorrect = chosen !== undefined && idx === quiz.correctIndex;
                    const highlightWrong = selected && idx !== quiz.correctIndex;

                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => {
                          setQuizChoice((prev) => ({ ...prev, [quiz.id]: idx }));
                          if (idx === quiz.correctIndex) {
                            onSolveQuiz(quiz.id);
                          }
                        }}
                        className={`btn-tactile w-full text-left p-3 rounded-[5px] border text-[13px] cursor-pointer transition-colors ${
                          highlightCorrect
                            ? 'bg-[var(--state-verified-soft)] border-[var(--state-verified)] text-[var(--ink-primary)]'
                            : highlightWrong
                              ? 'bg-[var(--state-alert-soft)] border-[var(--state-alert)] text-[var(--ink-primary)]'
                              : 'bg-[var(--bg-desk)] border-[var(--line-hairline)] hover:border-[var(--line-strong)]'
                        }`}
                      >
                        <InlineCodeText text={opt} />
                      </button>
                    );
                  })}
                </div>

                {chosen !== undefined && (
                  <div
                    className={`p-3 rounded-[5px] text-[12.5px] border flex items-start gap-2 ${
                      isCorrect
                        ? 'bg-[var(--state-verified-soft)] border-[var(--state-verified)]/30 text-[var(--ink-primary)]'
                        : 'bg-[var(--state-stretch-soft)] border-[var(--state-stretch)]/30 text-[var(--ink-primary)]'
                    }`}
                  >
                    {isCorrect ? (
                      <CheckCircle size={16} weight="fill" className="text-[var(--state-verified)] shrink-0 mt-0.5" />
                    ) : (
                      <WarningCircle size={16} weight="fill" className="text-[var(--state-stretch)] shrink-0 mt-0.5" />
                    )}
                    <span>
                      <InlineCodeText text={quiz.explanation} />
                    </span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
        </>
      )}
    </div>
  );
}
