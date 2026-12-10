import { useState } from 'react';
import {
  Compass,
  Search,
  MapPin,
  Plus,
  RefreshCw,
  Navigation,
  ExternalLink,
  Check,
  X,
} from 'lucide-react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { FreeMode } from 'swiper/modules';
import { DiscoveredPlace, DiscoverTopicId, PlaceFormValues } from '@/src/types';
import { DISCOVER_TOPICS } from '@/src/hooks/useDiscoverPlaces';
import { getNavigationLinks } from '@/src/utils/imageCompressor';
import { Card, CardContent, CardFooter } from '@/src/components/ui/card';
import { Button } from '@/src/components/ui/button';
import { Input } from '@/src/components/ui/input';
import { Skeleton } from '@/src/components/ui/skeleton';
import { Separator } from '@/src/components/ui/separator';
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerDescription,
  DrawerFooter,
} from '@/src/components/ui/drawer';
import { cn } from '@/src/lib/utils';

type DiscoverViewProps = {
  places: DiscoveredPlace[];
  loading: boolean;
  error: string;
  topicId: DiscoverTopicId;
  searchQuery: string;
  onChangeTopic: (id: DiscoverTopicId) => void;
  onSearchChange: (q: string) => void;
  onRefresh: () => void;
  onRetry: () => void;
  onQuickAdd: (values: PlaceFormValues) => Promise<void>;
};

