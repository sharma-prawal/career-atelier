import { CaretDown, CheckCircle, MagnifyingGlass, Sparkle } from '@phosphor-icons/react';
import { useMemo, useState } from 'react';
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
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [expandedId, setExpandedId] = useState<string>(topics[0]?.id ?? '');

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

  const refreshedCount = topics.filter((t) => refreshedIds.includes(t.id)).length;

  return (
    <div className="space-y-5">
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

          <div className="relative w-full sm:w-[240px]">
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

      {/* Ruled Definition Accordion Ledger */}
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

              {isOpen && (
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
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
