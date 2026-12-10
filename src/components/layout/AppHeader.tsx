import {
  Moon,
  Sun,
  Plus,
  Compass,
  Map as MapIcon,
  Trophy,
  Settings,
} from 'lucide-react';
import { AppView } from '@/src/types';
import { Button } from '@/src/components/ui/button';
import { cn } from '@/src/lib/utils';

type AppHeaderProps = {
  activeView: AppView;
  onChangeView: (view: AppView) => void;
  isDark: boolean;
  onToggleTheme: () => void;
  onOpenAdd: () => void;
};

const NAV_ITEMS: {
  id: AppView;
  label: string;
  mobileLabel: string;
  icon: typeof Compass;
}[] = [
  { id: 'explore', label: 'همه پاتوق‌ها', mobileLabel: 'پاتوق‌ها', icon: Compass },
  { id: 'map', label: 'نقشه کامل', mobileLabel: 'نقشه', icon: MapIcon },
  { id: 'leaderboard', label: 'برترین‌ها و آمار', mobileLabel: 'برترین‌ها', icon: Trophy },
  { id: 'setup', label: 'تنظیمات و دیپلوی', mobileLabel: 'تنظیمات', icon: Settings },
];

export function AppHeader({
  activeView,
  onChangeView,
  isDark,
  onToggleTheme,
  onOpenAdd,
}: AppHeaderProps) {
  return (
    <>
      <header className="sticky top-0 z-30 border-b border-border bg-background/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-10 h-14 md:h-16">
          {/* Zone 1: Single text element wordmark */}
          <button
            type="button"
            onClick={() => onChangeView('explore')}
            className="text-lg sm:text-xl font-extrabold tracking-tight text-foreground hover:text-primary transition-colors cursor-pointer whitespace-nowrap"
          >
            پاتوق‌یاب
          </button>

          {/* Zone 2: Desktop single-line text navigation links */}
          <nav className="hidden md:flex items-center gap-7">
            {NAV_ITEMS.map((item) => {
              const isActive = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onChangeView(item.id)}
                  className={cn(
                    'relative py-1.5 text-sm font-medium transition-colors cursor-pointer whitespace-nowrap',
                    isActive
                      ? 'text-primary font-bold'
                      : 'text-muted-foreground hover:text-foreground'
                  )}
                >
                  {item.label}
                  {isActive && (
                    <span className="absolute inset-x-0 -bottom-[17px] h-0.5 bg-primary rounded-full" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Theme Toggle & Primary Action */}
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={onToggleTheme}
              aria-label={isDark ? 'تغییر به حالت روشن' : 'تغییر به حالت تاریک'}
              title={isDark ? 'حالت روشن' : 'حالت تاریک'}
              className="h-10 w-10 md:h-11 md:w-11"
            >
              {isDark ? (
                <Sun className="h-4 w-4 text-amber-400" />
              ) : (
                <Moon className="h-4 w-4 text-muted-foreground" />
              )}
            </Button>

            <Button
              type="button"
              onClick={onOpenAdd}
              className="h-10 md:h-11 px-3.5 sm:px-5"
            >
              <Plus className="h-4 w-4" />
              <span>پاتوق جدید</span>
            </Button>
          </div>
        </div>
      </header>

      {/* Mobile Fixed Bottom Thumb-Zone Navigation */}
      <nav
        aria-label="منوی اصلی موبایل"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 border-t border-border bg-background/95 backdrop-blur-md pb-[env(safe-area-inset-bottom)]"
      >
        <div className="grid grid-cols-4 h-16 items-center px-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onChangeView(item.id)}
                className={cn(
                  'flex flex-col items-center justify-center gap-1 min-h-[44px] rounded-xl transition-colors cursor-pointer',
                  isActive
                    ? 'text-primary font-bold'
                    : 'text-muted-foreground hover:text-foreground'
                )}
              >
                <Icon
                  className={cn(
                    'h-5 w-5 transition-transform',
                    isActive && 'scale-110'
                  )}
                />
                <span className="text-[11px] leading-none whitespace-nowrap">
                  {item.mobileLabel}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}
