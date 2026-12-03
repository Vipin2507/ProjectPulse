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
}: {
  title: string;
  centerLabel: string;
  centerSub: string;
  data: DonutDatum[];
}) {
  const isMobile = useIsMobile();
  const size = isMobile ? 160 : 180;
  const [activeName, setActiveName] = useState<string | null>(null);
  const summary = data
    .map((item) => `${item.name} ${formatIndianNumber(item.value)} (${item.share}%)`)
    .join(', ');

  return (
    <SectionCard title={title}>
      <figure>
        <div className="flex flex-col items-center gap-phi-3 xl:flex-row xl:items-start">
          <div
            className="relative shrink-0"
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
              <span className="text-xl font-bold tabular-nums tracking-tight text-ink sm:text-2xl">
                {centerLabel}
              </span>
              <span className="text-micro text-ink-muted">{centerSub}</span>
            </div>
          </div>

          <ul className="grid max-h-[14rem] w-full flex-1 gap-0.5 overflow-y-auto pr-1 xl:max-h-[11.5rem]">
            {data.map((item) => {
              const active = activeName === item.name;
              const dimmed = activeName !== null && !active;
              return (
                <li key={item.name}>
                  <button
                    type="button"
                    className={cn(
                      'grid w-full grid-cols-[auto_1fr_auto_3.25rem] items-center gap-phi-1 rounded-sm px-phi-1 py-1 text-left text-sm transition-all duration-base ease-out-expo',
                      active && 'bg-brand-50',
                      dimmed && 'opacity-40',
                    )}
                    onMouseEnter={() => setActiveName(item.name)}
                    onMouseLeave={() => setActiveName(null)}
                    onFocus={() => setActiveName(item.name)}
                    onBlur={() => setActiveName(null)}
                  >
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: item.color }}
                      aria-hidden
                    />
                    <span className="min-w-0 truncate text-ink-secondary">{item.name}</span>
                    <span className="text-right font-semibold tabular-nums text-ink">
                      {formatIndianNumber(item.value)}
                    </span>
                    <span className="text-right tabular-nums text-ink-muted">({item.share}%)</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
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
