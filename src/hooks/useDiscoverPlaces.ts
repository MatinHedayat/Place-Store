import { useState, useEffect, useCallback, useMemo } from 'react';
import { DiscoveredPlace, DiscoverTopicId, PlaceItem } from '@/src/types';

export type DiscoverTopicMeta = {
  id: DiscoverTopicId;
  label: string;
  locationLabel: string;
  categoryTitle: string;
  fallbackQuery: string;
};

export const DISCOVER_TOPICS: DiscoverTopicMeta[] = [
  {
    id: 'cafes-restaurants',
    label: 'کافه‌ها و رستوران‌ها',
    locationLabel: 'تهران',
    categoryTitle: 'رده:رستوران‌های تهران',
    fallbackQuery: 'رستوران و کافه محبوب تهران',
  },
  {
    id: 'food-spots',
    label: 'کافه و فست‌فود دنج',
    locationLabel: 'تهران',
    categoryTitle: 'رده:کافه‌های تهران',
    fallbackQuery: 'بهترین کافه ها و رستوران های تهران',
  },
  {
    id: 'tehran-sights',
    label: 'جاهای دیدنی و تفریحی',
    locationLabel: 'تهران',
    categoryTitle: 'رده:جاذبه‌های گردشگری تهران',
    fallbackQuery: 'جاهای دیدنی و جاذبه‌های گردشگری تهران',
  },
  {
    id: 'tehran-parks',
    label: 'بوستان و فضای سبز',
    locationLabel: 'تهران و اطراف',
    categoryTitle: 'رده:بوستان‌های تهران',
    fallbackQuery: 'پارک و بوستان و فضای سبز تهران',
  },
  {
    id: 'north-gilan',
    label: 'شمال و گیلان',
    locationLabel: 'شمال ایران',
    categoryTitle: 'رده:جاذبه‌های گردشگری استان گیلان',
    fallbackQuery: 'جاذبه‌های گردشگری گیلان و مازندران',
  },
];

type WikiPageRaw = {
  pageid: number;
  title: string;
  extract?: string;
  fullurl?: string;
  thumbnail?: {
    source: string;
  };
  coordinates?: {
    lat: number;
    lon: number;
  }[];
};

const WIKI_ENDPOINT = 'https://fa.wikipedia.org/w/api.php';

async function queryWikipediaPlaces(
  topic: DiscoverTopicMeta,
  customQuery: string,
  shuffleSeed: number
): Promise<DiscoveredPlace[]> {
  const trimmedQuery = customQuery.trim();
  const params = new URLSearchParams({
    action: 'query',
    prop: 'coordinates|pageimages|extracts|info',
    exintro: '1',
    explaintext: '1',
    exsentences: '2',
    pithumbsize: '600',
    inprop: 'url',
    format: 'json',
    origin: '*',
  });

  if (trimmedQuery) {
    params.set('generator', 'search');
    params.set('gsrsearch', `${trimmedQuery} رستوران OR کافه OR فست‌فود OR جاذبه گردشگری OR مکان دیدنی`);
    params.set('gsrlimit', '30');
    params.set('gsroffset', String((shuffleSeed * 10) % 60));
  } else {
    params.set('generator', 'categorymembers');
    params.set('gcmtitle', topic.categoryTitle);
    params.set('gcmtype', 'page');
    params.set('gcmlimit', '40');
  }

  const res = await fetch(`${WIKI_ENDPOINT}?${params.toString()}`);
  if (!res.ok) {
    throw new Error('خطا در دریافت پیشنهادهای گردشگری');
  }
  const data = await res.json();
  let pagesObj: Record<string, WikiPageRaw> | undefined = data?.query?.pages;

  if ((!pagesObj || Object.keys(pagesObj).length === 0) && trimmedQuery) {
    const fallbackParams = new URLSearchParams({
      action: 'query',
      generator: 'search',
      gsrsearch: trimmedQuery,
      gsrlimit: '25',
      prop: 'coordinates|pageimages|extracts|info',
      exintro: '1',
      explaintext: '1',
      exsentences: '2',
      pithumbsize: '600',
      inprop: 'url',
      format: 'json',
      origin: '*',
    });
    const fallbackRes = await fetch(`${WIKI_ENDPOINT}?${fallbackParams.toString()}`);
    const fallbackData = await fallbackRes.json();
    pagesObj = fallbackData?.query?.pages;
  }

  return normalizeWikiPages(pagesObj, topic, trimmedQuery);
}

