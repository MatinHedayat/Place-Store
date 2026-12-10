import { useEffect, useRef } from 'react';
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  useMap,
  useMapEvents,
} from 'react-leaflet';
import L from 'leaflet';
import { CheckCircle2, Star, Navigation, ExternalLink } from 'lucide-react';
import { PlaceItem } from '@/src/types';
import {
  formatPersianNumber,
  getNavigationLinks,
} from '@/src/utils/imageCompressor';
import { Button } from '@/src/components/ui/button';

const DEFAULT_CENTER: [number, number] = [35.7219, 51.389];

function isValidCoordinate(lat: unknown, lng: unknown): boolean {
  return (
    typeof lat === 'number' &&
    typeof lng === 'number' &&
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    lat >= -90 &&
    lat <= 90 &&
    lng >= -180 &&
    lng <= 180
  );
}

function safeCenter(lat: unknown, lng: unknown): [number, number] {
  if (isValidCoordinate(lat, lng)) {
    return [lat as number, lng as number];
  }
  return DEFAULT_CENTER;
}

function createCustomIcon(
  category: 'food' | 'place',
  isVisited: boolean,
  isSelected: boolean
) {
  const bgColor = isVisited
    ? '#16a34a'
    : category === 'food'
      ? '#d92638'
      : '#0284c7';

  const scale = isSelected ? 'scale(1.18)' : 'scale(1)';
  const ring = isSelected
    ? '0 0 0 5px rgba(217, 38, 56, 0.35)'
    : '0 4px 12px rgba(0,0,0,0.24)';
  const symbol = isVisited ? '✓' : category === 'food' ? '🍕' : '🌲';

  return L.divIcon({
    className: 'custom-leaflet-pin',
    html: `
      <div style="
        width: 38px;
        height: 38px;
        background: ${bgColor};
        border: 2.5px solid #ffffff;
        border-radius: 9999px;
        display: flex;
        align-items: center;
        justify-content: center;
        color: #ffffff;
        font-size: 16px;
        font-weight: 700;
        box-shadow: ${ring};
        transform: ${scale};
        transition: transform 0.15s ease;
      ">
        <span>${symbol}</span>
      </div>
    `,
    iconSize: [38, 38],
    iconAnchor: [19, 19],
    popupAnchor: [0, -18],
  });
}

function MapUpdater({ selectedPlace }: { selectedPlace: PlaceItem | null }) {
  const map = useMap();
  const pendingPlaceRef = useRef<PlaceItem | null>(null);

  useEffect(() => {
    pendingPlaceRef.current = selectedPlace;

    if (!selectedPlace || !isValidCoordinate(selectedPlace.lat, selectedPlace.lng)) {
      return;
    }

    // Leaflet throws Invalid LatLng (NaN, NaN) if flyTo runs while container has 0x0 size (e.g. hidden on mobile)
    map.invalidateSize({ animate: false });
    const size = map.getSize();
    if (!size || size.x <= 0 || size.y <= 0) {
      return;
    }

    try {
      map.flyTo([selectedPlace.lat, selectedPlace.lng], 14, {
        duration: 0.85,
      });
    } catch {
      map.setView([selectedPlace.lat, selectedPlace.lng], 14, { animate: false });
    }
  }, [selectedPlace, map]);

  // Recalculate size and pan to any pending selection when container becomes visible or resizes
  useEffect(() => {
    const container = map.getContainer();
    if (!container || typeof ResizeObserver === 'undefined') return;

    const observer = new ResizeObserver(() => {
      const size = map.getSize();
      map.invalidateSize({ animate: false });
      const nextSize = map.getSize();

      if (
        (size.x === 0 || size.y === 0) &&
        nextSize.x > 0 &&
        nextSize.y > 0 &&
        pendingPlaceRef.current &&
        isValidCoordinate(
          pendingPlaceRef.current.lat,
          pendingPlaceRef.current.lng
        )
      ) {
        map.setView(
          [pendingPlaceRef.current.lat, pendingPlaceRef.current.lng],
          14,
          { animate: false }
        );
      }
    });

    observer.observe(container);
    return () => observer.disconnect();
  }, [map]);

  return null;
}

type InteractiveMapProps = {
  places: PlaceItem[];
  selectedPlace: PlaceItem | null;
  onSelectPlace: (place: PlaceItem) => void;
  onOpenDetail: (place: PlaceItem) => void;
  isDark: boolean;
};

