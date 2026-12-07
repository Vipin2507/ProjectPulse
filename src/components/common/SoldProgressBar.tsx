import { cn } from '@/lib/utils';

export function SoldProgressBar({
  value,
}: {
  value: number;
  /** @deprecated brand tonal system — kept for call-site compat */
  tone?: 'green' | 'blue' | 'orange';
}) {
  const clamped = Math.max(0, Math.min(100, Math.round(value)));
  const complete = clamped >= 100;

  return (
    <div className="flex min-w-[4.75rem] items-center gap-1">
      <div
        role="progressbar"
        aria-valuenow={clamped}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`${clamped}% sold`}
        className="h-1 w-12 overflow-hidden rounded-full bg-subtle sm:w-14"
      >
        <div
          className={cn(
            'h-full rounded-full transition-[width] duration-slow ease-out-expo',
            complete ? 'bg-success-500' : 'bg-brand-500',
          )}
          style={{ width: `${clamped}%` }}
        />
      </div>
      <span className="w-7 text-right text-[10px] tabular-nums text-ink-secondary sm:text-micro">
        {clamped}%
      </span>
    </div>
  );
}
