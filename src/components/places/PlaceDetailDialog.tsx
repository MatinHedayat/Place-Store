import React, { useState, useRef, useEffect } from 'react';
import confetti from 'canvas-confetti';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Pagination } from 'swiper/modules';
import {
  Star,
  CheckCircle2,
  MapPin,
  Navigation,
  ExternalLink,
  Pin,
  ImagePlus,
  Trash2,
  MessageSquarePlus,
  Loader2,
  Sparkles,
  Pencil,
} from 'lucide-react';
import { PlaceItem, FriendRating } from '@/src/types';
import { DEFAULT_FRIENDS } from '@/src/data/seedPlaces';
import {
  compressImageFile,
  formatPersianNumber,
  getNavigationLinks,
} from '@/src/utils/imageCompressor';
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
import { Label } from '@/src/components/ui/label';
import { Separator } from '@/src/components/ui/separator';

type PlaceDetailDialogProps = {
  place: PlaceItem | null;
  onClose: () => void;
  onEditPlace: (place: PlaceItem) => void;
  onToggleVisited: (place: PlaceItem) => Promise<void>;
  onTogglePin: (place: PlaceItem) => Promise<void>;
  onSubmitRating: (
    place: PlaceItem,
    userName: string,
    score: number,
    comment: string
  ) => Promise<void>;
  onAddImage: (place: PlaceItem, imageDataUrl: string) => Promise<void>;
  onRemoveImage: (place: PlaceItem, index: number) => Promise<void>;
  onDeletePlace: (place: PlaceItem) => Promise<void>;
  existingFriends: string[];
};

