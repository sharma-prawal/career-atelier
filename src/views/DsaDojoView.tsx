import {
  ArrowCounterClockwise,
  BookOpen,
  CheckCircle,
  Code,
  Eye,
  EyeSlash,
  Lightbulb,
  Play,
  Sparkle,
  WarningCircle,
} from '@phosphor-icons/react';
import { useMemo, useState } from 'react';
import { FundamentalsSheet } from '../components/FundamentalsSheet';
import { DSA_PROBLEMS } from '../data/dsaProblems';
import { FUNDAMENTAL_TOPICS } from '../data/fundamentals';
import { type DsaRunReport, runDsaSolution } from '../services/dsaRunner';
import type { RehearsalLaunchIntent } from '../services/storage';
import type { DsaProblem, TargetRole } from '../types/studio';

interface DsaDojoViewProps {
  activeRole: TargetRole;
  solvedDsaIds: string[];
  dsaDrafts: Record<string, string>;
  refreshedFundamentalIds: string[];
  onToggleFundamental: (id: string) => void;
  onSaveDraft: (problemId: string, code: string, markSolved?: boolean) => void;
  onLogSession: (summary: string, minutes: number) => void;
  onLaunchRehearsal: (intent: Omit<RehearsalLaunchIntent, 'nonce'>) => void;
}

const PATTERNS: Array<DsaProblem['pattern'] | 'All Patterns'> = [
  'All Patterns',
  'Arrays & Hashing',
  'Intervals & Windows',
  'Trees & Dependency DAGs',
  'Heaps & Caching',
  'Concurrency & Async',
  'Core DP',
];

