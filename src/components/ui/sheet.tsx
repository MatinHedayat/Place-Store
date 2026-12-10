import * as React from 'react';
import { Dialog as BaseDialog } from '@base-ui/react/dialog';
import { X } from 'lucide-react';
import { cn } from '@/src/lib/utils';

export const Sheet = BaseDialog.Root;
export const SheetTrigger = BaseDialog.Trigger;
export const SheetClose = BaseDialog.Close;

export function SheetContent({
  className,
  children,
  side = 'right',
  ...props
}: React.ComponentPropsWithoutRef<typeof BaseDialog.Popup> & {
  side?: 'right' | 'left';
}) {
  return (
    <BaseDialog.Portal>
      <BaseDialog.Backdrop
        data-slot="sheet-backdrop"
        className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs transition-opacity duration-200 data-[starting-style]:opacity-0 data-[ending-style]:opacity-0"
      />
      <BaseDialog.Viewport
        data-slot="sheet-viewport"
        className={cn(
          'fixed inset-0 z-50 flex',
          side === 'right' ? 'justify-start' : 'justify-end'
        )}
      >
        <BaseDialog.Popup
          data-slot="sheet-content"
          className={cn(
            'relative h-full w-[84vw] max-w-[320px] flex flex-col bg-card text-card-foreground border-border shadow-2xl outline-none transition-transform duration-200',
            side === 'right'
              ? 'border-l data-[starting-style]:translate-x-full data-[ending-style]:translate-x-full'
              : 'border-r data-[starting-style]:-translate-x-full data-[ending-style]:-translate-x-full',
            className
          )}
          {...props}
        >
          {children}
          <BaseDialog.Close
            aria-label="بستن منو"
            className="absolute top-3.5 left-3.5 inline-flex h-10 w-10 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
          >
            <X className="h-4 w-4" />
          </BaseDialog.Close>
        </BaseDialog.Popup>
      </BaseDialog.Viewport>
    </BaseDialog.Portal>
  );
}

export function SheetHeader({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      data-slot="sheet-header"
      className={cn(
        'flex flex-col gap-1 px-5 py-4 border-b border-border text-right shrink-0',
        className
      )}
      {...props}
    />
  );
}

export function SheetTitle({
  className,
  ...props
}: React.ComponentPropsWithoutRef<typeof BaseDialog.Title>) {
  return (
    <BaseDialog.Title
      data-slot="sheet-title"
      className={cn('text-base font-extrabold text-foreground pl-10', className)}
      {...props}
    />
  );
}

export function SheetDescription({
  className,
  ...props
}: React.ComponentPropsWithoutRef<typeof BaseDialog.Description>) {
  return (
    <BaseDialog.Description
      data-slot="sheet-description"
      className={cn('text-xs text-muted-foreground', className)}
      {...props}
    />
  );
}
