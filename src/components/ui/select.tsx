import * as React from 'react';
import { Select as BaseSelect } from '@base-ui/react/select';
import { Check, ChevronDown } from 'lucide-react';
import { cn } from '@/src/lib/utils';

export const Select = BaseSelect.Root;
export const SelectValue = BaseSelect.Value;

export function SelectTrigger({
  className,
  children,
  ...props
}: React.ComponentPropsWithoutRef<typeof BaseSelect.Trigger>) {
  return (
    <BaseSelect.Trigger
      data-slot="select-trigger"
      className={cn(
        'inline-flex h-11 items-center justify-between gap-2 rounded-xl border border-input bg-card px-4 py-2.5 text-xs sm:text-sm font-medium text-foreground shadow-2xs transition-colors hover:bg-secondary/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer whitespace-nowrap',
        className
      )}
      {...props}
    >
      <span className="truncate">{children}</span>
      <BaseSelect.Icon className="text-muted-foreground shrink-0">
        <ChevronDown className="h-4 w-4" />
      </BaseSelect.Icon>
    </BaseSelect.Trigger>
  );
}

export function SelectContent({
  className,
  children,
  ...props
}: React.ComponentPropsWithoutRef<typeof BaseSelect.Popup>) {
  return (
    <BaseSelect.Portal>
      <BaseSelect.Positioner sideOffset={6} align="start" className="z-50 outline-none">
        <BaseSelect.Popup
          data-slot="select-content"
          className={cn(
            'min-w-[175px] overflow-hidden rounded-xl border border-border bg-popover p-1.5 text-popover-foreground shadow-lg outline-none transition-all duration-150 data-[starting-style]:opacity-0 data-[starting-style]:scale-95 data-[ending-style]:opacity-0 data-[ending-style]:scale-95',
            className
          )}
          {...props}
        >
          <BaseSelect.List className="flex flex-col gap-0.5">
            {children}
          </BaseSelect.List>
        </BaseSelect.Popup>
      </BaseSelect.Positioner>
    </BaseSelect.Portal>
  );
}

export function SelectItem({
  className,
  children,
  ...props
}: React.ComponentPropsWithoutRef<typeof BaseSelect.Item>) {
  return (
    <BaseSelect.Item
      data-slot="select-item"
      className={cn(
        'relative flex w-full cursor-pointer select-none items-center justify-between gap-2 rounded-lg py-2.5 pr-3 pl-8 text-xs sm:text-sm font-medium text-popover-foreground outline-none transition-colors hover:bg-secondary data-[highlighted]:bg-secondary data-[selected]:text-primary data-[selected]:font-semibold',
        className
      )}
      {...props}
    >
      <BaseSelect.ItemText>{children}</BaseSelect.ItemText>
      <BaseSelect.ItemIndicator className="absolute left-2.5 flex h-4 w-4 items-center justify-center text-primary">
        <Check className="h-3.5 w-3.5" />
      </BaseSelect.ItemIndicator>
    </BaseSelect.Item>
  );
}
