'use client';

import { useState } from 'react';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { SectionCard } from '@/components/common/SectionCard';
import { useIsMobile } from '@/hooks/useIsMobile';
import { formatIndianNumber, percentParts } from '@/lib/format';
import { cn } from '@/lib/utils';

export interface DonutDatum {
  name: string;
  value: number;
  color: string;
  share: number;
}

export function toDonutData(
  items: Array<{ name: string; value: number; color: string }>,
): DonutDatum[] {
  const shares = percentParts(items.map((item) => item.value));
  return items.map((item, index) => ({ ...item, share: shares[index] ?? 0 }));
}

function DonutTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: Array<{ payload?: DonutDatum }>;
}) {
  const item = payload?.[0]?.payload;
  if (!active || !item) return null;
  return (
    <div className="rounded-md border border-line bg-surface px-phi-2 py-phi-1 text-micro shadow-lift">
      <p className="font-semibold text-ink">{item.name}</p>
      <p className="tabular-nums text-ink-secondary">
        {formatIndianNumber(item.value)} ({item.share}%)
      </p>
    </div>
  );
}

export function DonutCard({
  title,
  centerLabel,
  centerSub,
  data,
  compact = false,
}: {
  title: string;
  centerLabel: string;
  centerSub: string;
  data: DonutDatum[];
  compact?: boolean;
}) {
  const isMobile = useIsMobile();
  const size = compact ? (isMobile ? 132 : 148) : isMobile ? 156 : 176;
  const [activeName, setActiveName] = useState<string | null>(null);
  const summary = data
    .map((item) => `${item.name} ${formatIndianNumber(item.value)} (${item.share}%)`)
    .join(', ');

  return (
    <SectionCard title={title} className="h-full">
      <figure
        className={cn(
          'flex gap-phi-2',
          compact ? 'flex-col items-stretch sm:flex-row sm:items-start' : 'flex-col',
        )}
      >
        <div
          className="relative mx-auto shrink-0"
          style={{ width: size, height: size }}
          role="img"
          aria-label={`${title}. ${summary}`}
          onMouseLeave={() => setActiveName(null)}
        >
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                dataKey="value"
                nameKey="name"
                innerRadius="62%"
                outerRadius="100%"
                paddingAngle={2}
                startAngle={90}
                endAngle={-270}
                stroke="none"
                onMouseEnter={(_, index) => setActiveName(data[index]?.name ?? null)}
              >
                {data.map((item) => {
                  const dimmed = activeName !== null && activeName !== item.name;
                  const active = activeName === item.name;
                  return (
                    <Cell
                      key={item.name}
                      fill={item.color}
                      style={{
                        opacity: dimmed ? 0.35 : 1,
                        transform: active ? 'scale(1.04)' : 'scale(1)',
                        transformOrigin: 'center',
                        transition:
                          'opacity 280ms cubic-bezier(0.22, 1, 0.36, 1), transform 280ms cubic-bezier(0.22, 1, 0.36, 1)',
                        cursor: 'pointer',
                      }}
                    />
                  );
                })}
              </Pie>
              <Tooltip content={<DonutTooltip />} />
            </PieChart>
          </ResponsiveContainer>
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-2 text-center">
            <span
              className={cn(
                'font-bold tabular-nums tracking-tight text-ink',
                compact ? 'text-base sm:text-lg' : 'text-lg sm:text-xl md:text-2xl',
              )}
            >
              {centerLabel}
            </span>
            <span className="text-[10px] text-ink-muted sm:text-micro">{centerSub}</span>
          </div>
        </div>

        <ul className={cn('grid min-w-0 flex-1 gap-0.5', compact ? 'content-start' : 'gap-1')}>
          {data.map((item) => {
            const active = activeName === item.name;
            const dimmed = activeName !== null && !active;
            return (
              <li key={item.name}>
                <button
                  type="button"
                  className={cn(
                    'flex w-full items-baseline justify-between gap-phi-2 rounded-sm px-phi-1 text-left transition-all duration-base ease-out-expo',
                    compact ? 'py-1 text-micro' : 'py-1.5 text-sm',
                    active && 'bg-brand-50',
                    dimmed && 'opacity-40',
                  )}
                  onMouseEnter={() => setActiveName(item.name)}
                  onMouseLeave={() => setActiveName(null)}
                  onFocus={() => setActiveName(item.name)}
                  onBlur={() => setActiveName(null)}
                >
                  <span className="flex min-w-0 items-center gap-phi-2">
                    <span
                      className="h-2 w-2 shrink-0 rounded-full sm:h-2.5 sm:w-2.5"
                      style={{ backgroundColor: item.color }}
                      aria-hidden
                    />
                    <span className="whitespace-normal break-words font-medium text-ink-secondary">
                      {item.name}
                    </span>
                  </span>
                  <span className="shrink-0 whitespace-nowrap tabular-nums text-ink">
                    <span className="font-semibold">{formatIndianNumber(item.value)}</span>
                    <span className="text-ink-muted"> ({item.share}%)</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>

        <table className="sr-only">
          <caption>{title}</caption>
          <thead>
            <tr>
              <th scope="col">Name</th>
              <th scope="col">Count</th>
              <th scope="col">Percent</th>
            </tr>
          </thead>
          <tbody>
            {data.map((item) => (
              <tr key={item.name}>
                <th scope="row">{item.name}</th>
                <td>{formatIndianNumber(item.value)}</td>
                <td>{item.share}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </figure>
    </SectionCard>
  );
}
