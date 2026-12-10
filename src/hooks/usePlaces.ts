import { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import {
  collection,
  query,
  where,
  onSnapshot,
  doc,
  setDoc,
  updateDoc,
  deleteDoc,
  writeBatch,
} from 'firebase/firestore';
import { toast } from 'sonner';
import { db, handleFirestoreError, OperationType } from '@/src/firebase';
import { PlaceItem, PlaceFormValues, FriendRating } from '@/src/types';
import { INITIAL_SEED_PLACES, DEFAULT_FRIENDS } from '@/src/data/seedPlaces';

export function usePlaces() {
  const [places, setPlaces] = useState<PlaceItem[]>(INITIAL_SEED_PLACES);
  const [loading, setLoading] = useState<boolean>(true);
  const hasSeededRef = useRef<boolean>(false);

  useEffect(() => {
    const q = query(
      collection(db, 'places'),
      where('groupKey', '==', 'friends-default')
    );

    const unsubscribe = onSnapshot(
      q,
      async (snapshot) => {
        if (snapshot.empty && !hasSeededRef.current) {
          hasSeededRef.current = true;
          try {
            const batch = writeBatch(db);
            for (const item of INITIAL_SEED_PLACES) {
              const ref = doc(db, 'places', item.id);
              const payload: Record<string, unknown> = {
                title: item.title,
                category: item.category,
                locationName: item.locationName,
                lat: item.lat,
                lng: item.lng,
                suggestedBy: item.suggestedBy,
                isVisited: item.isVisited,
                isPinned: item.isPinned,
                images: item.images,
                ratings: item.ratings,
                averageRating: item.averageRating,
                ratingsCount: item.ratingsCount,
                groupKey: 'friends-default',
                createdAt: item.createdAt,
                updatedAt: item.updatedAt,
              };
              if (item.notes) payload.notes = item.notes;
              if (item.visitedDate) payload.visitedDate = item.visitedDate;
              batch.set(ref, payload);
            }
            await batch.commit();
          } catch (err) {
            console.warn('Initial seed fallback active:', err);
          }
          setLoading(false);
          return;
        }

        hasSeededRef.current = true;
        const fetched: PlaceItem[] = snapshot.docs.map((docSnap) => {
          const data = docSnap.data();
          return {
            id: docSnap.id,
            title: String(data.title || ''),
            category: [
              'food',
              'cafe',
              'nature',
              'sights',
              'entertainment',
              'other',
              'place',
            ].includes(data.category)
              ? data.category
              : 'food',
            locationName: String(data.locationName || ''),
            lat:
              typeof data.lat === 'number' && Number.isFinite(data.lat)
                ? data.lat
                : 35.7219,
            lng:
              typeof data.lng === 'number' && Number.isFinite(data.lng)
                ? data.lng
                : 51.389,
            suggestedBy: String(data.suggestedBy || 'گروه دوستان'),
            isVisited: Boolean(data.isVisited),
            visitedDate: data.visitedDate ? String(data.visitedDate) : undefined,
            isPinned: Boolean(data.isPinned),
            notes: data.notes ? String(data.notes) : undefined,
            images: Array.isArray(data.images) ? data.images : [],
            ratings: Array.isArray(data.ratings) ? data.ratings : [],
            averageRating:
              typeof data.averageRating === 'number' &&
              Number.isFinite(data.averageRating)
                ? data.averageRating
                : 0,
            ratingsCount:
              typeof data.ratingsCount === 'number' &&
              Number.isFinite(data.ratingsCount)
                ? data.ratingsCount
                : 0,
            groupKey: String(data.groupKey || 'friends-default'),
            createdAt:
              typeof data.createdAt === 'number' &&
              Number.isFinite(data.createdAt)
                ? data.createdAt
                : Date.now(),
            updatedAt:
              typeof data.updatedAt === 'number' &&
              Number.isFinite(data.updatedAt)
                ? data.updatedAt
                : Date.now(),
          };
        });

        if (fetched.length > 0) {
          setPlaces(fetched);
        }
        setLoading(false);
      },
      (error) => {
        setLoading(false);
        handleFirestoreError(error, OperationType.LIST, 'places');
      }
    );

    return () => unsubscribe();
  }, []);

  const existingFriends = useMemo(() => {
    const names = new Set<string>(DEFAULT_FRIENDS);
    places.forEach((p) => {
      if (p.suggestedBy && p.suggestedBy !== 'گروه دوستان') {
        names.add(p.suggestedBy);
      }
      p.ratings.forEach((r) => {
        if (r.userName) names.add(r.userName);
      });
    });
    return Array.from(names);
  }, [places]);

  const stats = useMemo(() => {
    const total = places.length;
    const visited = places.filter((p) => p.isVisited).length;
    const foodCount = places.filter((p) => p.category === 'food').length;
    const placeCount = places.filter((p) => p.category === 'place').length;
    const totalRatings = places.reduce((acc, p) => acc + p.ratingsCount, 0);
    return {
      total,
      visited,
      pending: total - visited,
      foodCount,
      placeCount,
      totalRatings,
    };
  }, [places]);

  const addPlace = useCallback(async (values: PlaceFormValues) => {
    const id = `place-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const now = Date.now();
    const docRef = doc(db, 'places', id);

    const payload: Record<string, unknown> = {
      title: values.title,
      category: values.category,
      locationName: values.locationName,
      lat: values.lat,
      lng: values.lng,
      suggestedBy: values.suggestedBy,
      isVisited: false,
      isPinned: values.isPinned,
      images: values.images.slice(0, 4),
      ratings: [],
      averageRating: 0,
      ratingsCount: 0,
      groupKey: 'friends-default',
      createdAt: now,
      updatedAt: now,
    };

    if (values.notes) {
      payload.notes = values.notes;
    }

    try {
      await setDoc(docRef, payload);
      toast.success(`«${values.title}» به لیست گروه اضافه شد`);
    } catch (error) {
      toast.error('خطا در ذخیره پیشنهاد جدید');
      handleFirestoreError(error, OperationType.CREATE, `places/${id}`);
    }
  }, []);

  const updatePlace = useCallback(async (placeId: string, values: PlaceFormValues) => {
    const docRef = doc(db, 'places', placeId);
    const payload: Record<string, unknown> = {
      title: values.title,
      category: values.category,
      locationName: values.locationName,
      lat: values.lat,
      lng: values.lng,
      suggestedBy: values.suggestedBy,
      isPinned: values.isPinned,
      notes: values.notes || '',
      images: values.images.slice(0, 4),
      updatedAt: Date.now(),
    };

    try {
      await updateDoc(docRef, payload);
      toast.success(`تغییرات «${values.title}» ذخیره شد`);
    } catch (error) {
      toast.error('خطا در ویرایش اطلاعات');
      handleFirestoreError(error, OperationType.UPDATE, `places/${placeId}`);
    }
  }, []);

  const toggleVisited = useCallback(async (place: PlaceItem) => {
    const docRef = doc(db, 'places', place.id);
    const nextVisited = !place.isVisited;
    const now = Date.now();

    try {
      await updateDoc(docRef, {
        isVisited: nextVisited,
        visitedDate: nextVisited
          ? new Date().toLocaleDateString('fa-IR')
          : '',
        updatedAt: now,
      });
      toast.success(
        nextVisited
          ? `ایول! تیک «${place.title}» خورد که رفتین`
          : `تیک «${place.title}» برداشته شد`
      );
    } catch (error) {
      toast.error('خطا در تغییر وضعیت');
      handleFirestoreError(error, OperationType.UPDATE, `places/${place.id}`);
    }
  }, []);

  const togglePin = useCallback(async (place: PlaceItem) => {
    const docRef = doc(db, 'places', place.id);
    const nextPinned = !place.isPinned;
    try {
      await updateDoc(docRef, {
        isPinned: nextPinned,
        updatedAt: Date.now(),
      });
      toast.success(
        nextPinned ? `«${place.title}» بالای لیست پین شد` : `پین «${place.title}» برداشته شد`
      );
    } catch (error) {
      toast.error('خطا در تغییر وضعیت پین');
      handleFirestoreError(error, OperationType.UPDATE, `places/${place.id}`);
    }
  }, []);

  const submitRating = useCallback(
    async (
      place: PlaceItem,
      userName: string,
      score: number,
      comment: string
    ) => {
      const docRef = doc(db, 'places', place.id);
      const now = Date.now();
      const existingList = [...place.ratings];
      const existingIdx = existingList.findIndex(
        (r) => r.userName.trim() === userName.trim()
      );

      const newRatingObj: FriendRating = {
        userName: userName.trim(),
        score,
        ...(comment ? { comment } : {}),
        createdAt: now,
      };

      if (existingIdx >= 0) {
        existingList[existingIdx] = newRatingObj;
      } else {
        existingList.push(newRatingObj);
      }

      const boundedRatings = existingList.slice(0, 30);
      const sum = boundedRatings.reduce((acc, r) => acc + r.score, 0);
      const avg =
        boundedRatings.length > 0
          ? Number((sum / boundedRatings.length).toFixed(2))
          : 0;

      try {
        await updateDoc(docRef, {
          ratings: boundedRatings,
          averageRating: avg,
          ratingsCount: boundedRatings.length,
          updatedAt: now,
        });
        toast.success(`دمت گرم! امتیاز ${userName} ثبت شد`);
      } catch (error) {
        toast.error('خطا در ثبت امتیاز');
        handleFirestoreError(error, OperationType.UPDATE, `places/${place.id}`);
      }
    },
    []
  );

  const addImage = useCallback(async (place: PlaceItem, imageDataUrl: string) => {
    if (place.images.length >= 4) return;
    const docRef = doc(db, 'places', place.id);
    const nextImages = [...place.images, imageDataUrl].slice(0, 4);
    try {
      await updateDoc(docRef, {
        images: nextImages,
        updatedAt: Date.now(),
      });
      toast.success('تصویر جدید به گالری اضافه شد');
    } catch (error) {
      toast.error('خطا در آپلود تصویر');
      handleFirestoreError(error, OperationType.UPDATE, `places/${place.id}`);
    }
  }, []);

  const removeImage = useCallback(async (place: PlaceItem, index: number) => {
    const docRef = doc(db, 'places', place.id);
    const nextImages = place.images.filter((_, idx) => idx !== index);
    try {
      await updateDoc(docRef, {
        images: nextImages,
        updatedAt: Date.now(),
      });
      toast.success('تصویر حذف شد');
    } catch (error) {
      toast.error('خطا در حذف تصویر');
      handleFirestoreError(error, OperationType.UPDATE, `places/${place.id}`);
    }
  }, []);

  const deletePlace = useCallback(async (place: PlaceItem) => {
    const docRef = doc(db, 'places', place.id);
    try {
      await deleteDoc(docRef);
      toast.success(`«${place.title}» از لیست حذف شد`);
    } catch (error) {
      toast.error('خطا در حذف آیتم');
      handleFirestoreError(error, OperationType.DELETE, `places/${place.id}`);
    }
  }, []);

  const restoreSeed = useCallback(async () => {
    const batch = writeBatch(db);
    let addedCount = 0;
    for (const item of INITIAL_SEED_PLACES) {
      const exists = places.some((p) => p.id === item.id);
      if (!exists) {
        addedCount += 1;
        const ref = doc(db, 'places', item.id);
        const payload: Record<string, unknown> = {
          title: item.title,
          category: item.category,
          locationName: item.locationName,
          lat: item.lat,
          lng: item.lng,
          suggestedBy: item.suggestedBy,
          isVisited: item.isVisited,
          isPinned: item.isPinned,
          images: item.images,
          ratings: item.ratings,
          averageRating: item.averageRating,
          ratingsCount: item.ratingsCount,
          groupKey: 'friends-default',
          createdAt: item.createdAt,
          updatedAt: Date.now(),
        };
        if (item.notes) payload.notes = item.notes;
        batch.set(ref, payload);
      }
    }
    if (addedCount > 0) {
      await batch.commit();
      toast.success(`${addedCount} آیتم اولیه به لیست اضافه شد`);
    } else {
      toast.success('همه ۲۱ آیتم اولیه هم‌اکنون در دیتابیس موجود هستند');
    }
  }, [places]);

  const importJson = useCallback(async (importedItems: PlaceItem[]) => {
    const batch = writeBatch(db);
    for (const item of importedItems.slice(0, 60)) {
      const safeId =
        item.id && /^[a-zA-Z0-9_-]+$/.test(item.id)
          ? item.id
          : `imp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const ref = doc(db, 'places', safeId);
      const payload: Record<string, unknown> = {
        title: String(item.title || 'بدون نام').slice(0, 120),
        category: item.category === 'place' ? 'place' : 'food',
        locationName: String(item.locationName || 'تهران').slice(0, 160),
        lat:
          typeof item.lat === 'number' && Number.isFinite(item.lat)
            ? item.lat
            : 35.7219,
        lng:
          typeof item.lng === 'number' && Number.isFinite(item.lng)
            ? item.lng
            : 51.389,
        suggestedBy: String(item.suggestedBy || 'گروه دوستان').slice(0, 60),
        isVisited: Boolean(item.isVisited),
        isPinned: Boolean(item.isPinned),
        images: Array.isArray(item.images) ? item.images.slice(0, 4) : [],
        ratings: Array.isArray(item.ratings) ? item.ratings.slice(0, 30) : [],
        averageRating:
          typeof item.averageRating === 'number' &&
          Number.isFinite(item.averageRating)
            ? item.averageRating
            : 0,
        ratingsCount:
          typeof item.ratingsCount === 'number' &&
          Number.isFinite(item.ratingsCount)
            ? item.ratingsCount
            : 0,
        groupKey: 'friends-default',
        createdAt:
          typeof item.createdAt === 'number' && Number.isFinite(item.createdAt)
            ? item.createdAt
            : Date.now(),
        updatedAt: Date.now(),
      };
      if (item.notes) payload.notes = String(item.notes).slice(0, 500);
      batch.set(ref, payload);
    }
    await batch.commit();
    toast.success('فایل پشتیبان با موفقیت بازیابی شد');
  }, []);

  return {
    places,
    loading,
    existingFriends,
    stats,
    addPlace,
    updatePlace,
    toggleVisited,
    togglePin,
    submitRating,
    addImage,
    removeImage,
    deletePlace,
    restoreSeed,
    importJson,
  };
}
