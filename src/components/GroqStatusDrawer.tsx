import { ArrowsClockwise, CheckCircle, Terminal, WarningCircle, X } from '@phosphor-icons/react';
import { useEffect, useState } from 'react';
import { fetchAvailableGroqModels } from '../services/groqClient';
import type { GroqEnvStatus, GroqModelInfo } from '../types/studio';

interface GroqStatusDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  envStatus: GroqEnvStatus;
  selectedModel: string;
  availableModels: GroqModelInfo[];
  hasWhisperTurbo: boolean;
  onSelectModel: (model: string) => void;
  onRefreshEnvStatus: () => Promise<void>;
  onModelsLoaded: (models: GroqModelInfo[], hasWhisper: boolean) => void;
}

export function GroqStatusDrawer({
  isOpen,
  onClose,
  envStatus,
  selectedModel,
  availableModels,
  hasWhisperTurbo,
  onSelectModel,
  onRefreshEnvStatus,
  onModelsLoaded,
}: GroqStatusDrawerProps) {
  const [checking, setChecking] = useState(false);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleRefresh = async () => {
    setChecking(true);
    setNotice('');
    try {
      await onRefreshEnvStatus();
      const { models, hasWhisperTurbo: whisperOk } = await fetchAvailableGroqModels();
      onModelsLoaded(models, whisperOk);
      setNotice(`Verified ${models.length} active models via GROQ_API_KEY env.`);
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Unable to reach Groq.');
    } finally {
      setChecking(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="env-drawer-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[520px] folio-surface p-6 shadow-2xl space-y-4"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 id="env-drawer-title" className="font-display text-xl font-semibold text-[var(--ink-primary)]">
              Groq Environment Runtime
            </h2>
            <p className="text-[13px] text-[var(--ink-secondary)] mt-1">
              Reads <code className="font-mono-data">GROQ_API_KEY</code> directly on Vite’s local proxy (<code className="font-mono-data">/api/groq/*</code>). Never exposed to client JS.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close environment status"
            className="btn-tactile p-1.5 rounded-[5px] text-[var(--ink-muted)] hover:bg-[var(--bg-recess)] cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        <div
          className={`p-3.5 rounded-[6px] border flex items-start gap-2.5 text-[13px] ${
            envStatus.configured
              ? 'bg-[var(--state-verified-soft)] border-[var(--state-verified)]/30 text-[var(--state-verified)]'
              : 'bg-[var(--state-stretch-soft)] border-[var(--state-stretch)]/30 text-[var(--state-stretch)]'
          }`}
        >
          {envStatus.configured ? (
            <CheckCircle size={17} weight="fill" className="shrink-0 mt-0.5" />
          ) : (
            <WarningCircle size={17} weight="fill" className="shrink-0 mt-0.5" />
          )}
          <div>
            <div className="font-semibold">
              {envStatus.configured
                ? 'GROQ_API_KEY detected in environment'
                : 'GROQ_API_KEY not found in .env or shell env'}
            </div>
            <p className="text-[12px] mt-0.5 text-[var(--ink-secondary)]">
              {envStatus.configured
                ? `Streaming chat${hasWhisperTurbo ? ' and Whisper transcription' : ''} active.`
                : 'Add GROQ_API_KEY=gsk_... to .env.local or export it in your shell, then restart Vite.'}
            </p>
          </div>
        </div>

        {!envStatus.configured && (
          <div className="p-3.5 rounded-[6px] bg-[var(--bg-ink)] text-[var(--ink-on-dark)] font-mono-data text-[12px] space-y-1">
            <div className="flex items-center gap-1.5 text-amber-300">
              <Terminal size={14} />
              <span>.env.local</span>
            </div>
            <div>GROQ_API_KEY=gsk_your_free_key_here</div>
          </div>
        )}

        <div>
          <label
            htmlFor="env-model-select"
            className="block text-[12.5px] font-semibold text-[var(--ink-primary)] mb-1.5"
          >
            Active Rehearsal Model
          </label>
          <select
            id="env-model-select"
            value={selectedModel}
            onChange={(e) => onSelectModel(e.target.value)}
            className="w-full px-3 py-2 text-[13px] rounded-[5px] border border-[var(--line-strong)] bg-[var(--bg-folio)]"
          >
            {availableModels.map((m) => (
              <option key={m.id} value={m.id}>
                {m.id} {m.isRecommended ? '★ Recommended' : ''}
              </option>
            ))}
          </select>
        </div>

        {notice && (
          <p className="text-[12.5px] text-[var(--ink-secondary)] border-t border-[var(--line-hairline)] pt-2">
            {notice}
          </p>
        )}

        <div className="flex items-center justify-between pt-2 border-t border-[var(--line-hairline)]">
          <button
            type="button"
            onClick={handleRefresh}
            disabled={checking}
            className="btn-tactile px-3 py-1.5 rounded-[5px] text-[12.5px] font-medium border border-[var(--line-strong)] bg-[var(--bg-recess)] text-[var(--ink-primary)] inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            <ArrowsClockwise size={14} className={checking ? 'animate-spin' : ''} />
            <span>{checking ? 'Checking Env & Models...' : 'Verify Env & Models'}</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="btn-tactile px-4 py-1.5 rounded-[5px] text-[13px] font-medium bg-[var(--bg-ink)] text-[var(--ink-on-dark)] cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
