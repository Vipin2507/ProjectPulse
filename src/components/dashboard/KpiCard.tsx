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
        'hover-lift flex min-w-0 items-start gap-phi-2 rounded-card border border-t-[3px] p-phi-3 shadow-card',
        styles.card,
        styles.accent,
        className,
      )}
    >
      <span
        className={cn(
          'mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full shadow-sm',
          styles.icon,
        )}
      >
        <Icon className="h-5 w-5" aria-hidden />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-micro font-medium leading-snug text-ink-muted">{label}</p>
        <p className="mt-0.5 break-words text-xl font-bold tabular-nums tracking-tight text-ink sm:text-figure">
          {value}
        </p>
        <p
          className={cn(
            'mt-0.5 break-words text-micro leading-snug',
            subTone === 'danger' ? 'font-semibold text-error-600' : 'text-ink-muted',
          )}
        >
          {subLabel}
        </p>
      </div>
    </article>
  );
}
