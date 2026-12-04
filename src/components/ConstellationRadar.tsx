import { motion, useReducedMotion } from 'motion/react';
import { useState } from 'react';
import type { StudioRoom } from '../types/studio';

export interface ConstellationAxis {
  id: StudioRoom;
  label: string;
  shortLabel: string;
  foundationScore: number; // 0-100 career proof
  practiceScore: number; // 0-100 live studio fluency
  targetScore?: number; // 0-100 active role bar
  detail: string;
}

interface ConstellationRadarProps {
  axes: ConstellationAxis[];
  roleLabel?: string;
  onSelectRoom: (room: StudioRoom) => void;
}

const CX = 180;
const CY = 165;
const MAX_R = 112;

function polarToCartesian(angleDeg: number, radius: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: CX + radius * Math.cos(rad),
    y: CY + radius * Math.sin(rad),
  };
}

export function ConstellationRadar({
  axes,
  roleLabel = 'Target Bar',
  onSelectRoom,
}: ConstellationRadarProps) {
  const shouldReduceMotion = useReducedMotion();
  const [hoveredId, setHoveredId] = useState<StudioRoom | null>(null);
  const count = axes.length;
  const step = 360 / count;

  const buildPolygonPoints = (values: number[]) =>
    values
      .map((val, i) => {
        const pt = polarToCartesian(i * step, (Math.max(12, Math.min(100, val)) / 100) * MAX_R);
        return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
      })
      .join(' ');

  const buildPathD = (values: number[]) =>
    values
      .map((val, i) => {
        const pt = polarToCartesian(i * step, (Math.max(12, Math.min(100, val)) / 100) * MAX_R);
        return `${i === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`;
      })
      .join(' ') + ' Z';

  const targetPath = buildPathD(axes.map((a) => a.targetScore ?? a.foundationScore));
  const practicePath = buildPathD(axes.map((a) => a.practiceScore));

  return (
    <div className="space-y-4">
      <div className="relative mx-auto w-full max-w-[360px]">
        <svg viewBox="0 0 360 330" className="w-full h-auto overflow-visible" role="img" aria-label="Five-pillar interview readiness constellation">
          {/* Concentric drafting rings */}
          {[0.33, 0.66, 1].map((scale) => (
            <polygon
              key={scale}
              points={buildPolygonPoints(axes.map(() => scale * 100))}
              fill="none"
              stroke="rgba(20, 21, 23, 0.1)"
              strokeWidth="1"
            />
          ))}

          {/* Radial spokes */}
          {axes.map((axis, idx) => {
            const edge = polarToCartesian(idx * step, MAX_R);
            const activeSpoke = hoveredId === axis.id;
            return (
              <line
                key={axis.id}
                x1={CX}
                y1={CY}
                x2={edge.x}
                y2={edge.y}
                stroke={activeSpoke ? '#1539c7' : 'rgba(20, 21, 23, 0.11)'}
                strokeWidth={activeSpoke ? '1.8' : '1'}
                style={{ transition: 'stroke 160ms ease, stroke-width 160ms ease' }}
              />
            );
          })}

          {/* Active Role Target Bar (Morphs smoothly on role switch) */}
          <motion.path
            d={targetPath}
            animate={shouldReduceMotion ? undefined : { d: targetPath }}
            transition={{ duration: 0.42, ease: [0.23, 1, 0.32, 1] }}
            fill="rgba(20, 21, 23, 0.04)"
            stroke="rgba(20, 21, 23, 0.48)"
            strokeWidth="1.5"
            strokeDasharray="4 4"
          />

          {/* Live Interview Fluency Polygon */}
          <motion.path
            initial={shouldReduceMotion ? false : { opacity: 0.2, d: practicePath }}
            animate={{ opacity: 1, d: practicePath }}
            transition={{ duration: 0.45, ease: [0.23, 1, 0.32, 1] }}
            d={practicePath}
            fill="rgba(21, 57, 199, 0.14)"
            stroke="#1539c7"
            strokeWidth="2"
          />

          {/* Interactive Vertex Nodes & Labels */}
          {axes.map((axis, idx) => {
            const angle = idx * step;
            const practicePt = polarToCartesian(angle, (Math.max(15, axis.practiceScore) / 100) * MAX_R);
            const labelPt = polarToCartesian(angle, MAX_R + 26);
            const isHovered = hoveredId === axis.id;
            return (
              <g
                key={axis.id}
                onClick={() => onSelectRoom(axis.id)}
                onMouseEnter={() => setHoveredId(axis.id)}
                onMouseLeave={() => setHoveredId(null)}
                className="cursor-pointer group"
              >
                {isHovered && (
                  <circle
                    cx={practicePt.x}
                    cy={practicePt.y}
                    r="10"
                    fill="rgba(21, 57, 199, 0.18)"
                  />
                )}
                <circle
                  cx={practicePt.x}
                  cy={practicePt.y}
                  r={isHovered ? '6' : '4.5'}
                  fill="#1539c7"
                  stroke="#f8f6f0"
                  strokeWidth="1.5"
                />
                <text
                  x={labelPt.x}
                  y={labelPt.y}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  fontSize="11.5"
                  fontWeight="600"
                  fontFamily="Geist Variable, sans-serif"
                  fill={isHovered ? '#1539c7' : '#141517'}
                >
                  {axis.shortLabel}
                </text>
                <text
                  x={labelPt.x}
                  y={labelPt.y + 13}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  fontSize="10"
                  fontFamily="JetBrains Mono Variable, monospace"
                  fill="#1539c7"
                >
                  {axis.practiceScore}%
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Legend & Quick Jump Rows */}
      <div className="flex items-center justify-center gap-5 text-[11.5px] text-[var(--ink-secondary)]">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3.5 h-0.5 border-t border-dashed border-[var(--ink-primary)]" />
          <span>{roleLabel}</span>
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-2 bg-[var(--accent-cobalt-soft)] border border-[var(--accent-cobalt)]" />
          <span>Studio Fluency</span>
        </span>
      </div>

      <div className="divide-y divide-[var(--line-hairline)] border-t border-[var(--line-hairline)]">
        {axes.map((axis) => (
          <button
            key={axis.id}
            type="button"
            onClick={() => onSelectRoom(axis.id)}
            onMouseEnter={() => setHoveredId(axis.id)}
            onMouseLeave={() => setHoveredId(null)}
            className={`w-full py-2 px-1.5 flex items-center justify-between gap-2 text-left transition-colors cursor-pointer ${
              hoveredId === axis.id ? 'bg-[var(--accent-cobalt-soft)]/70' : 'hover:bg-[var(--bg-recess)]/50'
            }`}
          >
            <div>
              <div className="text-[12.5px] font-semibold text-[var(--ink-primary)]">
                {axis.label}
              </div>
              <div className="text-[11.5px] text-[var(--ink-muted)]">{axis.detail}</div>
            </div>
            <span className="font-mono-data text-[12px] font-semibold text-[var(--accent-cobalt)] shrink-0">
              {axis.practiceScore}% →
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