export function DsaDojoView({
  activeRole,
  solvedDsaIds,
  dsaDrafts,
  refreshedFundamentalIds,
  onToggleFundamental,
  onSaveDraft,
  onLogSession,
  onLaunchRehearsal,
}: DsaDojoViewProps) {
  const [modeTab, setModeTab] = useState<'dojo' | 'fundamentals'>('dojo');
  const [selectedPattern, setSelectedPattern] = useState<DsaProblem['pattern'] | 'All Patterns'>(
    'All Patterns',
  );
  const dsaFundamentals = useMemo(
    () => FUNDAMENTAL_TOPICS.filter((t) => t.pillar === 'dsa'),
    [],
  );
  const [selectedId, setSelectedId] = useState(DSA_PROBLEMS[0].id);
  const [showHintIdx, setShowHintIdx] = useState(0);
  const [showOptimal, setShowOptimal] = useState(false);
  const [runReport, setRunReport] = useState<DsaRunReport | null>(null);

  const visibleProblems = useMemo(() => {
    if (selectedPattern === 'All Patterns') return DSA_PROBLEMS;
    return DSA_PROBLEMS.filter((p) => p.pattern === selectedPattern);
  }, [selectedPattern]);

  const activeProblem =
    visibleProblems.find((p) => p.id === selectedId) ??
    DSA_PROBLEMS.find((p) => p.id === selectedId) ??
    visibleProblems[0] ??
    DSA_PROBLEMS[0];

  const code = dsaDrafts[activeProblem.id] ?? activeProblem.starterCode;
  const isSolved = solvedDsaIds.includes(activeProblem.id);

  const selectProblem = (problem: DsaProblem) => {
    setSelectedId(problem.id);
    setShowHintIdx(0);
    setShowOptimal(false);
    setRunReport(null);
  };

  const handleRunTests = () => {
    const report = runDsaSolution(activeProblem, code);
    setRunReport(report);
    const allPassed = !report.compileError && report.passedCount === report.totalCount;
    onSaveDraft(activeProblem.id, code, allPassed);
    if (allPassed) {
      onLogSession(`Passed DSA tests: ${activeProblem.title}`, 12);
    }
  };

  return (
    <div className="space-y-6">
      {/* Editorial Header & Pattern Strip */}
      <div className="border-b border-[var(--line-hairline)] pb-5 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <div className="font-mono-data text-[11.5px] text-[var(--accent-cobalt)] font-semibold">
            Senior Coding & Concurrency Dojo · {solvedDsaIds.length}/{DSA_PROBLEMS.length} patterns verified
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[var(--ink-primary)]">
            High-ROI DSA Without 500-Problem Grind
          </h1>
          <p className="text-[14.5px] text-[var(--ink-secondary)] max-w-[68ch]">
            Every pattern here maps directly to 10-YoE technical screens (interval windows, DAG dependency order, LRU caching, rate limiting, async pools, and core DP). Write JavaScript right here and execute live test suites in your browser.
          </p>
        </div>

        <div className="flex flex-wrap gap-1 border border-[var(--line-hairline)] rounded-[5px] p-1 bg-[var(--bg-recess)] shrink-0">
          <button
            type="button"
            onClick={() => setModeTab('dojo')}
            className={`btn-tactile px-3 py-1.5 rounded-[4px] text-[12.5px] font-medium inline-flex items-center gap-1.5 cursor-pointer ${
              modeTab === 'dojo'
                ? 'bg-[var(--bg-folio)] text-[var(--accent-cobalt)] border border-[var(--line-hairline)]'
                : 'text-[var(--ink-secondary)]'
            }`}
          >
            <Code size={15} weight={modeTab === 'dojo' ? 'fill' : 'regular'} />
            <span>Live Coding ({DSA_PROBLEMS.length})</span>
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
            <span>DSA Fundamentals ({dsaFundamentals.length})</span>
          </button>
        </div>
      </div>

      {modeTab === 'fundamentals' ? (
        <FundamentalsSheet
          title="DSA & Big-O Definitions (Rust Remover)"
          subtitle="Quickly re-anchor asymptotic bounds, hash collisions, heaps vs BSTs, BFS/DFS, Tries, and sorting invariants before writing code."
          topics={dsaFundamentals}
          refreshedIds={refreshedFundamentalIds}
          onToggleRefreshed={onToggleFundamental}
          defaultPersona="principal-architect"
          onLaunchRehearsal={onLaunchRehearsal}
        />
      ) : (
        <>
          <div className="flex flex-wrap gap-1.5">
            {PATTERNS.map((pattern) => {
              const active = selectedPattern === pattern;
              return (
                <button
                  key={pattern}
                  type="button"
                  onClick={() => setSelectedPattern(pattern)}
                  className={`btn-tactile px-2.5 py-1 rounded-[4px] text-[12px] font-medium border cursor-pointer ${
                    active
                      ? 'bg-[var(--bg-ink)] border-[var(--bg-ink)] text-[var(--ink-on-dark)]'
                      : 'bg-[var(--bg-folio)] border-[var(--line-hairline)] text-[var(--ink-secondary)] hover:border-[var(--line-strong)]'
                  }`}
                >
                  {pattern}
                </button>
              );
            })}
          </div>

      {/* Asymmetric Split Workbench (Problem Index List | Live Interactive Editor & Runner) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Clean Hairline Index List */}
        <div className="lg:col-span-4 folio-surface divide-y divide-[var(--line-hairline)]">
          {visibleProblems.map((prob) => {
            const active = prob.id === activeProblem.id;
            const solved = solvedDsaIds.includes(prob.id);
            const roleMatch = prob.roles.includes(activeRole);
            return (
              <button
                key={prob.id}
                type="button"
                onClick={() => selectProblem(prob)}
                className={`w-full text-left p-4 transition-colors cursor-pointer ${
                  active
                    ? 'bg-[var(--accent-cobalt-soft)] border-l-2 border-l-[var(--accent-cobalt)]'
                    : 'hover:bg-[var(--bg-recess)]/50'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-[11px] font-mono-data">
                  <span className="text-[var(--accent-cobalt)] font-semibold">{prob.pattern}</span>
                  <span className="text-[var(--ink-muted)]">
                    {solved ? '✓ Passed' : prob.difficulty}
                  </span>
                </div>
                <div className="font-display text-[15px] font-semibold text-[var(--ink-primary)] mt-1">
                  {prob.title}
                </div>
                {roleMatch && (
                  <div className="text-[11px] text-[var(--state-verified)] mt-1 font-medium">
                    High frequency for {activeRole.toUpperCase()}
                  </div>
                )}
              </button>
            );
          })}
        </div>

        {/* Right: Interactive Problem & Live Sandbox Runner */}
        <div className="lg:col-span-8 space-y-5">
          <div className="folio-surface p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--line-hairline)] pb-4">
              <div>
                <div className="flex flex-wrap items-center gap-2 text-[11.5px] font-mono-data">
                  <span className="px-2 py-0.5 rounded-[4px] bg-[var(--bg-recess)] text-[var(--ink-primary)]">
                    {activeProblem.pattern}
                  </span>
                  <span className="text-[var(--ink-muted)]">{activeProblem.difficulty}</span>
                  <span className="text-[var(--ink-muted)]">
                    Target: {activeProblem.timeComplexity} · {activeProblem.spaceComplexity}
                  </span>
                </div>
                <h2 className="font-display text-2xl font-semibold text-[var(--ink-primary)] mt-1.5">
                  {activeProblem.title}
                </h2>
              </div>

              {isSolved && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[4px] bg-[var(--state-verified-soft)] text-[var(--state-verified)] text-[12px] font-medium">
                  <CheckCircle size={15} weight="fill" />
                  <span>Verified</span>
                </span>
              )}
            </div>

            <p className="text-[14.5px] text-[var(--ink-primary)] leading-relaxed max-w-[68ch]">
              {activeProblem.prompt}
            </p>

            <div className="p-3 rounded-[5px] bg-[var(--bg-recess)] text-[12.5px] text-[var(--ink-secondary)]">
              <strong className="text-[var(--ink-primary)]">Why Big Tech asks this at 10 YoE:</strong>{' '}
              {activeProblem.whyAskedAt10YoE}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {activeProblem.examples.map((ex, i) => (
                <div
                  key={i}
                  className="p-3 rounded-[5px] border border-[var(--line-hairline)] bg-[var(--bg-desk)] font-mono-data text-[12px] space-y-1"
                >
                  <div>
                    <span className="text-[var(--ink-muted)]">In:</span> {ex.input}
                  </div>
                  <div>
                    <span className="text-[var(--ink-muted)]">Out:</span> {ex.output}
                  </div>
                  {ex.note && <div className="text-[var(--ink-muted)] font-sans">{ex.note}</div>}
                </div>
              ))}
            </div>

            {/* Interactive Code Editor */}
            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label
                  htmlFor="dsa-code-editor"
                  className="font-mono-data text-[12px] font-semibold text-[var(--ink-primary)]"
                >
                  Solution Workspace (JavaScript · function{' '}
                  <code className="text-[var(--accent-cobalt)]">{activeProblem.functionName}</code>)
                </label>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onSaveDraft(activeProblem.id, activeProblem.starterCode, false);
                      setRunReport(null);
                    }}
                    className="btn-tactile px-2.5 py-1 rounded-[4px] text-[11.5px] border border-[var(--line-hairline)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] inline-flex items-center gap-1 cursor-pointer"
                  >
                    <ArrowCounterClockwise size={12} />
                    <span>Reset Starter</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onSaveDraft(activeProblem.id, activeProblem.optimalCode, false);
                      setRunReport(null);
                    }}
                    className="btn-tactile px-2.5 py-1 rounded-[4px] text-[11.5px] border border-[var(--line-hairline)] text-[var(--accent-cobalt)] hover:bg-[var(--accent-cobalt-soft)] cursor-pointer"
                  >
                    Load Optimal Into Editor
                  </button>
                </div>
              </div>

              <textarea
                id="dsa-code-editor"
                rows={12}
                spellCheck={false}
                value={code}
                onChange={(e) => onSaveDraft(activeProblem.id, e.target.value, false)}
                className="w-full p-4 rounded-[6px] bg-[var(--bg-ink)] text-[#f3f0e8] font-mono-data text-[13px] leading-relaxed border border-[var(--line-strong)]"
              />
            </div>

            {/* Action Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleRunTests}
                  className="btn-tactile px-4 py-2 rounded-[5px] text-[13px] font-medium bg-[var(--accent-cobalt)] text-white hover:bg-[var(--accent-cobalt-bright)] inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Play size={15} weight="fill" />
                  <span>Run Live Tests ({activeProblem.testCases.length})</span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setShowHintIdx((prev) =>
                      prev < activeProblem.hints.length ? prev + 1 : 0,
                    )
                  }
                  className="btn-tactile px-3 py-2 rounded-[5px] text-[12.5px] font-medium border border-[var(--line-strong)] bg-[var(--bg-folio)] text-[var(--ink-primary)] inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Lightbulb size={15} />
                  <span>
                    {showHintIdx === 0
                      ? 'Reveal Hint 1'
                      : showHintIdx < activeProblem.hints.length
                        ? 'Next Hint'
                        : 'Hide Hints'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowOptimal((v) => !v)}
                  className="btn-tactile px-3 py-2 rounded-[5px] text-[12.5px] font-medium border border-[var(--line-hairline)] text-[var(--ink-secondary)] inline-flex items-center gap-1.5 cursor-pointer"
                >
                  {showOptimal ? <EyeSlash size={15} /> : <Eye size={15} />}
                  <span>{showOptimal ? 'Hide Optimal' : 'Compare Optimal'}</span>
                </button>
              </div>

              <button
                type="button"
                onClick={() =>
                  onLaunchRehearsal({
                    persona: 'principal-architect',
                    topic: `Code Review: ${activeProblem.title}`,
                    initialDraft: `Please critique my solution for "${activeProblem.title}" on clarity, edge cases, and Big-O complexity:\n\n\`\`\`js\n${code}\n\`\`\``,
                    contextNote: `DSA Pattern: ${activeProblem.pattern}. Target complexity: ${activeProblem.timeComplexity} / ${activeProblem.spaceComplexity}.`,
                    openDrawerOnly: true,
                  })
                }
                className="btn-tactile px-3.5 py-2 rounded-[5px] text-[12.5px] font-medium bg-[var(--bg-ink)] text-[var(--ink-on-dark)] inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Sparkle size={14} weight="fill" />
                <span>Review With Groq</span>
              </button>
            </div>

            {/* Live Test Output Console */}
            {runReport && (
              <div className="p-4 rounded-[6px] border border-[var(--line-strong)] bg-[var(--bg-desk)] space-y-2.5">
                {runReport.compileError ? (
                  <div className="flex items-start gap-2 text-[13px] text-[var(--state-alert)] font-mono-data">
                    <WarningCircle size={17} weight="fill" className="shrink-0 mt-0.5" />
                    <span>{runReport.compileError}</span>
                  </div>
                ) : (
                  <>
                    <div className="flex items-center justify-between gap-2 text-[13px] font-semibold">
                      <span
                        className={
                          runReport.passedCount === runReport.totalCount
                            ? 'text-[var(--state-verified)]'
                            : 'text-[var(--state-stretch)]'
                        }
                      >
                        {runReport.passedCount} / {runReport.totalCount} Assertions Passed
                      </span>
                      <span className="font-mono-data text-[11.5px] text-[var(--ink-muted)]">
                        In-browser strict sandbox
                      </span>
                    </div>

                    <div className="space-y-1.5">
                      {runReport.results.map((r) => (
                        <div
                          key={r.name}
                          className={`p-2.5 rounded-[5px] border font-mono-data text-[12px] flex flex-col sm:flex-row sm:items-center justify-between gap-2 ${
                            r.passed
                              ? 'bg-[var(--state-verified-soft)] border-[var(--state-verified)]/25 text-[var(--ink-primary)]'
                              : 'bg-[var(--state-alert-soft)] border-[var(--state-alert)]/25 text-[var(--ink-primary)]'
                          }`}
                        >
                          <div>
                            <strong>{r.passed ? 'PASS' : 'FAIL'}</strong> · {r.name}
                            {!r.passed && (
                              <div className="text-[11.5px] mt-1 text-[var(--ink-secondary)]">
                                Got: {r.error ? `Error(${r.error})` : r.actualText} | Expected: {r.expectedText}
                              </div>
                            )}
                          </div>
                          <span className="text-[11px] text-[var(--ink-muted)] shrink-0">
                            {r.elapsedMs} ms
                          </span>
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </div>
            )}

            {/* Progressive Hints */}
            {showHintIdx > 0 && (
              <div className="p-3.5 rounded-[5px] bg-[var(--accent-cobalt-soft)] border border-[var(--accent-cobalt)]/25 space-y-1.5">
                {activeProblem.hints.slice(0, showHintIdx).map((hint, idx) => (
                  <p key={hint} className="text-[13px] text-[var(--ink-primary)]">
                    <strong>Hint {idx + 1}:</strong> {hint}
                  </p>
                ))}
              </div>
            )}

            {/* Optimal Walkthrough */}
            {showOptimal && (
              <div className="space-y-2">
                <div className="text-[12px] font-mono-data font-semibold text-[var(--state-verified)]">
                  Reference Solution ({activeProblem.timeComplexity} time · {activeProblem.spaceComplexity} space)
                </div>
                <pre className="p-4 rounded-[6px] bg-[var(--bg-ink)] text-[#f3f0e8] font-mono-data text-[12.5px] overflow-x-auto m-0">
                  <code>{activeProblem.optimalCode}</code>
                </pre>
              </div>
            )}
          </div>
        </div>
      </div>
        </>
      )}
    </div>
  );
}
