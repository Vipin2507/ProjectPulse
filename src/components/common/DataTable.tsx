import type { ReactNode } from 'react';
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { cn } from '@/lib/utils';

export interface DataColumn<T> {
  id: string;
  header: string;
  align?: 'left' | 'right';
  className?: string;
  cell: (row: T) => ReactNode;
}

export function DataTable<T>({
  caption,
  columns,
  rows,
  rowKey,
  footer,
  onRowClick,
  rowLabel,
}: {
  caption: string;
  columns: Array<DataColumn<T>>;
  rows: T[];
  rowKey: (row: T) => string;
  footer?: ReactNode[];
  onRowClick?: (row: T) => void;
  rowLabel?: (row: T) => string;
  /** @deprecated ignored — tables size to content; long lists scroll */
  fill?: boolean;
}) {
  return (
    <div className="max-h-[18rem] overflow-auto rounded-md border border-line sm:max-h-[22rem] md:max-h-[26rem]">
      <Table className="w-full min-w-[22rem] text-micro md:min-w-full">
        <TableCaption>{caption}</TableCaption>
        <TableHeader className="sticky top-0 z-10 bg-surface shadow-[0_1px_0_var(--border-subtle)]">
          <TableRow className="border-t-0 hover:bg-transparent">
            {columns.map((column, index) => (
              <TableHead
                key={column.id}
                scope="col"
                className={cn(
                  'h-auto whitespace-nowrap bg-surface px-2 py-2 text-micro font-semibold text-ink-muted',
                  column.align === 'right' && 'text-right',
                  index === 0 && 'sticky left-0 z-[11] min-w-[5.5rem] shadow-[1px_0_0_var(--border-subtle)]',
                  column.className,
                )}
              >
                {column.header}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((row) => (
            <TableRow
              key={rowKey(row)}
              className={cn(
                'border-line transition-colors duration-base ease-out-expo',
                onRowClick ? 'cursor-pointer hover:bg-brand-50/60' : 'hover:bg-subtle/80',
              )}
              onClick={onRowClick ? () => onRowClick(row) : undefined}
            >
              {columns.map((column, index) =>
                index === 0 ? (
                  <th
                    key={column.id}
                    scope="row"
                    className={cn(
                      'sticky left-0 z-[1] whitespace-nowrap bg-surface px-2 py-2 text-left text-micro font-medium text-ink shadow-[1px_0_0_var(--border-subtle)]',
                      column.className,
                    )}
                  >
                    {onRowClick ? (
                      <button
                        type="button"
                        className="text-left font-medium"
                        aria-label={rowLabel ? rowLabel(row) : undefined}
                        onClick={(event) => {
                          event.stopPropagation();
                          onRowClick(row);
                        }}
                      >
                        {column.cell(row)}
                      </button>
                    ) : (
                      column.cell(row)
                    )}
                  </th>
                ) : (
                  <TableCell
                    key={column.id}
                    className={cn(
                      'whitespace-nowrap px-2 py-2 text-sm tabular-nums text-ink',
                      column.align === 'right' && 'text-right',
                      column.className,
                    )}
                  >
                    {column.cell(row)}
                  </TableCell>
                ),
              )}
            </TableRow>
          ))}
        </TableBody>
        {footer ? (
          <TableFooter className="sticky bottom-0 z-10 border-t border-line-strong bg-subtle">
            <TableRow className="border-t-0 hover:bg-transparent">
              {footer.map((cell, index) =>
                index === 0 ? (
                  <th
                    key={columns[index]?.id ?? index}
                    scope="row"
                    className="sticky left-0 z-[1] bg-subtle px-2 py-2 text-left text-micro font-bold text-ink shadow-[1px_0_0_var(--border-subtle)]"
                  >
                    {cell}
                  </th>
                ) : (
                  <TableCell
                    key={columns[index]?.id ?? index}
                    className={cn(
                      'bg-subtle px-2 py-2 text-sm font-bold tabular-nums text-ink',
                      columns[index]?.align === 'right' && 'text-right',
                    )}
                  >
                    {cell}
                  </TableCell>
                ),
              )}
            </TableRow>
          </TableFooter>
        ) : null}
      </Table>
    </div>
  );
}
