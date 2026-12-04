import {
  Cpu,
  Database,
  Eye,
  Flame,
  GlobeHemisphereWest,
  Lightning,
  Path,
  Queue,
  Sparkle,
} from '@phosphor-icons/react';
import { motion, useReducedMotion } from 'motion/react';
import { useEffect, useMemo, useState } from 'react';
import type { ArchitectureBlueprint, BlueprintNode } from '../types/studio';

interface BlueprintCanvasProps {
  blueprint: ArchitectureBlueprint;
  selectedNodeId: string;
  onSelectNode: (nodeId: string) => void;
  stressMode: boolean;
  onToggleStress: () => void;
}

const LAYER_STYLES: Record<
  BlueprintNode['layer'],
  { label: string; icon: typeof Cpu; chipClass: string }
> = {
  edge: {
    label: 'Ingress & Policy',
    icon: GlobeHemisphereWest,
    chipClass: 'bg-blue-50 text-[var(--accent-cobalt)] border-blue-200',
  },
  compute: {
    label: 'Compute & Workers',
    icon: Cpu,
    chipClass: 'bg-stone-100 text-stone-800 border-stone-300',
  },
  messaging: {
    label: 'Event Bus & Stream',
    icon: Queue,
    chipClass: 'bg-teal-50 text-[var(--state-verified)] border-teal-200',
  },
  data: {
    label: 'Storage & State',
    icon: Database,
    chipClass: 'bg-indigo-50 text-indigo-900 border-indigo-200',
  },
  ai: {
    label: 'AI / ML Layer',
    icon: Sparkle,
    chipClass: 'bg-sky-50 text-sky-900 border-sky-200',
  },
  external: {
    label: 'External Provider',
    icon: Lightning,
    chipClass: 'bg-amber-50 text-[var(--state-stretch)] border-amber-200',
  },
};

const CANVAS_W = 920;
const CANVAS_H = 360;

