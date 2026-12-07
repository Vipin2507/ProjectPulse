import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

const TONES = {
  sales: {
    card: 'bg-kpi-sales border-brand-100',
    icon: 'bg-surface text-brand-600',
    accent: 'border-t-brand-500',
  },
  received: {
    card: 'bg-kpi-received border-success-100',
    icon: 'bg-surface text-success-600',
    accent: 'border-t-success-500',
  },
  outstanding: {
    card: 'bg-kpi-outstanding border-warning-100',
    icon: 'bg-surface text-warning-600',
    accent: 'border-t-warning-500',
  },
  overdue: {
    card: 'bg-kpi-overdue border-error-100',
    icon: 'bg-surface text-error-600',
    accent: 'border-t-error-500',
  },
  due: {
    card: 'bg-kpi-due border-brand-100',
    icon: 'bg-surface text-brand-600',
    accent: 'border-t-brand-500',
  },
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
  const styles = TONES[tone];
  return (
    <article
      className={cn(
        'hover-lift flex min-w-0 items-start gap-1.5 rounded-lg border border-t-[2px] px-2 py-1.5 shadow-card sm:gap-2 sm:px-2.5 sm:py-2',
        styles.card,
        styles.accent,
        className,
      )}
    >
      <span
        className={cn(
          'mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full shadow-sm sm:h-8 sm:w-8',
          styles.icon,
        )}
      >
        <Icon className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-[10px] font-medium leading-tight text-ink-muted">{label}</p>
        <p className="mt-0.5 break-words text-sm font-bold tabular-nums leading-tight tracking-tight text-ink sm:text-base">
          {value}
        </p>
        <p
          className={cn(
            'mt-0.5 break-words text-[10px] leading-tight',
            subTone === 'danger' ? 'font-semibold text-error-600' : 'text-ink-muted',
          )}
        >
          {subLabel}
        </p>
      </div>
    </article>
  );
}
