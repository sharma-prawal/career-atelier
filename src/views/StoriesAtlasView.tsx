import {
  ArrowRight,
  BookOpen,
  Buildings,
  CheckCircle,
  Circle,
  DownloadSimple,
  Feather,
  MagnifyingGlass,
  MapTrifold,
  Plus,
  Sparkle,
  Star,
  TrendUp,
  UploadSimple,
  Waveform,
  X,
} from '@phosphor-icons/react';
import { motion, useReducedMotion } from 'motion/react';
import { useMemo, useRef, useState } from 'react';
import { ConfidenceMetronome } from '../components/ConfidenceMetronome';
import { FundamentalsSheet } from '../components/FundamentalsSheet';
import { FUNDAMENTAL_TOPICS } from '../data/fundamentals';
import { ROLE_CALIBRATION } from '../data/prawalProfile';
import { COMPANY_LOOPS, TWELVE_WEEK_ATLAS } from '../data/roadmap';
import type { RehearsalLaunchIntent } from '../services/storage';
import type { StoryCard, StudioRoom, StudioState, TargetRole } from '../types/studio';

interface StoriesAtlasViewProps {
  state: StudioState;
  envConfigured: boolean;
  onUpdateStory: (storyId: string, patch: Partial<StoryCard>) => void;
  onAddStory: (story: StoryCard) => void;
  onToggleTask: (taskId: string) => void;
  onToggleFundamental: (id: string) => void;
  onSelectRoom: (room: StudioRoom) => void;
  onSelectCompany: (companyId: string) => void;
  onLogSession: (summary: string, minutes: number) => void;
  onLaunchRehearsal: (intent: Omit<RehearsalLaunchIntent, 'nonce'>) => void;
  onExportBackup: () => string;
  onImportBackup: (json: string) => void;
}

const ROLE_FILTERS: Array<{ id: TargetRole | 'all'; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'em', label: 'EM' },
  { id: 'tech-lead', label: 'Tech Lead' },
  { id: 'ai-lead', label: 'AI Lead' },
  { id: 'architect', label: 'Architect' },
];

