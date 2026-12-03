import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

const TONES = {
  sales: { card: 'bg-kpi-sales', icon: 'bg-white text-brand' },
  received: { card: 'bg-kpi-received', icon: 'bg-white text-success' },
  outstanding: { card: 'bg-kpi-outstanding', icon: 'bg-white text-warning' },
  overdue: { card: 'bg-kpi-overdue', icon: 'bg-white text-danger' },
  due: { card: 'bg-kpi-due', icon: 'bg-white text-brand' },
} as const;

export type KpiTone = keyof typeof TONES;

export function KpiCard({
  icon: Icon,
  label,
  value,
  subLabel,
  tone,
  subTone = 'muted',
  className,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
  subLabel: string;
  tone: KpiTone;
  subTone?: 'muted' | 'danger';
  className?: string;
}) {
  return (
    <article
      className={cn(
        'flex min-w-0 items-center gap-2.5 rounded-xl p-3 shadow-card sm:gap-3 sm:p-3.5',
        TONES[tone].card,
        className,
      )}
    >
      <span
        className={cn(
          'flex h-9 w-9 shrink-0 items-center justify-center rounded-full sm:h-10 sm:w-10',
          TONES[tone].icon,
        )}
      >
        <Icon className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-[10px] font-medium text-ink-muted sm:text-[11px]">{label}</p>
        <p className="truncate text-base font-semibold tabular-nums leading-tight text-ink sm:text-lg">
          {value}
        </p>
        <p
          className={cn(
            'truncate text-[10px] sm:text-[11px]',
            subTone === 'danger' ? 'font-medium text-danger' : 'text-ink-muted',
          )}
        >
          {subLabel}
        </p>
      </div>
    </article>
  );
}
