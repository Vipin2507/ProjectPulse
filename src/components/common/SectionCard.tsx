import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';

export function SectionCard({
  title,
  action,
  children,
  className,
  bodyClassName,
  fill,
}: {
  title?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  bodyClassName?: string;
  /** Stretch card to match siblings in a grid row */
  fill?: boolean;
}) {
  return (
    <Card className={cn(fill && 'flex h-full min-h-0 flex-col', className)}>
      {title ? (
        <CardHeader className="shrink-0">
          <CardTitle className="text-lg font-bold tracking-[-0.02em] sm:text-figure">
            {title}
          </CardTitle>
          {action}
        </CardHeader>
      ) : null}
      <CardContent
        className={cn(
          title ? 'pt-phi-2' : '',
          fill && 'flex min-h-0 flex-1 flex-col',
          bodyClassName,
        )}
      >
        {children}
      </CardContent>
    </Card>
  );
}
