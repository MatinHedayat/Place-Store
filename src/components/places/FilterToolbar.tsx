import { Swiper, SwiperSlide } from 'swiper/react';
import { FreeMode } from 'swiper/modules';
import {
  Search,
  Shuffle,
  Filter,
  LayoutGrid,
  Map as MapIcon,
  X,
} from 'lucide-react';
import { CategoryFilter, StatusFilter, SortOption } from '@/src/types';
import { formatPersianNumber } from '@/src/utils/imageCompressor';
import { Input } from '@/src/components/ui/input';
import { Button } from '@/src/components/ui/button';
import { Tabs, TabsList, TabsTrigger } from '@/src/components/ui/tabs';
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '@/src/components/ui/select';

type FilterToolbarProps = {
  searchQuery: string;
  onSearchChange: (val: string) => void;
  categoryFilter: CategoryFilter;
  onCategoryChange: (val: CategoryFilter) => void;
  statusFilter: StatusFilter;
  onStatusChange: (val: StatusFilter) => void;
  sortBy: SortOption;
  onSortChange: (val: SortOption) => void;
  friendFilter: string;
  onFriendChange: (val: string) => void;
  existingFriends: string[];
  mobileView: 'list' | 'map';
  onMobileViewChange: (val: 'list' | 'map') => void;
  stats: {
    total: number;
    visited: number;
    pending: number;
    foodCount: number;
    placeCount: number;
  };
  onRandomPick: () => void;
  onResetFilters: () => void;
  hasActiveFilters: boolean;
};

const SORT_LABELS: Record<SortOption, string> = {
  pinned: 'پین‌شده‌ها و جدیدترین',
  rating: 'بالاترین امتیاز گروه',
  votes: 'بیشترین رای',
  newest: 'تازه‌ترین‌ها',
};

