import {
  ArrowCounterClockwise,
  ChartBar,
  CheckCircle,
  PaperPlaneTilt,
  Shuffle,
  Sparkle,
  SpeakerHigh,
  SpeakerSlash,
  Stop,
  TerminalWindow,
  Waveform,
} from '@phosphor-icons/react';
import { useEffect, useRef, useState } from 'react';
import { AcousticResonanceSeal } from '../components/AtelierPlates';
import { ConfidenceMetronome } from '../components/ConfidenceMetronome';
import { ROLE_CALIBRATION } from '../data/prawalProfile';
import {
  buildCoachSystemPrompt,
  COACH_PERSONAS,
  simulateLocalCoachReply,
} from '../services/coachPrompts';
import { evaluateRoundWithGroq, streamGroqChat } from '../services/groqClient';
import type { RehearsalLaunchIntent } from '../services/storage';
import type {
  ChatMessage,
  CoachPersona,
  GroqModelInfo,
  GroqRateLimits,
  RoundEvaluation,
  TargetRole,
} from '../types/studio';

interface GroqBuddyViewProps {
  activeRole: TargetRole;
  envConfigured: boolean;
  groqModel: string;
  availableModels: GroqModelInfo[];
  onChangeModel: (model: string) => void;
  onOpenEnvStatus: () => void;
  launchIntent: RehearsalLaunchIntent | null;
  onEvaluationSaved: (evaluation: RoundEvaluation) => void;
  onLogSession: (summary: string, minutes: number) => void;
  compactDrawer?: boolean;
}

function FormattedCoachText({ text }: { text: string }) {
  const lines = text.split('\n');
  return (
    <div className="space-y-1.5 text-[13.5px] leading-relaxed">
      {lines.map((line, index) => {
        const trimmed = line.trim();
        if (!trimmed) {
          return <div key={index} className="h-1" />;
        }

        const renderInlineFormatting = (raw: string) => {
          const parts = raw.split(/(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g);
          return parts.map((part, i) => {
            if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
              return (
                <strong key={i} className="font-semibold text-[var(--ink-primary)]">
                  {part.slice(2, -2)}
                </strong>
              );
            }
            if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
              return (
                <em key={i} className="italic text-[var(--ink-primary)]">
                  {part.slice(1, -1)}
                </em>
              );
            }
            if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
              return (
                <code
                  key={i}
                  className="px-1 py-0.5 rounded-[4px] bg-[var(--bg-recess)] font-mono-data text-[12px] text-[var(--ink-primary)]"
                >
                  {part.slice(1, -1)}
                </code>
              );
            }
            return <span key={i}>{part}</span>;
          });
        };

        if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
          return (
            <div key={index} className="flex items-start gap-2 pl-1">
              <span className="text-[var(--accent-cobalt)] mt-1.5 w-1.5 h-1.5 rounded-full bg-current shrink-0" />
              <span>{renderInlineFormatting(trimmed.slice(2))}</span>
            </div>
          );
        }

        return <p key={index}>{renderInlineFormatting(trimmed)}</p>;
      })}
    </div>
  );
}

const PERSONA_ORDER: CoachPersona[] = [
  'warm-coach',
  'bar-raiser',
  'principal-architect',
  'ai-panelist',
];

