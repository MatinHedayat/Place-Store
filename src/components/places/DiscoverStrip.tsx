import { useState } from 'react';
import {
  Compass,
  MapPin,
  Plus,
  RefreshCw,
  ExternalLink,
  Navigation,
  ArrowLeft,
  Check,
} from 'lucide-react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { FreeMode } from 'swiper/modules';
import { DiscoveredPlace, PlaceFormValues } from '@/src/types';
import { DISCOVER_TOPICS } from '@/src/hooks/useDiscoverPlaces';
import { getNavigationLinks } from '@/src/utils/imageCompressor';
import { Button } from '@/src/components/ui/button';
import { Skeleton } from '@/src/components/ui/skeleton';
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerDescription,
  DrawerFooter,
} from '@/src/components/ui/drawer';
import { cn } from '@/src/lib/utils';

type DiscoverStripProps = {
  places: DiscoveredPlace[];
  loading: boolean;
  topicId: string;
  onChangeTopic: (id: typeof DISCOVER_TOPICS[number]['id']) => void;
  onRefresh: () => void;
  onOpenDiscoverView: () => void;
  onQuickAdd: (values: PlaceFormValues) => Promise<void>;
};

export function DiscoverStrip({
  places,
  loading,
  topicId,
  onChangeTopic,
  onRefresh,
  onOpenDiscoverView,
  onQuickAdd,
}: DiscoverStripProps) {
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
    <section className="space-y-3.5 min-w-0 rounded-2xl border border-border bg-card/60 p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="space-y-0.5 min-w-0">
          <div className="flex items-center gap-2 text-sm sm:text-base font-extrabold text-foreground">
            <Compass className="w-4.5 h-4.5 text-primary shrink-0" />
            <span>پیشنهادهای خودکار گردش و دیدنی</span>
          </div>
          <p className="text-xs text-muted-foreground">
            جاهای دیدنی جدیدی که خودکار براتون پیدا شده (جدای از لیست خودتون)
          </p>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onRefresh}
            title="پیشنهادهای جدید"
            className="h-9 px-2.5 text-xs"
          >
            <RefreshCw className={cn('w-3.5 h-3.5', loading && 'animate-spin')} />
            <span>عوض کن</span>
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onOpenDiscoverView}
            className="h-9 px-3 text-xs"
          >
            <span>همه دیدنی‌ها</span>
            <ArrowLeft className="w-3.5 h-3.5" />
          </Button>
        </div>
      </div>

      {/* Topic Selector */}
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
                variant={topicId === topic.id ? 'default' : 'secondary'}
                onClick={() => onChangeTopic(topic.id)}
                className="h-8.5 px-3 text-xs rounded-lg"
              >
                {topic.label}
              </Button>
            </SwiperSlide>
          ))}
        </Swiper>
      </div>

      {/* Discovered Places Carousel */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-44 w-full rounded-xl" />
          ))}
        </div>
      ) : places.length > 0 ? (
        <Swiper
          modules={[FreeMode]}
          dir="rtl"
          freeMode={true}
          slidesPerView="auto"
          spaceBetween={12}
          className="w-full !overflow-hidden"
        >
          {places.slice(0, 12).map((item) => {
            const isAdded = addedIds.includes(item.pageId);
            return (
              <SwiperSlide key={item.pageId} className="!w-[250px] sm:!w-[270px]">
                <div
                  onClick={() => setPreviewPlace(item)}
                  className="group cursor-pointer rounded-xl border border-border bg-card overflow-hidden flex flex-col justify-between h-[245px] transition-colors hover:border-primary/40"
                >
                  <div className="relative h-28 w-full bg-muted shrink-0 overflow-hidden">
                    {item.imageUrl ? (
                      <img
                        src={item.imageUrl}
                        alt={item.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-secondary/70">
                        <Compass className="w-7 h-7 text-muted-foreground/50" />
                      </div>
                    )}
                  </div>

                  <div className="p-3 flex-1 flex flex-col justify-between gap-2 min-w-0">
                    <div className="min-w-0">
                      <h4 className="text-sm font-bold text-card-foreground truncate">
                        {item.title}
                      </h4>
                      <p className="text-[11px] text-muted-foreground line-clamp-2 mt-1 leading-relaxed">
                        {item.description}
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-1">
                      <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground truncate">
                        <MapPin className="w-3 h-3 text-primary shrink-0" />
                        <span className="truncate">{item.locationLabel}</span>
                      </span>

                      <Button
                        type="button"
                        size="sm"
                        variant={isAdded ? 'success' : 'secondary'}
                        disabled={addingId === item.pageId || isAdded}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleAddToList(item);
                        }}
                        className="h-7.5 px-2.5 text-[11px] shrink-0"
                      >
                        {isAdded ? (
                          <>
                            <Check className="w-3 h-3" />
                            <span>اضافه شد</span>
                          </>
                        ) : (
                          <>
                            <Plus className="w-3 h-3" />
                            <span>اضافه به لیست</span>
                          </>
                        )}
                      </Button>
                    </div>
                  </div>
                </div>
              </SwiperSlide>
            );
          })}
        </Swiper>
      ) : (
        <p className="text-xs text-muted-foreground py-3">
          همه پیشنهادهای این دسته رو به لیست اضافه کردی یا نتیجه‌ای نبود — دسته رو عوض کن!
        </p>
      )}

      {/* Mobile Drawer Preview for Discovered Place */}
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
    </section>
  );
}
