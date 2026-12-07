import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';

export function SectionCard({
  title,
  action,
  children,
  className,
  bodyClassName,
}: {
  title?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  bodyClassName?: string;
  /** @deprecated cards size to content */
  fill?: boolean;
}) {
  return (
    <Card className={cn('min-w-0', className)}>
      {title ? (
        <CardHeader className="shrink-0 gap-2 px-2.5 pb-0 pt-2 sm:px-3 sm:pt-2.5">
          <CardTitle className="text-xs font-semibold tracking-tight text-ink sm:text-sm">
            {title}
          </CardTitle>
          {action}
        </CardHeader>
      ) : null}
      <CardContent
        className={cn(
          'px-2.5 pb-2.5 sm:px-3 sm:pb-3',
          title ? 'pt-1.5' : 'pt-2.5',
          bodyClassName,
        )}
      >
        {children}
      </CardContent>
    </Card>
  );
}