export function GroqBuddyView({
  activeRole,
  envConfigured,
  groqModel,
  availableModels,
  onChangeModel,
  onOpenEnvStatus,
  launchIntent,
  onEvaluationSaved,
  onLogSession,
  compactDrawer = false,
}: GroqBuddyViewProps) {
  const [persona, setPersona] = useState<CoachPersona>('warm-coach');
  const [topic, setTopic] = useState(`${ROLE_CALIBRATION[activeRole].shortTitle} Rehearsal`);
  const [contextNote, setContextNote] = useState('');
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome-msg',
      role: 'assistant',
      persona: 'warm-coach',
      timestamp: new Date().toISOString(),
      content: `**Ready when you are, Prawal.**\n\nPick an interviewer persona, paste code or speak an answer aloud, and practice calmly at your own pace.`,
    },
  ]);

  const [isStreaming, setIsStreaming] = useState(false);
  const [isScoring, setIsScoring] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [rateLimits, setRateLimits] = useState<GroqRateLimits | null>(null);
  const [latestEvaluation, setLatestEvaluation] = useState<RoundEvaluation | null>(null);
  const [speakReplies, setSpeakReplies] = useState(false);

  const abortControllerRef = useRef<AbortController | null>(null);
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!launchIntent) return;
    setPersona(launchIntent.persona);
    setTopic(launchIntent.topic);
    setContextNote(launchIntent.contextNote ?? '');
    if (launchIntent.initialDraft) {
      setInput(launchIntent.initialDraft);
    }
    setLatestEvaluation(null);
    setErrorMessage('');
  }, [launchIntent]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages, isStreaming]);

  const personaSpec = COACH_PERSONAS[persona];

  const speakText = (raw: string) => {
    if (!speakReplies || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const cleaned = raw.replace(/\*\*/g, '').slice(0, 600);
    const utterance = new SpeechSynthesisUtterance(cleaned);
    utterance.rate = 1.02;
    window.speechSynthesis.speak(utterance);
  };

  const handleSendMessage = async (overrideText?: string) => {
    const content = (overrideText ?? input).trim();
    if (!content || isStreaming) return;

    setErrorMessage('');
    if (!overrideText) setInput('');

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content,
      timestamp: new Date().toISOString(),
      wordCount: content.split(/\s+/).filter(Boolean).length,
    };

    const assistantMsgId = `assistant-${Date.now() + 1}`;
    const placeholderAssistant: ChatMessage = {
      id: assistantMsgId,
      role: 'assistant',
      persona,
      content: '',
      timestamp: new Date().toISOString(),
    };

    const nextHistory = [...messages, userMsg];
    setMessages([...nextHistory, placeholderAssistant]);

    if (!envConfigured) {
      const previewReply = simulateLocalCoachReply({
        userMessage: content,
        role: activeRole,
        persona,
      });
      setMessages((prev) =>
        prev.map((m) => (m.id === assistantMsgId ? { ...m, content: previewReply } : m)),
      );
      onLogSession(`Preview drill: ${topic}`, 5);
      return;
    }

    setIsStreaming(true);
    const controller = new AbortController();
    abortControllerRef.current = controller;

    try {
      const systemPrompt = buildCoachSystemPrompt(activeRole, persona, contextNote);
      const apiMessages = [
        { role: 'system' as const, content: systemPrompt },
        ...nextHistory
          .filter((m) => m.id !== 'welcome-msg')
          .slice(-10)
          .map((m) => ({
            role: m.role,
            content: m.content,
          })),
      ];

      const fullReply = await streamGroqChat({
        model: groqModel,
        messages: apiMessages,
        signal: controller.signal,
        onRateLimits: setRateLimits,
        onToken: (delta) => {
          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantMsgId ? { ...m, content: m.content + delta } : m,
            ),
          );
        },
      });

      if (fullReply) {
        speakText(fullReply);
        onLogSession(`${personaSpec.name}: ${topic}`, 6);
      }
    } catch (error) {
      if ((error as Error)?.name === 'AbortError') return;
      const msg = error instanceof Error ? error.message : 'Groq streaming failed.';
      setErrorMessage(msg);
      setMessages((prev) => prev.filter((m) => m.id !== assistantMsgId));
    } finally {
      setIsStreaming(false);
      abortControllerRef.current = null;
    }
  };

  const handleScoreRound = async () => {
    const userTurns = messages.filter((m) => m.role === 'user');
    if (userTurns.length === 0) {
      setErrorMessage('Share at least one answer before scoring this round.');
      return;
    }

    if (!envConfigured) {
      setErrorMessage('Set GROQ_API_KEY in .env.local or your shell environment to score rounds live.');
      onOpenEnvStatus();
      return;
    }

    setIsScoring(true);
    setErrorMessage('');
    try {
      const evaluation = await evaluateRoundWithGroq({
        model: groqModel,
        role: activeRole,
        persona,
        topic,
        transcript: messages
          .filter((m) => m.id !== 'welcome-msg')
          .map((m) => ({ role: m.role, content: m.content })),
      });
      setLatestEvaluation(evaluation);
      onEvaluationSaved(evaluation);
      onLogSession(`Scored round (${evaluation.overallScore}/5): ${topic}`, 8);
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Could not score round.');
    } finally {
      setIsScoring(false);
    }
  };

  const handleResetChat = () => {
    abortControllerRef.current?.abort();
    setIsStreaming(false);
    setLatestEvaluation(null);
    setErrorMessage('');
    setMessages([
      {
        id: `welcome-${Date.now()}`,
        role: 'assistant',
        persona,
        timestamp: new Date().toISOString(),
        content: `**Fresh slate ready (${personaSpec.name}).**\n\nWhat would you like to rehearse for **${ROLE_CALIBRATION[activeRole].title}**?`,
      },
    ]);
  };

  return (
    <div className={compactDrawer ? 'space-y-4' : 'grid grid-cols-1 lg:grid-cols-12 gap-6 items-start'}>
      {/* Calibration Sidebar (collapses to compact header strip when inside drawer) */}
      <div className={compactDrawer ? 'space-y-3' : 'lg:col-span-4 space-y-4'}>
        <div className="folio-surface p-4 sm:p-5 space-y-3.5">
          <div className="flex items-center justify-between gap-2 pb-2 border-b border-[var(--line-hairline)]">
            <div className="space-y-0.5">
              <div className="font-mono-data text-[10px] uppercase tracking-[0.06em] text-[var(--ink-muted)]">
                Interview Rehearsal Booth
              </div>
              <h2 className="font-display text-lg font-semibold text-[var(--ink-primary)]">
                Groq AI Buddy
              </h2>
            </div>
            <div className="flex items-center gap-2.5">
              {!compactDrawer && <AcousticResonanceSeal active={isStreaming} />}
              <button
                type="button"
                onClick={onOpenEnvStatus}
                className="text-[11.5px] font-mono-data text-[var(--accent-cobalt)] hover:underline inline-flex items-center gap-1 cursor-pointer"
              >
                <TerminalWindow size={13} />
                <span>{envConfigured ? 'Env Ready' : 'Set Key'}</span>
              </button>
            </div>
          </div>

          <div className={compactDrawer ? 'grid grid-cols-2 gap-1.5' : 'space-y-2'}>
            {PERSONA_ORDER.map((id) => {
              const spec = COACH_PERSONAS[id];
              const active = persona === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setPersona(id)}
                  className={`btn-tactile w-full text-left p-2.5 rounded-[5px] border cursor-pointer transition-colors ${
                    active
                      ? 'bg-[var(--accent-cobalt-soft)] border-[var(--accent-cobalt)]'
                      : 'bg-[var(--bg-desk)] border-[var(--line-hairline)] hover:border-[var(--line-strong)]'
                  }`}
                >
                  <div className="text-[12.5px] font-semibold text-[var(--ink-primary)] leading-snug">
                    {spec.name}
                  </div>
                  {!compactDrawer && (
                    <div className="text-[11.5px] text-[var(--ink-secondary)] mt-0.5">
                      {spec.subtitle}
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          <div className="pt-2 border-t border-[var(--line-hairline)] space-y-1.5">
            <label
              htmlFor={`buddy-model-${compactDrawer ? 'drawer' : 'stage'}`}
              className="block text-[11.5px] font-mono-data text-[var(--ink-muted)]"
            >
              Active Model
            </label>
            <select
              id={`buddy-model-${compactDrawer ? 'drawer' : 'stage'}`}
              value={groqModel}
              onChange={(e) => onChangeModel(e.target.value)}
              className="w-full px-2.5 py-1.5 text-[12px] rounded-[5px] border border-[var(--line-strong)] bg-[var(--bg-desk)]"
            >
              {availableModels.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.id}
                </option>
              ))}
            </select>

            {rateLimits && (rateLimits.remainingRequests || rateLimits.remainingTokens) && (
              <div className="text-[11px] font-mono-data text-[var(--ink-muted)] flex flex-wrap gap-2">
                {rateLimits.remainingRequests && (
                  <span>
                    Req left: {rateLimits.remainingRequests}/{rateLimits.limitRequests ?? '?'}
                  </span>
                )}
                {rateLimits.remainingTokens && (
                  <span>Tokens left: {rateLimits.remainingTokens}</span>
                )}
              </div>
            )}
          </div>
        </div>

        {!compactDrawer && (
          <div className="folio-surface p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[13px] font-semibold flex items-center gap-1.5">
                <Waveform size={15} className="text-[var(--accent-cobalt)]" />
                <span>Voice & Pacing Lab</span>
              </span>
              <button
                type="button"
                onClick={() => setSpeakReplies((v) => !v)}
                className="text-[12px] text-[var(--ink-secondary)] inline-flex items-center gap-1 cursor-pointer"
              >
                {speakReplies ? <SpeakerHigh size={14} /> : <SpeakerSlash size={14} />}
                <span>{speakReplies ? 'Voice On' : 'Muted'}</span>
              </button>
            </div>
            <ConfidenceMetronome
              envConfigured={envConfigured}
              onTranscriptReady={(text) => {
                setInput((prev) => (prev ? `${prev}\n${text}` : text));
              }}
            />
          </div>
        )}
      </div>

      {/* Main Conversation Stage */}
      <div className={compactDrawer ? '' : 'lg:col-span-8'}>
        <div
          className={`folio-surface flex flex-col overflow-hidden ${
            compactDrawer ? 'min-h-[430px]' : 'min-h-[500px]'
          }`}
        >
          <div className="px-4 sm:px-5 py-3 border-b border-[var(--line-hairline)] flex flex-wrap items-center justify-between gap-2 bg-[var(--bg-folio)]">
            <div className="min-w-0 flex-1">
              <div className="text-[11px] font-mono-data text-[var(--ink-muted)]">
                {ROLE_CALIBRATION[activeRole].title} · {personaSpec.name}
              </div>
              <input
                type="text"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                aria-label="Session topic"
                className="font-display text-[15.5px] font-semibold text-[var(--ink-primary)] bg-transparent border-0 p-0 w-full focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={handleScoreRound}
                disabled={isScoring || isStreaming}
                className="btn-tactile px-2.5 py-1.5 rounded-[5px] text-[12px] font-medium bg-[var(--state-verified-soft)] border border-[var(--state-verified)]/30 text-[var(--state-verified)] inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
              >
                <ChartBar size={14} weight="fill" />
                <span>{isScoring ? 'Scoring...' : 'Score Round'}</span>
              </button>

              <button
                type="button"
                onClick={handleResetChat}
                className="btn-tactile px-2.5 py-1.5 rounded-[5px] text-[12px] border border-[var(--line-hairline)] text-[var(--ink-secondary)] hover:bg-[var(--bg-recess)] inline-flex items-center gap-1 cursor-pointer"
              >
                <ArrowCounterClockwise size={14} />
                <span>Reset</span>
              </button>
            </div>
          </div>

          <div className="px-4 py-2.5 bg-[var(--bg-desk)] border-b border-[var(--line-hairline)] space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono-data text-[10.5px] uppercase tracking-[0.05em] text-[var(--ink-muted)]">
                Quick Drill Starters
              </span>
              <button
                type="button"
                disabled={isStreaming}
                onClick={() => {
                  const random =
                    personaSpec.starterPrompts[
                      Math.floor(Math.random() * personaSpec.starterPrompts.length)
                    ];
                  if (random) handleSendMessage(random);
                }}
                className="btn-tactile px-2 py-0.5 rounded-[4px] text-[11px] font-medium bg-[var(--accent-cobalt-soft)] text-[var(--accent-cobalt)] inline-flex items-center gap-1 cursor-pointer"
              >
                <Shuffle size={12} />
                <span>Warmup Roulette</span>
              </button>
            </div>
            <div className={compactDrawer ? 'flex flex-wrap gap-1.5' : 'grid grid-cols-1 sm:grid-cols-2 gap-1.5'}>
              {personaSpec.starterPrompts.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => handleSendMessage(prompt)}
                  disabled={isStreaming}
                  className="btn-tactile text-left px-2.5 py-1.5 rounded-[4px] text-[11.5px] bg-[var(--bg-folio)] border border-[var(--line-hairline)] text-[var(--ink-secondary)] hover:border-[var(--accent-cobalt)] hover:text-[var(--accent-cobalt)] cursor-pointer leading-snug"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>

          <div
            className={`flex-1 p-4 space-y-4 overflow-y-auto ${
              compactDrawer ? 'max-h-[300px]' : 'max-h-[380px]'
            }`}
          >
            {messages.map((msg) => {
              const isUser = msg.role === 'user';
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                >
                  <div className="text-[11px] font-mono-data text-[var(--ink-muted)] mb-1 px-1">
                    {isUser
                      ? `Prawal${msg.wordCount ? ` · ${msg.wordCount}w` : ''}`
                      : COACH_PERSONAS[msg.persona ?? persona].name}
                  </div>
                  <div
                    className={`max-w-[90%] rounded-[6px] px-4 py-3 border ${
                      isUser
                        ? 'bg-[var(--accent-cobalt-soft)] border-[var(--accent-cobalt)]/25'
                        : 'bg-[var(--bg-desk)] border-[var(--line-hairline)]'
                    }`}
                  >
                    {msg.content ? (
                      <FormattedCoachText text={msg.content} />
                    ) : (
                      <span className="text-[13px] text-[var(--ink-muted)]">Thinking...</span>
                    )}
                  </div>
                </div>
              );
            })}
            <div ref={endRef} />
          </div>

          {errorMessage && (
            <div className="mx-4 mb-3 p-3 rounded-[5px] bg-[var(--state-alert-soft)] border border-[var(--state-alert)]/25 text-[12.5px] text-[var(--state-alert)]">
              {errorMessage}
            </div>
          )}

          {latestEvaluation && (
            <div className="mx-4 mb-4 p-4 rounded-[5px] bg-[var(--state-verified-soft)] border border-[var(--state-verified)]/30 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 font-display text-[15px] font-semibold text-[var(--state-verified)]">
                  <CheckCircle size={17} weight="fill" />
                  <span>Saved to Progress Journal</span>
                </div>
                <span className="font-mono-data text-[14px] font-semibold">
                  {latestEvaluation.overallScore} / 5.0
                </span>
              </div>

              <div className="grid grid-cols-5 gap-1.5">
                {(
                  [
                    ['Clarity', latestEvaluation.scores.clarity],
                    ['Impact', latestEvaluation.scores.impactMetrics],
                    ['Senior', latestEvaluation.scores.senioritySignal],
                    ['Trade-Off', latestEvaluation.scores.tradeOffDepth],
                    ['Pace', latestEvaluation.scores.calmPacing],
                  ] as const
                ).map(([label, val]) => (
                  <div
                    key={label}
                    className="bg-[var(--bg-folio)] rounded-[4px] p-1.5 border border-[var(--line-hairline)] text-center"
                  >
                    <div className="text-[10.5px] text-[var(--ink-muted)]">{label}</div>
                    <div className="font-mono-data text-[13px] font-semibold">{val}</div>
                  </div>
                ))}
              </div>

              <div className="text-[12.5px] space-y-1">
                <p>
                  <strong>Landed:</strong> {latestEvaluation.whatLanded}
                </p>
                <p>
                  <strong>Upgrade:</strong> {latestEvaluation.nextUpgrade}
                </p>
                <p>
                  <strong>Hook:</strong> “{latestEvaluation.rewrittenHook}”
                </p>
              </div>
            </div>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="p-3.5 border-t border-[var(--line-hairline)] bg-[var(--bg-desk)] space-y-2"
          >
            <textarea
              rows={3}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
                  e.preventDefault();
                  handleSendMessage();
                }
              }}
              placeholder="Write or paste code / spoken response... (Cmd/Ctrl + Enter)"
              className="w-full p-2.5 text-[13px] rounded-[5px] border border-[var(--line-strong)] bg-[var(--bg-folio)]"
            />
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11.5px] font-mono-data text-[var(--ink-muted)]">
                {envConfigured
                  ? `Env GROQ_API_KEY · ${groqModel.split('/').pop()}`
                  : 'Preview Mode (set GROQ_API_KEY in .env.local)'}
              </span>

              {isStreaming ? (
                <button
                  type="button"
                  onClick={() => abortControllerRef.current?.abort()}
                  className="btn-tactile px-3.5 py-1.5 rounded-[5px] text-[12.5px] font-medium bg-[var(--state-alert)] text-white inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Stop size={14} weight="fill" />
                  <span>Stop</span>
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={!input.trim()}
                  className="btn-tactile px-3.5 py-1.5 rounded-[5px] text-[12.5px] font-medium bg-[var(--accent-cobalt)] text-white inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  {envConfigured ? <PaperPlaneTilt size={14} weight="fill" /> : <Sparkle size={14} />}
                  <span>Send</span>
                </button>
              )}
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
