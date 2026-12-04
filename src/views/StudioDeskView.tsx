import {
  ArrowRight,
  CheckCircle,
  Compass,
  Lightbulb,
  Quotes,
  Waveform,
} from '@phosphor-icons/react';
import { motion, useReducedMotion } from 'motion/react';
import { useMemo, useState } from 'react';
import { MonographAstrolabePlate } from '../components/AtelierPlates';
import { type ConstellationAxis, ConstellationRadar } from '../components/ConstellationRadar';
import { DSA_PROBLEMS } from '../data/dsaProblems';
import { FUNDAMENTAL_TOPICS } from '../data/fundamentals';
import {
  CAREER_CHAPTERS,
  PRAWAL_IDENTITY,
  ROLE_CALIBRATION,
  TEN_YEAR_TENURE_GUIDE,
} from '../data/prawalProfile';
import { TECH_FLASHCARDS } from '../data/techDeepDives';
import type { RehearsalLaunchIntent } from '../services/storage';
import type { EnergyMode, StudioRoom, StudioState } from '../types/studio';

interface StudioDeskViewProps {
  state: StudioState;
  onSelectRoom: (room: StudioRoom) => void;
  onUpdateNarrative: (patch: Partial<StudioState['narrativeDraft']>) => void;
  onLaunchRehearsal: (intent: Omit<RehearsalLaunchIntent, 'nonce'>) => void;
}

function getTodaySessionPlan(
  energy: EnergyMode,
  state: StudioState,
): Array<{
  title: string;
  duration: string;
  detail: string;
  room: StudioRoom;
  cta: string;
  done: boolean;
}> {
  const unsolvedDsa =
    DSA_PROBLEMS.find((p) => !state.solvedDsaIds.includes(p.id)) ?? DSA_PROBLEMS[0];
  const lowestStory =
    [...state.stories].sort((a, b) => a.confidence - b.confidence)[0] ?? state.stories[0];

  if (energy === 'low-tide') {
    return [
      {
        title: `Speak ‘${lowestStory.title}’ once aloud`,
        duration: '8 min',
        detail: 'Use the Anchor Cues mode without reading script; aim for calm opening metrics.',
        room: 'stories',
        cta: 'Story Vault',
        done: lowestStory.rehearsalCount > 0,
      },
      {
        title: 'Run 1 Fundamentals Recall Sprint',
        duration: '7 min',
        detail: 'Keep stack intuition sharp with rapid recall instead of passive reading.',
        room: state.activeRole === 'ai-lead' ? 'genai' : 'mern',
        cta: state.activeRole === 'ai-lead' ? 'GenAI & MCP' : 'MERN & Cloud',
        done: state.masteredCardIds.length >= 2,
      },
    ];
  }

  if (energy === 'deep') {
    return [
      {
        title: `Solve ‘${unsolvedDsa.title}’ with live tests`,
        duration: '20 min',
        detail: `${unsolvedDsa.pattern} (${unsolvedDsa.timeComplexity}) in the in-browser DSA Dojo.`,
        room: 'dsa',
        cta: 'DSA Dojo',
        done: state.solvedDsaIds.includes(unsolvedDsa.id),
      },
      {
        title: 'Step packet hops & 10x Stress in System Design',
        duration: '15 min',
        detail: 'Walk through bottlenecks, capacity math, and ask Groq to probe you.',
        room: 'systems',
        cta: 'System Design',
        done: state.reviewedChallengeIds.length >= 1,
      },
      {
        title: `Scored Groq Mock Loop (${ROLE_CALIBRATION[state.activeRole].shortTitle})`,
        duration: '20 min',
        detail: 'Run a voice or written Bar Raiser exchange and save a 5-axis rubric score.',
        room: 'rehearsal',
        cta: 'Groq Stage',
        done: state.evaluations.length > 0,
      },
    ];
  }

  return [
    {
      title: `Solve ‘${unsolvedDsa.title}’`,
      duration: '15 min',
      detail: `Pass all unit assertions for this ${unsolvedDsa.pattern} pattern.`,
      room: 'dsa',
      cta: 'DSA Dojo',
      done: state.solvedDsaIds.includes(unsolvedDsa.id),
    },
    {
      title:
        state.activeRole === 'ai-lead'
          ? 'Tune RAG Latency Waterfall + 2 AI cards'
          : 'Clear Event Loop Stepper + 2 Stack Cards',
      duration: '10 min',
      detail: 'Keep Node.js, React, SQL, and RAG production intuition sharp.',
      room: state.activeRole === 'ai-lead' ? 'genai' : 'mern',
      cta: state.activeRole === 'ai-lead' ? 'GenAI & MCP' : 'MERN & Cloud',
      done: state.solvedQuizIds.length >= 1 && state.masteredCardIds.length >= 2,
    },
    {
      title: `Tighten ‘${lowestStory.title}’`,
      duration: '10 min',
      detail: 'Practice Anchor Cues mode and deliver your personal call inside 20 seconds.',
      room: 'stories',
      cta: 'Story Vault',
      done: lowestStory.rehearsalCount > 0,
    },
  ];
}