export function DiscoverView({
  places,
  loading,
  error,
  topicId,
  searchQuery,
  onChangeTopic,
  onSearchChange,
  onRefresh,
  onRetry,
  onQuickAdd,
}: DiscoverViewProps) {
  const [previewPlace, setPreviewPlace] = useState<DiscoveredPlace | null>(null);
  const [addingId, setAddingId] = useState<number | null>(null);
  const [addedIds, setAddedIds] = useState<number[]>([]);

  const handleAddToList = async (item: DiscoveredPlace) => {
    setAddingId(item.pageId);
    try {
      await onQuickAdd({
        title: item.title,
        category: 'place',
        locationName: item.locationLabel,
        lat: item.lat,
        lng: item.lng,
        suggestedBy: 'پیشنهاد خودکار',
        isPinned: false,
        notes: item.description.slice(0, 480),
        images: item.imageUrl ? [item.imageUrl] : [],
      });
      setAddedIds((prev) => [...prev, item.pageId]);
      setPreviewPlace(null);
    } finally {
      setAddingId(null);
    }
  };

  const previewNav = previewPlace
    ? getNavigationLinks(
        previewPlace.lat,
        previewPlace.lng,
        previewPlace.title,
        previewPlace.locationLabel
      )
    : null;

  return (
    <div className="space-y-6 min-w-0">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-border">
        <div className="space-y-1.5 min-w-0">
          <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-foreground flex items-center gap-2.5">
            <Compass className="w-6 h-6 text-primary shrink-0" />
            <span>کشف خودکار جاهای دیدنی</span>
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
            این بخش خودش اتومات جاهای دیدنی و گردشگری رو پیدا می‌کنه (جدای از لیست خودمون)؛ هر کدوم خوشت اومد با یه کلیک بذار تو لیست گروه!
          </p>
        </div>

        <Button
          type="button"
          variant="secondary"
          onClick={onRefresh}
          className="w-full sm:w-auto shrink-0"
        >
          <RefreshCw className={cn('w-4 h-4 text-primary', loading && 'animate-spin')} />
          <span>پیشنهادهای دیگه</span>
        </Button>
      </div>

      {/* Search & Category Topics */}
      <div className="space-y-3.5 min-w-0">
        <div className="relative w-full md:max-w-lg">
          <Search className="h-4 w-4 text-muted-foreground absolute right-4 top-4 pointer-events-none" />
          <Input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="اسم شهر یا موضوع رو بزن تا خودکار بگرده (مثلاً: دربند، شیراز، کاخ، آبشار...)"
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

        <div className="min-w-0 overflow-hidden">
          <Swiper
            modules={[FreeMode]}
            dir="rtl"
            freeMode={true}
            slidesPerView="auto"
            spaceBetween={8}
            className="w-full"
          >
            {DISCOVER_TOPICS.map((topic) => (
              <SwiperSlide key={topic.id} className="!w-auto">
                <Button
                  type="button"
                  size="sm"
                  variant={
                    !searchQuery && topicId === topic.id ? 'default' : 'outline'
                  }
                  onClick={() => {
                    onSearchChange('');
                    onChangeTopic(topic.id);
                  }}
                  className="h-9 px-3.5 rounded-xl"
                >
                  {topic.label}
                </Button>
              </SwiperSlide>
            ))}
          </Swiper>
        </div>
      </div>

      {/* Results Grid */}
      {error ? (
        <Card className="p-8 text-center space-y-3">
          <p className="text-sm font-bold text-foreground">{error}</p>
          <Button type="button" variant="secondary" onClick={onRetry}>
            تلاش دوباره
          </Button>
        </Card>
      ) : loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-64 w-full rounded-2xl" />
          ))}
        </div>
      ) : places.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {places.map((item) => {
            const isAdded = addedIds.includes(item.pageId);
            const nav = getNavigationLinks(
              item.lat,
              item.lng,
              item.title,
              item.locationLabel
            );

            return (
              <Card
                key={item.pageId}
                onClick={() => setPreviewPlace(item)}
                className="group cursor-pointer flex flex-col justify-between overflow-hidden hover:border-primary/40 transition-colors min-w-0"
              >
                <div className="relative h-44 w-full bg-muted overflow-hidden shrink-0">
                  {item.imageUrl ? (
                    <img
                      src={item.imageUrl}
                      alt={item.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-secondary/70">
                      <Compass className="w-10 h-10 text-muted-foreground/40" />
                    </div>
                  )}
                </div>

                <CardContent className="p-4 sm:p-5 flex-1 space-y-2 min-w-0">
                  <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <MapPin className="w-3.5 h-3.5 text-primary shrink-0" />
                    <span className="truncate">{item.locationLabel}</span>
                  </div>
                  <h3 className="text-base font-bold text-card-foreground leading-snug break-words">
                    {item.title}
                  </h3>
                  <p className="text-xs text-muted-foreground line-clamp-3 leading-relaxed">
                    {item.description}
                  </p>
                </CardContent>

                <Separator />

                <CardFooter className="p-3.5 sm:px-4 flex items-center justify-between gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant={isAdded ? 'success' : 'default'}
                    disabled={addingId === item.pageId || isAdded}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleAddToList(item);
                    }}
                    className="h-9.5 px-3 text-xs"
                  >
                    {isAdded ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>تو لیست ثبت شد</span>
                      </>
                    ) : (
                      <>
                        <Plus className="w-3.5 h-3.5" />
                        <span>اضافه به لیست</span>
                      </>
                    )}
                  </Button>

                  <div className="flex items-center gap-1 shrink-0">
                    <a
                      href={nav.neshan}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      title="مسیریابی در نشان"
                      className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors"
                    >
                      <Navigation className="w-3.5 h-3.5" />
                    </a>
                    <a
                      href={item.wikiUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      title="مطالعه بیشتر"
                      className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </CardFooter>
              </Card>
            );
          })}
        </div>
      ) : (
        <Card className="p-10 text-center space-y-2">
          <p className="text-sm font-bold text-foreground">
            مورد جدیدی با این جستجو پیدا نشد!
          </p>
          <p className="text-xs text-muted-foreground">
            یه شهر یا عبارت دیگه امتحان کن تا خودکار جاهای دیدنی جدید بیاره.
          </p>
        </Card>
      )}

      {/* Drawer Preview */}
      <Drawer
        open={Boolean(previewPlace)}
        onOpenChange={(open) => !open && setPreviewPlace(null)}
      >
        {previewPlace && previewNav && (
          <DrawerContent className="max-w-lg p-0 overflow-hidden">
            <DrawerHeader>
              <DrawerTitle>{previewPlace.title}</DrawerTitle>
              <DrawerDescription className="flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-primary shrink-0" />
                <span>{previewPlace.locationLabel}</span>
              </DrawerDescription>
            </DrawerHeader>

            <div className="p-5 sm:p-6 space-y-4 overflow-y-auto">
              {previewPlace.imageUrl && (
                <div className="aspect-16/9 w-full rounded-xl overflow-hidden border border-border bg-muted">
                  <img
                    src={previewPlace.imageUrl}
                    alt={previewPlace.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
              )}

              <p className="text-xs sm:text-sm leading-relaxed text-foreground/90">
                {previewPlace.description}
              </p>

              <div className="grid grid-cols-3 gap-2">
                <a
                  href={previewNav.neshan}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-border bg-card px-3 text-xs font-semibold text-foreground hover:bg-secondary transition-colors"
                >
                  <Navigation className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                  <span>نشان</span>
                </a>
                <a
                  href={previewNav.balad}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-border bg-card px-3 text-xs font-semibold text-foreground hover:bg-secondary transition-colors"
                >
                  <MapPin className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  <span>بلد</span>
                </a>
                <a
                  href={previewPlace.wikiUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-border bg-card px-3 text-xs font-semibold text-foreground hover:bg-secondary transition-colors"
                >
                  <ExternalLink className="w-3.5 h-3.5 text-primary" />
                  <span>ویکی‌پدیا</span>
                </a>
              </div>
            </div>

            <DrawerFooter>
              <Button
                type="button"
                variant="ghost"
                onClick={() => setPreviewPlace(null)}
              >
                بستن
              </Button>
              <Button
                type="button"
                disabled={
                  addingId === previewPlace.pageId ||
                  addedIds.includes(previewPlace.pageId)
                }
                onClick={() => handleAddToList(previewPlace)}
                className="flex-1 sm:flex-initial"
              >
                <Plus className="w-4 h-4" />
                <span>
                  {addedIds.includes(previewPlace.pageId)
                    ? 'تو لیست هست'
                    : 'اضافه کن به لیست گروه'}
                </span>
              </Button>
            </DrawerFooter>
          </DrawerContent>
        )}
      </Drawer>
    </div>
  );
}
