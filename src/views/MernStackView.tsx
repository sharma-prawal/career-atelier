import { BookOpen, CheckCircle, Sparkle, Stack, WarningCircle } from '@phosphor-icons/react';
import { useMemo, useState } from 'react';
import { FlipCard } from '../components/FlipCard';
import { FundamentalsSheet } from '../components/FundamentalsSheet';
import { FUNDAMENTAL_TOPICS } from '../data/fundamentals';
import { STACK_BUG_QUIZZES, TECH_FLASHCARDS } from '../data/techDeepDives';
import type { RehearsalLaunchIntent } from '../services/storage';

interface MernStackViewProps {
  masteredCardIds: string[];
  solvedQuizIds: string[];
  refreshedFundamentalIds: string[];
  onToggleFundamental: (id: string) => void;
  onToggleMastered: (id: string) => void;
  onSolveQuiz: (id: string) => void;
  onLaunchRehearsal: (intent: Omit<RehearsalLaunchIntent, 'nonce'>) => void;
}

const CATEGORIES = [
  'All Stack',
  'Node.js Internals',
  'Node.js Scale',
  'React 18/19 & UI Perf',
  'GraphQL & Apollo',
  'Postgres & MySQL',
  'MongoDB Internals',
  'Redis & Caching',
  'Cloud, Security & Migrations',
];

export function MernStackView({
  masteredCardIds,
  solvedQuizIds,
  refreshedFundamentalIds,
  onToggleFundamental,
  onToggleMastered,
  onSolveQuiz,
  onLaunchRehearsal,
}: MernStackViewProps) {
  const [modeTab, setModeTab] = useState<'internals' | 'fundamentals'>('internals');
  const [selectedCategory, setSelectedCategory] = useState('All Stack');
  const [quizChoice, setQuizChoice] = useState<Record<string, number>>({});
  const mernFundamentals = useMemo(
    () => FUNDAMENTAL_TOPICS.filter((t) => t.pillar === 'mern'),
    [],
  );

  const mernCards = useMemo(() => {
    const all = TECH_FLASHCARDS.filter((c) => c.track === 'mern');
    if (selectedCategory === 'All Stack') return all;
    return all.filter((c) => c.category === selectedCategory);
  }, [selectedCategory]);

  const mernQuizzes = useMemo(() => STACK_BUG_QUIZZES.filter((q) => q.track === 'mern'), []);
  const totalMernCards = TECH_FLASHCARDS.filter((c) => c.track === 'mern');
  const masteredCount = totalMernCards.filter((c) => masteredCardIds.includes(c.id)).length;

  return (
    <div className="space-y-8">
      <div className="border-b border-[var(--line-hairline)] pb-5 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <div className="font-mono-data text-[11.5px] text-[var(--accent-cobalt)] font-semibold">
            MERN, GraphQL, Databases & Multi-Cloud · {masteredCount}/{totalMernCards.length} mastered
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[var(--ink-primary)]">
            Sharpen Your 10-Year Full-Stack & Data Internals
          </h1>
          <p className="text-[14.5px] text-[var(--ink-secondary)] max-w-[68ch]">
            Senior Tech Lead, EM, and Architect screens probe whether you know what happens under the hood in Node.js event loops, React concurrent Fiber, GraphQL DataLoader, SQL MVCC locks, MongoDB indexes, and Redis caching.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <div className="flex gap-1 border border-[var(--line-hairline)] rounded-[5px] p-1 bg-[var(--bg-recess)]">
            <button
              type="button"
              onClick={() => setModeTab('internals')}
              className={`btn-tactile px-3 py-1.5 rounded-[4px] text-[12.5px] font-medium inline-flex items-center gap-1.5 cursor-pointer ${
                modeTab === 'internals'
                  ? 'bg-[var(--bg-folio)] text-[var(--accent-cobalt)] border border-[var(--line-hairline)]'
                  : 'text-[var(--ink-secondary)]'
              }`}
            >
              <Stack size={15} weight={modeTab === 'internals' ? 'fill' : 'regular'} />
              <span>Internals & Quizzes</span>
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
              <span>JS / React / SQL Basics ({mernFundamentals.length})</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() =>
              onLaunchRehearsal({
                persona: 'principal-architect',
                topic: 'MERN, GraphQL & Database Internals Rapid Fire',
                initialDraft:
                  'Quiz me rapid-fire across Node.js event loop, React rendering performance, GraphQL DataLoader, and PostgreSQL MVCC locking.',
                contextNote:
                  'Prawal shipped MERN, GraphQL, PHP/Laravel, MongoDB, MySQL, Azure Service Bus, and Snowflake across 10 years.',
                openDrawerOnly: true,
              })
            }
            className="btn-tactile px-4 py-2 rounded-[5px] text-[13px] font-medium bg-[var(--accent-cobalt)] text-white hover:bg-[var(--accent-cobalt-bright)] inline-flex items-center gap-2 shrink-0 cursor-pointer"
          >
            <Sparkle size={15} weight="fill" />
            <span>Rapid-Fire Stack Check</span>
          </button>
        </div>
      </div>

      {modeTab === 'fundamentals' ? (
        <FundamentalsSheet
          title="JavaScript, React, SQL & Web Security Fundamentals"
          subtitle="Clear up closures/TDZ, 'this' binding, Promise combinators, React reconciliation keys, SQL index prefix rules, isolation levels, and JWT/CORS/CSRF."
          topics={mernFundamentals}
          refreshedIds={refreshedFundamentalIds}
          onToggleRefreshed={onToggleFundamental}
          defaultPersona="principal-architect"
          onLaunchRehearsal={onLaunchRehearsal}
        />
      ) : (
        <>

      {/* Interactive Predict-the-Bug Diagnostics */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <Stack size={20} className="text-[var(--accent-cobalt)]" weight="fill" />
          <h2 className="font-display text-2xl font-semibold text-[var(--ink-primary)]">
            Predict the Output & Spot Production Bugs
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {mernQuizzes.map((quiz) => {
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

                <p className="text-[13.5px] font-medium text-[var(--ink-primary)]">{quiz.question}</p>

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
                        {opt}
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
                    <span>{quiz.explanation}</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* 3D Flip Flashcard Deck */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-2xl font-semibold text-[var(--ink-primary)]">
            Deep Internals Flashcards
          </h2>

          <div className="flex flex-wrap gap-1.5">
            {CATEGORIES.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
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
          {mernCards.map((card) => (
            <FlipCard
              key={card.id}
              card={card}
              isMastered={masteredCardIds.includes(card.id)}
              onToggleMastered={() => onToggleMastered(card.id)}
              onGrillWithGroq={() =>
                onLaunchRehearsal({
                  persona: 'principal-architect',
                  topic: card.category,
                  initialDraft: `Probe my understanding of: "${card.question}" and ask follow-up: "${card.interviewerFollowUp}".`,
                  contextNote: `Anchor: ${card.anchorProject}. Key internals: ${card.coreAnswer}`,
                  openDrawerOnly: true,
                })
              }
            />
          ))}
        </div>
      </section>
        </>
      )}
    </div>
  );
}
