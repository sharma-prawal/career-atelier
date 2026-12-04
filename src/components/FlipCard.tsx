import { ArrowsClockwise, CheckCircle, Sparkle } from '@phosphor-icons/react';
import { useState } from 'react';
import type { ConceptFlashcard } from '../types/studio';
import { InlineCodeText } from './InlineCodeText';

interface FlipCardProps {
  card: ConceptFlashcard;
  isMastered: boolean;
  onToggleMastered: () => void;
  onGrillWithGroq: () => void;
}

export function FlipCard({
  card,
  isMastered,
  onToggleMastered,
  onGrillWithGroq,
}: FlipCardProps) {
  const [flipped, setFlipped] = useState(false);

  return (
    <div className="flip-perspective">
      <div
        className="flip-card-inner min-h-[290px]"
        data-flipped={flipped ? 'true' : 'false'}
      >
        {/* Front Face */}
        <div
          className={`flip-face folio-surface p-5 flex flex-col justify-between gap-4 min-h-[290px] ${
            flipped ? 'pointer-events-none' : ''
          }`}
        >
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono-data text-[11px] uppercase tracking-[0.06em] text-[var(--accent-cobalt)] font-semibold">
                {card.category}
              </span>
              <button
                type="button"
                onClick={onToggleMastered}
                className={`btn-tactile px-2 py-0.5 rounded-[4px] text-[11px] font-medium inline-flex items-center gap-1 cursor-pointer border ${
                  isMastered
                    ? 'bg-[var(--state-verified-soft)] border-[var(--state-verified)]/30 text-[var(--state-verified)]'
                    : 'bg-[var(--bg-recess)] border-[var(--line-hairline)] text-[var(--ink-muted)]'
                }`}
              >
                <CheckCircle size={12} weight={isMastered ? 'fill' : 'regular'} />
                <span>{isMastered ? 'Mastered' : 'Mark Mastered'}</span>
              </button>
            </div>

            <h3 className="font-display text-[17px] font-semibold text-[var(--ink-primary)] leading-snug">
              <InlineCodeText text={card.question} />
            </h3>

            <p className="text-[12px] font-mono-data text-[var(--ink-muted)]">
              Anchor: {card.anchorProject}
            </p>
          </div>

          <div className="flex items-center justify-between gap-2 pt-3 border-t border-[var(--line-hairline)]">
            <span className="text-[11.5px] text-[var(--ink-muted)]">
              Think through your answer first
            </span>
            <button
              type="button"
              onClick={() => setFlipped(true)}
              className="btn-tactile px-3 py-1.5 rounded-[5px] text-[12.5px] font-medium bg-[var(--bg-ink)] text-[var(--ink-on-dark)] inline-flex items-center gap-1.5 cursor-pointer"
            >
              <ArrowsClockwise size={14} />
              <span>Flip Answer</span>
            </button>
          </div>
        </div>

        {/* Back Face */}
        <div
          className={`flip-face flip-face-back absolute inset-0 folio-surface p-5 flex flex-col justify-between gap-3 overflow-y-auto ${
            !flipped ? 'pointer-events-none' : ''
          }`}
        >
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono-data text-[11px] font-semibold text-[var(--state-verified)]">
                Crisp Senior Answer
              </span>
              <button
                type="button"
                onClick={() => setFlipped(false)}
                className="text-[11.5px] font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] inline-flex items-center gap-1 cursor-pointer"
              >
                <ArrowsClockwise size={13} />
                <span>Front</span>
              </button>
            </div>

            <p className="text-[13px] text-[var(--ink-primary)] leading-relaxed">
              <InlineCodeText text={card.coreAnswer} />
            </p>

            <div className="p-2.5 rounded-[5px] bg-[var(--bg-recess)] text-[12px] text-[var(--ink-secondary)]">
              <strong className="text-[var(--ink-primary)]">Trade-Off:</strong>{' '}
              <InlineCodeText text={card.deepTradeOff} />
            </div>

            <div className="text-[12px] text-[var(--accent-cobalt)]">
              <strong>Probe:</strong> “<InlineCodeText text={card.interviewerFollowUp} />”
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 pt-2 border-t border-[var(--line-hairline)]">
            <button
              type="button"
              onClick={onToggleMastered}
              className="text-[12px] font-medium text-[var(--state-verified)] hover:underline cursor-pointer"
            >
              {isMastered ? 'Mastered ✓' : 'Mark Mastered'}
            </button>
            <button
              type="button"
              onClick={onGrillWithGroq}
              className="btn-tactile px-2.5 py-1 rounded-[5px] text-[12px] font-medium bg-[var(--accent-cobalt)] text-white inline-flex items-center gap-1 cursor-pointer"
            >
              <Sparkle size={13} weight="fill" />
              <span>Drill With Groq</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
