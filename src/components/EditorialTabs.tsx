import { motion, useReducedMotion } from 'motion/react';
import type { Icon } from '@phosphor-icons/react';

export interface UnderlineTabItem<T extends string> {
  id: T;
  label: string;
  badge?: string | number;
  icon?: Icon;
}

interface EditorialTabsProps<T extends string> {
  items: Array<UnderlineTabItem<T>>;
  activeId: T;
  onSelect: (id: T) => void;
  layoutGroup: string;
  ariaLabel?: string;
}

export function EditorialTabs<T extends string>({
  items,
  activeId,
  onSelect,
  layoutGroup,
  ariaLabel = 'Section sections',
}: EditorialTabsProps<T>) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className="flex flex-wrap sm:flex-nowrap items-center gap-x-6 gap-y-2 border-b border-[var(--line-hairline)] overflow-x-auto"
    >
      {items.map((item) => {
        const active = item.id === activeId;
        const TabIcon = item.icon;
        return (
          <button
            key={item.id}
            role="tab"
            type="button"
            aria-selected={active}
            onClick={() => onSelect(item.id)}
            className={`relative pb-2.5 pt-1 text-[13px] font-medium inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors ${
              active
                ? 'text-[var(--ink-primary)] font-semibold'
                : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
            }`}
          >
            {TabIcon && <TabIcon size={14} weight={active ? 'fill' : 'regular'} />}
            <span>{item.label}</span>
            {item.badge !== undefined && (
              <span
                className={`font-mono-data text-[10.5px] px-1.5 py-0.2 rounded-[3px] ${
                  active
                    ? 'bg-[var(--accent-cobalt-soft)] text-[var(--accent-cobalt)]'
                    : 'bg-[var(--bg-recess)] text-[var(--ink-muted)]'
                }`}
              >
                {item.badge}
              </span>
            )}
            {active && (
              <motion.span
                layoutId={shouldReduceMotion ? undefined : layoutGroup}
                transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
                className="absolute left-0 right-0 bottom-0 h-[2px] bg-[var(--accent-cobalt)]"
              />
            )}
          </button>
        );
      })}
    </div>
  );
}
