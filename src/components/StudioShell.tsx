import {
  Atom,
  BookOpenText,
  Code,
  Compass,
  Graph,
  Sparkle,
  Stack,
  TerminalWindow,
  Waveform,
} from '@phosphor-icons/react';
import { motion, useReducedMotion } from 'motion/react';
import { ROLE_CALIBRATION } from '../data/prawalProfile';
import type { EnergyMode, GroqEnvStatus, StudioRoom, TargetRole } from '../types/studio';

interface StudioShellProps {
  activeRoom: StudioRoom;
  onSelectRoom: (room: StudioRoom) => void;
  activeRole: TargetRole;
  onSelectRole: (role: TargetRole) => void;
  energyMode: EnergyMode;
  onSelectEnergy: (mode: EnergyMode) => void;
  envStatus: GroqEnvStatus;
  groqModel: string;
  onOpenEnvStatus: () => void;
  onToggleBuddyDrawer: () => void;
  totalMinutesLogged: number;
  children: React.ReactNode;
}

const DOCK_ROOMS: Array<{
  id: StudioRoom;
  label: string;
  icon: typeof Compass;
}> = [
  { id: 'desk', label: 'Desk', icon: Compass },
  { id: 'dsa', label: 'DSA Dojo', icon: Code },
  { id: 'systems', label: 'System Design', icon: Graph },
  { id: 'genai', label: 'GenAI & MCP', icon: Atom },
  { id: 'mern', label: 'MERN & Cloud', icon: Stack },
  { id: 'stories', label: 'Stories & Atlas', icon: BookOpenText },
  { id: 'rehearsal', label: 'Groq Stage', icon: Waveform },
];

const ROLE_IDS: TargetRole[] = ['em', 'tech-lead', 'ai-lead', 'architect'];

const ENERGY_MODES: Array<{ id: EnergyMode; label: string; title: string }> = [
  { id: 'low-tide', label: '15m', title: '15m Light Energy' },
  { id: 'steady', label: '35m', title: '35m Steady Practice' },
  { id: 'deep', label: '55m', title: '55m Deep Focus' },
];

