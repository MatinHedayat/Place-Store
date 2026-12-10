import * as React from 'react';
import { Dialog as BaseDialog } from '@base-ui/react/dialog';
import { X } from 'lucide-react';
import { cn } from '@/src/lib/utils';

type DrawerContextValue = {
  onRequestClose: () => void;
  popupRef: React.RefObject<HTMLDivElement | null>;
};

const DrawerContext = React.createContext<DrawerContextValue | null>(null);

export function Drawer({
  open,
  onOpenChange,
  children,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  children: React.ReactNode;
}) {
  const popupRef = React.useRef<HTMLDivElement | null>(null);
  const handleClose = React.useCallback(() => {
    onOpenChange(false);
  }, [onOpenChange]);

  return (
    <DrawerContext.Provider value={{ onRequestClose: handleClose, popupRef }}>
      <BaseDialog.Root open={open} onOpenChange={onOpenChange}>
        {children}
      </BaseDialog.Root>
    </DrawerContext.Provider>
  );
}

export const DrawerTrigger = BaseDialog.Trigger;
export const DrawerClose = BaseDialog.Close;

export function DrawerContent({
  className,
  children,
  showCloseButton = true,
  ...props
}: React.ComponentPropsWithoutRef<typeof BaseDialog.Popup> & {
  showCloseButton?: boolean;
}) {
  const ctx = React.useContext(DrawerContext);
  const startYRef = React.useRef<number | null>(null);
  const currentDeltaRef = React.useRef<number>(0);

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (window.innerWidth >= 640) return;
    startYRef.current = e.touches[0].clientY;
    currentDeltaRef.current = 0;
    if (ctx?.popupRef.current) {
      ctx.popupRef.current.style.transition = 'none';
    }
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (startYRef.current === null || !ctx?.popupRef.current) return;
    const delta = e.touches[0].clientY - startYRef.current;
    if (delta > 0) {
      currentDeltaRef.current = delta;
      ctx.popupRef.current.style.transform = `translateY(${delta}px)`;
    }
  };

  const handleTouchEnd = () => {
    if (startYRef.current === null || !ctx?.popupRef.current) return;
    const popup = ctx.popupRef.current;
    popup.style.transition = '';
    popup.style.transform = '';

    if (currentDeltaRef.current > 90) {
      ctx.onRequestClose();
    }

    startYRef.current = null;
    currentDeltaRef.current = 0;
  };

  return (
    <BaseDialog.Portal>
      <BaseDialog.Backdrop
        data-slot="drawer-backdrop"
        className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs transition-opacity duration-250 data-[starting-style]:opacity-0 data-[ending-style]:opacity-0"
      />
      <BaseDialog.Viewport
        data-slot="drawer-viewport"
        className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-6 overflow-hidden"
      >
        <BaseDialog.Popup
          ref={ctx?.popupRef}
          data-slot="drawer-content"
          className={cn(
            'relative w-full max-w-xl max-h-[92dvh] sm:max-h-[88dvh] flex flex-col rounded-t-[26px] sm:rounded-2xl border-t sm:border border-border bg-card text-card-foreground shadow-2xl outline-none',
            'transition-[transform,opacity] duration-300 ease-[cubic-bezier(0.32,0.72,0,1)]',
            'data-[starting-style]:translate-y-full sm:data-[starting-style]:translate-y-4 sm:data-[starting-style]:scale-95 data-[starting-style]:opacity-100 sm:data-[starting-style]:opacity-0',
            'data-[ending-style]:translate-y-full sm:data-[ending-style]:translate-y-4 sm:data-[ending-style]:scale-95 data-[ending-style]:opacity-100 sm:data-[ending-style]:opacity-0',
            className
          )}
          {...props}
        >
          {/* Mobile Swipe-Down Grab Handle */}
          <div
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
            className="sm:hidden flex items-center justify-center pt-3 pb-1.5 shrink-0 touch-none cursor-grab active:cursor-grabbing"
          >
            <span className="h-1.5 w-11 rounded-full bg-muted-foreground/30" />
          </div>

          {children}

          {showCloseButton && (
            <BaseDialog.Close
              aria-label="بستن"
              className="absolute top-3.5 left-3.5 inline-flex h-10 w-10 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
            >
              <X className="h-4 w-4" />
            </BaseDialog.Close>
          )}
        </BaseDialog.Popup>
      </BaseDialog.Viewport>
    </BaseDialog.Portal>
  );
}

export function DrawerHeader({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      data-slot="drawer-header"
      className={cn(
        'flex flex-col gap-1.5 px-5 sm:px-6 pt-2 pb-4 sm:py-4 border-b border-border text-right shrink-0',
        className
      )}
      {...props}
    />
  );
}

export function DrawerTitle({
  className,
  ...props
}: React.ComponentPropsWithoutRef<typeof BaseDialog.Title>) {
  return (
    <BaseDialog.Title
      data-slot="drawer-title"
      className={cn('text-base sm:text-lg font-bold text-foreground pl-10', className)}
      {...props}
    />
  );
}

export function DrawerDescription({
  className,
  ...props
}: React.ComponentPropsWithoutRef<typeof BaseDialog.Description>) {
  return (
    <BaseDialog.Description
      data-slot="drawer-description"
      className={cn('text-xs sm:text-sm text-muted-foreground leading-relaxed', className)}
      {...props}
    />
  );
}

export function DrawerFooter({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      data-slot="drawer-footer"
      className={cn(
        'flex flex-wrap items-center justify-end gap-2.5 px-5 sm:px-6 py-3.5 border-t border-border shrink-0 bg-card/95 pb-[max(0.875rem,env(safe-area-inset-bottom))]',
        className
      )}
      {...props}
    />
  );
}
