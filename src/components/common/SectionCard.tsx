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
        <CardHeader className="shrink-0 px-phi-2 pt-phi-2 sm:px-phi-3 sm:pt-phi-3">
          <CardTitle className="text-sm font-bold tracking-[-0.02em] text-ink sm:text-base">
            {title}
          </CardTitle>
          {action}
        </CardHeader>
      ) : null}
      <CardContent className={cn('px-phi-2 pb-phi-2 sm:px-phi-3 sm:pb-phi-3', title ? 'pt-phi-2' : '', bodyClassName)}>
        {children}
      </CardContent>
    </Card>
  );
}
