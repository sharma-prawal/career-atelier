import { ArrowCounterClockwise, Microphone, Pause, Play, Stop } from '@phosphor-icons/react';
import { useEffect, useRef, useState } from 'react';
import { transcribeAudioWithGroq } from '../services/groqClient';
import { AcousticResonanceSeal } from './AtelierPlates';

interface ConfidenceMetronomeProps {
  envConfigured: boolean;
  onTranscriptReady?: (transcript: string, durationSeconds: number, wpm: number) => void;
  compact?: boolean;
}

const TARGET_SECONDS = 90;

export function ConfidenceMetronome({
  envConfigured,
  onTranscriptReady,
  compact = false,
}: ConfidenceMetronomeProps) {
  const [elapsed, setElapsed] = useState(0);
  const [running, setRunning] = useState(false);
  const [recording, setRecording] = useState(false);
  const [transcribing, setTranscribing] = useState(false);
  const [voiceNote, setVoiceNote] = useState('');

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const speechRecRef = useRef<{ stop: () => void } | null>(null);
  const liveTranscriptRef = useRef('');
  const recordStartRef = useRef<number>(0);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setElapsed((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [running]);

  const progress = Math.min(1, elapsed / TARGET_SECONDS);
  const radius = compact ? 22 : 28;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - progress);

  const phaseLabel =
    elapsed === 0
      ? 'Ready: lead with decision & metric'
      : elapsed <= 20
        ? 'Hook (0–20s): state scale + your role'
        : elapsed <= 65
          ? 'Core (20–65s): actions & trade-offs'
          : elapsed <= 105
            ? 'Land (65–105s): result + lesson'
            : 'Wrap cleanly: invite follow-up';

  const formatSec = (s: number) => {
    const mins = Math.floor(s / 60);
    const secs = s % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const stopRecording = () => {
    setRunning(false);
    setRecording(false);
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    if (speechRecRef.current) {
      speechRecRef.current.stop();
      speechRecRef.current = null;
    }
  };

  const startVoiceCapture = async () => {
    setVoiceNote('');
    setElapsed(0);
    setRunning(true);
    recordStartRef.current = Date.now();

    if (
      envConfigured &&
      typeof MediaRecorder !== 'undefined' &&
      navigator.mediaDevices?.getUserMedia
    ) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const recorder = new MediaRecorder(stream);
        chunksRef.current = [];

        recorder.ondataavailable = (ev) => {
          if (ev.data.size > 0) chunksRef.current.push(ev.data);
        };

        recorder.onstop = async () => {
          stream.getTracks().forEach((track) => track.stop());
          const durationSec = Math.max(1, Math.round((Date.now() - recordStartRef.current) / 1000));
          const blob = new Blob(chunksRef.current, { type: recorder.mimeType || 'audio/webm' });
          if (blob.size < 400) return;

          setTranscribing(true);
          setVoiceNote('Transcribing via Groq Whisper...');
          try {
            const text = await transcribeAudioWithGroq(blob);
            const words = text.split(/\s+/).filter(Boolean).length;
            const wpm = Math.round((words / Math.max(1, durationSec)) * 60);
            setVoiceNote(`Captured ${words} words at ~${wpm} WPM (calm pace: 120–155 WPM).`);
            if (text && onTranscriptReady) {
              onTranscriptReady(text, durationSec, wpm);
            }
          } catch (error) {
            setVoiceNote(
              error instanceof Error
                ? error.message
                : 'Whisper transcription failed; type or try browser speech.',
            );
          } finally {
            setTranscribing(false);
          }
        };

        mediaRecorderRef.current = recorder;
        recorder.start();
        setRecording(true);
        return;
      } catch {
        setVoiceNote('Microphone access denied. Check browser permissions or type your response.');
        setRunning(false);
        return;
      }
    }

    const SpeechRec =
      (
        window as unknown as {
          webkitSpeechRecognition?: new () => unknown;
          SpeechRecognition?: new () => unknown;
        }
      ).SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: new () => unknown })
        .webkitSpeechRecognition;

    if (SpeechRec) {
      try {
        const rec = new SpeechRec() as {
          continuous: boolean;
          interimResults: boolean;
          lang: string;
          onresult: (event: {
            results: ArrayLike<{ 0: { transcript: string }; isFinal: boolean }>;
          }) => void;
          onend: () => void;
          start: () => void;
          stop: () => void;
        };
        rec.continuous = true;
        rec.interimResults = true;
        rec.lang = 'en-IN';
        liveTranscriptRef.current = '';

        rec.onresult = (event) => {
          let combined = '';
          for (let i = 0; i < event.results.length; i += 1) {
            combined += `${event.results[i][0].transcript} `;
          }
          liveTranscriptRef.current = combined.trim();
        };

        rec.onend = () => {
          const durationSec = Math.max(1, Math.round((Date.now() - recordStartRef.current) / 1000));
          const text = liveTranscriptRef.current.trim();
          if (text) {
            const words = text.split(/\s+/).filter(Boolean).length;
            const wpm = Math.round((words / durationSec) * 60);
            setVoiceNote(`Browser speech captured ${words} words (~${wpm} WPM).`);
            onTranscriptReady?.(text, durationSec, wpm);
          }
        };

        speechRecRef.current = rec;
        rec.start();
        setRecording(true);
        setVoiceNote('Listening via browser speech recognition (set GROQ_API_KEY in .env for Whisper).');
      } catch {
        setVoiceNote('Voice capture unavailable in this browser; timer is running for out-loud pacing.');
      }
    } else {
      setVoiceNote('Timer active for out-loud pacing (set GROQ_API_KEY in .env for Whisper voice capture).');
    }
  };

  return (
    <div className="folio-recess p-3.5 space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div
            className={`relative flex items-center justify-center shrink-0 ${
              running || recording ? 'metronome-live-pulse' : ''
            }`}
          >
            <svg width={compact ? 54 : 66} height={compact ? 54 : 66} className="-rotate-90">
              <circle
                cx={compact ? 27 : 33}
                cy={compact ? 27 : 33}
                r={radius}
                fill="none"
                stroke="rgba(20,21,23,0.14)"
                strokeWidth="4"
              />
              <circle
                cx={compact ? 27 : 33}
                cy={compact ? 27 : 33}
                r={radius}
                fill="none"
                stroke={elapsed > 110 ? '#b45309' : '#1539c7'}
                strokeWidth="4"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                style={{ transition: 'stroke-dashoffset 300ms ease-out' }}
              />
            </svg>
            <span className="absolute font-mono-data text-[11.5px] font-semibold text-[var(--ink-primary)]">
              {formatSec(elapsed)}
            </span>
          </div>

          <div>
            <div className="flex items-center gap-2.5">
              <div className="text-[12.5px] font-semibold text-[var(--ink-primary)]">
                90s Executive Pacing Arc
              </div>
              <AcousticResonanceSeal active={running || recording} />
            </div>
            <div className="text-[12px] text-[var(--ink-secondary)] mt-0.5">{phaseLabel}</div>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          {!recording ? (
            <button
              type="button"
              onClick={startVoiceCapture}
              disabled={transcribing}
              className="btn-tactile px-3 py-1.5 rounded-[5px] text-[12px] font-medium bg-[var(--accent-cobalt)] text-white hover:bg-[var(--accent-cobalt-bright)] flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <Microphone size={14} weight="fill" />
              <span>{transcribing ? 'Transcribing...' : 'Speak Answer'}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={stopRecording}
              className="btn-tactile px-3 py-1.5 rounded-[5px] text-[12px] font-medium bg-[var(--state-alert)] text-white flex items-center gap-1.5 cursor-pointer"
            >
              <Stop size={14} weight="fill" />
              <span>Finish & Transcribe</span>
            </button>
          )}

          {!recording && (
            <button
              type="button"
              onClick={() => setRunning((r) => !r)}
              aria-label={running ? 'Pause pacing timer' : 'Start pacing timer'}
              className="btn-tactile p-1.5 rounded-[5px] border border-[var(--line-hairline)] bg-[var(--bg-folio)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] cursor-pointer"
            >
              {running ? <Pause size={14} /> : <Play size={14} />}
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              setRunning(false);
              setElapsed(0);
              setVoiceNote('');
            }}
            aria-label="Reset pacing timer"
            className="btn-tactile p-1.5 rounded-[5px] border border-[var(--line-hairline)] bg-[var(--bg-folio)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] cursor-pointer"
          >
            <ArrowCounterClockwise size={14} />
          </button>
        </div>
      </div>

      {voiceNote && (
        <p className="text-[12px] text-[var(--ink-secondary)] border-t border-[var(--line-hairline)] pt-2">
          {voiceNote}
        </p>
      )}
    </div>
  );
}