export function FilterToolbar({
  searchQuery,
  onSearchChange,
  categoryFilter,
  onCategoryChange,
  statusFilter,
  onStatusChange,
  sortBy,
  onSortChange,
  friendFilter,
  onFriendChange,
  existingFriends,
  mobileView,
  onMobileViewChange,
  stats,
  onRandomPick,
  onResetFilters,
  hasActiveFilters,
}: FilterToolbarProps) {
  return (
    <section className="space-y-5 min-w-0">
      {/* Conversational Intro & Quick Stats */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-5 border-b border-border">
        <div className="space-y-2 min-w-0">
          <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-foreground">
            پاتوق‌های شکم‌گردی و گردش
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
            هر جا دلمون خواست بریم رو اینجا پین می‌کنیم؛ وقتی هم رفتیم تیکش رو می‌زنیم و با هم بهش امتیاز می‌دیم.
          </p>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-1 text-xs sm:text-sm text-muted-foreground tabular-nums">
            <span>
              همه جاها:{' '}
              <strong className="text-foreground font-bold">
                {formatPersianNumber(stats.total)}
              </strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              غذا و کافه:{' '}
              <strong className="text-primary font-bold">
                {formatPersianNumber(stats.foodCount)}
              </strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              دیدنی:{' '}
              <strong className="text-sky-600 dark:text-sky-400 font-bold">
                {formatPersianNumber(stats.placeCount)}
              </strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              رفتیم:{' '}
              <strong className="text-emerald-600 dark:text-emerald-400 font-bold">
                {formatPersianNumber(stats.visited)}
              </strong>
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {hasActiveFilters && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={onResetFilters}
            >
              <X className="h-3.5 w-3.5" />
              <span>حذف فیلترها</span>
            </Button>
          )}
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={onRandomPick}
            className="gap-2 w-full sm:w-auto"
          >
            <Shuffle className="h-4 w-4 text-primary" />
            <span>شانسی بگو کجا بریم!</span>
          </Button>
        </div>
      </div>

      {/* Search + Category + Status + Sort */}
      <div className="flex flex-col xl:flex-row items-stretch xl:items-center justify-between gap-3.5 min-w-0">
        <div className="relative w-full xl:max-w-md">
          <Search className="h-4 w-4 text-muted-foreground absolute right-4 top-4 pointer-events-none" />
          <Input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="دنبال چه غذایی یا کدوم محله‌ای؟"
            className="pr-11 pl-10"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="پاک کردن جستجو"
              className="absolute left-3.5 top-4 text-muted-foreground hover:text-foreground cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2.5 min-w-0">
          {/* Category Tabs */}
          <Tabs
            value={categoryFilter}
            onValueChange={(val) => onCategoryChange(val as CategoryFilter)}
            className="w-full sm:w-auto"
          >
            <TabsList className="w-full sm:w-auto grid grid-cols-3 sm:inline-flex h-11">
              <TabsTrigger value="all" className="h-9 px-2 sm:px-3 text-xs">
                همه
              </TabsTrigger>
              <TabsTrigger value="food" className="h-9 px-2 sm:px-3 text-xs">
                غذا و کافه
              </TabsTrigger>
              <TabsTrigger value="place" className="h-9 px-2 sm:px-3 text-xs">
                دیدنی‌ها
              </TabsTrigger>
            </TabsList>
          </Tabs>

          {/* Status Tabs */}
          <Tabs
            value={statusFilter}
            onValueChange={(val) => onStatusChange(val as StatusFilter)}
            className="w-full sm:w-auto"
          >
            <TabsList className="w-full sm:w-auto grid grid-cols-3 sm:inline-flex h-11">
              <TabsTrigger value="all" className="h-9 px-1.5 sm:px-3 text-xs">
                همه
              </TabsTrigger>
              <TabsTrigger
                value="pending"
                className="h-9 px-1.5 sm:px-3 text-[11px] sm:text-xs"
              >
                نرفتیم ({formatPersianNumber(stats.pending)})
              </TabsTrigger>
              <TabsTrigger
                value="visited"
                className="h-9 px-1.5 sm:px-3 text-[11px] sm:text-xs"
              >
                رفتیم ({formatPersianNumber(stats.visited)})
              </TabsTrigger>
            </TabsList>
          </Tabs>

          {/* Sort Select */}
          <Select
            value={sortBy}
            onValueChange={(val) => {
              if (val) onSortChange(val as SortOption);
            }}
          >
            <SelectTrigger className="w-full sm:w-auto sm:min-w-[175px]">
              <SelectValue>{SORT_LABELS[sortBy]}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="pinned">پین‌شده‌ها و جدیدترین</SelectItem>
              <SelectItem value="rating">بالاترین امتیاز گروه</SelectItem>
              <SelectItem value="votes">بیشترین رای</SelectItem>
              <SelectItem value="newest">تازه‌ترین‌ها</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Friend Filter Swiper + Mobile List/Map Toggle */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 min-w-0">
        <div className="flex items-center gap-2 min-w-0 flex-1 overflow-hidden">
          <span className="text-xs text-muted-foreground inline-flex items-center gap-1.5 shrink-0">
            <Filter className="h-3.5 w-3.5" />
            <span>از طرف:</span>
          </span>

          <div className="min-w-0 flex-1">
            <Swiper
              modules={[FreeMode]}
              dir="rtl"
              freeMode={true}
              slidesPerView="auto"
              spaceBetween={8}
              className="w-full"
            >
              <SwiperSlide className="!w-auto">
                <Button
                  type="button"
                  size="sm"
                  variant={friendFilter === 'all' ? 'default' : 'outline'}
                  onClick={() => onFriendChange('all')}
                  className="h-9 px-3.5 rounded-xl"
                >
                  همه بچه‌ها
                </Button>
              </SwiperSlide>
              {existingFriends.map((friend) => (
                <SwiperSlide key={friend} className="!w-auto">
                  <Button
                    type="button"
                    size="sm"
                    variant={friendFilter === friend ? 'default' : 'outline'}
                    onClick={() =>
                      onFriendChange(friendFilter === friend ? 'all' : friend)
                    }
                    className="h-9 px-3.5 rounded-xl"
                  >
                    {friend}
                  </Button>
                </SwiperSlide>
              ))}
            </Swiper>
          </div>
        </div>

        {/* Mobile List/Map Switch */}
        <div className="flex lg:hidden w-full sm:w-auto shrink-0">
          <Tabs
            value={mobileView}
            onValueChange={(val) => onMobileViewChange(val as 'list' | 'map')}
            className="w-full sm:w-auto"
          >
            <TabsList className="w-full grid grid-cols-2 h-11">
              <TabsTrigger value="list" className="h-9">
                <LayoutGrid className="h-4 w-4" />
                <span>نمایش لیست</span>
              </TabsTrigger>
              <TabsTrigger value="map" className="h-9">
                <MapIcon className="h-4 w-4" />
                <span>نمایش روی نقشه</span>
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
      </div>
    </section>
  );
}
