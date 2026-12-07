import { AlertTriangle, Building2, CalendarDays, FileText, Wallet } from 'lucide-react';
import { KpiCard } from '@/components/dashboard/KpiCard';
import { formatCrore, percent } from '@/lib/format';
import type { FinancialSummary } from '@/types/project';

export function KpiGrid({ financials }: { financials: FinancialSummary }) {
  const sales = financials.totalSalesValue;
  const receivedPct = percent(financials.totalReceived, sales);
  const outstandingPct = percent(financials.outstanding, sales);
  const overduePct = percent(financials.overdue, sales);
  const duePct = percent(financials.notYetDue, sales);

  return (
    <div className="grid grid-cols-2 gap-phi-2 md:grid-cols-3 lg:grid-cols-5 lg:gap-phi-3">
      <KpiCard
        icon={Building2}
        tone="sales"
        label="Total Sales Value"
        value={formatCrore(financials.totalSalesValue)}
        subLabel="Agreement Value"
      />
      <KpiCard
        icon={Wallet}
        tone="received"
        label="Total Received"
        value={formatCrore(financials.totalReceived)}
        subLabel={`${receivedPct}% of Sales`}
      />
      <KpiCard
        icon={FileText}
        tone="outstanding"
        label="Outstanding"
        value={formatCrore(financials.outstanding)}
        subLabel={`${outstandingPct}% of Sales`}
      />
      <KpiCard
        icon={AlertTriangle}
        tone="overdue"
        label="Overdue Amount"
        value={formatCrore(financials.overdue)}
        subLabel={`${overduePct}% of Sales`}
        subTone="danger"
      />
      <KpiCard
        className="col-span-2 md:col-span-1"
        icon={CalendarDays}
        tone="due"
        label="Not Yet Due"
        value={formatCrore(financials.notYetDue)}
        subLabel={`${duePct}% of Sales`}
      />
    </div>
  );
}