export function BlueprintCanvas({
  blueprint,
  selectedNodeId,
  onSelectNode,
  stressMode,
  onToggleStress,
}: BlueprintCanvasProps) {
  const shouldReduceMotion = useReducedMotion();
  const [hopIndex, setHopIndex] = useState<number | null>(null);
  const [recallLock, setRecallLock] = useState(false);
  const [revealedMitigations, setRevealedMitigations] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setHopIndex(null);
    setRevealedMitigations({});
  }, [blueprint.id]);

  const nodeMap = useMemo(
    () => new Map(blueprint.nodes.map((node) => [node.id, node])),
    [blueprint.nodes],
  );

  const selectedNode = nodeMap.get(selectedNodeId) ?? blueprint.nodes[0];

  const handleStepHop = () => {
    const nextIdx = hopIndex === null ? 0 : (hopIndex + 1) % blueprint.nodes.length;
    setHopIndex(nextIdx);
    const hopNode = blueprint.nodes[nextIdx];
    if (hopNode) {
      onSelectNode(hopNode.id);
    }
  };

  const activeHopNodeId = hopIndex !== null ? blueprint.nodes[hopIndex]?.id : null;
  const showMitigation = !recallLock || Boolean(revealedMitigations[`${blueprint.id}:${selectedNode.id}`]);

  return (
    <div className="folio-surface overflow-hidden">
      <div className="px-5 py-3.5 border-b border-[var(--line-hairline)] flex flex-wrap items-center justify-between gap-3 bg-[var(--bg-folio)]">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono-data text-[11px] px-2 py-0.5 rounded-[4px] bg-[var(--bg-recess)] text-[var(--ink-secondary)] border border-[var(--line-hairline)]">
              {blueprint.origin}
            </span>
            <span className="text-[12px] font-mono-data text-[var(--ink-muted)]">
              {blueprint.scaleBaseline}
            </span>
          </div>
          <h3 className="font-display text-lg sm:text-xl font-semibold text-[var(--ink-primary)] mt-0.5">
            {blueprint.title}
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleStepHop}
            className={`btn-tactile px-3 py-1.5 rounded-[5px] text-[12.5px] font-medium border flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
              hopIndex !== null
                ? 'bg-[var(--accent-cobalt-soft)] border-[var(--accent-cobalt)] text-[var(--accent-cobalt)]'
                : 'bg-[var(--bg-desk)] border-[var(--line-hairline)] text-[var(--ink-primary)] hover:border-[var(--line-strong)]'
            }`}
          >
            <Path size={15} weight={hopIndex !== null ? 'fill' : 'regular'} />
            <span>
              {hopIndex !== null
                ? `Trace Hop ${hopIndex + 1}/${blueprint.nodes.length}`
                : 'Step Packet Hop'}
            </span>
          </button>

          <button
            type="button"
            onClick={onToggleStress}
            aria-pressed={stressMode}
            className={`btn-tactile px-3.5 py-1.5 rounded-[5px] text-[12.5px] font-medium border flex items-center gap-2 cursor-pointer whitespace-nowrap ${
              stressMode
                ? 'bg-[var(--state-stretch-soft)] border-[var(--state-stretch)]/45 text-[var(--state-stretch)]'
                : 'bg-[var(--bg-ink)] border-[var(--bg-ink)] text-[var(--ink-on-dark)]'
            }`}
          >
            <Flame size={15} weight={stressMode ? 'fill' : 'regular'} />
            <span>{stressMode ? '10x Stress Active' : 'Simulate 10x Stress'}</span>
          </button>
        </div>
      </div>

      {stressMode && (
        <div className="px-5 py-2.5 bg-[var(--state-stretch-soft)] border-b border-[var(--state-stretch)]/20 text-[13px] text-[var(--state-stretch)] flex flex-wrap items-center gap-2">
          <strong className="font-semibold">{blueprint.stressScenarioTitle}:</strong>
          <span>{blueprint.stressScenarioSummary}</span>
        </div>
      )}

      {/* Desktop Interactive Spatial Topology */}
      <div className="hidden md:block relative blueprint-grid-bg border-b border-[var(--line-hairline)]">
        <div className="relative w-full" style={{ aspectRatio: `${CANVAS_W} / ${CANVAS_H}` }}>
          <svg
            viewBox={`0 0 ${CANVAS_W} ${CANVAS_H}`}
            className="absolute inset-0 w-full h-full pointer-events-none"
            aria-hidden="true"
          >
            <defs>
              <marker
                id="arrow-calm-v2"
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#4a4742" />
              </marker>
              <marker
                id="arrow-stress-v2"
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#b45309" />
              </marker>
            </defs>

            {blueprint.edges.map((edge) => {
              const from = nodeMap.get(edge.from);
              const to = nodeMap.get(edge.to);
              if (!from || !to) return null;

              const midX = (from.x + to.x) / 2;
              const midY = (from.y + to.y) / 2 - (Math.abs(from.y - to.y) < 30 ? 28 : 0);
              const pathD = `M ${from.x} ${from.y} Q ${midX} ${midY} ${to.x} ${to.y}`;
              const isHot = stressMode && edge.isHotOnStress;
              const isHopEdge = activeHopNodeId !== null && (edge.from === activeHopNodeId || edge.to === activeHopNodeId);

              return (
                <g key={`${edge.from}-${edge.to}`}>
                  <path
                    d={pathD}
                    fill="none"
                    stroke={
                      isHot
                        ? 'rgba(180, 83, 9, 0.25)'
                        : isHopEdge
                          ? 'rgba(21, 57, 199, 0.28)'
                          : 'rgba(20, 21, 23, 0.2)'
                    }
                    strokeWidth={isHot || isHopEdge ? 4.5 : 1.5}
                  />
                  <path
                    d={pathD}
                    fill="none"
                    stroke={isHot ? '#b45309' : isHopEdge ? '#1e46e0' : '#1539c7'}
                    strokeWidth={isHot || isHopEdge ? 2.4 : 1.6}
                    className={
                      shouldReduceMotion
                        ? ''
                        : isHot
                          ? 'edge-flow-stress'
                          : 'edge-flow-animated'
                    }
                    markerEnd={isHot ? 'url(#arrow-stress-v2)' : 'url(#arrow-calm-v2)'}
                  />
                  <rect
                    x={midX - 54}
                    y={midY - 11}
                    width="108"
                    height="20"
                    rx="4"
                    fill="#f8f6f0"
                    stroke={isHot ? '#b45309' : 'rgba(20, 21, 23, 0.2)'}
                    strokeWidth="1"
                  />
                  <text
                    x={midX}
                    y={midY + 3}
                    textAnchor="middle"
                    fontSize="10"
                    fontFamily="JetBrains Mono Variable, monospace"
                    fill={isHot ? '#b45309' : '#141517'}
                  >
                    {edge.label}
                  </text>
                </g>
              );
            })}
          </svg>

          {blueprint.nodes.map((node) => {
            const isSelected = selectedNode.id === node.id;
            const layerMeta = LAYER_STYLES[node.layer];
            const Icon = layerMeta.icon;
            const leftPct = (node.x / CANVAS_W) * 100;
            const topPct = (node.y / CANVAS_H) * 100;
            const isHotNode =
              stressMode &&
              blueprint.edges.some(
                (e) => e.isHotOnStress && (e.from === node.id || e.to === node.id),
              );

            return (
              <motion.button
                key={node.id}
                type="button"
                onClick={() => onSelectNode(node.id)}
                style={{ left: `${leftPct}%`, top: `${topPct}%` }}
                whileTap={shouldReduceMotion ? undefined : { scale: 0.97 }}
                className={`absolute -translate-x-1/2 -translate-y-1/2 w-[178px] text-left p-2.5 rounded-[6px] border cursor-pointer transition-colors duration-150 ${
                  isSelected
                    ? 'bg-[var(--bg-folio)] border-[var(--accent-cobalt)] ring-2 ring-[var(--accent-cobalt)]/25 z-20'
                    : isHotNode
                      ? 'bg-[#fffbeb] border-[var(--state-stretch)] z-10'
                      : 'bg-[var(--bg-folio)] border-[var(--line-strong)] hover:border-[var(--ink-primary)] z-10'
                }`}
              >
                <div className="flex items-center justify-between gap-1.5 mb-1">
                  <span
                    className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-[4px] text-[10px] font-medium border ${layerMeta.chipClass}`}
                  >
                    <Icon size={11} weight="bold" />
                    <span>{layerMeta.label.split(' ')[0]}</span>
                  </span>
                  {activeHopNodeId === node.id ? (
                    <span className="text-[9.5px] font-mono-data px-1.5 py-0.5 rounded-[3px] bg-[var(--accent-cobalt)] text-white font-semibold">
                      HOP {(hopIndex ?? 0) + 1}
                    </span>
                  ) : (
                    isHotNode && (
                      <span className="text-[9.5px] font-mono-data px-1.5 py-0.5 rounded-[3px] bg-[var(--state-stretch)] text-white font-semibold">
                        Queue Spike
                      </span>
                    )
                  )}
                </div>
                <div className="text-[12.5px] font-semibold text-[var(--ink-primary)] leading-snug">
                  {node.label}
                </div>
                <div className="text-[10.5px] text-[var(--ink-muted)] mt-0.5 truncate font-mono-data">
                  {node.techStack.split('·')[0].trim()}
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Mobile Node Picker */}
      <div className="md:hidden p-4 border-b border-[var(--line-hairline)] blueprint-grid-bg space-y-2">
        <p className="text-[12px] font-medium text-[var(--ink-secondary)]">
          Tap any system node to inspect failure modes and probes:
        </p>
        <div className="grid grid-cols-1 gap-2">
          {blueprint.nodes.map((node, index) => {
            const isSelected = selectedNode.id === node.id;
            const layerMeta = LAYER_STYLES[node.layer];
            return (
              <button
                key={node.id}
                type="button"
                onClick={() => onSelectNode(node.id)}
                className={`btn-tactile w-full text-left p-3 rounded-[5px] border flex items-center justify-between gap-3 cursor-pointer ${
                  isSelected
                    ? 'bg-[var(--bg-folio)] border-[var(--accent-cobalt)] ring-2 ring-[var(--accent-cobalt)]/20'
                    : 'bg-[var(--bg-folio)] border-[var(--line-hairline)]'
                }`}
              >
                <div>
                  <span className="text-[11px] font-mono-data text-[var(--ink-muted)]">
                    Step {index + 1} · {layerMeta.label}
                  </span>
                  <div className="text-[14px] font-semibold text-[var(--ink-primary)]">
                    {node.label}
                  </div>
                </div>
                <span className="text-[11px] font-mono-data text-[var(--accent-cobalt)]">
                  Inspect
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Node Deep-Dive Inspector */}
      <div className="p-5 bg-[var(--bg-folio)] grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2 py-0.5 rounded-[4px] text-[11px] font-mono-data font-semibold bg-[var(--accent-cobalt-soft)] text-[var(--accent-cobalt)]">
                Selected Node
              </span>
              <span className="text-[12px] font-mono-data text-[var(--ink-muted)]">
                {selectedNode.techStack}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setRecallLock((v) => !v)}
              className={`px-2 py-0.5 rounded-[4px] text-[11px] font-mono-data border cursor-pointer ${
                recallLock
                  ? 'bg-[var(--bg-ink)] text-[var(--ink-on-dark)] border-[var(--bg-ink)]'
                  : 'bg-[var(--bg-desk)] text-[var(--ink-secondary)] border-[var(--line-hairline)]'
              }`}
            >
              {recallLock ? 'Challenge Mode: ON' : 'Quiz Me on Fix'}
            </button>
          </div>
          <h4 className="font-display text-lg font-semibold text-[var(--ink-primary)]">
            {selectedNode.label}
          </h4>
          <p className="text-[14px] text-[var(--ink-secondary)] max-w-[65ch]">
            {selectedNode.roleSummary}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <div className="folio-recess p-3">
              <div className="text-[11.5px] font-semibold text-[var(--ink-primary)]">
                Throughput & Scaling Note
              </div>
              <p className="text-[12.5px] text-[var(--ink-secondary)] mt-1">
                {selectedNode.throughputNote}
              </p>
            </div>
            <div className="folio-recess p-3">
              <div className="text-[11.5px] font-semibold text-[var(--state-stretch)]">
                Primary Failure Mode
              </div>
              <p className="text-[12.5px] text-[var(--ink-secondary)] mt-1">
                {selectedNode.failureMode}
              </p>
            </div>
          </div>

          <div className="p-3.5 rounded-[5px] border border-[var(--state-verified)]/30 bg-[var(--state-verified-soft)]">
            <div className="flex items-center justify-between gap-2">
              <div className="text-[12px] font-semibold text-[var(--state-verified)]">
                Production Mitigation
              </div>
              {!showMitigation && (
                <button
                  type="button"
                  onClick={() =>
                    setRevealedMitigations((prev) => ({
                      ...prev,
                      [`${blueprint.id}:${selectedNode.id}`]: true,
                    }))
                  }
                  className="btn-tactile px-2.5 py-1 rounded-[4px] text-[11.5px] font-medium bg-[var(--state-verified)] text-white inline-flex items-center gap-1 cursor-pointer"
                >
                  <Eye size={13} />
                  <span>Reveal Mitigation</span>
                </button>
              )}
            </div>
            {showMitigation ? (
              <>
                <p className="text-[13px] text-[var(--ink-primary)] mt-0.5">
                  {selectedNode.mitigation}
                </p>
                {stressMode && selectedNode.stressImpact && (
                  <p className="text-[12.5px] text-[var(--state-stretch)] mt-2 pt-2 border-t border-[var(--state-verified)]/20">
                    <strong>Under 10x Stress:</strong> {selectedNode.stressImpact}
                  </p>
                )}
              </>
            ) : (
              <p className="text-[12.5px] text-[var(--ink-secondary)] mt-1">
                Think: given the failure mode above, how would you contain blast radius and stabilize this node first?
              </p>
            )}
          </div>
        </div>

        <div className="lg:col-span-5 flex flex-col justify-between gap-4 border-t lg:border-t-0 lg:border-l border-[var(--line-hairline)] pt-4 lg:pt-0 lg:pl-5">
          <div>
            <h5 className="text-[13px] font-semibold text-[var(--ink-primary)] mb-2">
              Back-of-the-Envelope Math
            </h5>
            <ul className="space-y-1.5 text-[12.5px] text-[var(--ink-secondary)] font-mono-data">
              {blueprint.capacityMath.map((line) => (
                <li key={line} className="leading-relaxed">
                  · {line}
                </li>
              ))}
            </ul>
          </div>

          <div className="p-3.5 rounded-[5px] bg-[var(--accent-cobalt-soft)] border border-[var(--accent-cobalt)]/25">
            <div className="text-[11.5px] font-semibold text-[var(--accent-cobalt)]">
              Interviewer Probe for This Node
            </div>
            <p className="text-[13px] text-[var(--ink-primary)] mt-1 font-medium">
              “{selectedNode.interviewerProbe}”
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