export function StudioShell({
  activeRoom,
  onSelectRoom,
  activeRole,
  onSelectRole,
  energyMode,
  onSelectEnergy,
  envStatus,
  groqModel,
  onOpenEnvStatus,
  onToggleBuddyDrawer,
  totalMinutesLogged,
  children,
}: StudioShellProps) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <div className="min-h-[100dvh] flex flex-col pb-28">
      {/* Single-Row Architectural Masthead on >=1280px Desktop */}
      <header className="sticky top-0 z-30 border-b border-[var(--line-hairline)] bg-[var(--bg-folio)]/95 backdrop-blur-[6px]">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-8 py-2.5 flex flex-wrap xl:flex-nowrap items-center justify-between gap-x-5 gap-y-2">
          {/* Identity Signature */}
          <button
            type="button"
            onClick={() => onSelectRoom('desk')}
            className="btn-tactile flex items-baseline gap-2 text-left cursor-pointer shrink-0"
          >
            <span className="font-display text-[17px] font-bold tracking-tight text-[var(--ink-primary)] whitespace-nowrap">
              Prawal Sharma
            </span>
            <span className="font-mono-data text-[11px] text-[var(--ink-muted)] hidden sm:inline whitespace-nowrap">
              · {totalMinutesLogged}m logged
            </span>
          </button>

          {/* Editorial Underline Track Switcher */}
          <nav
            aria-label="Target Role Track"
            className="flex flex-wrap xl:flex-nowrap items-center gap-3.5 sm:gap-5"
          >
            {ROLE_IDS.map((roleId) => {
              const selected = activeRole === roleId;
              return (
                <button
                  key={roleId}
                  type="button"
                  onClick={() => onSelectRole(roleId)}
                  className={`relative py-1 text-[12.5px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    selected
                      ? 'text-[var(--ink-primary)] font-semibold'
                      : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  <span>{ROLE_CALIBRATION[roleId].shortTitle}</span>
                  {selected && (
                    <motion.span
                      layoutId={shouldReduceMotion ? undefined : 'masthead-role-underline'}
                      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                      className="absolute left-0 right-0 -bottom-[2px] h-[2px] bg-[var(--accent-cobalt)]"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right Quiet Controls: Energy Dial + Env Status + Contextual Buddy Drawer */}
          <div className="flex flex-wrap xl:flex-nowrap items-center gap-2 shrink-0">
            <div
              role="group"
              aria-label="Session energy budget"
              className="flex items-center border border-[var(--line-hairline)] rounded-[5px] overflow-hidden bg-[var(--bg-desk)]"
            >
              {ENERGY_MODES.map((m) => {
                const selected = energyMode === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    title={m.title}
                    aria-label={m.title}
                    onClick={() => onSelectEnergy(m.id)}
                    className={`px-2 py-1 text-[11px] font-mono-data cursor-pointer transition-colors whitespace-nowrap ${
                      selected
                        ? 'bg-[var(--bg-ink)] text-[var(--ink-on-dark)] font-semibold'
                        : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                    }`}
                  >
                    {m.label}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={onOpenEnvStatus}
              title="Inspect GROQ_API_KEY env status and active model"
              className="btn-tactile px-2.5 py-1 rounded-[5px] border border-[var(--line-hairline)] bg-[var(--bg-desk)] text-[11px] font-mono-data text-[var(--ink-secondary)] hover:border-[var(--line-strong)] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  envStatus.configured ? 'bg-[var(--state-verified)]' : 'bg-[var(--state-stretch)]'
                }`}
              />
              <TerminalWindow size={12} />
              <span>
                {envStatus.configured
                  ? groqModel.split('/').pop()
                  : 'GROQ_API_KEY unset'}
              </span>
            </button>

            {activeRoom !== 'rehearsal' && (
              <button
                type="button"
                onClick={onToggleBuddyDrawer}
                className="btn-tactile px-2.5 py-1 rounded-[5px] bg-[var(--accent-cobalt)] text-white text-[12px] font-medium hover:bg-[var(--accent-cobalt-bright)] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <Sparkle size={13} weight="fill" />
                <span>Ask Buddy</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Editorial Workspace Canvas */}
      <main className="flex-1 max-w-[1380px] w-full mx-auto px-4 sm:px-8 py-5 sm:py-7">
        {children}
      </main>

      {/* Grounded Studio Navigation Rail with Travertine Fade Plinth (prevents harsh mid-text overlap) */}
      <div className="fixed bottom-0 left-0 right-0 z-40 pointer-events-none bg-gradient-to-t from-[var(--bg-desk)] via-[var(--bg-desk)]/92 to-transparent pt-4 pb-3 px-3 flex justify-center">
        <nav
          aria-label="Studio navigation dock"
          className="pointer-events-auto max-w-full overflow-x-auto bg-[var(--bg-ink)] text-[var(--ink-on-dark)] rounded-[10px] p-1.5 shadow-xl border border-white/10 flex items-center gap-1"
        >
          {DOCK_ROOMS.map((room) => {
            const Icon = room.icon;
            const active = activeRoom === room.id;
            return (
              <button
                key={room.id}
                type="button"
                onClick={() => onSelectRoom(room.id)}
                className={`relative px-3 py-2 rounded-[7px] text-[12.5px] font-medium flex items-center gap-1.5 shrink-0 cursor-pointer transition-colors ${
                  active ? 'text-[var(--ink-primary)]' : 'text-stone-300 hover:text-white'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId={shouldReduceMotion ? undefined : 'studio-dock-pill'}
                    transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                    className="absolute inset-0 rounded-[7px] bg-[var(--bg-folio)]"
                  />
                )}
                <Icon
                  size={15}
                  weight={active ? 'fill' : 'regular'}
                  className="relative z-10"
                />
                <span className="relative z-10 whitespace-nowrap">{room.label}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