function normalizeWikiPages(
  pagesObj: Record<string, WikiPageRaw> | undefined,
  topic: DiscoverTopicMeta,
  customQuery: string
): DiscoveredPlace[] {
  if (!pagesObj) return [];

  const list: DiscoveredPlace[] = [];
  for (const page of Object.values(pagesObj)) {
    const title = (page.title || '').trim();
    if (!title || title.startsWith('فهرست ') || title.startsWith('رده:') || title.startsWith('الگو:')) {
      continue;
    }

    const coord = page.coordinates?.[0];
    if (
      !coord ||
      !Number.isFinite(coord.lat) ||
      !Number.isFinite(coord.lon)
    ) {
      continue;
    }

    const description = (page.extract || '').trim();
    if (description.length < 20) continue;

    list.push({
      pageId: page.pageid,
      title,
      description,
      locationLabel: customQuery ? customQuery : topic.locationLabel,
      lat: Number(coord.lat.toFixed(5)),
      lng: Number(coord.lon.toFixed(5)),
      imageUrl: page.thumbnail?.source,
      wikiUrl:
        page.fullurl ||
        `https://fa.wikipedia.org/wiki/${encodeURIComponent(title)}`,
      topicId: topic.id,
    });
  }

  return list;
}

export function useDiscoverPlaces(existingPlaces: PlaceItem[]) {
  const [topicId, setTopicId] = useState<DiscoverTopicId>('cafes-restaurants');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [debouncedQuery, setDebouncedQuery] = useState<string>('');
  const [rawResults, setRawResults] = useState<DiscoveredPlace[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');
  const [shuffleSeed, setShuffleSeed] = useState<number>(0);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedQuery(searchQuery);
    }, 400);
    return () => window.clearTimeout(timer);
  }, [searchQuery]);

  const fetchPlaces = useCallback(async () => {
    const topic =
      DISCOVER_TOPICS.find((t) => t.id === topicId) || DISCOVER_TOPICS[0];
    setLoading(true);
    setError('');
    try {
      const results = await queryWikipediaPlaces(topic, debouncedQuery, shuffleSeed);
      setRawResults(results);
    } catch {
      setError('الان نتونستیم به سرویس پیشنهادها متصل بشیم.');
    } finally {
      setLoading(false);
    }
  }, [topicId, debouncedQuery, shuffleSeed]);

  useEffect(() => {
    fetchPlaces();
  }, [fetchPlaces]);

  const discoveredPlaces = useMemo(() => {
    const normalizedExisting = existingPlaces.map((p) =>
      p.title.trim().toLowerCase()
    );

    const fresh = rawResults.filter((item) => {
      const candidate = item.title.trim().toLowerCase();
      return !normalizedExisting.some(
        (existing) =>
          existing.includes(candidate) || candidate.includes(existing)
      );
    });

    // Shuffle / rotate based on shuffleSeed so every refresh gives a completely new arrangement
    return [...fresh].sort((a, b) => {
      const hashA = Math.sin(a.pageId + shuffleSeed * 99) * 10000;
      const hashB = Math.sin(b.pageId + shuffleSeed * 99) * 10000;
      return (hashA - Math.floor(hashA)) - (hashB - Math.floor(hashB));
    });
  }, [rawResults, existingPlaces, shuffleSeed]);

  const refreshSuggestions = useCallback(() => {
    setShuffleSeed((prev) => prev + 1);
  }, []);

  return {
    topicId,
    setTopicId,
    searchQuery,
    setSearchQuery,
    discoveredPlaces,
    loading,
    error,
    refreshSuggestions,
    retryFetch: fetchPlaces,
  };
}
