import * as React from 'react';
import { Progress as BaseProgress } from '@base-ui/react/progress';
import { cn } from '@/src/lib/utils';

export type ProgressProps = React.ComponentPropsWithoutRef<typeof BaseProgress.Root>;

export function Progress({ className, value, ...props }: ProgressProps) {
  return (
    <BaseProgress.Root
      value={value}
      data-slot="progress"
      className={cn('w-full', className)}
      {...props}
    >
      <BaseProgress.Track className="relative h-2.5 w-full overflow-hidden rounded-full bg-secondary">
        <BaseProgress.Indicator className="h-full bg-primary transition-all duration-300 ease-out rounded-full" />
      </BaseProgress.Track>
    </BaseProgress.Root>
  );
}
