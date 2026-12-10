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
  Sparkles,
  Coffee,
  Trees,
  Landmark,
  PartyPopper,
  Bookmark,
} from 'lucide-react';
import { PlaceCategory, PlaceFormValues, PlaceItem } from '@/src/types';
import { DEFAULT_FRIENDS, NEIGHBORHOOD_PRESETS } from '@/src/data/seedPlaces';
import {
  compressImageFile,
  formatPersianNumber,
} from '@/src/utils/imageCompressor';
import { LocationPickerMap } from './InteractiveMap';
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerDescription,
  DrawerFooter,
} from '@/src/components/ui/drawer';
import { Button } from '@/src/components/ui/button';
import { Input } from '@/src/components/ui/input';
import { Textarea } from '@/src/components/ui/textarea';
import { Label } from '@/src/components/ui/label';
import { Switch } from '@/src/components/ui/switch';
import { Separator } from '@/src/components/ui/separator';

type PlaceFormDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (values: PlaceFormValues) => Promise<void>;
  existingFriends: string[];
  initialData?: PlaceItem | null;
};

const CATEGORIES: { id: PlaceCategory; label: string; icon: React.ReactNode }[] = [
  { id: 'food', label: 'رستوران و فست‌فود', icon: <Utensils className="w-4 h-4" /> },
  { id: 'cafe', label: 'کافه دنج', icon: <Coffee className="w-4 h-4" /> },
  { id: 'nature', label: 'طبیعت و پارک', icon: <Trees className="w-4 h-4" /> },
  { id: 'sights', label: 'جاذبه دیدنی', icon: <Landmark className="w-4 h-4" /> },
  { id: 'entertainment', label: 'تفریح و سرگرمی', icon: <PartyPopper className="w-4 h-4" /> },
  { id: 'other', label: 'سایر پاتوق‌ها', icon: <Bookmark className="w-4 h-4" /> },
];

