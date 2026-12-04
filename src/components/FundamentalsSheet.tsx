import {
  ArrowsClockwise,
  CaretDown,
  CheckCircle,
  Flame,
  Lightning,
  ListBullets,
  MagnifyingGlass,
  Sparkle,
  Timer,
} from '@phosphor-icons/react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useEffect, useMemo, useState } from 'react';
import type { RehearsalLaunchIntent } from '../services/storage';
import type { CoachPersona, FundamentalTopic } from '../types/studio';
import { InlineCodeText } from './InlineCodeText';

interface FundamentalsSheetProps {
  title: string;
  subtitle: string;
  topics: FundamentalTopic[];
  refreshedIds: string[];
  onToggleRefreshed: (id: string) => void;
  defaultPersona: CoachPersona;
  onLaunchRehearsal: (intent: Omit<RehearsalLaunchIntent, 'nonce'>) => void;
}

export function FundamentalsSheet({
  title,
  subtitle,
  topics,
  refreshedIds,
  onToggleRefreshed,
  defaultPersona,
  onLaunchRehearsal,
}: FundamentalsSheetProps) {
  const shouldReduceMotion = useReducedMotion();
  const [practiceMode, setPracticeMode] = useState<'sprint' | 'glossary'>('sprint');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [expandedId, setExpandedId] = useState<string>(topics[0]?.id ?? '');

  // Active Recall Sprint state
  const [queueIds, setQueueIds] = useState<string[]>([]);
  const [revealed, setRevealed] = useState(false);
  const [streak, setStreak] = useState(0);
  const [sprintSec, setSprintSec] = useState<number | null>(null);

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(topics.map((t) => t.category)))],
    [topics],
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return topics.filter((t) => {
      if (selectedCategory !== 'All' && t.category !== selectedCategory) return false;
      if (!q) return true;
      return (
        t.term.toLowerCase().includes(q) ||
        t.definitionOneLiner.toLowerCase().includes(q) ||
        t.classicTrap.toLowerCase().includes(q)
      );
    });
  }, [topics, selectedCategory, search]);

  // Seed or reset Sprint Queue when category/search changes
  useEffect(() => {
    const unrefreshedFirst = [
      ...filtered.filter((t) => !refreshedIds.includes(t.id)),
      ...filtered.filter((t) => refreshedIds.includes(t.id)),
    ].map((t) => t.id);
    setQueueIds(unrefreshedFirst);
    setRevealed(false);
  }, [filtered, selectedCategory]);

  // Optional 60s Rapid-Fire Sprint countdown
  useEffect(() => {
    if (sprintSec === null || sprintSec <= 0) return;
    const id = window.setInterval(() => {
      setSprintSec((prev) => (prev !== null && prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, [sprintSec]);

  const currentSprintTopic =
    topics.find((t) => t.id === queueIds[0]) ?? filtered[0] ?? topics[0];

  const handleSprintLockedIn = () => {
    if (!currentSprintTopic) return;
    if (!refreshedIds.includes(currentSprintTopic.id)) {
      onToggleRefreshed(currentSprintTopic.id);
    }
    setStreak((s) => s + 1);
    setRevealed(false);
    setQueueIds((prev) => {
      if (prev.length <= 1) return prev;
      const [head, ...rest] = prev;
      return [...rest, head];
    });
  };

  const handleSprintShaky = () => {
    if (!currentSprintTopic) return;
    setStreak(0);
    setRevealed(false);
    setQueueIds((prev) => {
      if (prev.length <= 1) return prev;
      const [head, ...rest] = prev;
      const insertAt = Math.min(2, rest.length);
      return [...rest.slice(0, insertAt), head, ...rest.slice(insertAt)];
    });
  };

  const refreshedCount = topics.filter((t) => refreshedIds.includes(t.id)).length;

  return (
    <div className="space-y-4">
      <div className="folio-surface p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="font-mono-data text-[11.5px] font-semibold text-[var(--accent-cobalt)]">
              10-Year Rust Remover · {refreshedCount}/{topics.length} refreshed
            </div>
            <h2 className="font-display text-2xl font-semibold text-[var(--ink-primary)] mt-0.5">
              {title}
            </h2>
            <p className="text-[13.5px] text-[var(--ink-secondary)] max-w-[68ch] mt-1">
              {subtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex gap-1 border border-[var(--line-hairline)] rounded-[5px] p-1 bg-[var(--bg-recess)]">
              <button
                type="button"
                onClick={() => setPracticeMode('sprint')}
                className={`btn-tactile px-2.5 py-1 rounded-[4px] text-[12px] font-medium inline-flex items-center gap-1.5 cursor-pointer ${
                  practiceMode === 'sprint'
                    ? 'bg-[var(--bg-folio)] text-[var(--accent-cobalt)] border border-[var(--line-hairline)]'
                    : 'text-[var(--ink-secondary)]'
                }`}
              >
                <Lightning size={14} weight={practiceMode === 'sprint' ? 'fill' : 'regular'} />
                <span>Recall Sprint</span>
              </button>
              <button
                type="button"
                onClick={() => setPracticeMode('glossary')}
                className={`btn-tactile px-2.5 py-1 rounded-[4px] text-[12px] font-medium inline-flex items-center gap-1.5 cursor-pointer ${
                  practiceMode === 'glossary'
                    ? 'bg-[var(--bg-folio)] text-[var(--accent-cobalt)] border border-[var(--line-hairline)]'
                    : 'text-[var(--ink-secondary)]'
                }`}
              >
                <ListBullets size={14} />
                <span>Reference List ({filtered.length})</span>
              </button>
            </div>

            {practiceMode === 'glossary' && (
              <div className="relative w-full sm:w-[220px]">
                <MagnifyingGlass
                  size={14}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--ink-muted)]"
                />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Find definition..."
                  aria-label="Filter fundamentals"
                  className="w-full pl-8 pr-3 py-1.5 text-[12.5px] rounded-[5px] border border-[var(--line-hairline)] bg-[var(--bg-desk)]"
                />
              </div>
            )}
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`btn-tactile px-2.5 py-1 rounded-[4px] text-[12px] font-medium border cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-[var(--bg-ink)] border-[var(--bg-ink)] text-[var(--ink-on-dark)]'
                  : 'bg-[var(--bg-desk)] border-[var(--line-hairline)] text-[var(--ink-secondary)]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {practiceMode === 'sprint' && currentSprintTopic ? (
        <div className="folio-surface p-5 sm:p-6 space-y-5">
          {/* Sprint Telemetry Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[var(--line-hairline)]">
            <div className="flex flex-wrap items-center gap-3 text-[12px] font-mono-data">
              <motion.span
                key={streak}
                initial={shouldReduceMotion ? false : { transform: 'scale(0.92)' }}
                animate={{ transform: 'scale(1)' }}
                transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
                className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-[4px] font-semibold ${
                  streak >= 2
                    ? 'bg-[var(--state-verified-soft)] text-[var(--state-verified)] border border-[var(--state-verified)]/30'
                    : 'bg-[var(--accent-cobalt-soft)] text-[var(--accent-cobalt)]'
                }`}
              >
                <Flame size={13} weight="fill" />
                <span>{streak} streak</span>
              </motion.span>
              <span className="text-[var(--ink-muted)]">
                Queue: {filtered.length} concepts (shaky concepts repeat sooner)
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  if (sprintSec === null || sprintSec === 0) {
                    setSprintSec(60);
                  } else {
                    setSprintSec(null);
                  }
                }}
                className={`btn-tactile px-2.5 py-1 rounded-[4px] text-[11.5px] font-mono-data border inline-flex items-center gap-1.5 cursor-pointer ${
                  sprintSec !== null && sprintSec > 0
                    ? 'bg-[var(--bg-ink)] text-[var(--ink-on-dark)] border-[var(--bg-ink)]'
                    : 'bg-[var(--bg-desk)] text-[var(--ink-secondary)] border-[var(--line-hairline)]'
                }`}
              >
                <Timer size={13} />
                <span>
                  {sprintSec === null
                    ? 'Start 60s Sprint'
                    : sprintSec === 0
                      ? 'Time Up · Restart 60s'
                      : `${sprintSec}s left`}
                </span>
              </button>
            </div>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={`${currentSprintTopic.id}-${revealed ? 'open' : 'shut'}`}
              initial={shouldReduceMotion ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={shouldReduceMotion ? undefined : { opacity: 0, y: -4 }}
              transition={{ duration: 0.18, ease: [0.23, 1, 0.32, 1] }}
              className="space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono-data text-[11.5px] font-semibold text-[var(--accent-cobalt)]">
                  {currentSprintTopic.category}
                </span>
                {refreshedIds.includes(currentSprintTopic.id) && (
                  <span className="text-[11.5px] font-mono-data text-[var(--state-verified)] font-semibold inline-flex items-center gap-1">
                    <CheckCircle size={13} weight="fill" />
                    <span>Refreshed</span>
                  </span>
                )}
              </div>

              <h3 className="font-display text-2xl sm:text-[28px] font-semibold text-[var(--ink-primary)] leading-tight">
                <InlineCodeText text={currentSprintTopic.term} />
              </h3>

              {!revealed ? (
                <div className="p-5 rounded-[6px] bg-[var(--bg-desk)] border border-dashed border-[var(--line-strong)] space-y-4">
                  <p className="text-[14px] text-[var(--ink-secondary)]">
                    Before revealing: state the core definition in one sentence AND name the classic trap interviewers catch 10-year engineers on.
                  </p>
                  <button
                    type="button"
                    onClick={() => setRevealed(true)}
                    className="btn-tactile px-4 py-2 rounded-[5px] text-[13px] font-medium bg-[var(--accent-cobalt)] text-white hover:bg-[var(--accent-cobalt-bright)] inline-flex items-center gap-2 cursor-pointer"
                  >
                    <ArrowsClockwise size={15} />
                    <span>Reveal Answer & Trap</span>
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  <p className="text-[14.5px] text-[var(--ink-primary)] leading-relaxed font-medium">
                    <InlineCodeText text={currentSprintTopic.definitionOneLiner} />
                  </p>

                  <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
                    <div className="md:col-span-7 space-y-2.5 text-[13px]">
                      <div className="p-3.5 rounded-[5px] bg-[var(--bg-desk)]">
                        <div className="font-semibold text-[var(--ink-primary)] mb-0.5">
                          Production Mental Model
                        </div>
                        <p className="text-[var(--ink-secondary)] leading-relaxed">
                          <InlineCodeText text={currentSprintTopic.intuitionAndProdLink} />
                        </p>
                      </div>
                      {currentSprintTopic.quickExample && (
                        <div className="p-2.5 rounded-[5px] bg-[var(--bg-ink)] text-[#f3f0e8] font-mono-data text-[12px]">
                          {currentSprintTopic.quickExample}
                        </div>
                      )}
                    </div>

                    <div className="md:col-span-5 p-3.5 rounded-[5px] bg-[var(--state-stretch-soft)] border border-[var(--state-stretch)]/25 text-[12.5px]">
                      <div className="font-semibold text-[var(--state-stretch)] mb-0.5">
                        Classic Interview Trap
                      </div>
                      <p className="text-[var(--ink-primary)] leading-relaxed">
                        <InlineCodeText text={currentSprintTopic.classicTrap} />
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[var(--line-hairline)]">
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={handleSprintShaky}
                        className="btn-tactile px-3.5 py-2 rounded-[5px] text-[12.5px] font-medium border border-[var(--state-stretch)]/40 bg-[var(--state-stretch-soft)] text-[var(--state-stretch)] cursor-pointer"
                      >
                        Still Shaky (Re-queue)
                      </button>
                      <button
                        type="button"
                        onClick={handleSprintLockedIn}
                        className="btn-tactile px-4 py-2 rounded-[5px] text-[12.5px] font-medium bg-[var(--state-verified)] text-white inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <CheckCircle size={15} weight="fill" />
                        <span>Locked In (Got It)</span>
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        onLaunchRehearsal({
                          persona: defaultPersona,
                          topic: `Fundamental Check: ${currentSprintTopic.term}`,
                          initialDraft: `Ask me to explain "${currentSprintTopic.term}" clearly in 45 seconds, then hit me with a realistic follow-up trap like: "${currentSprintTopic.classicTrap}"`,
                          contextNote: `Core definition: ${currentSprintTopic.definitionOneLiner}`,
                          openDrawerOnly: true,
                        })
                      }
                      className="btn-tactile px-3 py-1.5 rounded-[5px] text-[12px] font-medium border border-[var(--line-strong)] bg-[var(--bg-desk)] text-[var(--ink-primary)] hover:border-[var(--accent-cobalt)] hover:text-[var(--accent-cobalt)] inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Sparkle size={13} weight="fill" />
                      <span>Drill With Groq</span>
                    </button>
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      ) : (
        /* Ruled Definition Accordion Ledger with smooth AnimatePresence */
        <div className="folio-surface divide-y divide-[var(--line-hairline)]">
          {filtered.map((topic) => {
            const isOpen = expandedId === topic.id;
            const isDone = refreshedIds.includes(topic.id);

            return (
              <div key={topic.id} className="p-4 sm:p-5">
                <div className="flex items-start justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => setExpandedId(isOpen ? '' : topic.id)}
                    aria-expanded={isOpen}
                    className="text-left flex-1 cursor-pointer group"
                  >
                    <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono-data">
                      <span className="text-[var(--accent-cobalt)] font-semibold">
                        {topic.category}
                      </span>
                      {isDone && (
                        <span className="text-[var(--state-verified)] font-semibold">· Refreshed</span>
                      )}
                    </div>
                    <div className="flex items-center gap-2 mt-1">
                      <h3 className="font-display text-[17px] font-semibold text-[var(--ink-primary)] group-hover:text-[var(--accent-cobalt)] transition-colors">
                        <InlineCodeText text={topic.term} />
                      </h3>
                      <CaretDown
                        size={15}
                        className={`text-[var(--ink-muted)] transition-transform duration-150 ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </div>
                    <p className="text-[13.5px] text-[var(--ink-secondary)] mt-1 max-w-[75ch]">
                      <InlineCodeText text={topic.definitionOneLiner} />
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => onToggleRefreshed(topic.id)}
                    aria-label={isDone ? 'Unmark refreshed' : 'Mark refreshed'}
                    className={`btn-tactile px-2.5 py-1 rounded-[4px] text-[11.5px] font-medium border inline-flex items-center gap-1 shrink-0 cursor-pointer ${
                      isDone
                        ? 'bg-[var(--state-verified-soft)] border-[var(--state-verified)]/30 text-[var(--state-verified)]'
                        : 'bg-[var(--bg-desk)] border-[var(--line-hairline)] text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                    }`}
                  >
                    <CheckCircle size={13} weight={isDone ? 'fill' : 'regular'} />
                    <span>{isDone ? 'Refreshed' : 'Got It'}</span>
                  </button>
                </div>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={shouldReduceMotion ? false : { opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={shouldReduceMotion ? undefined : { opacity: 0, height: 0 }}
                      transition={{ duration: 0.18, ease: [0.23, 1, 0.32, 1] }}
                      className="overflow-hidden"
                    >
                      <div className="mt-4 pt-3 border-t border-[var(--line-hairline)] grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
                        <div className="md:col-span-7 space-y-2.5 text-[13px]">
                          <div className="p-3 rounded-[5px] bg-[var(--bg-desk)]">
                            <div className="font-semibold text-[var(--ink-primary)] mb-0.5">
                              Production Mental Model
                            </div>
                            <p className="text-[var(--ink-secondary)] leading-relaxed">
                              <InlineCodeText text={topic.intuitionAndProdLink} />
                            </p>
                          </div>
                          {topic.quickExample && (
                            <div className="p-2.5 rounded-[5px] bg-[var(--bg-ink)] text-[#f3f0e8] font-mono-data text-[12px]">
                              {topic.quickExample}
                            </div>
                          )}
                        </div>

                        <div className="md:col-span-5 flex flex-col justify-between gap-3">
                          <div className="p-3 rounded-[5px] bg-[var(--state-stretch-soft)] border border-[var(--state-stretch)]/25 text-[12.5px]">
                            <div className="font-semibold text-[var(--state-stretch)] mb-0.5">
                              Classic Interview Trap
                            </div>
                            <p className="text-[var(--ink-primary)] leading-relaxed">
                              <InlineCodeText text={topic.classicTrap} />
                            </p>
                          </div>

                          <button
                            type="button"
                            onClick={() =>
                              onLaunchRehearsal({
                                persona: defaultPersona,
                                topic: `Fundamental Check: ${topic.term}`,
                                initialDraft: `Ask me to explain "${topic.term}" clearly in 45 seconds, then hit me with a realistic follow-up trap like: "${topic.classicTrap}"`,
                                contextNote: `Core definition: ${topic.definitionOneLiner}`,
                                openDrawerOnly: true,
                              })
                            }
                            className="btn-tactile px-3 py-1.5 rounded-[5px] text-[12px] font-medium bg-[var(--accent-cobalt)] text-white inline-flex items-center justify-center gap-1.5 cursor-pointer"
                          >
                            <Sparkle size={13} weight="fill" />
                            <span>Test Me on This Definition</span>
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
