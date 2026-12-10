import * as React from 'react';
import { Input as BaseInput } from '@base-ui/react/input';
import { cn } from '@/src/lib/utils';

export type InputProps = React.ComponentPropsWithoutRef<typeof BaseInput>;

export function Input({ className, type, ...props }: InputProps) {
  return (
    <BaseInput
      type={type}
      data-slot="input"
      className={cn(
        'flex h-12 w-full rounded-xl border border-input bg-background px-4 py-3 text-sm text-foreground shadow-2xs transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 focus-visible:border-primary disabled:cursor-not-allowed disabled:opacity-50',
        className
      )}
      {...props}
    />
  );
}