export function InteractiveMap({
  places,
  selectedPlace,
  onSelectPlace,
  onOpenDetail,
  isDark,
}: InteractiveMapProps) {
  const validPlaces = places.filter((p) => isValidCoordinate(p.lat, p.lng));

  return (
    <div className="relative w-full h-full rounded-2xl overflow-hidden border border-border bg-card shadow-2xs">
      <MapContainer
        center={DEFAULT_CENTER}
        zoom={11}
        scrollWheelZoom={true}
        className="w-full h-full z-10"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url={
            isDark
              ? 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png'
              : 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png'
          }
        />

        <MapUpdater selectedPlace={selectedPlace} />

        {validPlaces.map((place) => {
          const isSelected = selectedPlace?.id === place.id;
          const navLinks = getNavigationLinks(
            place.lat,
            place.lng,
            place.title,
            place.locationName
          );

          return (
            <Marker
              key={place.id}
              position={[place.lat, place.lng]}
              icon={createCustomIcon(place.category, place.isVisited, isSelected)}
              eventHandlers={{
                click: () => onSelectPlace(place),
              }}
            >
              <Popup>
                <div className="min-w-[220px] space-y-2 text-right font-sans">
                  <div className="flex items-center justify-between gap-2 text-[11px] text-muted-foreground">
                    <span>
                      {place.category === 'food' ? 'غذا و خوراکی' : 'مکان دیدنی'} ·{' '}
                      {place.suggestedBy}
                    </span>
                    {place.isVisited && (
                      <span className="inline-flex items-center gap-0.5 font-semibold text-emerald-600 dark:text-emerald-400">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        امتحان شده
                      </span>
                    )}
                  </div>

                  <div>
                    <h4 className="font-bold text-sm text-popover-foreground">
                      {place.title}
                    </h4>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {place.locationName}
                    </p>
                  </div>

                  {place.ratingsCount > 0 && (
                    <div className="flex items-center gap-1 text-xs text-amber-600 dark:text-amber-400 font-bold tabular-nums">
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                      <span>
                        {formatPersianNumber(place.averageRating.toFixed(1))}
                      </span>
                      <span className="text-muted-foreground font-normal">
                        ({formatPersianNumber(place.ratingsCount)} رای)
                      </span>
                    </div>
                  )}

                  <div className="flex items-center gap-1.5 pt-2 border-t border-border">
                    <Button
                      type="button"
                      size="sm"
                      onClick={() => onOpenDetail(place)}
                      className="flex-1 h-8 text-xs"
                    >
                      جزئیات و امتیاز
                    </Button>
                    <a
                      href={navLinks.neshan}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-8 items-center gap-1 rounded-lg bg-secondary px-2.5 text-xs font-medium text-secondary-foreground hover:bg-secondary/80 transition-colors"
                    >
                      <Navigation className="w-3 h-3" />
                      نشان
                    </a>
                    <a
                      href={navLinks.googleMaps}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-8 items-center gap-1 rounded-lg bg-secondary px-2 text-xs font-medium text-secondary-foreground hover:bg-secondary/80 transition-colors"
                      title="گوگل‌مپ"
                    >
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>

      {/* Map Legend */}
      <div className="absolute bottom-3.5 right-3.5 z-20 rounded-xl border border-border bg-card/95 backdrop-blur-md px-3.5 py-2 shadow-sm flex items-center gap-3 text-xs text-card-foreground">
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-[#d92638] inline-block" />
          <span>غذا</span>
        </div>
        <span className="text-border">·</span>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-sky-600 inline-block" />
          <span>دیدنی</span>
        </div>
        <span className="text-border">·</span>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-600 inline-block" />
          <span>رفتیم</span>
        </div>
      </div>
    </div>
  );
}

type LocationPickerMapProps = {
  lat: number;
  lng: number;
  isDark?: boolean;
  onChange: (lat: number, lng: number) => void;
};

function ClickHandler({
  onChange,
}: {
  onChange: (lat: number, lng: number) => void;
}) {
  useMapEvents({
    click(e) {
      if (isValidCoordinate(e.latlng.lat, e.latlng.lng)) {
        onChange(
          Number(e.latlng.lat.toFixed(5)),
          Number(e.latlng.lng.toFixed(5))
        );
      }
    },
  });
  return null;
}

function CenterUpdater({ lat, lng }: { lat: number; lng: number }) {
  const map = useMap();

  useEffect(() => {
    if (!isValidCoordinate(lat, lng)) return;
    map.invalidateSize({ animate: false });
    const size = map.getSize();
    if (!size || size.x <= 0 || size.y <= 0) return;

    const currentZoom = Number.isFinite(map.getZoom()) ? map.getZoom() : 12;
    map.setView([lat, lng], currentZoom, { animate: false });
  }, [lat, lng, map]);

  return null;
}

export function LocationPickerMap({
  lat,
  lng,
  isDark = false,
  onChange,
}: LocationPickerMapProps) {
  const [safeLat, safeLng] = safeCenter(lat, lng);

  const pinIcon = L.divIcon({
    className: 'picker-pin',
    html: `
      <div style="
        width: 34px;
        height: 34px;
        background: #d92638;
        border: 3px solid #ffffff;
        border-radius: 9999px;
        display: flex;
        align-items: center;
        justify-content: center;
        color: white;
        font-size: 16px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.28);
      ">📍</div>
    `,
    iconSize: [34, 34],
    iconAnchor: [17, 17],
  });

  return (
    <div className="w-full h-48 rounded-xl overflow-hidden border border-border relative">
      <MapContainer
        center={[safeLat, safeLng]}
        zoom={12}
        scrollWheelZoom={true}
        className="w-full h-full"
      >
        <TileLayer
          attribution="&copy; OpenStreetMap"
          url={
            isDark
              ? 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png'
              : 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png'
          }
        />
        <ClickHandler onChange={onChange} />
        <CenterUpdater lat={safeLat} lng={safeLng} />
        <Marker position={[safeLat, safeLng]} icon={pinIcon} />
      </MapContainer>
      <div className="absolute bottom-2.5 right-2.5 z-20 rounded-lg border border-border bg-card/90 backdrop-blur-xs px-2.5 py-1 text-[11px] text-muted-foreground pointer-events-none">
        برای تغییر پین، روی نقشه کلیک کنید
      </div>
    </div>
  );
}
