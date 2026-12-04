import { X } from '@phosphor-icons/react';
import { AnimatePresence, motion, MotionConfig, useReducedMotion } from 'motion/react';
import { useCallback, useEffect, useState } from 'react';
import { GroqStatusDrawer } from './components/GroqStatusDrawer';
import { StudioShell } from './components/StudioShell';
import {
  DEFAULT_CHAT_MODELS,
  fetchAvailableGroqModels,
  fetchGroqEnvStatus,
} from './services/groqClient';
import { type RehearsalLaunchIntent, useStudioState } from './services/storage';
import type { GroqEnvStatus, GroqModelInfo } from './types/studio';
import { DsaDojoView } from './views/DsaDojoView';
import { GenAiLabView } from './views/GenAiLabView';
import { GroqBuddyView } from './views/GroqBuddyView';
import { MernStackView } from './views/MernStackView';
import { StoriesAtlasView } from './views/StoriesAtlasView';
import { StudioDeskView } from './views/StudioDeskView';
import { SystemsLabView } from './views/SystemsLabView';

export default function App() {
  const {
    state,
    setActiveRole,
    setEnergyMode,
    setActiveRoom,
    setGroqModel,
    updateStory,
    addCustomStory,
    saveDsaDraft,
    toggleMasteredCard,
    markQuizSolved,
    toggleFundamentalRefreshed,
    toggleTask,
    logSession,
    addEvaluation,
    saveChallengeNote,
    updateNarrativeDraft,
    setSelectedBlueprintId,
    setSelectedCompanyId,
    exportBackupJson,
    importBackupJson,
  } = useStudioState();

  const shouldReduceMotion = useReducedMotion();
  const [envModalOpen, setEnvModalOpen] = useState(false);
  const [buddyDrawerOpen, setBuddyDrawerOpen] = useState(false);
  const [envStatus, setEnvStatus] = useState<GroqEnvStatus>({
    configured: false,
    source: 'none',
    defaultModel: 'openai/gpt-oss-120b',
  });
  const [availableModels, setAvailableModels] = useState<GroqModelInfo[]>(DEFAULT_CHAT_MODELS);
  const [hasWhisperTurbo, setHasWhisperTurbo] = useState(false);
  const [launchIntent, setLaunchIntent] = useState<RehearsalLaunchIntent | null>(null);

  const refreshEnvStatus = useCallback(async () => {
    try {
      const status = await fetchGroqEnvStatus();
      setEnvStatus(status);
      if (status.configured) {
        if (status.defaultModel) {
          setGroqModel(status.defaultModel);
        }
        const { models, hasWhisperTurbo: whisperOk } = await fetchAvailableGroqModels();
        setAvailableModels(models);
        setHasWhisperTurbo(whisperOk);
      }
    } catch {
      // Keep calm fallback silently
    }
  }, [setGroqModel]);

  useEffect(() => {
    refreshEnvStatus();
  }, [refreshEnvStatus]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (envModalOpen) setEnvModalOpen(false);
        else if (buddyDrawerOpen) setBuddyDrawerOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [envModalOpen, buddyDrawerOpen]);

  const handleLaunchRehearsal = useCallback(
    (intent: Omit<RehearsalLaunchIntent, 'nonce'>) => {
      setLaunchIntent({ ...intent, nonce: Date.now() });
      if (intent.openDrawerOnly && state.activeRoom !== 'rehearsal') {
        setBuddyDrawerOpen(true);
      } else {
        setBuddyDrawerOpen(false);
        setActiveRoom('rehearsal');
      }
    },
    [setActiveRoom, state.activeRoom],
  );

  const totalMinutesLogged = state.sessionLogs.reduce((sum, entry) => sum + entry.minutes, 0);

  return (
    <MotionConfig reducedMotion="user">
      <StudioShell
        activeRoom={state.activeRoom}
        onSelectRoom={(room) => {
          setBuddyDrawerOpen(false);
          setActiveRoom(room);
        }}
        activeRole={state.activeRole}
        onSelectRole={setActiveRole}
        energyMode={state.energyMode}
        onSelectEnergy={setEnergyMode}
        envStatus={envStatus}
        groqModel={state.groqModel}
        onOpenEnvStatus={() => setEnvModalOpen(true)}
        onToggleBuddyDrawer={() => setBuddyDrawerOpen((prev) => !prev)}
        totalMinutesLogged={totalMinutesLogged}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={state.activeRoom}
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: -4 }}
            transition={{ duration: 0.16, ease: [0.23, 1, 0.32, 1] }}
          >
            {state.activeRoom === 'desk' && (
              <StudioDeskView
                state={state}
                onSelectRoom={setActiveRoom}
                onUpdateNarrative={updateNarrativeDraft}
                onLaunchRehearsal={handleLaunchRehearsal}
              />
            )}

            {state.activeRoom === 'dsa' && (
              <DsaDojoView
                activeRole={state.activeRole}
                solvedDsaIds={state.solvedDsaIds}
                dsaDrafts={state.dsaDrafts}
                refreshedFundamentalIds={state.refreshedFundamentalIds}
                onToggleFundamental={toggleFundamentalRefreshed}
                onSaveDraft={saveDsaDraft}
                onLogSession={(summary, minutes) =>
                  logSession({ room: 'dsa', role: state.activeRole, minutes, summary })
                }
                onLaunchRehearsal={handleLaunchRehearsal}
              />
            )}

            {state.activeRoom === 'systems' && (
              <SystemsLabView
                activeRole={state.activeRole}
                selectedBlueprintId={state.selectedBlueprintId}
                onSelectBlueprint={setSelectedBlueprintId}
                reviewedChallengeIds={state.reviewedChallengeIds}
                challengeNotes={state.challengeNotes}
                refreshedFundamentalIds={state.refreshedFundamentalIds}
                onToggleFundamental={toggleFundamentalRefreshed}
                onSaveChallengeNote={saveChallengeNote}
                onLaunchRehearsal={handleLaunchRehearsal}
              />
            )}

            {state.activeRoom === 'genai' && (
              <GenAiLabView
                masteredCardIds={state.masteredCardIds}
                solvedQuizIds={state.solvedQuizIds}
                refreshedFundamentalIds={state.refreshedFundamentalIds}
                onToggleFundamental={toggleFundamentalRefreshed}
                onToggleMastered={toggleMasteredCard}
                onSolveQuiz={(id) => {
                  markQuizSolved(id);
                  logSession({
                    room: 'genai',
                    role: state.activeRole,
                    minutes: 5,
                    summary: `Cleared GenAI production quiz (${id})`,
                  });
                }}
                onLaunchRehearsal={handleLaunchRehearsal}
              />
            )}

            {state.activeRoom === 'mern' && (
              <MernStackView
                masteredCardIds={state.masteredCardIds}
                solvedQuizIds={state.solvedQuizIds}
                refreshedFundamentalIds={state.refreshedFundamentalIds}
                onToggleFundamental={toggleFundamentalRefreshed}
                onToggleMastered={toggleMasteredCard}
                onSolveQuiz={(id) => {
                  markQuizSolved(id);
                  logSession({
                    room: 'mern',
                    role: state.activeRole,
                    minutes: 5,
                    summary: `Cleared MERN/DB quiz (${id})`,
                  });
                }}
                onLaunchRehearsal={handleLaunchRehearsal}
              />
            )}

            {state.activeRoom === 'stories' && (
              <StoriesAtlasView
                state={state}
                envConfigured={envStatus.configured}
                onUpdateStory={updateStory}
                onAddStory={addCustomStory}
                onToggleTask={toggleTask}
                onToggleFundamental={toggleFundamentalRefreshed}
                onSelectRoom={setActiveRoom}
                onSelectCompany={setSelectedCompanyId}
                onLogSession={(summary, minutes) =>
                  logSession({ room: 'stories', role: state.activeRole, minutes, summary })
                }
                onLaunchRehearsal={handleLaunchRehearsal}
                onExportBackup={exportBackupJson}
                onImportBackup={importBackupJson}
              />
            )}

            {state.activeRoom === 'rehearsal' && (
              <GroqBuddyView
                activeRole={state.activeRole}
                envConfigured={envStatus.configured}
                groqModel={state.groqModel}
                availableModels={availableModels}
                onChangeModel={setGroqModel}
                onOpenEnvStatus={() => setEnvModalOpen(true)}
                launchIntent={launchIntent}
                onEvaluationSaved={addEvaluation}
                onLogSession={(summary, minutes) =>
                  logSession({ room: 'rehearsal', role: state.activeRole, minutes, summary })
                }
              />
            )}
          </motion.div>
        </AnimatePresence>
      </StudioShell>

      {/* Instant Slide-Over Groq Partner Drawer (keeps context while coding or reviewing cards) */}
      <AnimatePresence>
        {buddyDrawerOpen && (
          <div className="fixed inset-0 z-50 flex justify-end bg-black/30 backdrop-blur-[1px]">
            <div className="flex-1" onClick={() => setBuddyDrawerOpen(false)} />
            <motion.aside
              initial={shouldReduceMotion ? { opacity: 0 } : { x: '100%' }}
              animate={shouldReduceMotion ? { opacity: 1 } : { x: 0 }}
              exit={shouldReduceMotion ? { opacity: 0 } : { x: '100%' }}
              transition={{ duration: 0.28, ease: [0.32, 0.72, 0, 1] }}
              aria-label="Groq AI Buddy Side Drawer"
              className="w-full max-w-[560px] h-full bg-[var(--bg-desk)] border-l border-[var(--line-strong)] p-4 sm:p-5 overflow-y-auto shadow-2xl"
            >
              <div className="flex items-center justify-between gap-2 pb-3 mb-3 border-b border-[var(--line-hairline)]">
                <span className="font-mono-data text-[12px] font-semibold text-[var(--accent-cobalt)]">
                  Studio Partner · Contextual Coach
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setBuddyDrawerOpen(false);
                      setActiveRoom('rehearsal');
                    }}
                    className="text-[12px] text-[var(--ink-secondary)] hover:underline cursor-pointer"
                  >
                    Expand Full Stage
                  </button>
                  <button
                    type="button"
                    onClick={() => setBuddyDrawerOpen(false)}
                    aria-label="Close coach drawer"
                    className="btn-tactile p-1.5 rounded-[5px] hover:bg-[var(--bg-recess)] cursor-pointer"
                  >
                    <X size={17} />
                  </button>
                </div>
              </div>

              <GroqBuddyView
                activeRole={state.activeRole}
                envConfigured={envStatus.configured}
                groqModel={state.groqModel}
                availableModels={availableModels}
                onChangeModel={setGroqModel}
                onOpenEnvStatus={() => setEnvModalOpen(true)}
                launchIntent={launchIntent}
                onEvaluationSaved={addEvaluation}
                onLogSession={(summary, minutes) =>
                  logSession({ room: 'rehearsal', role: state.activeRole, minutes, summary })
                }
                compactDrawer
              />
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      <GroqStatusDrawer
        isOpen={envModalOpen}
        onClose={() => setEnvModalOpen(false)}
        envStatus={envStatus}
        selectedModel={state.groqModel}
        availableModels={availableModels}
        hasWhisperTurbo={hasWhisperTurbo}
        onSelectModel={setGroqModel}
        onRefreshEnvStatus={refreshEnvStatus}
        onModelsLoaded={(models, whisperOk) => {
          setAvailableModels(models);
          setHasWhisperTurbo(whisperOk);
        }}
      />
    </MotionConfig>
  );
}
