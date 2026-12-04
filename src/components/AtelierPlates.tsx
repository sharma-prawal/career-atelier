import { motion, useReducedMotion } from 'motion/react';
import type { TargetRole } from '../types/studio';

interface MonographAstrolabeProps {
  activeRole: TargetRole;
  evidenceScore: number;
}

const ROLE_BEARING: Record<TargetRole, number> = {
  em: -28,
  'tech-lead': 18,
  'ai-lead': 64,
  architect: 112,
};

/**
 * Architectural Astrolabe & Career Compass plate printed onto warm studio paper.
 * Rotates smoothly when Prawal switches target roles without adding text clutter.
 */
export function MonographAstrolabePlate({
  activeRole,
  evidenceScore,
}: MonographAstrolabeProps) {
  const shouldReduceMotion = useReducedMotion();
  const angle = ROLE_BEARING[activeRole];

  return (
    <div className="relative select-none flex items-center justify-center">
      <svg
        viewBox="0 0 240 240"
        className="w-full max-w-[210px] h-auto editorial-plate-blend overflow-visible"
        aria-hidden="true"
      >
        {/* Outer calibrated degree ring */}
        <circle
          cx="120"
          cy="120"
          r="104"
          fill="none"
          stroke="rgba(20, 21, 23, 0.16)"
          strokeWidth="1"
          strokeDasharray="2 6"
        />
        <circle
          cx="120"
          cy="120"
          r="86"
          fill="none"
          stroke="rgba(20, 21, 23, 0.24)"
          strokeWidth="1.2"
        />
        <circle
          cx="120"
          cy="120"
          r="58"
          fill="none"
          stroke="rgba(21, 57, 199, 0.25)"
          strokeWidth="1"
          strokeDasharray="4 4"
        />

        {/* Intersecting architectural parabolas */}
        <path
          d="M 24 168 Q 120 42 216 144"
          fill="none"
          stroke="#1539c7"
          strokeWidth="1.5"
          className={shouldReduceMotion ? '' : 'edge-flow-animated'}
        />
        <path
          d="M 40 72 Q 124 190 202 88"
          fill="none"
          stroke="rgba(20, 21, 23, 0.28)"
          strokeWidth="1"
        />

        {/* 12 Precision compass ticks */}
        {Array.from({ length: 12 }, (_, idx) => {
          const deg = idx * 30;
          const rad = (deg * Math.PI) / 180;
          const x1 = 120 + Math.cos(rad) * 96;
          const y1 = 120 + Math.sin(rad) * 96;
          const x2 = 120 + Math.cos(rad) * (idx % 3 === 0 ? 108 : 102);
          const y2 = 120 + Math.sin(rad) * (idx % 3 === 0 ? 108 : 102);
          return (
            <line
              key={deg}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke={idx % 3 === 0 ? '#141517' : 'rgba(20, 21, 23, 0.35)'}
              strokeWidth={idx % 3 === 0 ? '1.6' : '1'}
            />
          );
        })}

        {/* Animated Brass & Cobalt Compass Pointer reacting to Active Role */}
        <motion.g
          animate={shouldReduceMotion ? undefined : { rotate: angle }}
          transition={{ type: 'spring', stiffness: 160, damping: 20 }}
          style={{ transformOrigin: '120px 120px' }}
        >
          <line
            x1="120"
            y1="120"
            x2="120"
            y2="34"
            stroke="#1539c7"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <polygon points="120,24 114,40 126,40" fill="#1539c7" />
          <circle cx="120" cy="34" r="5" fill="#f8f6f0" stroke="#1539c7" strokeWidth="2" />
          <line
            x1="120"
            y1="120"
            x2="120"
            y2="178"
            stroke="#b45309"
            strokeWidth="1.4"
            strokeDasharray="3 3"
          />
        </motion.g>

        {/* Center Pivot Hub */}
        <circle cx="120" cy="120" r="18" fill="#f8f6f0" stroke="#141517" strokeWidth="1.5" />
        <text
          x="120"
          y="124"
          textAnchor="middle"
          fontSize="11"
          fontWeight="700"
          fontFamily="JetBrains Mono Variable, monospace"
          fill="#1539c7"
        >
          {evidenceScore}%
        </text>
      </svg>
    </div>
  );
}

interface RagPipelineVisualizerProps {
  useReranker: boolean;
  cacheHitPct: number;
  modelTier: 'fast-20b' | '70b' | 'frontier';
}

/**
 * Live Conduit Visualizer for GenAI Simulator:
 * Shows Cache Hit Shortcut Bypass Arc vs Cross-Encoder Rerank Latency Detour.
 */