const ROLE_TARGETS: Record<
  StudioState['activeRole'],
  { dsa: number; systems: number; genai: number; mern: number; stories: number }
> = {
  em: { dsa: 72, systems: 86, genai: 76, mern: 82, stories: 95 },
  'tech-lead': { dsa: 88, systems: 92, genai: 80, mern: 92, stories: 85 },
  'ai-lead': { dsa: 78, systems: 88, genai: 96, mern: 82, stories: 86 },
  architect: { dsa: 80, systems: 96, genai: 86, mern: 90, stories: 88 },
};

export function StudioDeskView({
  state,
  onSelectRoom,
  onUpdateNarrative,
  onLaunchRehearsal,
}: StudioDeskViewProps) {
  const shouldReduceMotion = useReducedMotion();
  const [activeChapterId, setActiveChapterId] = useState(CAREER_CHAPTERS[2].id);
  const [endorsementIdx, setEndorsementIdx] = useState(0);
  const [checkedAnchors, setCheckedAnchors] = useState<string[]>([]);

  const roleMeta = ROLE_CALIBRATION[state.activeRole];
  const todayPlan = getTodaySessionPlan(state.energyMode, state);
  const activeChapter =
    CAREER_CHAPTERS.find((c) => c.id === activeChapterId) ?? CAREER_CHAPTERS[2];
  const endorsement = PRAWAL_IDENTITY.peerEndorsements[endorsementIdx];
  const roleTarget = ROLE_TARGETS[state.activeRole];

  const axes: ConstellationAxis[] = useMemo(() => {
    const aiCardsTotal = TECH_FLASHCARDS.filter((c) => c.track === 'genai').length;
    const mernCardsTotal = TECH_FLASHCARDS.filter((c) => c.track === 'mern').length;
    const aiMastered = TECH_FLASHCARDS.filter(
      (c) => c.track === 'genai' && state.masteredCardIds.includes(c.id),
    ).length;
    const mernMastered = TECH_FLASHCARDS.filter(
      (c) => c.track === 'mern' && state.masteredCardIds.includes(c.id),
    ).length;

    const countRefreshed = (pillar: string) =>
      FUNDAMENTAL_TOPICS.filter(
        (t) => t.pillar === pillar && state.refreshedFundamentalIds.includes(t.id),
      ).length;

    const dsaPct = Math.min(
      100,
      25 +
        Math.round((state.solvedDsaIds.length / Math.max(1, DSA_PROBLEMS.length)) * 55) +
        countRefreshed('dsa') * 3,
    );
    const systemsPct = Math.min(
      100,
      44 + state.reviewedChallengeIds.length * 8 + countRefreshed('systems') * 2,
    );
    const aiPct = Math.min(
      100,
      40 +
        Math.round((aiMastered / Math.max(1, aiCardsTotal)) * 45) +
        countRefreshed('genai') * 3,
    );
    const mernPct = Math.min(
      100,
      45 +
        Math.round((mernMastered / Math.max(1, mernCardsTotal)) * 40) +
        countRefreshed('mern') * 2,
    );
    const avgStoryConf =
      state.stories.reduce((sum, s) => sum + s.confidence, 0) / Math.max(1, state.stories.length);
    const storyPct = Math.min(
      100,
      Math.round((avgStoryConf / 5) * 78 + state.evaluations.length * 4 + countRefreshed('stories') * 2),
    );

    return [
      {
        id: 'dsa',
        label: 'DSA & Concurrency',
        shortLabel: 'DSA',
        foundationScore: 76,
        practiceScore: dsaPct,
        targetScore: roleTarget.dsa,
        detail: `${state.solvedDsaIds.length}/${DSA_PROBLEMS.length} patterns passed`,
      },
      {
        id: 'systems',
        label: 'System Design',
        shortLabel: 'Systems',
        foundationScore: 90,
        practiceScore: systemsPct,
        targetScore: roleTarget.systems,
        detail: `${state.reviewedChallengeIds.length}/5 PR & scale audits`,
      },
      {
        id: 'genai',
        label: 'GenAI, RAG & MCP',
        shortLabel: 'GenAI',
        foundationScore: 86,
        practiceScore: aiPct,
        targetScore: roleTarget.genai,
        detail: `${aiMastered}/${aiCardsTotal} concepts mastered`,
      },
      {
        id: 'mern',
        label: 'MERN, SQL & Cloud',
        shortLabel: 'MERN',
        foundationScore: 92,
        practiceScore: mernPct,
        targetScore: roleTarget.mern,
        detail: `${mernMastered}/${mernCardsTotal} internals mastered`,
      },
      {
        id: 'stories',
        label: 'Stories & Leadership',
        shortLabel: 'EM / Stories',
        foundationScore: 90,
        practiceScore: storyPct,
        targetScore: roleTarget.stories,
        detail: `Avg confidence ${avgStoryConf.toFixed(1)}/5`,
      },
    ];
  }, [state, roleTarget]);

  const hookWords = state.narrativeDraft.hook.trim().split(/\s+/).filter(Boolean).length;
  const hookSeconds = Math.round((hookWords / 140) * 60);

  return (
    <div className="space-y-10">
      {/* Editorial Monograph Opening — Asymmetric Split, No Card-Grid Clutter */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start border-b border-[var(--line-hairline)] pb-10">
        <div className="lg:col-span-7 space-y-6">
          <div className="space-y-3">
            <div className="font-mono-data text-[12px] text-[var(--accent-cobalt)] font-semibold">
              {roleMeta.title} Track · {roleMeta.evidenceScore}% verified career match
            </div>
            <h1 className="font-display text-[clamp(2rem,3.6vw,3.1rem)] font-semibold text-[var(--ink-primary)] leading-[1.08]">
              Ten years of shipped systems. Now let us tune how you talk through them.
            </h1>
            <p className="text-[15.5px] text-[var(--ink-secondary)] max-w-[62ch] leading-relaxed">
              {roleMeta.fitHeadline} {roleMeta.articulationFocus}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() =>
                onLaunchRehearsal({
                  persona: 'warm-coach',
                  topic: `90s Intro Calibration (${roleMeta.shortTitle})`,
                  initialDraft: state.narrativeDraft.hook,
                  contextNote: `Polish Prawal's 10-year narrative for ${roleMeta.title}.`,
                  openDrawerOnly: true,
                })
              }
              className="btn-tactile px-4 py-2.5 rounded-[5px] text-[13.5px] font-medium bg-[var(--accent-cobalt)] text-white hover:bg-[var(--accent-cobalt-bright)] inline-flex items-center gap-2 cursor-pointer"
            >
              <Waveform size={16} weight="fill" />
              <span>Rehearse Intro With Groq</span>
            </button>

            <button
              type="button"
              onClick={() => onSelectRoom('dsa')}
              className="btn-tactile px-4 py-2.5 rounded-[5px] text-[13.5px] font-medium border border-[var(--line-strong)] bg-[var(--bg-folio)] text-[var(--ink-primary)] hover:bg-[var(--bg-recess)] inline-flex items-center gap-2 cursor-pointer"
            >
              <span>Warm Up in DSA Dojo</span>
              <ArrowRight size={15} />
            </button>
          </div>

          {/* Ruled Ledger of Real Career Proof (Replaces generic SaaS 4-stat card row) */}
          <div className="pt-2">
            <div className="text-[11.5px] font-mono-data uppercase tracking-[0.06em] text-[var(--ink-muted)] pb-2 border-b border-[var(--line-hairline)]">
              Verified Production Ledger
            </div>
            <div className="divide-y divide-[var(--line-hairline)]">
              {PRAWAL_IDENTITY.headlineMetrics.map((m) => (
                <div
                  key={m.value}
                  className="py-2.5 flex flex-col sm:flex-row sm:items-baseline justify-between gap-1"
                >
                  <span className="font-mono-data text-[16px] font-semibold text-[var(--accent-cobalt)] tabular-nums shrink-0 sm:w-24">
                    {m.value}
                  </span>
                  <span className="text-[13.5px] text-[var(--ink-primary)] flex-1">
                    {m.label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Bespoke Astrolabe Compass + Architectural Drafting Constellation */}
        <div className="lg:col-span-5 space-y-5">
          <div className="flex items-center justify-between gap-4 pb-4 border-b border-[var(--line-hairline)]">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 font-mono-data text-[11px] uppercase tracking-[0.06em] text-[var(--ink-muted)]">
                <Compass size={13} className="text-[var(--accent-cobalt)]" weight="fill" />
                <span>Track Calibration</span>
              </div>
              <div className="font-display text-xl font-semibold text-[var(--ink-primary)]">
                {roleMeta.shortTitle}
              </div>
              <p className="text-[12.5px] text-[var(--ink-secondary)] max-w-[26ch] leading-snug">
                {roleMeta.tagline}
              </p>
            </div>
            <MonographAstrolabePlate
              activeRole={state.activeRole}
              evidenceScore={roleMeta.evidenceScore}
            />
          </div>

          <div className="relative p-4 sm:p-5 border border-[var(--line-strong)] bg-[var(--bg-folio)]/90 rounded-[4px]">
            {/* Precision architectural drafting corner ticks */}
            <span aria-hidden="true" className="absolute -top-1 -left-1 w-2.5 h-2.5 border-t-2 border-l-2 border-[var(--ink-primary)]" />
            <span aria-hidden="true" className="absolute -top-1 -right-1 w-2.5 h-2.5 border-t-2 border-r-2 border-[var(--ink-primary)]" />
            <span aria-hidden="true" className="absolute -bottom-1 -left-1 w-2.5 h-2.5 border-b-2 border-l-2 border-[var(--ink-primary)]" />
            <span aria-hidden="true" className="absolute -bottom-1 -right-1 w-2.5 h-2.5 border-b-2 border-r-2 border-[var(--ink-primary)]" />

            <div className="flex items-baseline justify-between gap-2 pb-2 border-b border-[var(--line-hairline)] mb-3">
              <h2 className="font-display text-[17px] font-semibold text-[var(--ink-primary)]">
                5-Pillar Readiness Constellation
              </h2>
              <span className="font-mono-data text-[10.5px] text-[var(--ink-muted)]">
                Hover or click any pillar
              </span>
            </div>
            <ConstellationRadar
              axes={axes}
              roleLabel={`${roleMeta.shortTitle} Bar`}
              onSelectRoom={onSelectRoom}
            />
          </div>
        </div>
      </section>

      {/* Borderless Ruled Session Agenda (breaks out of boxed dashboard panels) */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start border-b border-[var(--line-hairline)] pb-8">
        <div className="lg:col-span-4 space-y-2">
          <div className="font-mono-data text-[10.5px] uppercase tracking-[0.06em] text-[var(--ink-muted)]">
            Daily Sequence
          </div>
          <h2 className="font-display text-2xl font-semibold text-[var(--ink-primary)]">
            Today’s Calm Practice
          </h2>
          <p className="text-[14px] text-[var(--ink-secondary)] max-w-[38ch]">
            Balances DSA, technical architecture, and executive storytelling within your selected energy budget so you never stall or burn out.
          </p>
        </div>

        <div className="lg:col-span-8 border-t border-b border-[var(--line-hairline)] divide-y divide-[var(--line-hairline)]">
          {todayPlan.map((step, index) => (
            <div
              key={step.title}
              className="py-4 px-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[var(--bg-folio)]/60 transition-colors"
            >
              <div className="space-y-1 flex-1">
                <div className="flex items-center gap-2 font-mono-data text-[11.5px] text-[var(--ink-muted)]">
                  <span>0{index + 1}</span>
                  <span>·</span>
                  <span>{step.duration}</span>
                  {step.done && (
                    <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-[3px] bg-[var(--state-verified-soft)] text-[var(--state-verified)] font-semibold">
                      <CheckCircle size={11} weight="fill" />
                      <span>Progressed</span>
                    </span>
                  )}
                </div>
                <h3 className="font-display text-[17px] font-semibold text-[var(--ink-primary)]">
                  {step.title}
                </h3>
                <p className="text-[13.5px] text-[var(--ink-secondary)]">{step.detail}</p>
              </div>
              <button
                type="button"
                onClick={() => onSelectRoom(step.room)}
                className="btn-tactile px-3.5 py-2 rounded-[4px] text-[12.5px] font-medium border border-[var(--line-strong)] bg-[var(--bg-folio)] text-[var(--ink-primary)] hover:border-[var(--accent-cobalt)] hover:text-[var(--accent-cobalt)] inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
              >
                <span>{step.cta}</span>
                <ArrowRight size={14} />
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Interactive Career Chapter Scrubber & Endorsement Plate */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 space-y-5">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[var(--state-verified)]">
              <Lightbulb size={15} weight="fill" />
              <span>Turning 10 Years at One Company Into Leverage</span>
            </div>
            <h2 className="font-display text-2xl font-semibold text-[var(--ink-primary)]">
              Three Distinct Chapters Inside Successive Digital
            </h2>
            <p className="text-[14px] text-[var(--ink-secondary)] max-w-[62ch]">
              {TEN_YEAR_TENURE_GUIDE.yourWinningReframe}
            </p>
          </div>

          {/* Horizontal Timeline Scrubber */}
          <div className="pt-2 pb-1">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {CAREER_CHAPTERS.map((chap, idx) => {
                const selected = chap.id === activeChapter.id;
                const hasTrailingTrack = idx < CAREER_CHAPTERS.length - 1;
                return (
                  <button
                    key={chap.id}
                    type="button"
                    onClick={() => setActiveChapterId(chap.id)}
                    className="btn-tactile text-left group cursor-pointer focus:outline-none"
                  >
                    <div className="flex items-center gap-2.5 mb-2">
                      <span
                        className={`relative shrink-0 w-7 h-7 rounded-full border flex items-center justify-center font-mono-data text-[11px] font-semibold transition-colors ${
                          selected
                            ? 'bg-[var(--accent-cobalt)] border-[var(--accent-cobalt)] text-white'
                            : 'bg-[var(--bg-folio)] border-[var(--line-strong)] text-[var(--ink-secondary)] group-hover:border-[var(--accent-cobalt)]'
                        }`}
                      >
                        {idx + 1}
                        {selected && !shouldReduceMotion && (
                          <motion.span
                            layoutId="desk-timeline-halo"
                            transition={{ duration: 0.25, ease: [0.23, 1, 0.32, 1] }}
                            className="absolute -inset-1 rounded-full border border-[var(--accent-cobalt)]/45"
                          />
                        )}
                      </span>
                      <span
                        className={`shrink-0 font-mono-data text-[11px] font-semibold ${
                          selected ? 'text-[var(--accent-cobalt)]' : 'text-[var(--ink-muted)]'
                        }`}
                      >
                        {chap.years}
                      </span>
                      {hasTrailingTrack && (
                        <span
                          aria-hidden="true"
                          className="hidden sm:block flex-1 h-[1.5px] bg-[var(--line-hairline)]"
                        />
                      )}
                    </div>
                    <div
                      className={`text-[13.5px] font-semibold leading-snug ${
                        selected
                          ? 'text-[var(--ink-primary)]'
                          : 'text-[var(--ink-secondary)] group-hover:text-[var(--ink-primary)]'
                      }`}
                    >
                      {chap.roleTitle.split('→').pop()?.trim()}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <motion.div
            key={activeChapter.id}
            initial={shouldReduceMotion ? false : { opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
            className="folio-surface p-5 space-y-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display text-[17px] font-semibold text-[var(--ink-primary)]">
                {activeChapter.chapterName}
              </h3>
              <span className="font-mono-data text-[11.5px] text-[var(--ink-muted)]">
                {activeChapter.teamScale}
              </span>
            </div>
            <p className="text-[13.5px] text-[var(--ink-secondary)] leading-relaxed">
              {activeChapter.summary}
            </p>
            <div className="p-3 rounded-[5px] bg-[var(--accent-cobalt-soft)] border border-[var(--accent-cobalt)]/20 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="text-[11px] font-mono-data font-semibold text-[var(--accent-cobalt)]">
                  Spoken Soundbite
                </div>
                <p className="text-[13.5px] text-[var(--ink-primary)] mt-1">
                  “{activeChapter.interviewSoundbite}”
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  onUpdateNarrative({
                    hook: activeChapter.interviewSoundbite,
                  })
                }
                className="btn-tactile px-2.5 py-1.5 rounded-[4px] text-[11.5px] font-medium bg-[var(--bg-folio)] border border-[var(--accent-cobalt)]/30 text-[var(--accent-cobalt)] hover:bg-[var(--accent-cobalt)] hover:text-white shrink-0 cursor-pointer"
              >
                Seed Intro With This Beat
              </button>
            </div>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <label
                  htmlFor="desk-intro-hook"
                  className="text-[12px] font-semibold text-[var(--ink-primary)]"
                >
                  Your 60s Intro Hook
                </label>
                <span
                  className={`font-mono-data text-[10.5px] ${
                    hookSeconds <= 65 ? 'text-[var(--state-verified)]' : 'text-[var(--state-stretch)]'
                  }`}
                >
                  {hookWords}w · ~{hookSeconds}s spoken
                </span>
              </div>
              <textarea
                id="desk-intro-hook"
                rows={4}
                value={state.narrativeDraft.hook}
                onChange={(e) => onUpdateNarrative({ hook: e.target.value })}
                className="w-full p-3 text-[13px] rounded-[5px] border border-[var(--line-strong)] bg-[var(--bg-folio)] leading-relaxed"
              />
            </div>
            <div>
              <label
                htmlFor="desk-why-now"
                className="block text-[12px] font-semibold text-[var(--ink-primary)] mb-1.5"
              >
                Your Editable “Why Switch Now?” Answer
              </label>
              <textarea
                id="desk-why-now"
                rows={4}
                value={state.narrativeDraft.whyNow}
                onChange={(e) => onUpdateNarrative({ whyNow: e.target.value })}
                className="w-full p-3 text-[13px] rounded-[5px] border border-[var(--line-strong)] bg-[var(--bg-folio)] leading-relaxed"
              />
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 folio-surface p-5 sm:p-6 space-y-5">
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display text-[17px] font-semibold text-[var(--ink-primary)]">
                Five Anchors Against Imposter Syndrome
              </h3>
              <span className="font-mono-data text-[11px] text-[var(--ink-muted)]">
                {checkedAnchors.length}/{TEN_YEAR_TENURE_GUIDE.fiveMustHitPoints.length} internalized
              </span>
            </div>
            <div className="space-y-2">
              {TEN_YEAR_TENURE_GUIDE.fiveMustHitPoints.map((pt) => {
                const checked = checkedAnchors.includes(pt);
                return (
                  <button
                    key={pt}
                    type="button"
                    onClick={() =>
                      setCheckedAnchors((prev) =>
                        prev.includes(pt) ? prev.filter((item) => item !== pt) : [...prev, pt],
                      )
                    }
                    className={`w-full text-left p-2.5 rounded-[5px] border flex items-start gap-2.5 text-[12.5px] cursor-pointer transition-colors ${
                      checked
                        ? 'bg-[var(--state-verified-soft)] border-[var(--state-verified)]/30 text-[var(--ink-primary)]'
                        : 'bg-[var(--bg-desk)] border-[var(--line-hairline)] text-[var(--ink-secondary)] hover:border-[var(--line-strong)]'
                    }`}
                  >
                    <CheckCircle
                      size={15}
                      weight={checked ? 'fill' : 'regular'}
                      className={
                        checked
                          ? 'text-[var(--state-verified)] shrink-0 mt-0.5'
                          : 'text-[var(--ink-muted)] shrink-0 mt-0.5'
                      }
                    />
                    <span>{pt}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="p-4 rounded-[5px] bg-[var(--bg-ink)] text-[var(--ink-on-dark)] space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-[11.5px] font-mono-data text-amber-300">
                <Quotes size={14} weight="fill" />
                <span>Peer Endorsements</span>
              </span>
              <div className="flex gap-1">
                {PRAWAL_IDENTITY.peerEndorsements.map((item, idx) => (
                  <button
                    key={item.author}
                    type="button"
                    onClick={() => setEndorsementIdx(idx)}
                    aria-label={`View quote from ${item.author}`}
                    className={`w-6 h-6 rounded-[4px] text-[11px] font-mono-data cursor-pointer ${
                      idx === endorsementIdx
                        ? 'bg-[var(--bg-folio)] text-[var(--ink-primary)] font-semibold'
                        : 'bg-white/10 text-stone-300'
                    }`}
                  >
                    {idx + 1}
                  </button>
                ))}
              </div>
            </div>
            <p className="text-[13px] leading-relaxed text-stone-100">“{endorsement.excerpt}”</p>
            <div className="text-[11.5px] text-stone-300">
              <strong className="text-white">{endorsement.author}</strong> · {endorsement.role}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
