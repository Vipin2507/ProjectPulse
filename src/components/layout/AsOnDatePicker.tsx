'use client';

import { useEffect, useState } from 'react';
import { format, parseISO, startOfToday } from 'date-fns';
import { CalendarDays, ChevronDown } from 'lucide-react';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { formatAsOn } from '@/lib/format';
import { cn } from '@/lib/utils';
import { useUiStore } from '@/store/uiStore';

export function AsOnDatePicker({
  className,
  compact = false,
}: {
  className?: string;
  compact?: boolean;
}) {
  const asOnDate = useUiStore((state) => state.asOnDate);
  const setAsOnDate = useUiStore((state) => state.setAsOnDate);
  const selected = parseISO(asOnDate);
  const [month, setMonth] = useState(selected);
  const [open, setOpen] = useState(false);
  const shortLabel = format(selected, 'd MMM');

  useEffect(() => {
    setMonth(parseISO(asOnDate));
  }, [asOnDate]);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          className={cn(
            'flex items-center gap-1.5 whitespace-nowrap rounded-md border border-line bg-surface font-medium text-ink',
            'transition-colors duration-base ease-out-expo hover:border-brand-300 focus-visible:ring-2 focus-visible:ring-brand-500',
            compact ? 'h-9 px-2 text-micro' : 'h-10 gap-2 px-3 text-sm',
            className,
          )}
          aria-label="Choose as-on date"
          aria-expanded={open}
          title={formatAsOn(asOnDate)}
        >
          <CalendarDays className="h-4 w-4 shrink-0 text-ink-muted" aria-hidden />
          <span suppressHydrationWarning>{compact ? shortLabel : formatAsOn(asOnDate)}</span>
          {!compact ? <ChevronDown className="h-4 w-4 shrink-0 text-ink-muted" aria-hidden /> : null}
        </button>
      </PopoverTrigger>
      <PopoverContent className="z-50 w-auto p-0" align="end" sideOffset={8}>
        <Calendar
          mode="single"
          selected={selected}
          month={month}
          onMonthChange={setMonth}
          captionLayout="dropdown-buttons"
          fromYear={2018}
          toYear={2030}
          disabled={{ after: startOfToday() }}
          onSelect={(date) => {
            if (!date) return;
            const next = format(date, 'yyyy-MM-dd');
            setAsOnDate(next);
            setMonth(date);
            setOpen(false);
          }}
        />
      </PopoverContent>
    </Popover>
  );
}