export function PlaceDetailDialog({
  place: placeProp,
  onClose,
  onEditPlace,
  onToggleVisited,
  onTogglePin,
  onSubmitRating,
  onAddImage,
  onRemoveImage,
  onDeletePlace,
  existingFriends,
}: PlaceDetailDialogProps) {
  const lastPlaceRef = useRef<PlaceItem | null>(null);
  if (placeProp) {
    lastPlaceRef.current = placeProp;
  }
  const place = placeProp ?? lastPlaceRef.current;
  const [selectedUser, setSelectedUser] = useState('علی');
  const [isCustomUser, setIsCustomUser] = useState(false);
  const [customUser, setCustomUser] = useState('');
  const [score, setScore] = useState<number>(5);
  const [hoverScore, setHoverScore] = useState<number | null>(null);
  const [comment, setComment] = useState('');
  const [submittingVote, setSubmittingVote] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setConfirmDelete(false);
    setErrorMsg('');
    if (place) {
      const existingVote = place.ratings.find((r) => r.userName === selectedUser);
      if (existingVote) {
        setScore(existingVote.score);
        setComment(existingVote.comment || '');
      } else {
        setScore(5);
        setComment('');
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [placeProp?.id]);

  if (!place) return null;

  const allFriends = Array.from(
    new Set(
      [...DEFAULT_FRIENDS, ...existingFriends].filter(
        (f) => f && f !== 'گروه دوستان'
      )
    )
  );

  const navLinks = getNavigationLinks(
    place.lat,
    place.lng,
    place.title,
    place.locationName
  );

  const handleVisitedClick = async () => {
    if (!place.isVisited) {
      try {
        confetti({
          particleCount: 55,
          spread: 60,
          origin: { y: 0.7 },
        });
      } catch {
        // Ignore confetti error
      }
    }
    await onToggleVisited(place);
  };

  const handleVoteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    const voterName = isCustomUser ? customUser.trim() : selectedUser.trim();
    if (!voterName) {
      setErrorMsg('اول اسمت رو انتخاب کن یا بنویس.');
      return;
    }

    setSubmittingVote(true);
    try {
      await onSubmitRating(
        place,
        voterName.slice(0, 50),
        score,
        comment.trim().slice(0, 300)
      );
      setComment('');
      if (isCustomUser) {
        setSelectedUser(voterName.slice(0, 50));
        setIsCustomUser(false);
        setCustomUser('');
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'خطا در ثبت امتیاز');
    } finally {
      setSubmittingVote(false);
    }
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (place.images.length >= 4) {
      setErrorMsg('حداکثر ۴ تا عکس می‌تونی اضافه کنی.');
      return;
    }
    setUploadingPhoto(true);
    setErrorMsg('');
    try {
      const compressed = await compressImageFile(file);
      await onAddImage(place, compressed);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'مشکل در آپلود عکس');
    } finally {
      setUploadingPhoto(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleSelectVoterChip = (friend: string) => {
    setIsCustomUser(false);
    setSelectedUser(friend);
    const existingVote = place.ratings.find((r) => r.userName === friend);
    if (existingVote) {
      setScore(existingVote.score);
      setComment(existingVote.comment || '');
    } else {
      setScore(5);
      setComment('');
    }
  };

  return (
    <Drawer open={Boolean(placeProp)} onOpenChange={(open) => !open && onClose()}>
      <DrawerContent className="max-w-2xl p-0 overflow-hidden">
        <DrawerHeader className="pr-5 sm:pr-6 pl-14">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground truncate">
              <span>
                {place.category === 'food' ? 'غذا و کافه' : 'دیدنی'}
              </span>
              <span aria-hidden="true">·</span>
              <span>پیشنهاد {place.suggestedBy}</span>
              {place.isPinned && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-primary font-semibold">پین‌شده</span>
                </>
              )}
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <Button
                type="button"
                size="icon-sm"
                variant={place.isPinned ? 'secondary' : 'ghost'}
                onClick={() => onTogglePin(place)}
                title={place.isPinned ? 'برداشتن پین' : 'پین کردن در بالا'}
                className={place.isPinned ? 'text-primary' : ''}
              >
                <Pin className="w-4 h-4" />
              </Button>
              <Button
                type="button"
                size="icon-sm"
                variant="ghost"
                onClick={() => {
                  onClose();
                  onEditPlace(place);
                }}
                title="ویرایش"
              >
                <Pencil className="w-4 h-4" />
              </Button>
            </div>
          </div>

          <DrawerTitle className="text-lg sm:text-xl mt-1">
            {place.title}
          </DrawerTitle>
          <DrawerDescription className="flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-primary shrink-0" />
            <span>{place.locationName}</span>
          </DrawerDescription>
        </DrawerHeader>

        <div className="p-5 sm:p-6 space-y-6 flex-1 overflow-y-auto">
          {errorMsg && (
            <div className="p-3.5 rounded-xl bg-destructive/10 border border-destructive/30 text-destructive text-xs font-medium">
              {errorMsg}
            </div>
          )}

          {/* Visited Status & Navigation Actions */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <Button
              type="button"
              variant={place.isVisited ? 'success' : 'secondary'}
              onClick={handleVisitedClick}
              className="w-full sm:w-auto"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>
                {place.isVisited
                  ? 'رفتیم و امتحانش کردیم ✓'
                  : 'تیک «رفتیم و امتحان کردیم»'}
              </span>
            </Button>

            <div className="grid grid-cols-3 sm:flex items-center gap-2">
              <a
                href={navLinks.neshan}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-border bg-card px-3 text-xs font-semibold text-foreground hover:bg-secondary transition-colors"
              >
                <Navigation className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                <span>نشان</span>
              </a>
              <a
                href={navLinks.balad}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-border bg-card px-3 text-xs font-semibold text-foreground hover:bg-secondary transition-colors"
              >
                <MapPin className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                <span>بلد</span>
              </a>
              <a
                href={navLinks.googleSearch}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-border bg-card px-3 text-xs font-semibold text-foreground hover:bg-secondary transition-colors"
              >
                <ExternalLink className="w-3.5 h-3.5 text-primary" />
                <span>گوگل‌مپ</span>
              </a>
            </div>
          </div>

          {place.notes && (
            <div className="rounded-xl border border-border bg-muted/60 p-4 text-xs sm:text-sm leading-relaxed text-foreground/90">
              {place.notes}
            </div>
          )}

          <Separator />

          {/* Swipeable Photo Gallery with Swiper */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-foreground">
                گالری عکس‌ها ({formatPersianNumber(place.images.length)} از{' '}
                {formatPersianNumber(4)})
              </h3>
              {place.images.length < 4 && (
                <>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoUpload}
                    className="hidden"
                  />
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    disabled={uploadingPhoto}
                    onClick={() => fileInputRef.current?.click()}
                    className="text-primary hover:text-primary"
                  >
                    {uploadingPhoto ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <ImagePlus className="w-3.5 h-3.5" />
                    )}
                    <span>+ اضافه کردن عکس</span>
                  </Button>
                </>
              )}
            </div>

            {place.images.length > 0 ? (
              <Swiper
                modules={[Pagination]}
                dir="rtl"
                spaceBetween={12}
                slidesPerView={1}
                pagination={{ clickable: true }}
                className="w-full rounded-2xl overflow-hidden border border-border bg-muted"
              >
                {place.images.map((img, idx) => (
                  <SwiperSlide key={idx}>
                    <div className="relative aspect-16/9 w-full">
                      <img
                        src={img}
                        alt={`${place.title} - ${idx + 1}`}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                      <Button
                        type="button"
                        size="sm"
                        variant="destructive"
                        onClick={() => onRemoveImage(place, idx)}
                        className="absolute top-3 left-3 h-8.5 px-3 text-xs"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>حذف</span>
                      </Button>
                    </div>
                  </SwiperSlide>
                ))}
              </Swiper>
            ) : (
              <div className="p-4 rounded-xl border border-dashed border-border flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
                <span>هنوز عکسی برای این پاتوق نذاشتیم.</span>
                <Button
                  type="button"
                  size="sm"
                  variant="link"
                  onClick={() => fileInputRef.current?.click()}
                  className="h-auto p-0"
                >
                  اولین عکس رو بذار
                </Button>
              </div>
            )}
          </div>

          <Separator />

          {/* Group Rating & Poll Section */}
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold text-foreground flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-amber-500" />
                  <span>بچه‌ها چه امتیازی دادن؟</span>
                </h3>
                <p className="text-xs text-muted-foreground mt-1">
                  اسمت رو انتخاب کن و از ۱ تا ۵ ستاره بهش امتیاز بده
                </p>
              </div>

              {place.ratingsCount > 0 && (
                <div className="text-left shrink-0">
                  <div className="flex items-center gap-1 text-lg font-extrabold text-amber-600 dark:text-amber-400 tabular-nums">
                    <Star className="w-5 h-5 fill-amber-400 text-amber-400" />
                    <span>
                      {formatPersianNumber(place.averageRating.toFixed(1))}
                    </span>
                    <span className="text-xs text-muted-foreground font-normal">
                      / ۵
                    </span>
                  </div>
                  <div className="text-[11px] text-muted-foreground tabular-nums">
                    از {formatPersianNumber(place.ratingsCount)} رای
                  </div>
                </div>
              )}
            </div>

            <form
              onSubmit={handleVoteSubmit}
              className="p-4 sm:p-5 rounded-2xl bg-muted/50 border border-border space-y-5"
            >
              <div>
                <Label>اسمت چیه؟</Label>
                <div className="flex flex-wrap items-center gap-2">
                  {allFriends.map((friend) => (
                    <Button
                      key={friend}
                      type="button"
                      size="sm"
                      variant={
                        !isCustomUser && selectedUser === friend
                          ? 'default'
                          : 'outline'
                      }
                      onClick={() => handleSelectVoterChip(friend)}
                      className="h-9 px-3.5 rounded-lg"
                    >
                      {friend}
                    </Button>
                  ))}
                  <Button
                    type="button"
                    size="sm"
                    variant={isCustomUser ? 'default' : 'outline'}
                    onClick={() => setIsCustomUser(true)}
                    className="h-9 px-3.5 rounded-lg"
                  >
                    + اسم جدید
                  </Button>
                </div>
                {isCustomUser && (
                  <Input
                    type="text"
                    value={customUser}
                    onChange={(e) => setCustomUser(e.target.value)}
                    placeholder="اسمت رو بنویس..."
                    maxLength={50}
                    className="mt-3"
                  />
                )}
              </div>

              {/* Star Selector */}
              <div>
                <Label>چند ستاره بهش میدی؟</Label>
                <div className="flex items-center gap-1.5">
                  {[1, 2, 3, 4, 5].map((starVal) => {
                    const active = (hoverScore ?? score) >= starVal;
                    return (
                      <button
                        key={starVal}
                        type="button"
                        onMouseEnter={() => setHoverScore(starVal)}
                        onMouseLeave={() => setHoverScore(null)}
                        onClick={() => setScore(starVal)}
                        className="p-1.5 transition-transform hover:scale-110 cursor-pointer"
                      >
                        <Star
                          className={`w-7 h-7 ${
                            active
                              ? 'fill-amber-400 text-amber-400'
                              : 'text-muted-foreground/30'
                          }`}
                        />
                      </button>
                    );
                  })}
                  <span className="mr-2 text-xs sm:text-sm font-bold text-amber-600 dark:text-amber-400 tabular-nums">
                    {formatPersianNumber(hoverScore ?? score)} از ۵
                  </span>
                </div>
              </div>

              {/* Comment & Submit */}
              <div className="space-y-3">
                <Label htmlFor="rating-comment">نظرت چیه؟ (اختیاری)</Label>
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                  <Input
                    id="rating-comment"
                    type="text"
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="درباره طعم، قیمت یا جاش چی فکر می‌کنی؟"
                    maxLength={300}
                    className="flex-1"
                  />
                  <Button type="submit" disabled={submittingVote}>
                    {submittingVote ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <MessageSquarePlus className="w-4 h-4" />
                    )}
                    <span>ثبت امتیاز</span>
                  </Button>
                </div>
              </div>
            </form>

            {place.ratings.length > 0 ? (
              <div className="space-y-2.5">
                {place.ratings.map((r: FriendRating, idx: number) => (
                  <div
                    key={`${r.userName}-${idx}`}
                    className="flex items-start justify-between gap-3 p-3.5 rounded-xl bg-card border border-border"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-xs sm:text-sm font-bold text-foreground">
                          {r.userName}
                        </span>
                        <div className="flex items-center gap-0.5">
                          {Array.from({ length: 5 }).map((_, sIdx) => (
                            <Star
                              key={sIdx}
                              className={`w-3.5 h-3.5 ${
                                sIdx < r.score
                                  ? 'fill-amber-400 text-amber-400'
                                  : 'text-muted-foreground/25'
                              }`}
                            />
                          ))}
                        </div>
                      </div>
                      {r.comment && (
                        <p className="text-xs text-muted-foreground mt-1.5 leading-relaxed break-words">
                          {r.comment}
                        </p>
                      )}
                    </div>
                    <span className="text-xs font-bold text-amber-600 dark:text-amber-400 tabular-nums shrink-0">
                      {formatPersianNumber(r.score)} ★
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-muted-foreground text-center py-2">
                هنوز کسی امتیاز نداده؛ اولین نفر خودت باش!
              </p>
            )}
          </div>
        </div>

        <DrawerFooter className="justify-between">
          {!confirmDelete ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setConfirmDelete(true)}
              className="text-muted-foreground hover:text-destructive"
            >
              <Trash2 className="w-4 h-4" />
              <span>حذف از لیست</span>
            </Button>
          ) : (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs text-destructive font-semibold">
                مطمئنی حذف بشه؟
              </span>
              <Button
                type="button"
                size="sm"
                variant="destructive"
                onClick={async () => {
                  await onDeletePlace(place);
                  onClose();
                }}
              >
                آره، حذفش کن
              </Button>
              <Button
                type="button"
                size="sm"
                variant="secondary"
                onClick={() => setConfirmDelete(false)}
              >
                نه، بمونه
              </Button>
            </div>
          )}

          <Button type="button" variant="secondary" onClick={onClose}>
            بستن
          </Button>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}
