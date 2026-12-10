import { Swiper, SwiperSlide } from 'swiper/react';
import { FreeMode } from 'swiper/modules';
import { Pin, MapPin, Star, CheckCircle2 } from 'lucide-react';
import { PlaceItem } from '@/src/types';
import { formatPersianNumber } from '@/src/utils/imageCompressor';
import { cn } from '@/src/lib/utils';

type PinnedSwiperProps = {
  places: PlaceItem[];
  selectedPlaceId: string | null;
  onSelectPlace: (place: PlaceItem) => void;
};

export function PinnedSwiper({
  places,
  selectedPlaceId,
  onSelectPlace,
}: PinnedSwiperProps) {
  const pinnedPlaces = places.filter((p) => p.isPinned);
  if (pinnedPlaces.length === 0) return null;

  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-foreground">
          <Pin className="w-4 h-4 text-primary" />
          <span>پین‌شده‌های گروه</span>
          <span className="text-xs font-normal text-muted-foreground tabular-nums">
            ({formatPersianNumber(pinnedPlaces.length)})
          </span>
        </div>
        <span className="text-[11px] text-muted-foreground sm:hidden">
          بکش به کنار
        </span>
      </div>

      <Swiper
        modules={[FreeMode]}
        dir="rtl"
        freeMode={true}
        slidesPerView="auto"
        spaceBetween={12}
        className="w-full !overflow-hidden"
      >
        {pinnedPlaces.map((place) => {
          const isSelected = selectedPlaceId === place.id;
          return (
            <SwiperSlide key={place.id} className="!w-[235px] sm:!w-[260px]">
              <button
                type="button"
                onClick={() => onSelectPlace(place)}
                className={cn(
                  'w-full text-right rounded-2xl border bg-card p-4 transition-all cursor-pointer flex flex-col gap-2 min-h-[108px] justify-between shadow-2xs hover:border-primary/40',
                  isSelected
                    ? 'border-primary ring-2 ring-primary/20'
                    : 'border-border'
                )}
              >
                <div className="flex items-center justify-between gap-2 text-[11px] text-muted-foreground">
                  <span className="truncate">
                    {place.category === 'food' ? 'غذا' : 'مکان'} ·{' '}
                    {place.suggestedBy}
                  </span>
                  {place.isVisited ? (
                    <span className="inline-flex items-center gap-0.5 text-emerald-600 dark:text-emerald-400 font-semibold shrink-0">
                      <CheckCircle2 className="w-3 h-3" />
                      رفتیم
                    </span>
                  ) : place.ratingsCount > 0 ? (
                    <span className="inline-flex items-center gap-0.5 text-amber-600 dark:text-amber-400 font-bold tabular-nums shrink-0">
                      <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                      {formatPersianNumber(place.averageRating.toFixed(1))}
                    </span>
                  ) : null}
                </div>

                <div>
                  <h4 className="text-sm font-bold text-card-foreground truncate">
                    {place.title}
                  </h4>
                  <div className="flex items-center gap-1 text-xs text-muted-foreground mt-1">
                    <MapPin className="w-3 h-3 text-primary shrink-0" />
                    <span className="truncate">{place.locationName}</span>
                  </div>
                </div>
              </button>
            </SwiperSlide>
          );
        })}
      </Swiper>
    </section>
  );
}