export function RagPipelineVisualizer({
  useReranker,
  cacheHitPct,
  modelTier,
}: RagPipelineVisualizerProps) {
  const shouldReduceMotion = useReducedMotion();
  const cacheActive = cacheHitPct >= 20;

  return (
    <div className="p-3 rounded-[6px] border border-[var(--line-hairline)] bg-[var(--bg-desk)]/85 blueprint-grid-bg">
      <div className="flex items-center justify-between gap-2 mb-1">
        <span className="font-mono-data text-[10.5px] uppercase tracking-[0.06em] text-[var(--ink-muted)]">
          Live Signal Topology
        </span>
        <span className="font-mono-data text-[10.5px] text-[var(--state-verified)] font-semibold">
          {cacheHitPct}% bypass ({32}ms cache arc)
        </span>
      </div>

      <svg viewBox="0 0 640 105" className="w-full h-auto overflow-visible" aria-hidden="true">
        {/* Semantic Cache Fast-Path Overhead Arc */}
        <path
          d="M 76 62 Q 320 4 562 62"
          fill="none"
          stroke={cacheActive ? '#0f6b53' : 'rgba(20, 21, 23, 0.16)'}
          strokeWidth={cacheActive ? 2.2 : 1.2}
          className={!shouldReduceMotion && cacheActive ? 'edge-flow-animated' : ''}
        />
        <rect
          x="244"
          y="8"
          width="152"
          height="20"
          rx="4"
          fill="#f8f6f0"
          stroke={cacheActive ? '#0f6b53' : 'rgba(20, 21, 23, 0.2)'}
        />
        <text
          x="320"
          y="21"
          textAnchor="middle"
          fontSize="10"
          fontWeight="600"
          fontFamily="JetBrains Mono Variable, monospace"
          fill={cacheActive ? '#0f6b53' : '#726d65'}
        >
          Semantic Cache ({cacheHitPct}%)
        </text>

        {/* Main Serial Retrieval Conduit */}
        <line
          x1="76"
          y1="68"
          x2="562"
          y2="68"
          stroke={useReranker ? '#b45309' : '#1539c7'}
          strokeWidth="1.8"
          className={shouldReduceMotion ? '' : useReranker ? 'edge-flow-stress' : 'edge-flow-animated'}
        />

        {[
          { x: 76, title: 'Embed Query', sub: '28ms', active: true, tone: 'cobalt' },
          { x: 238, title: 'Hybrid Vector', sub: 'pgvector+BM25', active: true, tone: 'cobalt' },
          {
            x: 400,
            title: 'Reranker Gate',
            sub: useReranker ? '+95ms ON' : 'Bypassed',
            active: useReranker,
            tone: useReranker ? 'amber' : 'muted',
          },
          {
            x: 562,
            title:
              modelTier === 'fast-20b'
                ? 'Groq 20B LPU'
                : modelTier === '70b'
                  ? 'Mid 70B'
                  : 'Frontier',
            sub: 'Stream Token',
            active: true,
            tone: 'ink',
          },
        ].map((node) => {
          const stroke =
            node.tone === 'amber'
              ? '#b45309'
              : node.tone === 'ink'
                ? '#141517'
                : node.tone === 'muted'
                  ? 'rgba(20, 21, 23, 0.2)'
                  : '#1539c7';
          const fill = node.tone === 'ink' ? '#141517' : '#f8f6f0';
          const titleColor = node.tone === 'ink' ? '#f5f2eb' : node.active ? '#141517' : '#726d65';
          const subColor =
            node.tone === 'ink'
              ? '#a8a29e'
              : node.tone === 'amber'
                ? '#b45309'
                : node.tone === 'muted'
                  ? '#726d65'
                  : '#1539c7';

          return (
            <g key={node.title} opacity={node.active ? 1 : 0.6}>
              <rect
                x={node.x - 62}
                y="46"
                width="124"
                height="44"
                rx="6"
                fill={fill}
                stroke={stroke}
                strokeWidth="1.5"
              />
              <text
                x={node.x}
                y="65"
                textAnchor="middle"
                fontSize="11"
                fontWeight="700"
                fontFamily="Geist Variable, sans-serif"
                fill={titleColor}
              >
                {node.title}
              </text>
              <text
                x={node.x}
                y="80"
                textAnchor="middle"
                fontSize="9.5"
                fontFamily="JetBrains Mono Variable, monospace"
                fill={subColor}
              >
                {node.sub}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

/**
 * Bauhaus Acoustic Harmonics Emblem & 5-Bar Equalizer for Groq Stage Booth.
 */
export function AcousticResonanceSeal({ active = false }: { active?: boolean }) {
  return (
    <div className="flex items-center gap-3">
      <svg viewBox="0 0 64 40" className="w-14 h-9 shrink-0" aria-hidden="true">
        <circle cx="20" cy="20" r="14" fill="none" stroke="rgba(20,21,23,0.22)" strokeWidth="1" />
        <circle cx="20" cy="20" r="8" fill="none" stroke="#1539c7" strokeWidth="1.3" />
        <path
          d="M 4 20 Q 16 6 28 20 T 56 20"
          fill="none"
          stroke="#1539c7"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <circle cx="20" cy="20" r="2.5" fill="#b45309" />
      </svg>

      <div className="flex items-end gap-1 h-6" aria-hidden="true">
        {[0, 0.16, 0.32, 0.24, 0.08].map((delay, idx) => (
          <span
            key={idx}
            style={{
              animationDelay: `${delay}s`,
              height: active ? '22px' : `${9 + (idx % 3) * 4}px`,
            }}
            className={`w-[3px] rounded-full transition-colors ${
              active
                ? 'bg-[var(--accent-cobalt)] atelier-eq-bar'
                : 'bg-[var(--line-strong)]'
            }`}
          />
        ))}
      </div>
    </div>
  );
}
