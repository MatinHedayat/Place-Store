import React from 'react';
import {
  MapPin,
  Star,
  CheckCircle2,
  Pin,
  Navigation,
  ExternalLink,
  Image as ImageIcon,
  MessageSquare,
  Pencil,
} from 'lucide-react';
import { PlaceItem } from '@/src/types';
import {
  formatPersianNumber,
  getNavigationLinks,
} from '@/src/utils/imageCompressor';
import { Card, CardContent, CardFooter } from '@/src/components/ui/card';
import { Button } from '@/src/components/ui/button';
import { Separator } from '@/src/components/ui/separator';
import { cn } from '@/src/lib/utils';

type PlaceCardProps = {
  place: PlaceItem;
  isSelected: boolean;
  onSelectOnMap: (place: PlaceItem) => void;
  onOpenDetail: (place: PlaceItem) => void;
  onEditPlace: (place: PlaceItem) => void;
  onToggleVisited: (place: PlaceItem) => void;
};

export const PlaceCard = React.memo(function PlaceCard({
  place,
  isSelected,
  onSelectOnMap,
  onOpenDetail,
  onEditPlace,
  onToggleVisited,
}: PlaceCardProps) {
  const navLinks = getNavigationLinks(
    place.lat,
    place.lng,
    place.title,
    place.locationName
  );
  const hasCover = place.images && place.images.length > 0;

  return (
    <Card
      onClick={() => onSelectOnMap(place)}
      className={cn(
        'group cursor-pointer flex flex-col justify-between transition-all duration-150 hover:border-foreground/20 min-w-0',
        isSelected && 'border-primary ring-2 ring-primary/20 shadow-md'
      )}
    >
      <CardContent className="p-4 sm:p-5 flex-1 flex flex-col gap-3 min-w-0">
        {hasCover && (
          <div
            onClick={(e) => {
              e.stopPropagation();
              onOpenDetail(place);
            }}
            className="relative w-full h-40 sm:h-36 rounded-xl overflow-hidden bg-muted"
          >
            <img
              src={place.images[0]}
              alt={place.title}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
            {place.images.length > 1 && (
              <span className="absolute bottom-2 left-2 bg-black/75 text-white text-[11px] px-2 py-0.5 rounded-md inline-flex items-center gap-1 tabular-nums">
                <ImageIcon className="w-3 h-3" />
                {formatPersianNumber(place.images.length)}
              </span>
            )}
          </div>
        )}

        {/* Quiet Unboxed Metadata Kicker */}
        <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground min-w-0">
          <div className="flex items-center gap-1.5 truncate min-w-0">
            <span className="shrink-0">
              {place.category === 'food' ? 'غذا و کافه' : 'دیدنی'}
            </span>
            <span aria-hidden="true">·</span>
            <span className="truncate">پیشنهاد {place.suggestedBy}</span>
            {place.isPinned && (
              <>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-0.5 text-primary font-semibold shrink-0">
                  <Pin className="w-3 h-3" />
                  پین‌شده
                </span>
              </>
            )}
          </div>

          {place.ratingsCount > 0 ? (
            <div className="flex items-center gap-1 text-amber-600 dark:text-amber-400 font-bold tabular-nums shrink-0">
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
              <span>{formatPersianNumber(place.averageRating.toFixed(1))}</span>
              <span className="text-muted-foreground font-normal text-[11px]">
                ({formatPersianNumber(place.ratingsCount)})
              </span>
            </div>
          ) : (
            <span className="text-[11px] text-muted-foreground/70 shrink-0">
              بدون رای
            </span>
          )}
        </div>

        {/* Title & Neighborhood */}
        <div className="space-y-1.5 min-w-0">
          <h3
            onClick={(e) => {
              e.stopPropagation();
              onOpenDetail(place);
            }}
            className="text-base font-bold leading-snug text-card-foreground hover:text-primary transition-colors break-words"
          >
            {place.title}
          </h3>

          <div className="flex items-center gap-1.5 text-xs text-muted-foreground min-w-0">
            <MapPin className="w-3.5 h-3.5 text-primary shrink-0" />
            <span className="truncate">{place.locationName}</span>
          </div>
        </div>

        {place.notes && (
          <p className="text-xs text-muted-foreground/90 line-clamp-2 leading-relaxed">
            {place.notes}
          </p>
        )}

        {place.ratings.length > 0 && (
          <div className="text-[11px] text-muted-foreground pt-0.5 truncate">
            رای بچه‌ها:{' '}
            {place.ratings
              .slice(-3)
              .map((r) => `${r.userName} (${formatPersianNumber(r.score)}★)`)
              .join(' · ')}
          </div>
        )}
      </CardContent>

      <Separator />

      <CardFooter className="p-3.5 sm:px-4 flex flex-wrap items-center justify-between gap-2">
        <Button
          type="button"
          size="sm"
          variant={place.isVisited ? 'success' : 'secondary'}
          onClick={(e) => {
            e.stopPropagation();
            onToggleVisited(place);
          }}
          className="h-9.5 px-2.5 text-xs"
        >
          <CheckCircle2 className="w-3.5 h-3.5" />
          <span>{place.isVisited ? 'رفتیم ✓' : 'تیک امتحان شد'}</span>
        </Button>

        <div className="flex items-center gap-1 shrink-0">
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={(e) => {
              e.stopPropagation();
              onOpenDetail(place);
            }}
            className="h-9.5 px-2.5 text-xs"
          >
            <MessageSquare className="w-3.5 h-3.5 text-primary" />
            <span>امتیاز و نظر</span>
          </Button>

          <Button
            type="button"
            size="icon-sm"
            variant="ghost"
            onClick={(e) => {
              e.stopPropagation();
              onEditPlace(place);
            }}
            title="ویرایش"
            aria-label="ویرایش"
          >
            <Pencil className="w-3.5 h-3.5" />
          </Button>

          <a
            href={navLinks.neshan}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            title="مسیریابی در نشان"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors"
          >
            <Navigation className="w-3.5 h-3.5" />
          </a>

          <a
            href={navLinks.googleMaps}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            title="نمایش در گوگل‌مپ"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors"
          >
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </CardFooter>
    </Card>
  );
});