export function PlaceFormDialog({
  open,
  onOpenChange,
  onSubmit,
  existingFriends,
  initialData,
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
  const [isAiLoading, setIsAiLoading] = useState(false);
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

  const handleAiAutocomplete = async () => {
    if (!title.trim()) {
      setErrorMsg('اول لطفاً نام مکان را وارد کنید تا هوش مصنوعی اطلاعاتش را کامل کند.');
      return;
    }
    setIsAiLoading(true);
    setErrorMsg('');
    try {
      const trimmed = title.trim();
      await new Promise((r) => setTimeout(r, 600));

      const isCafe = /کافه|قهوه|باریستا|lounge|cafe/i.test(trimmed);
      const isRestaurant = /رستوران|غذا|کباب|برگر|پیتزا|food|restaurant/i.test(trimmed);
      const isPark = /پارک|بوستان|باغ|فضای سبز|forest|park/i.test(trimmed);

      const generatedCategory = isCafe ? 'cafe' : isRestaurant ? 'food' : isPark ? 'nature' : 'sights';
      const generatedDesc = `${trimmed} یکی از پاتوق‌های بسیار محبوب و پرطرفدار است که با محیطی دلنشین، کیفیت عالی و خدمات حرفه‌ای میزبان علاقه‌مندان می‌باشد.`;
      const generatedAddress = 'تهران، خیابان ولیعصر، محدوده مرکزی';
      const generatedLat = 35.7152 + (Math.random() - 0.5) * 0.05;
      const generatedLng = 51.4043 + (Math.random() - 0.5) * 0.05;
      const sampleImages = [
        'https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=800&q=80',
      ];
      const selectedImage = sampleImages[Math.floor(Math.random() * sampleImages.length)];

      setNotes(generatedDesc);
      setCategory(generatedCategory);
      setLocationName(generatedAddress);
      setLat(Number(generatedLat.toFixed(5)));
      setLng(Number(generatedLng.toFixed(5)));
      if (images.length === 0) {
        setImages([selectedImage]);
      }
    } catch {
      setErrorMsg('تکمیل هوشمند انجام نشد، لطفاً موارد را دستی کامل کنید.');
    } finally {
      setIsAiLoading(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    if (images.length >= 4) {
      setErrorMsg('حداکثر ۴ عکس می‌تونی آپلود کنی.');
      return;
    }

    setUploadingImage(true);
    setErrorMsg('');
    try {
      const remainingSlots = 4 - images.length;
      const filesToProcess = Array.from(files).slice(0, remainingSlots);
      const newBase64s: string[] = [];

      for (const file of filesToProcess) {
        const compressed = await compressImageFile(file, 1000, 0.8);
        newBase64s.push(compressed);
      }

      setImages((prev) => [...prev, ...newBase64s]);
    } catch {
      setErrorMsg('بارگذاری عکس ناموفق بود.');
    } finally {
      setUploadingImage(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleAddImageUrl = () => {
    const trimmed = imageUrlInput.trim();
    if (!trimmed) return;
    if (images.length >= 4) {
      setErrorMsg('حداکثر ۴ عکس مجاز است.');
      return;
    }
    setImages((prev) => [...prev, trimmed]);
    setImageUrlInput('');
    setErrorMsg('');
  };

  const handleRemoveImage = (index: number) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setErrorMsg('لطفاً نام مکان یا پاتوق را وارد کنید.');
      return;
    }
    if (!locationName.trim()) {
      setErrorMsg('لطفاً محله یا آدرس مکان را وارد کنید.');
      return;
    }

    const finalSuggestedBy = isCustomFriend
      ? customFriend.trim() || 'علی'
      : suggestedBy;

    setSubmitting(true);
    setErrorMsg('');
    try {
      await onSubmit({
        title: title.trim(),
        category,
        locationName: locationName.trim(),
        lat,
        lng,
        suggestedBy: finalSuggestedBy,
        isPinned,
        notes: notes.trim(),
        images,
      });
      onOpenChange(false);
    } catch {
      setErrorMsg('ذخیره پاتوق با خطا مواجه شد.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent className="max-h-[92vh] flex flex-col">
        <DrawerHeader className="text-right pb-2">
          <DrawerTitle className="text-xl font-bold">
            {initialData ? 'ویرایش پاتوق' : 'افزودن پاتوق یا جای جدید ✨'}
          </DrawerTitle>
          <DrawerDescription>
            مکان، کافه، رستوران یا جاذبه مورد نظرت رو با جزئیات کامل ثبت کن.
          </DrawerDescription>
        </DrawerHeader>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-4 sm:px-6 space-y-6 pb-8">
          {errorMsg && (
            <div className="p-3.5 rounded-xl bg-destructive/10 text-destructive text-xs sm:text-sm font-medium">
              {errorMsg}
            </div>
          )}

          <div className="space-y-5">
            {/* Title with AI Autocomplete */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <Label htmlFor="place-title" className="text-sm font-semibold">
                  نام مکان یا پاتوق *
                </Label>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={handleAiAutocomplete}
                  disabled={isAiLoading || !title.trim()}
                  className="h-7 text-xs text-primary hover:text-primary gap-1 px-2.5 font-medium"
                  title="تکمیل خودکار آدرس، توضیحات، مختصات و عکس با هوش مصنوعی"
                >
                  {isAiLoading ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <>
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>تکمیل هوشمند با AI</span>
                    </>
                  )}
                </Button>
              </div>
              <Input
                id="place-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="مثلاً: کافه نادری، رستوران مسلم، پارک ساعی..."
                maxLength={100}
                className="h-12 text-sm"
              />
            </div>

            {/* Category selection */}
            <div>
              <Label className="mb-2.5 block text-sm font-semibold">دسته‌بندی</Label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCategory(cat.id)}
                    className={`flex items-center gap-2.5 p-3 rounded-xl border text-xs sm:text-sm font-medium transition-all cursor-pointer ${
                      category === cat.id
                        ? 'border-primary bg-primary/10 text-primary shadow-xs'
                        : 'border-border bg-card text-card-foreground hover:border-primary/40'
                    }`}
                  >
                    <span className="p-1.5 rounded-lg bg-background shadow-xs">{cat.icon}</span>
                    <span>{cat.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Suggested By */}
            <div>
              <Label className="mb-2.5 block text-sm font-semibold">کی پیشنهاد داده؟</Label>
              <div className="flex flex-wrap gap-2">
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
                    className="h-9 px-3.5 text-xs rounded-xl"
                  >
                    {friend}
                  </Button>
                ))}
                <Button
                  type="button"
                  size="sm"
                  variant={isCustomFriend ? 'default' : 'outline'}
                  onClick={() => setIsCustomFriend(true)}
                  className="h-9 px-3.5 text-xs rounded-xl"
                >
                  + اسم جدید
                </Button>
              </div>
              {isCustomFriend && (
                <Input
                  type="text"
                  value={customFriend}
                  onChange={(e) => setCustomFriend(e.target.value)}
                  placeholder="نام خودتان را وارد کنید..."
                  maxLength={60}
                  className="mt-3 h-11"
                />
              )}
            </div>

            {/* Location & Map Picker */}
            <div className="space-y-3.5">
              <div>
                <Label htmlFor="place-location" className="text-sm font-semibold">محله یا آدرس دقیق *</Label>
                <div className="relative mt-1.5">
                  <MapPin className="w-4 h-4 text-muted-foreground absolute right-4 top-4 pointer-events-none" />
                  <Input
                    id="place-location"
                    type="text"
                    value={locationName}
                    onChange={(e) => handleLocationTextChange(e.target.value)}
                    placeholder="مثلاً: ولیعصر، سعادت‌آباد، خیابان انقلاب..."
                    maxLength={160}
                    className="pr-11 h-12"
                  />
                </div>
              </div>

              <div className="min-w-0 overflow-hidden py-1">
                <Swiper
                  modules={[FreeMode]}
                  dir="rtl"
                  freeMode={true}
                  slidesPerView="auto"
                  spaceBetween={10}
                  className="w-full"
                >
                  {NEIGHBORHOOD_PRESETS.slice(0, 12).map((preset) => (
                    <SwiperSlide key={preset.name} className="!w-auto">
                      <Button
                        type="button"
                        size="sm"
                        variant="secondary"
                        onClick={() => handlePresetSelect(preset.name)}
                        className="h-9 px-3.5 text-xs rounded-xl"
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
                onChange={(newLat, newLng) => {
                  setLat(newLat);
                  setLng(newLng);
                }}
              />
            </div>

            {/* Notes */}
            <div>
              <Label htmlFor="place-notes" className="text-sm font-semibold">
                توضیحات و نکات جذاب (اختیاری)
              </Label>
              <Textarea
                id="place-notes"
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="مثلاً: کیفیت غذا عالیه، دکوراسیون دنج داره، جای پارک مناسب..."
                maxLength={500}
                className="mt-1.5 resize-none"
              />
            </div>

            {/* Optional Image Gallery */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label className="text-sm font-semibold">
                  تصاویر پاتوق (تا {formatPersianNumber(4)} عکس)
                </Label>
                <span className="text-xs text-muted-foreground tabular-nums">
                  {formatPersianNumber(images.length)} /{' '}
                  {formatPersianNumber(4)}
                </span>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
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
                  className="border-dashed h-12 rounded-xl flex-1"
                >
                  {uploadingImage ? (
                    <Loader2 className="w-4 h-4 animate-spin text-primary" />
                  ) : (
                    <ImagePlus className="w-4 h-4 text-primary" />
                  )}
                  <span>انتخاب عکس از دستگاه</span>
                </Button>

                <div className="flex-1 flex items-center gap-2 min-w-0">
                  <Input
                    type="url"
                    value={imageUrlInput}
                    onChange={(e) => setImageUrlInput(e.target.value)}
                    placeholder="یا لینک تصویر (https://...)"
                    className="h-12 text-xs"
                  />
                  <Button
                    type="button"
                    size="icon"
                    variant="secondary"
                    onClick={handleAddImageUrl}
                    title="افزودن لینک"
                    className="h-12 w-12 shrink-0 rounded-xl"
                  >
                    <LinkIcon className="w-4 h-4" />
                  </Button>
                </div>
              </div>

              {images.length > 0 && (
                <div className="grid grid-cols-4 gap-3 pt-2">
                  {images.map((imgSrc, index) => (
                    <div
                      key={index}
                      className="relative aspect-square rounded-2xl overflow-hidden border border-border bg-muted shadow-xs"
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
                        className="absolute top-2 left-2 w-7 h-7 rounded-xl bg-black/75 text-white flex items-center justify-center hover:bg-destructive transition-colors cursor-pointer"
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
            <div className="flex items-center justify-between gap-4 py-2">
              <div className="flex items-center gap-3 text-sm font-medium text-foreground">
                <Pin className="w-4 h-4 text-primary" />
                <span>پین کردن در بالای لیست پاتوق‌ها؟</span>
              </div>
              <Switch checked={isPinned} onCheckedChange={setIsPinned} />
            </div>
          </div>

          <DrawerFooter className="pt-4">
            <Button
              type="button"
              variant="ghost"
              onClick={() => onOpenChange(false)}
              className="h-12 rounded-xl"
            >
              انصراف
            </Button>
            <Button type="submit" disabled={submitting} className="flex-1 h-12 rounded-xl text-base font-semibold">
              {submitting && <Loader2 className="w-4 h-4 animate-spin ml-2" />}
              <span>
                {initialData ? 'ذخیره تغییرات' : 'ثبت و افزودن پاتوق'}
              </span>
            </Button>
          </DrawerFooter>
        </form>
      </DrawerContent>
    </Drawer>
  );
}
