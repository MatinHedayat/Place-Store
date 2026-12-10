import React, { useState, useRef, useEffect } from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { FreeMode } from 'swiper/modules';
import {
  Utensils,
  Compass,
  MapPin,
  ImagePlus,
  Trash2,
  Pin,
  Link as LinkIcon,
  Loader2,
} from 'lucide-react';
import { PlaceCategory, PlaceFormValues, PlaceItem } from '@/src/types';
import { DEFAULT_FRIENDS, NEIGHBORHOOD_PRESETS } from '@/src/data/seedPlaces';
import {
  compressImageFile,
  formatPersianNumber,
} from '@/src/utils/imageCompressor';
import { LocationPickerMap } from './InteractiveMap';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/src/components/ui/dialog';
import { Button } from '@/src/components/ui/button';
import { Input } from '@/src/components/ui/input';
import { Textarea } from '@/src/components/ui/textarea';
import { Label } from '@/src/components/ui/label';
import { Switch } from '@/src/components/ui/switch';
import { Tabs, TabsList, TabsTrigger } from '@/src/components/ui/tabs';
import { Separator } from '@/src/components/ui/separator';

type PlaceFormDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (values: PlaceFormValues) => Promise<void>;
  existingFriends: string[];
  initialData?: PlaceItem | null;
  isDark?: boolean;
};

