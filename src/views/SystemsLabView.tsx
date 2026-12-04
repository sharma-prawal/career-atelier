import {
  BookOpen,
  CheckCircle,
  Code,
  Eye,
  EyeSlash,
  Gauge,
  Graph,
  Sparkle,
} from '@phosphor-icons/react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useEffect, useMemo, useState } from 'react';
import { BlueprintCanvas } from '../components/BlueprintCanvas';
import { FundamentalsSheet } from '../components/FundamentalsSheet';
import { ARCHITECTURE_BLUEPRINTS, PRACTICAL_CHALLENGES } from '../data/blueprints';
import { FUNDAMENTAL_TOPICS } from '../data/fundamentals';
import type { RehearsalLaunchIntent } from '../services/storage';
import type { TargetRole } from '../types/studio';

interface SystemsLabViewProps {
  activeRole: TargetRole;
  selectedBlueprintId: string;
  onSelectBlueprint: (id: string) => void;
  reviewedChallengeIds: string[];
  challengeNotes: Record<string, string>;
  refreshedFundamentalIds: string[];
  onToggleFundamental: (id: string) => void;
  onSaveChallengeNote: (id: string, note: string, markReviewed?: boolean) => void;
  onLaunchRehearsal: (intent: Omit<RehearsalLaunchIntent, 'nonce'>) => void;
}

