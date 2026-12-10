import { Toaster as SonnerToaster } from 'sonner';

type ToasterProps = {
  theme: 'light' | 'dark';
};

export function Toaster({ theme }: ToasterProps) {
  return (
    <SonnerToaster
      theme={theme}
      dir="rtl"
      position="bottom-left"
      toastOptions={{
        classNames: {
          toast:
            'font-sans rounded-xl border border-border bg-card text-card-foreground shadow-lg',
          description: 'text-muted-foreground text-xs',
        },
      }}
    />
  );
}
