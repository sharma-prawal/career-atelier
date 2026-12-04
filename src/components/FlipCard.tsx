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
        className="flip-card-inner min-h-[245px]"
        data-flipped={flipped ? 'true' : 'false'}
      >
        {/* Front Face — click card anywhere to flip */}
        <div
          onClick={() => setFlipped(true)}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              setFlipped(true);
            }
          }}
          className={`flip-face folio-surface folio-interactive p-5 flex flex-col justify-between gap-3 min-h-[245px] cursor-pointer text-left ${
            flipped ? 'pointer-events-none' : ''
          }`}
        >
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono-data text-[11px] uppercase tracking-[0.06em] text-[var(--accent-cobalt)] font-semibold">
                {card.category}
              </span>
              {isMastered ? (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleMastered();
                  }}
                  className="btn-tactile px-2 py-0.5 rounded-[4px] text-[11px] font-medium inline-flex items-center gap-1 cursor-pointer border bg-[var(--state-verified-soft)] border-[var(--state-verified)]/30 text-[var(--state-verified)]"
                >
                  <CheckCircle size={12} weight="fill" />
                  <span>Mastered</span>
                </button>
              ) : (
                <span className="font-mono-data text-[10.5px] text-[var(--ink-muted)]">
                  Recall check
                </span>
              )}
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
              Explain aloud, then click card to check
            </span>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setFlipped(true);
              }}
              className="btn-tactile px-3 py-1.5 rounded-[5px] text-[12px] font-medium bg-[var(--bg-ink)] text-[var(--ink-on-dark)] inline-flex items-center gap-1.5 cursor-pointer shrink-0"
            >
              <ArrowsClockwise size={13} />
              <span>Flip Answer</span>
            </button>
          </div>
        </div>

        {/* Back Face */}
        <div
          onClick={() => setFlipped(false)}
          className={`flip-face flip-face-back absolute inset-0 folio-surface p-5 flex flex-col justify-between gap-3 overflow-y-auto cursor-pointer ${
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
                onClick={(e) => {
                  e.stopPropagation();
                  setFlipped(false);
                }}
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
              onClick={(e) => {
                e.stopPropagation();
                onToggleMastered();
              }}
              className="text-[12px] font-medium text-[var(--state-verified)] hover:underline cursor-pointer inline-flex items-center gap-1"
            >
              <CheckCircle size={13} weight={isMastered ? 'fill' : 'regular'} />
              <span>{isMastered ? 'Mastered ✓' : 'Mark Mastered'}</span>
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onGrillWithGroq();
              }}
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