export function SystemsLabView({
  activeRole,
  selectedBlueprintId,
  onSelectBlueprint,
  reviewedChallengeIds,
  challengeNotes,
  refreshedFundamentalIds,
  onToggleFundamental,
  onSaveChallengeNote,
  onLaunchRehearsal,
}: SystemsLabViewProps) {
  const shouldReduceMotion = useReducedMotion();
  const [subTab, setSubTab] = useState<'blueprints' | 'estimator' | 'practical' | 'fundamentals'>(
    'blueprints',
  );
  const sysFundamentals = useMemo(
    () => FUNDAMENTAL_TOPICS.filter((t) => t.pillar === 'systems'),
    [],
  );
  const [stressMode, setStressMode] = useState(false);

  // Back-of-the-Envelope Estimator knobs
  const [dailyEventsM, setDailyEventsM] = useState(50); // millions/day
  const [peakMultiplier, setPeakMultiplier] = useState(4);
  const [payloadKb, setPayloadKb] = useState(2);
  const [replication, setReplication] = useState(3);
  const [cachePct, setCachePct] = useState(20);

  const activeBlueprint =
    ARCHITECTURE_BLUEPRINTS.find((bp) => bp.id === selectedBlueprintId) ??
    ARCHITECTURE_BLUEPRINTS[0];

  const [selectedNodeId, setSelectedNodeId] = useState(activeBlueprint.nodes[0].id);
  const [selectedChallengeId, setSelectedChallengeId] = useState(PRACTICAL_CHALLENGES[0].id);
  const [revealedRubricIds, setRevealedRubricIds] = useState<string[]>([]);

  useEffect(() => {
    setSelectedNodeId(activeBlueprint.nodes[0].id);
  }, [activeBlueprint]);

  const capacityStats = useMemo(() => {
    const totalEvents = dailyEventsM * 1_000_000;
    const avgQps = Math.round(totalEvents / 86400);
    const peakQps = avgQps * peakMultiplier;
    const dailyRawGb = Math.round((totalEvents * payloadKb) / (1024 * 1024));
    const yearlyStorageTb = Math.round(((dailyRawGb * 365 * replication) / 1024) * 10) / 10;
    const ingressMbps = Math.round(((peakQps * payloadKb * 8) / 1024) * 10) / 10;
    const hotCacheGb = Math.max(1, Math.round((dailyRawGb * (cachePct / 100) * 10)) / 10);
    return { avgQps, peakQps, dailyRawGb, yearlyStorageTb, ingressMbps, hotCacheGb };
  }, [dailyEventsM, peakMultiplier, payloadKb, replication, cachePct]);

  const activeChallenge =
    PRACTICAL_CHALLENGES.find((c) => c.id === selectedChallengeId) ?? PRACTICAL_CHALLENGES[0];
  const isRubricRevealed = revealedRubricIds.includes(activeChallenge.id);
  const isReviewed = reviewedChallengeIds.includes(activeChallenge.id);
  const currentDraft = challengeNotes[activeChallenge.id] ?? '';

  const toggleRevealRubric = (id: string) => {
    setRevealedRubricIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  return (
    <div className="space-y-5">
      <div className="border-b border-[var(--line-hairline)] pb-4 flex flex-col lg:flex-row lg:items-end justify-between gap-3">
        <div className="space-y-1">
          <div className="font-mono-data text-[11.5px] text-[var(--accent-cobalt)] font-semibold">
            System Design & Architecture Studio
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[var(--ink-primary)]">
            Whiteboard Topologies, Capacity Math & PR Audits
          </h1>
          <p className="text-[13.5px] text-[var(--ink-secondary)] max-w-[68ch]">
            Step live request packets through your production architectures, toggle 10x stress bursts, and test capacity math.
          </p>
        </div>

        <div className="flex flex-wrap lg:flex-nowrap gap-1 border border-[var(--line-hairline)] rounded-[5px] p-1 bg-[var(--bg-recess)] shrink-0">
          {(
            [
              { id: 'blueprints', label: `Blueprints (${ARCHITECTURE_BLUEPRINTS.length})`, icon: Graph },
              { id: 'estimator', label: 'Capacity Math', icon: Gauge },
              { id: 'practical', label: `PR Audits (${PRACTICAL_CHALLENGES.length})`, icon: Code },
              { id: 'fundamentals', label: `Fundamentals (${sysFundamentals.length})`, icon: BookOpen },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = subTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSubTab(tab.id)}
                className={`btn-tactile px-2.5 py-1.5 rounded-[4px] text-[12px] font-medium flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-[var(--bg-folio)] text-[var(--accent-cobalt)] border border-[var(--line-hairline)]'
                    : 'text-[var(--ink-secondary)]'
                }`}
              >
                <Icon size={14} weight={active ? 'fill' : 'regular'} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {subTab === 'blueprints' && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {ARCHITECTURE_BLUEPRINTS.map((bp) => {
              const selected = bp.id === activeBlueprint.id;
              const matchesActiveRole = bp.roles.includes(activeRole);
              return (
                <button
                  key={bp.id}
                  type="button"
                  onClick={() => onSelectBlueprint(bp.id)}
                  className={`btn-tactile text-left px-3 py-2 rounded-[5px] border cursor-pointer transition-colors inline-flex items-center gap-2 ${
                    selected
                      ? 'bg-[var(--accent-cobalt-soft)] border-[var(--accent-cobalt)] text-[var(--ink-primary)]'
                      : 'bg-[var(--bg-folio)] border-[var(--line-hairline)] text-[var(--ink-secondary)] hover:border-[var(--line-strong)]'
                  }`}
                >
                  <span className="font-display text-[13px] font-semibold text-[var(--ink-primary)]">
                    {bp.title}
                  </span>
                  {matchesActiveRole && (
                    <span className="w-1.5 h-1.5 rounded-full bg-[var(--state-verified)] shrink-0" title="Strong Track Fit" />
                  )}
                </button>
              );
            })}
          </div>

          <BlueprintCanvas
            blueprint={activeBlueprint}
            selectedNodeId={selectedNodeId}
            onSelectNode={setSelectedNodeId}
            stressMode={stressMode}
            onToggleStress={() => setStressMode((prev) => !prev)}
          />

          <div className="folio-surface p-5 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-5">
            <div className="space-y-2.5 flex-1">
              <h3 className="font-display text-[16px] font-semibold text-[var(--ink-primary)]">
                Key Architectural Trade-Offs to Defend
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {activeBlueprint.tradeOffs.map((t) => (
                  <div key={t.choice} className="folio-recess p-3.5 text-[13px] space-y-1">
                    <div className="font-semibold text-[var(--ink-primary)]">Chose: {t.choice}</div>
                    <div className="text-[12px] text-[var(--ink-muted)]">Over: {t.alternative}</div>
                    <p className="text-[var(--ink-secondary)] pt-0.5">{t.whyChosen}</p>
                  </div>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={() =>
                onLaunchRehearsal({
                  persona:
                    activeBlueprint.id === 'bp-enterprise-rag-mcp' ||
                    activeBlueprint.id === 'bp-llm-gateway'
                      ? 'ai-panelist'
                      : 'principal-architect',
                  topic: activeBlueprint.title,
                  initialDraft: `Probe my architectural design for "${activeBlueprint.title}" (${activeBlueprint.scaleBaseline}). Start with a tough scaling or failure-mode question.`,
                  contextNote: `Blueprint: ${activeBlueprint.title}. Stress scenario: ${activeBlueprint.stressScenarioTitle}.`,
                  openDrawerOnly: true,
                })
              }
              className="btn-tactile px-4 py-2.5 rounded-[5px] text-[13px] font-medium bg-[var(--accent-cobalt)] text-white hover:bg-[var(--accent-cobalt-bright)] inline-flex items-center gap-2 shrink-0 cursor-pointer"
            >
              <Sparkle size={15} weight="fill" />
              <span>Defend Design With Groq</span>
            </button>
          </div>
        </div>
      )}

      {subTab === 'estimator' && (
        <div className="folio-surface p-6 space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl font-semibold text-[var(--ink-primary)]">
                Back-of-the-Envelope Scale & Capacity Sandbox
              </h2>
              <p className="text-[13.5px] text-[var(--ink-secondary)] mt-1 max-w-[65ch]">
                Interview rule of thumb: <code className="font-mono-data">86,400 sec/day ≈ 100K</code>, <code className="font-mono-data">1M/day ≈ 12 QPS avg</code>. Load a real preset or drag knobs below.
              </p>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { label: '160K ACH Banking', events: 1, mult: 12, kb: 4, rep: 3, cache: 25 },
                  { label: '90-Connector Refinery', events: 35, mult: 4, kb: 6, rep: 3, cache: 15 },
                  { label: 'Global High-Scale', events: 400, mult: 5, kb: 2, rep: 3, cache: 20 },
                ] as const
              ).map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => {
                    setDailyEventsM(preset.events);
                    setPeakMultiplier(preset.mult);
                    setPayloadKb(preset.kb);
                    setReplication(preset.rep);
                    setCachePct(preset.cache);
                  }}
                  className="btn-tactile px-2.5 py-1 rounded-[4px] text-[11.5px] font-medium border border-[var(--line-hairline)] bg-[var(--bg-desk)] text-[var(--ink-secondary)] hover:border-[var(--accent-cobalt)] hover:text-[var(--accent-cobalt)] cursor-pointer"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-7 space-y-4">
              <label className="block space-y-1.5">
                <div className="flex justify-between text-[13px] font-medium">
                  <span>Daily Events / Transactions (Millions)</span>
                  <span className="font-mono-data text-[var(--accent-cobalt)]">{dailyEventsM}M / day</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={500}
                  step={1}
                  value={dailyEventsM}
                  onChange={(e) => setDailyEventsM(Number(e.target.value))}
                  className="w-full accent-[var(--accent-cobalt)]"
                />
              </label>

              <label className="block space-y-1.5">
                <div className="flex justify-between text-[13px] font-medium">
                  <span>Burst Peak Multiplier</span>
                  <span className="font-mono-data text-[var(--accent-cobalt)]">{peakMultiplier}x avg</span>
                </div>
                <input
                  type="range"
                  min={2}
                  max={15}
                  step={1}
                  value={peakMultiplier}
                  onChange={(e) => setPeakMultiplier(Number(e.target.value))}
                  className="w-full accent-[var(--accent-cobalt)]"
                />
              </label>

              <label className="block space-y-1.5">
                <div className="flex justify-between text-[13px] font-medium">
                  <span>Average Record Payload (KB)</span>
                  <span className="font-mono-data text-[var(--accent-cobalt)]">{payloadKb} KB</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={64}
                  step={1}
                  value={payloadKb}
                  onChange={(e) => setPayloadKb(Number(e.target.value))}
                  className="w-full accent-[var(--accent-cobalt)]"
                />
              </label>

              <div className="grid grid-cols-2 gap-4">
                <label className="block space-y-1.5">
                  <div className="flex justify-between text-[12.5px] font-medium">
                    <span>Replication Factor</span>
                    <span className="font-mono-data text-[var(--accent-cobalt)]">{replication}x</span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={5}
                    step={1}
                    value={replication}
                    onChange={(e) => setReplication(Number(e.target.value))}
                    className="w-full accent-[var(--accent-cobalt)]"
                  />
                </label>

                <label className="block space-y-1.5">
                  <div className="flex justify-between text-[12.5px] font-medium">
                    <span>Hot Working Set Cache</span>
                    <span className="font-mono-data text-[var(--accent-cobalt)]">{cachePct}%</span>
                  </div>
                  <input
                    type="range"
                    min={5}
                    max={50}
                    step={5}
                    value={cachePct}
                    onChange={(e) => setCachePct(Number(e.target.value))}
                    className="w-full accent-[var(--accent-cobalt)]"
                  />
                </label>
              </div>
            </div>

            <div className="lg:col-span-5 p-6 rounded-[6px] bg-[var(--bg-ink)] text-[var(--ink-on-dark)] grid grid-cols-2 gap-4">
              <div>
                <div className="text-[11px] font-mono-data text-stone-400">Average QPS</div>
                <div className="font-mono-data text-2xl font-semibold mt-0.5 tabular-nums">
                  {capacityStats.avgQps.toLocaleString()}
                </div>
              </div>
              <div>
                <div className="text-[11px] font-mono-data text-stone-400">Peak QPS</div>
                <div className="font-mono-data text-2xl font-semibold text-amber-300 mt-0.5 tabular-nums">
                  {capacityStats.peakQps.toLocaleString()}
                </div>
              </div>
              <div>
                <div className="text-[11px] font-mono-data text-stone-400">Peak Ingress</div>
                <div className="font-mono-data text-2xl font-semibold mt-0.5 tabular-nums">
                  {capacityStats.ingressMbps} Mbps
                </div>
              </div>
              <div>
                <div className="text-[11px] font-mono-data text-stone-400">Daily Raw Write</div>
                <div className="font-mono-data text-2xl font-semibold mt-0.5 tabular-nums">
                  {capacityStats.dailyRawGb.toLocaleString()} GB
                </div>
              </div>
              <div>
                <div className="text-[11px] font-mono-data text-stone-400">1-Year Storage ({replication}x)</div>
                <div className="font-mono-data text-2xl font-semibold text-sky-300 mt-0.5 tabular-nums">
                  {capacityStats.yearlyStorageTb} TB
                </div>
              </div>
              <div>
                <div className="text-[11px] font-mono-data text-stone-400">Hot Redis Footprint</div>
                <div className="font-mono-data text-2xl font-semibold text-emerald-300 mt-0.5 tabular-nums">
                  {capacityStats.hotCacheGb} GB
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {subTab === 'practical' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-4 folio-surface divide-y divide-[var(--line-hairline)]">
            {PRACTICAL_CHALLENGES.map((ch) => {
              const selected = ch.id === activeChallenge.id;
              const done = reviewedChallengeIds.includes(ch.id);
              return (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => setSelectedChallengeId(ch.id)}
                  className={`w-full text-left p-4 cursor-pointer transition-colors ${
                    selected
                      ? 'bg-[var(--accent-cobalt-soft)] border-l-2 border-l-[var(--accent-cobalt)]'
                      : 'hover:bg-[var(--bg-recess)]/50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-[11px] font-mono-data">
                    <span className="text-[var(--accent-cobalt)] font-semibold">{ch.kind}</span>
                    <span className="text-[var(--ink-muted)]">
                      {ch.estimatedMinutes}m {done ? '· Done' : ''}
                    </span>
                  </div>
                  <div className="font-display text-[15px] font-semibold text-[var(--ink-primary)] mt-1 leading-snug">
                    {ch.title}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-8 folio-surface p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <span className="text-[11.5px] font-mono-data text-[var(--ink-muted)]">
                  {activeChallenge.kind} · {activeChallenge.language} · ~{activeChallenge.estimatedMinutes} min
                </span>
                <h2 className="font-display text-xl font-semibold text-[var(--ink-primary)] mt-0.5">
                  {activeChallenge.title}
                </h2>
              </div>

              <button
                type="button"
                onClick={() => onSaveChallengeNote(activeChallenge.id, currentDraft, !isReviewed)}
                className={`btn-tactile px-3 py-1.5 rounded-[5px] text-[12.5px] font-medium border inline-flex items-center gap-1.5 cursor-pointer ${
                  isReviewed
                    ? 'bg-[var(--state-verified-soft)] border-[var(--state-verified)]/30 text-[var(--state-verified)]'
                    : 'bg-[var(--bg-recess)] border-[var(--line-hairline)] text-[var(--ink-secondary)]'
                }`}
              >
                <CheckCircle size={15} weight={isReviewed ? 'fill' : 'regular'} />
                <span>{isReviewed ? 'Completed' : 'Mark Complete'}</span>
              </button>
            </div>

            <p className="text-[14px] text-[var(--ink-secondary)] leading-relaxed">
              {activeChallenge.prompt}
            </p>

            <div className="rounded-[6px] border border-[var(--line-strong)] bg-[var(--bg-ink)] text-[#f3f0e8] p-4 overflow-x-auto">
              <pre className="font-mono-data text-[12.5px] leading-relaxed m-0">
                <code>{activeChallenge.starterCode}</code>
              </pre>
            </div>

            <div>
              <label
                htmlFor="challenge-scratchpad-v2"
                className="block text-[12.5px] font-semibold text-[var(--ink-primary)] mb-1.5"
              >
                Your Review Notes / Architecture Fix
              </label>
              <textarea
                id="challenge-scratchpad-v2"
                rows={4}
                value={currentDraft}
                onChange={(e) => onSaveChallengeNote(activeChallenge.id, e.target.value)}
                placeholder="Write the bugs you spotted, invariant fixes, or design improvements..."
                className="w-full p-3 text-[13px] font-mono-data rounded-[5px] border border-[var(--line-strong)] bg-[var(--bg-folio)] leading-relaxed"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <button
                type="button"
                onClick={() => toggleRevealRubric(activeChallenge.id)}
                className="btn-tactile px-3.5 py-2 rounded-[5px] text-[13px] font-medium border border-[var(--line-strong)] bg-[var(--bg-folio)] text-[var(--ink-primary)] inline-flex items-center gap-1.5 cursor-pointer"
              >
                {isRubricRevealed ? <EyeSlash size={15} /> : <Eye size={15} />}
                <span>
                  {isRubricRevealed ? 'Hide Senior Rubric' : 'Reveal Senior Rubric'}
                </span>
              </button>

              <button
                type="button"
                onClick={() =>
                  onLaunchRehearsal({
                    persona: activeChallenge.id.includes('rag')
                      ? 'ai-panelist'
                      : 'principal-architect',
                    topic: activeChallenge.title,
                    initialDraft: currentDraft.trim()
                      ? `Review my critique for "${activeChallenge.title}":\n\n${currentDraft}`
                      : `Walk me through "${activeChallenge.title}" like an interviewer.`,
                    contextNote: `Hidden issues to probe: ${activeChallenge.hiddenIssues.join(' | ')}`,
                    openDrawerOnly: true,
                  })
                }
                className="btn-tactile px-4 py-2 rounded-[5px] text-[13px] font-medium bg-[var(--accent-cobalt)] text-white inline-flex items-center gap-2 cursor-pointer"
              >
                <Sparkle size={15} weight="fill" />
                <span>Review With Groq</span>
              </button>
            </div>

            <AnimatePresence initial={false}>
              {isRubricRevealed && (
                <motion.div
                  initial={shouldReduceMotion ? false : { opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={shouldReduceMotion ? undefined : { opacity: 0, height: 0 }}
                  transition={{ duration: 0.18, ease: [0.23, 1, 0.32, 1] }}
                  className="overflow-hidden"
                >
                  <div className="p-4 rounded-[5px] bg-[var(--bg-recess)] border border-[var(--line-hairline)] space-y-3">
                    <div>
                      <div className="text-[12.5px] font-semibold text-[var(--state-stretch)] mb-1.5">
                        Issues & Edge Cases to Catch
                      </div>
                      <ul className="space-y-1 text-[13px] text-[var(--ink-primary)] list-disc pl-5">
                        {activeChallenge.hiddenIssues.map((issue) => (
                          <li key={issue}>{issue}</li>
                        ))}
                      </ul>
                    </div>
                    <div className="pt-2 border-t border-[var(--line-hairline)]">
                      <div className="text-[12.5px] font-semibold text-[var(--state-verified)] mb-1.5">
                        Senior Takeaways
                      </div>
                      <ul className="space-y-1 text-[13px] text-[var(--ink-secondary)] list-disc pl-5">
                        {activeChallenge.idealTakeaways.map((takeaway) => (
                          <li key={takeaway}>{takeaway}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      )}

      {subTab === 'fundamentals' && (
        <FundamentalsSheet
          title="Networking, Distributed Systems & Database Theory"
          subtitle="Refresh crisp definitions on TCP/HTTP3, DNS TTL, CAP vs PACELC, Consistent Hashing, Quorum Replication, ACID/Outbox, and SLI/SLO/SLA before whiteboarding."
          topics={sysFundamentals}
          refreshedIds={refreshedFundamentalIds}
          onToggleRefreshed={onToggleFundamental}
          defaultPersona="principal-architect"
          onLaunchRehearsal={onLaunchRehearsal}
        />
      )}
    </div>
  );
}
