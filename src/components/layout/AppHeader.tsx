import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Moon,
  Sun,
  Plus,
  Compass,
  Map as MapIcon,
  Trophy,
  Settings,
  Menu,
  Shuffle,
  Binoculars,
} from 'lucide-react';
import { AppView } from '@/src/types';
import { formatPersianNumber } from '@/src/utils/imageCompressor';
import { Button } from '@/src/components/ui/button';
import { Separator } from '@/src/components/ui/separator';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from '@/src/components/ui/sheet';
import { cn } from '@/src/lib/utils';

type AppHeaderProps = {
  isDark: boolean;
  onToggleTheme: () => void;
  onOpenAdd: () => void;
  onRandomPick: () => void;
  stats: {
    total: number;
    visited: number;
    pending: number;
  };
};

const NAV_ITEMS: {
  id: AppView;
  path: string;
  label: string;
  description: string;
  icon: typeof Compass;
}[] = [
  {
    id: 'explore',
    path: '/',
    label: 'پاتوق‌های ما',
    description: 'لیست غذاها و جاهای پیشنهادی گروه',
    icon: Compass,
  },
  {
    id: 'discover',
    path: '/discover',
    label: 'کشف دیدنی‌ها',
    description: 'پیشنهاد خودکار جاهای گردشگری جدید',
    icon: Binoculars,
  },
  {
    id: 'map',
    path: '/map',
    label: 'نقشه کامل',
    description: 'مشاهده همه پین‌ها روی نقشه',
    icon: MapIcon,
  },
  {
    id: 'leaderboard',
    path: '/leaderboard',
    label: 'برترین‌ها و آمار',
    description: 'محبوب‌ترین‌ها و پایه‌ترین‌های گروه',
    icon: Trophy,
  },
  {
    id: 'setup',
    path: '/setup',
    label: 'تنظیمات و دیپلوی',
    description: 'بکاپ لیست و راهنمای ورسل',
    icon: Settings,
  },
];

export function AppHeader({
  isDark,
  onToggleTheme,
  onOpenAdd,
  onRandomPick,
  stats,
}: AppHeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const currentPath = location.pathname;

  const handleSelectPath = (path: string) => {
    navigate(path);
    setMenuOpen(false);
  };

  return (
    <>
      <header className="sticky top-0 z-40 w-full border-b border-border bg-background/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-10 h-14 md:h-16">
          {/* Zone 1: Mobile Menu Trigger + Brand Wordmark */}
          <div className="flex items-center gap-2.5 shrink-0">
            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={() => setMenuOpen(true)}
              aria-label="باز کردن منو"
              className="lg:hidden h-10 w-10"
            >
              <Menu className="h-5 w-5" />
            </Button>

            <button
              type="button"
              onClick={() => handleSelectPath('/')}
              className="text-lg sm:text-xl font-extrabold tracking-tight text-foreground hover:text-primary transition-colors cursor-pointer whitespace-nowrap"
            >
              پاتوق‌یاب
            </button>
          </div>

          {/* Zone 2: Desktop single-line text navigation links */}
          <nav className="hidden lg:flex items-center gap-8">
            {NAV_ITEMS.map((item) => {
              const isActive = currentPath === item.path;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectPath(item.path)}
                  className={cn(
                    'relative py-1.5 text-sm font-medium transition-colors cursor-pointer whitespace-nowrap',
                    isActive
                      ? 'text-primary font-bold'
                      : 'text-muted-foreground hover:text-foreground'
                  )}
                >
                  {item.label}
                  {isActive && (
                    <span className="absolute inset-x-0 -bottom-[19px] h-0.5 bg-primary rounded-full" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Theme Toggle & Primary Action */}
          <div className="flex items-center gap-2 shrink-0">
            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={onToggleTheme}
              aria-label={isDark ? 'تغییر به حالت روشن' : 'تغییر به حالت تاریک'}
              title={isDark ? 'حالت روشن' : 'حالت تاریک'}
              className="h-10 w-10 md:h-10 md:w-10"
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
              className="h-10 px-3.5 sm:px-4.5"
            >
              <Plus className="h-4 w-4" />
              <span>پاتوق جدید</span>
            </Button>
          </div>
        </div>
      </header>

      {/* Slide-over Navigation Menu Sheet */}
      <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
        <SheetContent side="right">
          <SheetHeader>
            <SheetTitle>پاتوق‌یاب</SheetTitle>
            <SheetDescription>
              لیست اشتراکی شکم‌گردی و گردشگری گروه
            </SheetDescription>
          </SheetHeader>

          <div className="flex-1 overflow-y-auto p-4 space-y-5">
            <nav className="space-y-1.5" aria-label="منوی صفحات">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = currentPath === item.path;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectPath(item.path)}
                    className={cn(
                      'w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-right transition-colors cursor-pointer',
                      isActive
                        ? 'bg-primary text-primary-foreground shadow-xs'
                        : 'text-foreground hover:bg-secondary'
                    )}
                  >
                    <Icon
                      className={cn(
                        'h-4.5 w-4.5 shrink-0',
                        isActive ? 'text-primary-foreground' : 'text-muted-foreground'
                      )}
                    />
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-bold leading-snug">
                        {item.label}
                      </div>
                      <div
                        className={cn(
                          'text-[11px] truncate mt-0.5',
                          isActive
                            ? 'text-primary-foreground/85'
                            : 'text-muted-foreground'
                        )}
                      >
                        {item.description}
                      </div>
                    </div>
                  </button>
                );
              })}
            </nav>

            <Separator />

            <div className="space-y-2.5">
              <Button
                type="button"
                className="w-full justify-start gap-2.5"
                onClick={() => {
                  setMenuOpen(false);
                  onOpenAdd();
                }}
              >
                <Plus className="h-4 w-4" />
                <span>ثبت پاتوق جدید</span>
              </Button>

              <Button
                type="button"
                variant="secondary"
                className="w-full justify-start gap-2.5"
                onClick={() => {
                  setMenuOpen(false);
                  navigate('/');
                  onRandomPick();
                }}
              >
                <Shuffle className="h-4 w-4 text-primary" />
                <span>شانسی بگو کجا بریم!</span>
              </Button>

              <Button
                type="button"
                variant="outline"
                className="w-full justify-between"
                onClick={onToggleTheme}
              >
                <span className="inline-flex items-center gap-2.5">
                  {isDark ? (
                    <Sun className="h-4 w-4 text-amber-400" />
                  ) : (
                    <Moon className="h-4 w-4 text-muted-foreground" />
                  )}
                  <span>{isDark ? 'حالت روشن' : 'حالت تاریک'}</span>
                </span>
                <span className="text-xs text-muted-foreground">
                  {isDark ? 'تیره' : 'روشن'}
                </span>
              </Button>
            </div>
          </div>

          <div className="p-4 border-t border-border bg-muted/40 text-xs text-muted-foreground flex items-center justify-between tabular-nums">
            <span>کل لیست: {formatPersianNumber(stats.total)} پاتوق</span>
            <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
              {formatPersianNumber(stats.visited)} رفتیم
            </span>
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}
