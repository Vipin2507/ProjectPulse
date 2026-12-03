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
        <CardHeader className="shrink-0">
          <CardTitle className="truncate text-base font-bold tracking-[-0.02em] sm:text-lg">
            {title}
          </CardTitle>
          {action}
        </CardHeader>
      ) : null}
      <CardContent className={cn(title ? 'pt-phi-2' : '', bodyClassName)}>{children}</CardContent>
    </Card>
  );
}