export function PlaceFormDialog({
  open,
  onOpenChange,
  onSubmit,
  existingFriends,
  initialData,
  isDark = false,
}: PlaceFormDialogProps) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<PlaceCategory>('food');
  const [locationName, setLocationName] = useState('');
  const [lat, setLat] = useState<number>(35.7219);
  const [lng, setLng] = useState<number>(51.389);
  const [suggestedBy, setSuggestedBy] = useState('علی');
  const [customFriend, setCustomFriend] = useState('');
  const [isCustomFriend, setIsCustomFriend] = useState(false);
  const [isPinned, setIsPinned] = useState(false);
  const [notes, setNotes] = useState('');
  const [images, setImages] = useState<string[]>([]);
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [uploadingImage, setUploadingImage] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const allFriends = Array.from(
    new Set(
      [...DEFAULT_FRIENDS, ...existingFriends].filter(
        (f) => f && f !== 'گروه دوستان'
      )
    )
  );

  useEffect(() => {
    if (!open) return;
    setErrorMsg('');
    setImageUrlInput('');
    if (initialData) {
      setTitle(initialData.title);
      setCategory(initialData.category);
      setLocationName(initialData.locationName);
      setLat(initialData.lat);
      setLng(initialData.lng);
      setIsPinned(initialData.isPinned);
      setNotes(initialData.notes || '');
      setImages(initialData.images || []);

      const known = allFriends.includes(initialData.suggestedBy);
      if (known) {
        setIsCustomFriend(false);
        setSuggestedBy(initialData.suggestedBy);
        setCustomFriend('');
      } else if (initialData.suggestedBy === 'گروه دوستان') {
        setIsCustomFriend(false);
        setSuggestedBy('علی');
        setCustomFriend('');
      } else {
        setIsCustomFriend(true);
        setCustomFriend(initialData.suggestedBy);
      }
    } else {
      setTitle('');
      setCategory('food');
      setLocationName('');
      setLat(35.7219);
      setLng(51.389);
      setSuggestedBy('علی');
      setCustomFriend('');
      setIsCustomFriend(false);
      setIsPinned(false);
      setNotes('');
      setImages([]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, initialData]);

  const handlePresetSelect = (presetName: string) => {
    const found = NEIGHBORHOOD_PRESETS.find((p) => p.name === presetName);
    if (found) {
      setLocationName(found.name);
      setLat(found.lat);
      setLng(found.lng);
    }
  };

  const handleLocationTextChange = (val: string) => {
    setLocationName(val);
    const matched = NEIGHBORHOOD_PRESETS.find(
      (p) => val.includes(p.name) || p.name.includes(val.trim())
    );
    if (matched && val.trim().length >= 3) {
      setLat(matched.lat);
      setLng(matched.lng);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    if (images.length >= 4) {
      setErrorMsg('حداکثر ۴ تا عکس می‌تونی بذاری.');
      return;
    }

    setUploadingImage(true);
    setErrorMsg('');
    try {
      const remainingSlots = 4 - images.length;
      const selectedFiles = Array.from(files).slice(0, remainingSlots);
      const compressedList: string[] = [];

      for (const file of selectedFiles) {
        const compressed = await compressImageFile(file);
        compressedList.push(compressed);
      }

      setImages((prev) => [...prev, ...compressedList]);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'مشکلی توی پردازش عکس پیش اومد.'
      );
    } finally {
      setUploadingImage(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleAddImageUrl = () => {
    const trimmed = imageUrlInput.trim();
    if (!trimmed) return;
    if (images.length >= 4) {
      setErrorMsg('حداکثر ۴ تا عکس می‌تونی بذاری.');
      return;
    }
    if (!trimmed.startsWith('http://') && !trimmed.startsWith('https://')) {
      setErrorMsg('لینک عکس باید با http یا https شروع بشه.');
      return;
    }
    setImages((prev) => [...prev, trimmed]);
    setImageUrlInput('');
    setErrorMsg('');
  };

  const handleRemoveImage = (idx: number) => {
    setImages((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const finalFriend = isCustomFriend ? customFriend.trim() : suggestedBy.trim();

    if (!title.trim()) {
      setErrorMsg('اسم غذا، رستوران یا مکان رو فراموش کردی!');
      return;
    }
    if (!locationName.trim()) {
      setErrorMsg('لطفاً بنویس کدوم محله یا محدوده است.');
      return;
    }
    if (!finalFriend) {
      setErrorMsg('بگو پیشنهاد از طرف کیه!');
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit({
        title: title.trim().slice(0, 120),
        category,
        locationName: locationName.trim().slice(0, 160),
        lat,
        lng,
        suggestedBy: finalFriend.slice(0, 60),
        isPinned,
        notes: notes.trim().slice(0, 500),
        images: images.slice(0, 4),
      });
      onOpenChange(false);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'خطا در ذخیره اطلاعات'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl p-0 overflow-hidden">
        <DialogHeader>
          <DialogTitle>
            {initialData ? 'ویرایش پاتوق' : 'یه جای جدید معرفی کن'}
          </DialogTitle>
          <DialogDescription>
            مشخصات غذا یا مکان رو بنویس و پینش رو روی نقشه بذار
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="flex flex-col flex-1 min-h-0">
          <div className="p-5 sm:p-6 space-y-6 flex-1 overflow-y-auto">
            {errorMsg && (
              <div className="p-3.5 rounded-xl bg-destructive/10 border border-destructive/30 text-destructive text-xs font-medium">
                {errorMsg}
              </div>
            )}

            {/* Category Tabs */}
            <div>
              <Label>اینجا جزو کدوم دسته‌ست؟</Label>
              <Tabs
                value={category}
                onValueChange={(val) => setCategory(val as PlaceCategory)}
              >
                <TabsList className="w-full grid grid-cols-2 h-12">
                  <TabsTrigger value="food" className="h-10">
                    <Utensils className="w-4 h-4 text-primary" />
                    <span>غذا و کافه</span>
                  </TabsTrigger>
                  <TabsTrigger value="place" className="h-10">
                    <Compass className="w-4 h-4 text-sky-600 dark:text-sky-400" />
                    <span>مکان دیدنی و گردش</span>
                  </TabsTrigger>
                </TabsList>
              </Tabs>
            </div>

            {/* Title */}
            <div>
              <Label htmlFor="place-title">اسم غذا، رستوران یا مکان *</Label>
              <Input
                id="place-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="مثلاً: پیتزا رمون، کباب رضا لقمه، آشکده آقاخان..."
                maxLength={120}
              />
            </div>

            {/* Suggested By */}
            <div>
              <Label>از طرف کیه؟ *</Label>
              <div className="flex flex-wrap items-center gap-2">
                {allFriends.map((friend) => (
                  <Button
                    key={friend}
                    type="button"
                    size="sm"
                    variant={
                      !isCustomFriend && suggestedBy === friend
                        ? 'default'
                        : 'secondary'
                    }
                    onClick={() => {
                      setIsCustomFriend(false);
                      setSuggestedBy(friend);
                    }}
                  >
                    {friend}
                  </Button>
                ))}
                <Button
                  type="button"
                  size="sm"
                  variant={isCustomFriend ? 'default' : 'outline'}
                  onClick={() => setIsCustomFriend(true)}
                >
                  + اسم جدید
                </Button>
              </div>
              {isCustomFriend && (
                <Input
                  type="text"
                  value={customFriend}
                  onChange={(e) => setCustomFriend(e.target.value)}
                  placeholder="اسمت رو بنویس..."
                  maxLength={60}
                  className="mt-3"
                />
              )}
            </div>

            {/* Location & Map Picker */}
            <div className="space-y-3">
              <div>
                <Label htmlFor="place-location">محله یا آدرسش کجاست؟ *</Label>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-muted-foreground absolute right-4 top-4 pointer-events-none" />
                  <Input
                    id="place-location"
                    type="text"
                    value={locationName}
                    onChange={(e) => handleLocationTextChange(e.target.value)}
                    placeholder="مثلاً: جنت آباد، میدان حر، ستارخان، جاده چالوس..."
                    maxLength={160}
                    className="pr-11"
                  />
                </div>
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
                  {NEIGHBORHOOD_PRESETS.slice(0, 12).map((preset) => (
                    <SwiperSlide key={preset.name} className="!w-auto">
                      <Button
                        type="button"
                        size="sm"
                        variant="secondary"
                        onClick={() => handlePresetSelect(preset.name)}
                        className="h-8 px-3 text-xs rounded-lg"
                      >
                        {preset.name}
                      </Button>
                    </SwiperSlide>
                  ))}
                </Swiper>
              </div>

              <LocationPickerMap
                lat={lat}
                lng={lng}
                isDark={isDark}
                onChange={(newLat, newLng) => {
                  setLat(newLat);
                  setLng(newLng);
                }}
              />
            </div>

            {/* Notes */}
            <div>
              <Label htmlFor="place-notes">
                توضیح یا آیتم خاصی مدنظرته؟ (اختیاری)
              </Label>
              <Textarea
                id="place-notes"
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="مثلاً: پیتزا مخصوصش عالیه یا آخر هفته بریم..."
                maxLength={500}
              />
            </div>

            {/* Optional Image Gallery */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label className="mb-0">
                  چند تا عکس بذار (اختیاری — تا {formatPersianNumber(4)} عکس)
                </Label>
                <span className="text-xs text-muted-foreground tabular-nums">
                  {formatPersianNumber(images.length)} /{' '}
                  {formatPersianNumber(4)}
                </span>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleFileUpload}
                  className="hidden"
                />
                <Button
                  type="button"
                  variant="outline"
                  disabled={uploadingImage || images.length >= 4}
                  onClick={() => fileInputRef.current?.click()}
                  className="border-dashed h-11"
                >
                  {uploadingImage ? (
                    <Loader2 className="w-4 h-4 animate-spin text-primary" />
                  ) : (
                    <ImagePlus className="w-4 h-4 text-primary" />
                  )}
                  <span>انتخاب عکس از گوشی</span>
                </Button>

                <div className="flex-1 flex items-center gap-2 min-w-0">
                  <Input
                    type="url"
                    value={imageUrlInput}
                    onChange={(e) => setImageUrlInput(e.target.value)}
                    placeholder="یا لینک عکس (https://...)"
                    className="h-11 text-xs"
                  />
                  <Button
                    type="button"
                    size="icon"
                    variant="secondary"
                    onClick={handleAddImageUrl}
                    title="افزودن لینک"
                    className="h-11 w-11"
                  >
                    <LinkIcon className="w-4 h-4" />
                  </Button>
                </div>
              </div>

              {images.length > 0 && (
                <div className="grid grid-cols-4 gap-2.5 pt-1">
                  {images.map((imgSrc, index) => (
                    <div
                      key={index}
                      className="relative aspect-square rounded-xl overflow-hidden border border-border bg-muted"
                    >
                      <img
                        src={imgSrc}
                        alt={`تصویر ${index + 1}`}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => handleRemoveImage(index)}
                        className="absolute top-1.5 left-1.5 w-7 h-7 rounded-lg bg-black/75 text-white flex items-center justify-center hover:bg-destructive transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <Separator />

            {/* Pin Switch */}
            <div className="flex items-center justify-between gap-4 py-1">
              <div className="flex items-center gap-2.5 text-xs sm:text-sm font-medium text-foreground">
                <Pin className="w-4 h-4 text-primary" />
                <span>بالای لیست پین بمونه؟</span>
              </div>
              <Switch checked={isPinned} onCheckedChange={setIsPinned} />
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="ghost"
              onClick={() => onOpenChange(false)}
            >
              بی‌خیال
            </Button>
            <Button type="submit" disabled={submitting} className="flex-1 sm:flex-initial">
              {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>
                {initialData ? 'ذخیره تغییرات' : 'اضافه کن به لیست'}
              </span>
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