export function StoriesAtlasView({
  state,
  envConfigured,
  onUpdateStory,
  onAddStory,
  onToggleTask,
  onToggleFundamental,
  onSelectRoom,
  onSelectCompany,
  onLogSession,
  onLaunchRehearsal,
  onExportBackup,
  onImportBackup,
}: StoriesAtlasViewProps) {
  const shouldReduceMotion = useReducedMotion();
  const [subView, setSubView] = useState<
    'stories' | 'roadmap' | 'companies' | 'journal' | 'fundamentals'
  >('stories');
  const emFundamentals = useMemo(
    () => FUNDAMENTAL_TOPICS.filter((t) => t.pillar === 'stories'),
    [],
  );

  // Story Vault state
  const [roleFilter, setRoleFilter] = useState<TargetRole | 'all'>(state.activeRole);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStoryId, setSelectedStoryId] = useState(state.stories[0]?.id ?? '');
  const [detailTab, setDetailTab] = useState<'pitch' | 'star' | 'probes'>('pitch');
  const [pitchMode, setPitchMode] = useState<'cues' | 'blind' | 'full'>('cues');
  const [showAddForm, setShowAddForm] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newProject, setNewProject] = useState('');
  const [newPitch, setNewPitch] = useState('');

  // Roadmap & Backup state
  const [selectedPhase, setSelectedPhase] = useState<1 | 2 | 3>(1);
  const [backupNotice, setBackupNotice] = useState('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const filteredStories = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return state.stories.filter((story) => {
      const matchesRole = roleFilter === 'all' || story.roles.includes(roleFilter);
      if (!matchesRole) return false;
      if (!q) return true;
      return (
        story.title.toLowerCase().includes(q) ||
        story.sourceProject.toLowerCase().includes(q) ||
        story.domain.toLowerCase().includes(q)
      );
    });
  }, [state.stories, roleFilter, searchQuery]);

  const activeStory =
    filteredStories.find((s) => s.id === selectedStoryId) ??
    state.stories.find((s) => s.id === selectedStoryId) ??
    filteredStories[0] ??
    state.stories[0];

  const totalTasks = TWELVE_WEEK_ATLAS.reduce((acc, w) => acc + w.tasks.length, 0);
  const roadmapPct = Math.round(
    (state.completedTaskIds.length / Math.max(1, totalTasks)) * 100,
  );
  const visibleWeeks = TWELVE_WEEK_ATLAS.filter((w) => w.phase === selectedPhase);
  const activeCompany =
    COMPANY_LOOPS.find((c) => c.id === state.selectedCompanyId) ?? COMPANY_LOOPS[0];

  const handleCreateStory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newPitch.trim()) return;
    const created: StoryCard = {
      id: `story-custom-${Date.now()}`,
      title: newTitle.trim(),
      domain: 'People & Delivery',
      roles: ['em', 'tech-lead', 'ai-lead', 'architect'],
      sourceProject: newProject.trim() || 'Personal Experience',
      metrics: ['Added in Story Vault'],
      situation: 'Context captured in your custom rehearsal notes.',
      task: 'Clarify your personal responsibility and decision.',
      action: newPitch.trim(),
      result: 'Measurable outcome and reflection.',
      leadershipLesson: 'What this taught you about leading teams or systems.',
      executivePitch90s: newPitch.trim(),
      toughFollowUps: [
        'What would you do differently today?',
        'What exact call was yours vs the broader team?',
      ],
      confidence: 3,
      rehearsalCount: 0,
      customNotes: '',
      isCustom: true,
    };
    onAddStory(created);
    setSelectedStoryId(created.id);
    setNewTitle('');
    setNewProject('');
    setNewPitch('');
    setShowAddForm(false);
  };

  const handleDownloadJson = () => {
    const data = onExportBackup();
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `prawal-atelier-backup-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
    setBackupNotice('Studio progress exported cleanly.');
  };

  const handleUploadJson = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      onImportBackup(text);
      setBackupNotice('Studio progress restored.');
    } catch {
      setBackupNotice('Invalid JSON backup file.');
    } finally {
      event.target.value = '';
    }
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-[var(--line-hairline)] pb-4 flex flex-col lg:flex-row lg:items-end justify-between gap-3">
        <div className="space-y-1">
          <div className="font-mono-data text-[11.5px] text-[var(--accent-cobalt)] font-semibold">
            Behavioral Mastery, 12-Week Plan & Target Companies
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[var(--ink-primary)]">
            Stories, Roadmaps & Company Dossiers
          </h1>
          <p className="text-[13.5px] text-[var(--ink-secondary)] max-w-[68ch]">
            Practice from Anchor Cues or Blind 90s Mic mode instead of reading scripts, walk your 12-week atlas, and test target company prompts.
          </p>
        </div>

        <div className="flex flex-wrap lg:flex-nowrap gap-1 border border-[var(--line-hairline)] rounded-[5px] p-1 bg-[var(--bg-recess)] shrink-0">
          {(
            [
              { id: 'stories', label: `Stories (${state.stories.length})`, icon: Feather },
              { id: 'roadmap', label: `12-Wk (${roadmapPct}%)`, icon: MapTrifold },
              { id: 'companies', label: `Companies (${COMPANY_LOOPS.length})`, icon: Buildings },
              { id: 'journal', label: `Journal (${state.evaluations.length})`, icon: TrendUp },
              { id: 'fundamentals', label: `EM Basics (${emFundamentals.length})`, icon: BookOpen },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = subView === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSubView(tab.id)}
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

      {subView === 'stories' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5">
              {ROLE_FILTERS.map((filter) => (
                <button
                  key={filter.id}
                  type="button"
                  onClick={() => setRoleFilter(filter.id)}
                  className={`btn-tactile px-3 py-1 rounded-[4px] text-[12px] font-medium border cursor-pointer ${
                    roleFilter === filter.id
                      ? 'bg-[var(--bg-ink)] border-[var(--bg-ink)] text-[var(--ink-on-dark)]'
                      : 'bg-[var(--bg-folio)] border-[var(--line-hairline)] text-[var(--ink-secondary)]'
                  }`}
                >
                  {filter.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="relative w-full sm:w-[220px]">
                <MagnifyingGlass
                  size={14}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--ink-muted)]"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search stories..."
                  aria-label="Search stories"
                  className="w-full pl-8 pr-3 py-1.5 text-[12.5px] rounded-[5px] border border-[var(--line-hairline)] bg-[var(--bg-folio)]"
                />
              </div>

              <button
                type="button"
                onClick={() => setShowAddForm((v) => !v)}
                className="btn-tactile px-3 py-1.5 rounded-[5px] text-[12.5px] font-medium border border-[var(--line-strong)] bg-[var(--bg-folio)] inline-flex items-center gap-1 cursor-pointer"
              >
                {showAddForm ? <X size={14} /> : <Plus size={14} weight="bold" />}
                <span>{showAddForm ? 'Cancel' : 'New Story'}</span>
              </button>
            </div>
          </div>

          {showAddForm && (
            <form onSubmit={handleCreateStory} className="folio-surface p-5 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="custom-story-title" className="block text-[12px] font-semibold mb-1">
                    Title
                  </label>
                  <input
                    id="custom-story-title"
                    required
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder="e.g., Navigating a tough sprint trade-off with a UK VP"
                    className="w-full px-3 py-2 text-[13px] rounded-[5px] border border-[var(--line-strong)] bg-[var(--bg-desk)]"
                  />
                </div>
                <div>
                  <label htmlFor="custom-story-proj" className="block text-[12px] font-semibold mb-1">
                    Project / Team
                  </label>
                  <input
                    id="custom-story-proj"
                    value={newProject}
                    onChange={(e) => setNewProject(e.target.value)}
                    placeholder="e.g., Data Refinery / Payliance"
                    className="w-full px-3 py-2 text-[13px] rounded-[5px] border border-[var(--line-strong)] bg-[var(--bg-desk)]"
                  />
                </div>
              </div>
              <div>
                <label htmlFor="custom-story-body" className="block text-[12px] font-semibold mb-1">
                  90s Spoken Draft
                </label>
                <textarea
                  id="custom-story-body"
                  required
                  rows={3}
                  value={newPitch}
                  onChange={(e) => setNewPitch(e.target.value)}
                  className="w-full p-3 text-[13px] rounded-[5px] border border-[var(--line-strong)] bg-[var(--bg-desk)]"
                />
              </div>
              <div className="flex justify-end">
                <button
                  type="submit"
                  className="btn-tactile px-4 py-1.5 rounded-[5px] text-[13px] font-medium bg-[var(--accent-cobalt)] text-white cursor-pointer"
                >
                  Add Story Card
                </button>
              </div>
            </form>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-5 folio-surface divide-y divide-[var(--line-hairline)]">
              {filteredStories.map((story) => {
                const selected = activeStory?.id === story.id;
                return (
                  <button
                    key={story.id}
                    type="button"
                    onClick={() => setSelectedStoryId(story.id)}
                    className={`w-full text-left p-4 cursor-pointer transition-colors ${
                      selected
                        ? 'bg-[var(--accent-cobalt-soft)] border-l-2 border-l-[var(--accent-cobalt)]'
                        : 'hover:bg-[var(--bg-recess)]/50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-[11px] font-mono-data">
                      <span className="text-[var(--accent-cobalt)] font-semibold">{story.domain}</span>
                      <span className="text-[var(--ink-muted)]">
                        Conf {story.confidence}/5 · {story.rehearsalCount} reps
                      </span>
                    </div>
                    <h3 className="font-display text-[15px] font-semibold text-[var(--ink-primary)] mt-1 leading-snug">
                      {story.title}
                    </h3>
                  </button>
                );
              })}
            </div>

            {activeStory && (
              <motion.div
                key={activeStory.id}
                initial={shouldReduceMotion ? false : { opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.18, ease: [0.23, 1, 0.32, 1] }}
                className="lg:col-span-7 folio-surface p-5 sm:p-6 space-y-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--line-hairline)] pb-4">
                  <div>
                    <div className="text-[11.5px] font-mono-data text-[var(--ink-muted)]">
                      {activeStory.sourceProject}
                    </div>
                    <h2 className="font-display text-xl font-semibold text-[var(--ink-primary)] mt-0.5">
                      {activeStory.title}
                    </h2>
                  </div>

                  <div className="folio-recess px-3 py-1.5 flex items-center gap-1.5">
                    <span className="text-[11px] font-mono-data text-[var(--ink-muted)] mr-1">
                      Conf:
                    </span>
                    {([1, 2, 3, 4, 5] as const).map((lvl) => (
                      <button
                        key={lvl}
                        type="button"
                        aria-label={`Set story confidence ${lvl} of 5`}
                        onClick={() => onUpdateStory(activeStory.id, { confidence: lvl })}
                        className="cursor-pointer"
                      >
                        <Star
                          size={15}
                          weight={lvl <= activeStory.confidence ? 'fill' : 'regular'}
                          className={
                            lvl <= activeStory.confidence
                              ? 'text-[var(--accent-cobalt)]'
                              : 'text-[var(--line-strong)]'
                          }
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex flex-wrap gap-1 border border-[var(--line-hairline)] rounded-[5px] p-1 bg-[var(--bg-recess)] w-fit">
                  {(
                    [
                      { id: 'pitch', label: '90s Executive Pitch' },
                      { id: 'star', label: 'STAR+L Breakdown' },
                      { id: 'probes', label: `Probes (${activeStory.toughFollowUps.length})` },
                    ] as const
                  ).map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setDetailTab(t.id)}
                      className={`px-3 py-1 rounded-[4px] text-[12px] font-medium cursor-pointer ${
                        detailTab === t.id
                          ? 'bg-[var(--bg-folio)] text-[var(--accent-cobalt)]'
                          : 'text-[var(--ink-secondary)]'
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>

                {detailTab === 'pitch' && (
                  <div className="p-4 rounded-[5px] bg-[var(--accent-cobalt-soft)] border border-[var(--accent-cobalt)]/20 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="font-mono-data text-[11px] font-semibold text-[var(--accent-cobalt)]">
                        {pitchMode === 'cues'
                          ? 'Anti-Script Mode · Speak Naturally From Cues'
                          : pitchMode === 'blind'
                            ? 'Blind 90s Mic · Metrics Only (Speak Cold)'
                            : 'Full Spoken Reference Hook'}
                      </div>
                      <div className="flex gap-1 rounded-[4px] border border-[var(--accent-cobalt)]/25 bg-[var(--bg-folio)] p-0.5">
                        {(
                          [
                            { id: 'cues', label: 'Anchor Cues' },
                            { id: 'blind', label: 'Blind 90s' },
                            { id: 'full', label: 'Full Script' },
                          ] as const
                        ).map((mode) => (
                          <button
                            key={mode.id}
                            type="button"
                            onClick={() => setPitchMode(mode.id)}
                            className={`px-2 py-0.5 rounded-[3px] text-[11px] font-medium cursor-pointer transition-colors ${
                              pitchMode === mode.id
                                ? 'bg-[var(--accent-cobalt)] text-white'
                                : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                            }`}
                          >
                            {mode.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {pitchMode === 'cues' && (
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[12.5px]">
                        <div className="p-2.5 rounded-[4px] bg-[var(--bg-folio)] border border-[var(--line-hairline)]">
                          <div className="font-mono-data text-[10px] font-semibold text-[var(--accent-cobalt)] uppercase">
                            1. Open With Stakes
                          </div>
                          <p className="text-[var(--ink-primary)] mt-1 leading-snug">
                            {activeStory.sourceProject}: {activeStory.task}
                          </p>
                        </div>
                        <div className="p-2.5 rounded-[4px] bg-[var(--bg-folio)] border border-[var(--line-hairline)]">
                          <div className="font-mono-data text-[10px] font-semibold text-[var(--state-verified)] uppercase">
                            2. Proof Metrics
                          </div>
                          <ul className="mt-1 space-y-0.5 font-mono-data text-[11.5px] text-[var(--ink-primary)]">
                            {activeStory.metrics.map((metric) => (
                              <li key={metric}>· {metric}</li>
                            ))}
                          </ul>
                        </div>
                        <div className="p-2.5 rounded-[4px] bg-[var(--bg-folio)] border border-[var(--line-hairline)]">
                          <div className="font-mono-data text-[10px] font-semibold text-[var(--state-stretch)] uppercase">
                            3. Land Leadership Lesson
                          </div>
                          <p className="text-[var(--ink-primary)] mt-1 leading-snug">
                            {activeStory.leadershipLesson}
                          </p>
                        </div>
                      </div>
                    )}

                    {pitchMode === 'blind' && (
                      <div className="p-3.5 rounded-[4px] bg-[var(--bg-folio)] border border-dashed border-[var(--accent-cobalt)]/40 text-center space-y-2">
                        <div className="text-[12.5px] font-medium text-[var(--ink-secondary)]">
                          Prose hidden: hit Speak Answer below and weave these proof numbers naturally:
                        </div>
                        <div className="flex flex-wrap justify-center gap-2">
                          {activeStory.metrics.map((metric) => (
                            <span
                              key={metric}
                              className="px-2.5 py-1 rounded-[4px] bg-[var(--bg-ink)] text-[var(--ink-on-dark)] font-mono-data text-[11.5px] font-semibold"
                            >
                              {metric}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {pitchMode === 'full' && (
                      <p className="text-[14px] text-[var(--ink-primary)] leading-relaxed">
                        {activeStory.executivePitch90s}
                      </p>
                    )}
                  </div>
                )}

                {detailTab === 'star' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[13px]">
                    <div className="folio-recess p-3.5">
                      <div className="font-semibold mb-1">Situation</div>
                      <p className="text-[var(--ink-secondary)]">{activeStory.situation}</p>
                    </div>
                    <div className="folio-recess p-3.5">
                      <div className="font-semibold mb-1">Task</div>
                      <p className="text-[var(--ink-secondary)]">{activeStory.task}</p>
                    </div>
                    <div className="folio-recess p-3.5">
                      <div className="font-semibold mb-1">Action</div>
                      <p className="text-[var(--ink-secondary)]">{activeStory.action}</p>
                    </div>
                    <div className="folio-recess p-3.5">
                      <div className="font-semibold text-[var(--state-verified)] mb-1">
                        Result & Lesson
                      </div>
                      <p className="text-[var(--ink-secondary)]">
                        {activeStory.result} <strong>Takeaway:</strong> {activeStory.leadershipLesson}
                      </p>
                    </div>
                  </div>
                )}

                {detailTab === 'probes' && (
                  <div className="space-y-2">
                    {activeStory.toughFollowUps.map((q) => (
                      <div
                        key={q}
                        className="p-3 rounded-[5px] border border-[var(--line-hairline)] bg-[var(--bg-desk)] flex items-start justify-between gap-3"
                      >
                        <p className="text-[13px] font-medium text-[var(--ink-primary)]">“{q}”</p>
                        <button
                          type="button"
                          onClick={() =>
                            onLaunchRehearsal({
                              persona: 'bar-raiser',
                              topic: `${activeStory.title} (Follow-Up)`,
                              initialDraft: `Probe: "${q}"\n\nMy response: ${activeStory.customNotes || activeStory.executivePitch90s}`,
                              contextNote: `Probe Prawal strictly on this follow-up for ${activeStory.sourceProject}.`,
                              openDrawerOnly: true,
                            })
                          }
                          className="btn-tactile px-2.5 py-1 rounded-[4px] text-[11.5px] font-medium bg-[var(--accent-cobalt)] text-white shrink-0 cursor-pointer"
                        >
                          Drill
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                <ConfidenceMetronome
                  envConfigured={envConfigured}
                  compact
                  onTranscriptReady={(transcript, durationSeconds, wpm) => {
                    const line = `[Spoken ${durationSeconds}s · ${wpm} WPM] ${transcript}`;
                    onUpdateStory(activeStory.id, {
                      customNotes: activeStory.customNotes
                        ? `${activeStory.customNotes}\n\n${line}`
                        : line,
                      rehearsalCount: activeStory.rehearsalCount + 1,
                      lastPracticedAt: new Date().toISOString(),
                    });
                    onLogSession(
                      `Rehearsed story: ${activeStory.title}`,
                      Math.max(3, Math.ceil(durationSeconds / 60)),
                    );
                  }}
                />

                <div>
                  <label
                    htmlFor="story-vault-notes"
                    className="block text-[12px] font-semibold mb-1"
                  >
                    Your Phrasing & Transcript Notes
                  </label>
                  <textarea
                    id="story-vault-notes"
                    rows={3}
                    value={activeStory.customNotes}
                    onChange={(e) => onUpdateStory(activeStory.id, { customNotes: e.target.value })}
                    placeholder="Practice speaking or drafting your natural phrasing..."
                    className="w-full p-3 text-[13px] rounded-[5px] border border-[var(--line-strong)] bg-[var(--bg-desk)]"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[var(--line-hairline)]">
                  <button
                    type="button"
                    onClick={() => {
                      onUpdateStory(activeStory.id, {
                        rehearsalCount: activeStory.rehearsalCount + 1,
                        lastPracticedAt: new Date().toISOString(),
                      });
                      onLogSession(`Rehearsed story: ${activeStory.title}`, 8);
                    }}
                    className="btn-tactile px-3 py-1.5 rounded-[5px] text-[12.5px] font-medium bg-[var(--state-verified-soft)] border border-[var(--state-verified)]/30 text-[var(--state-verified)] inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <CheckCircle size={15} weight="fill" />
                    <span>Log +1 Rep ({activeStory.rehearsalCount})</span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      onLaunchRehearsal({
                        persona: activeStory.domain === 'AI & MCP' ? 'ai-panelist' : 'warm-coach',
                        topic: activeStory.title,
                        initialDraft: activeStory.customNotes.trim() || activeStory.executivePitch90s,
                        contextNote: `Project: ${activeStory.sourceProject}. Metrics: ${activeStory.metrics.join(', ')}.`,
                        openDrawerOnly: true,
                      })
                    }
                    className="btn-tactile px-4 py-1.5 rounded-[5px] text-[13px] font-medium bg-[var(--accent-cobalt)] text-white inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Sparkle size={14} weight="fill" />
                    <span>Polish With Groq</span>
                    <Waveform size={14} />
                  </button>
                </div>
              </motion.div>
            )}
          </div>
        </div>
      )}

      {subView === 'roadmap' && (
        <div className="space-y-5">
          <div className="folio-surface p-4 flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1 flex-1 min-w-[220px]">
              <div className="flex items-center justify-between text-[12px] font-mono-data">
                <span className="font-semibold text-[var(--ink-primary)]">
                  12-Week Readiness Progress
                </span>
                <span className="text-[var(--accent-cobalt)] font-semibold">
                  {state.completedTaskIds.length}/{totalTasks} milestones ({roadmapPct}%)
                </span>
              </div>
              <div className="h-2 rounded-full bg-[var(--bg-recess)] overflow-hidden">
                <div
                  style={{ width: `${roadmapPct}%` }}
                  className="h-full bg-[var(--accent-cobalt)] transition-all duration-300"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {(
              [
                { phase: 1 as const, title: 'Weeks 1–4 · Reset & Foundations', sub: 'DSA warmups, MERN internals, 3-chapter narrative' },
                { phase: 2 as const, title: 'Weeks 5–8 · Scale & GenAI Rigor', sub: 'Latency math, RAG/MCP evals, SQL locking, Bar Raisers' },
                { phase: 3 as const, title: 'Weeks 9–12 · Target Loops', sub: 'Fintech & Global Big Tech simulation + leveling polish' },
              ] as const
            ).map((p) => {
              const phaseWeeks = TWELVE_WEEK_ATLAS.filter((w) => w.phase === p.phase);
              const phaseTotal = phaseWeeks.reduce((acc, w) => acc + w.tasks.length, 0);
              const phaseDone = phaseWeeks.reduce(
                (acc, w) =>
                  acc + w.tasks.filter((t) => state.completedTaskIds.includes(t.id)).length,
                0,
              );
              const active = selectedPhase === p.phase;
              return (
                <button
                  key={p.phase}
                  type="button"
                  onClick={() => setSelectedPhase(p.phase)}
                  className={`btn-tactile text-left p-4 rounded-[6px] border cursor-pointer ${
                    active
                      ? 'bg-[var(--accent-cobalt-soft)] border-[var(--accent-cobalt)]'
                      : 'bg-[var(--bg-folio)] border-[var(--line-hairline)]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display text-[15px] font-semibold">{p.title}</span>
                    <span className="font-mono-data text-[12px] text-[var(--accent-cobalt)]">
                      {phaseDone}/{phaseTotal}
                    </span>
                  </div>
                  <p className="text-[12.5px] text-[var(--ink-secondary)] mt-1">{p.sub}</p>
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {visibleWeeks.map((week) => (
              <div key={week.week} className="folio-surface p-5 space-y-4">
                <div>
                  <div className="flex items-center justify-between text-[11.5px] font-mono-data text-[var(--ink-muted)]">
                    <span>Week {week.week}</span>
                    <span>~{week.tasks.reduce((s, t) => s + t.minutes, 0)}m</span>
                  </div>
                  <h2 className="font-display text-[17px] font-semibold text-[var(--ink-primary)] mt-0.5">
                    {week.theme}
                  </h2>
                  <p className="text-[13px] text-[var(--ink-secondary)] mt-0.5">{week.calmGoal}</p>
                </div>

                <div className="divide-y divide-[var(--line-hairline)] border-t border-[var(--line-hairline)]">
                  {week.tasks.map((task) => {
                    const done = state.completedTaskIds.includes(task.id);
                    return (
                      <div key={task.id} className="py-2.5 flex items-start justify-between gap-3">
                        <button
                          type="button"
                          onClick={() => onToggleTask(task.id)}
                          className="flex items-start gap-2.5 text-left flex-1 cursor-pointer"
                        >
                          {done ? (
                            <CheckCircle
                              size={17}
                              weight="fill"
                              className="text-[var(--state-verified)] shrink-0 mt-0.5"
                            />
                          ) : (
                            <Circle size={17} className="text-[var(--ink-muted)] shrink-0 mt-0.5" />
                          )}
                          <span
                            className={`text-[13px] ${
                              done ? 'line-through text-[var(--ink-muted)]' : 'text-[var(--ink-primary)]'
                            }`}
                          >
                            {task.label}
                          </span>
                        </button>

                        <button
                          type="button"
                          onClick={() => onSelectRoom(task.room)}
                          className="text-[11.5px] font-mono-data text-[var(--accent-cobalt)] hover:underline inline-flex items-center gap-0.5 shrink-0 cursor-pointer"
                        >
                          <span>Open</span>
                          <ArrowRight size={11} />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {subView === 'companies' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 folio-surface divide-y divide-[var(--line-hairline)]">
            {COMPANY_LOOPS.map((comp) => {
              const selected = comp.id === activeCompany.id;
              return (
                <button
                  key={comp.id}
                  type="button"
                  onClick={() => onSelectCompany(comp.id)}
                  className={`w-full text-left p-4 cursor-pointer transition-colors ${
                    selected
                      ? 'bg-[var(--accent-cobalt-soft)] border-l-2 border-l-[var(--accent-cobalt)]'
                      : 'hover:bg-[var(--bg-recess)]/50'
                  }`}
                >
                  <div className="flex items-center justify-between text-[11px] font-mono-data">
                    <span className="text-[var(--accent-cobalt)] font-semibold">{comp.tier}</span>
                    {comp.bestFitRoles.includes(state.activeRole) && (
                      <span className="text-[var(--state-verified)]">Track Fit</span>
                    )}
                  </div>
                  <div className="font-display text-[15.5px] font-semibold text-[var(--ink-primary)] mt-0.5">
                    {comp.company}
                  </div>
                  <div className="text-[12px] text-[var(--ink-muted)]">{comp.locationContext}</div>
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-7 folio-surface p-6 space-y-5">
            <div className="border-b border-[var(--line-hairline)] pb-4">
              <span className="font-mono-data text-[11.5px] text-[var(--ink-muted)]">
                {activeCompany.tier} · {activeCompany.locationContext}
              </span>
              <h2 className="font-display text-2xl font-semibold text-[var(--ink-primary)] mt-1">
                {activeCompany.company}
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-[5px] bg-[var(--state-verified-soft)] border border-[var(--state-verified)]/25">
                <div className="text-[12px] font-semibold text-[var(--state-verified)]">
                  Your Unfair Advantage
                </div>
                <p className="text-[13px] mt-1 leading-relaxed">
                  {activeCompany.yourUnfairAdvantage}
                </p>
              </div>
              <div className="p-4 rounded-[5px] bg-[var(--state-stretch-soft)] border border-[var(--state-stretch)]/25">
                <div className="text-[12px] font-semibold text-[var(--state-stretch)]">
                  Watch Out Specifically
                </div>
                <p className="text-[13px] mt-1 leading-relaxed">{activeCompany.watchOutFor}</p>
              </div>
            </div>

            <div>
              <h3 className="text-[13.5px] font-semibold mb-2">Typical Loop Stages</h3>
              <ol className="space-y-1.5 list-decimal pl-5 text-[13px] text-[var(--ink-secondary)]">
                {activeCompany.loopStages.map((stage) => (
                  <li key={stage}>{stage}</li>
                ))}
              </ol>
            </div>

            <div className="p-4 rounded-[5px] bg-[var(--accent-cobalt-soft)] border border-[var(--accent-cobalt)]/25 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <div className="font-mono-data text-[11px] font-semibold text-[var(--accent-cobalt)]">
                  Signature Realistic Prompt
                </div>
                <p className="text-[13.5px] font-medium mt-1">“{activeCompany.samplePrompt}”</p>
              </div>
              <button
                type="button"
                onClick={() =>
                  onLaunchRehearsal({
                    persona: activeCompany.bestFitRoles.includes('ai-lead')
                      ? 'ai-panelist'
                      : 'principal-architect',
                    topic: `${activeCompany.company} Mock Loop`,
                    initialDraft: `Simulate a ${activeCompany.company} interview loop on:\n"${activeCompany.samplePrompt}"\n\nAsk your opening probing question.`,
                    contextNote: `Company: ${activeCompany.company}. Advantage: ${activeCompany.yourUnfairAdvantage}.`,
                    openDrawerOnly: true,
                  })
                }
                className="btn-tactile px-4 py-2 rounded-[5px] text-[13px] font-medium bg-[var(--accent-cobalt)] text-white shrink-0 inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Sparkle size={14} weight="fill" />
                <span>Start Mock</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {subView === 'journal' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 folio-surface p-5 space-y-4">
            <h2 className="font-display text-lg font-semibold">Scored Mock Evaluations</h2>
            {state.evaluations.length === 0 ? (
              <div className="folio-recess p-5 text-center space-y-2">
                <p className="text-[13.5px] text-[var(--ink-secondary)]">
                  No scored rounds yet. Open Groq Buddy and click <strong>Score This Round</strong> after a short mock exchange.
                </p>
                <button
                  type="button"
                  onClick={() => onSelectRoom('rehearsal')}
                  className="btn-tactile px-3.5 py-1.5 rounded-[5px] text-[12.5px] font-medium bg-[var(--accent-cobalt)] text-white cursor-pointer"
                >
                  Open Groq Stage
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {state.evaluations.map((ev) => (
                  <div key={ev.id} className="folio-recess p-4 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <span className="font-mono-data text-[11px] text-[var(--ink-muted)]">
                          {new Date(ev.createdAt).toLocaleDateString()} ·{' '}
                          {ROLE_CALIBRATION[ev.role].shortTitle}
                        </span>
                        <h3 className="font-display text-[15px] font-semibold">{ev.topic}</h3>
                      </div>
                      <span className="font-mono-data text-[14px] font-semibold text-[var(--state-verified)]">
                        {ev.overallScore} / 5.0
                      </span>
                    </div>
                    <p className="text-[12.5px] text-[var(--ink-secondary)]">
                      <strong>Landed:</strong> {ev.whatLanded}
                    </p>
                    <p className="text-[12.5px] text-[var(--ink-primary)]">
                      <strong>Saved Hook:</strong> “{ev.rewrittenHook}”
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="lg:col-span-5 space-y-4">
            <div className="folio-surface p-5 space-y-3">
              <h2 className="font-display text-lg font-semibold">Portable 3-Month Backup</h2>
              <p className="text-[13px] text-[var(--ink-secondary)]">
                Saves DSA drafts, mastered GenAI/MERN cards, story notes, and mock scorecards safely as JSON.
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleDownloadJson}
                  className="btn-tactile px-3.5 py-2 rounded-[5px] text-[12.5px] font-medium border border-[var(--line-strong)] bg-[var(--bg-recess)] inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <DownloadSimple size={15} />
                  <span>Export JSON</span>
                </button>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="btn-tactile px-3.5 py-2 rounded-[5px] text-[12.5px] font-medium border border-[var(--line-hairline)] bg-[var(--bg-folio)] inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <UploadSimple size={15} />
                  <span>Restore JSON</span>
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="application/json"
                  onChange={handleUploadJson}
                  className="hidden"
                />
              </div>
              {backupNotice && (
                <p className="text-[12px] text-[var(--state-verified)]">{backupNotice}</p>
              )}
            </div>

            <div className="folio-surface p-5 space-y-3">
              <h3 className="font-display text-[16px] font-semibold">Recent Practice Sessions</h3>
              {state.sessionLogs.length === 0 ? (
                <p className="text-[13px] text-[var(--ink-muted)]">
                  Passing DSA tests, rehearsing stories, and running Groq mocks log automatically here.
                </p>
              ) : (
                <ul className="divide-y divide-[var(--line-hairline)] max-h-[280px] overflow-y-auto">
                  {state.sessionLogs.slice(0, 15).map((log) => (
                    <li key={log.id} className="py-2 text-[12.5px] flex items-center justify-between gap-2">
                      <span className="truncate">{log.summary}</span>
                      <span className="font-mono-data text-[11px] text-[var(--ink-muted)] shrink-0">
                        {log.minutes}m
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}

      {subView === 'fundamentals' && (
        <FundamentalsSheet
          title="Engineering Management & Delivery Definitions"
          subtitle="Sharpen industry terms for DORA metrics, Blameless Postmortems, Radical Candor / SBI feedback, RACI ownership, Tech Debt framing, and Conway’s Law."
          topics={emFundamentals}
          refreshedIds={state.refreshedFundamentalIds}
          onToggleRefreshed={onToggleFundamental}
          defaultPersona="bar-raiser"
          onLaunchRehearsal={onLaunchRehearsal}
        />
      )}
    </div>
  );
}
