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
    id: 'tehran-sights',
    label: 'تهران‌گردی',
    locationLabel: 'تهران',
    categoryTitle: 'رده:جاذبه‌های گردشگری تهران',
    fallbackQuery: 'جاذبه‌های گردشگری تهران',
  },
  {
    id: 'tehran-parks',
    label: 'بوستان و طبیعت',
    locationLabel: 'تهران و اطراف',
    categoryTitle: 'رده:بوستان‌های تهران',
    fallbackQuery: 'پارک و بوستان تهران',
  },
  {
    id: 'museums',
    label: 'کاخ و موزه',
    locationLabel: 'تهران',
    categoryTitle: 'رده:موزه‌های تهران',
    fallbackQuery: 'کاخ موزه تهران',
  },
  {
    id: 'north-gilan',
    label: 'شمال و گیلان',
    locationLabel: 'شمال ایران',
    categoryTitle: 'رده:جاذبه‌های گردشگری استان گیلان',
    fallbackQuery: 'جاذبه‌های گردشگری گیلان و مازندران',
  },
  {
    id: 'iran-highlights',
    label: 'دیدنی‌های ایران',
    locationLabel: 'ایران',
    categoryTitle: 'رده:جاذبه‌های گردشگری ایران',
    fallbackQuery: 'جاذبه‌های گردشگری ایران',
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
  customQuery: string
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
    params.set('gsrsearch', `${trimmedQuery} جاذبه گردشگری OR مکان دیدنی OR بوستان OR کاخ OR موزه`);
    params.set('gsrlimit', '24');
  } else {
    params.set('generator', 'categorymembers');
    params.set('gcmtitle', topic.categoryTitle);
    params.set('gcmtype', 'page');
    params.set('gcmlimit', '30');
  }

  const res = await fetch(`${WIKI_ENDPOINT}?${params.toString()}`);
  if (!res.ok) {
    throw new Error('خطا در دریافت پیشنهادهای گردشگری');
  }
  const data = await res.json();
  const pagesObj: Record<string, WikiPageRaw> | undefined = data?.query?.pages;

  if (!pagesObj && trimmedQuery) {
    // Retry with plain query without tourism keywords if strict search returned empty
    const fallbackParams = new URLSearchParams({
      action: 'query',
      generator: 'search',
      gsrsearch: trimmedQuery,
      gsrlimit: '20',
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
    return normalizeWikiPages(fallbackData?.query?.pages, topic, trimmedQuery);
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
    if (!title || title.startsWith('فهرست ') || title.startsWith('رده:')) {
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
    if (description.length < 25) continue;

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
  const [topicId, setTopicId] = useState<DiscoverTopicId>('tehran-sights');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [debouncedQuery, setDebouncedQuery] = useState<string>('');
  const [rawResults, setRawResults] = useState<DiscoveredPlace[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');
  const [shuffleSeed, setShuffleSeed] = useState<number>(0);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedQuery(searchQuery);
    }, 450);
    return () => window.clearTimeout(timer);
  }, [searchQuery]);

  const fetchPlaces = useCallback(async () => {
    const topic =
      DISCOVER_TOPICS.find((t) => t.id === topicId) || DISCOVER_TOPICS[0];
    setLoading(true);
    setError('');
    try {
      const results = await queryWikipediaPlaces(topic, debouncedQuery);
      setRawResults(results);
    } catch {
      setError('الان نتونستیم به سرویس جستجوی جاهای دیدنی وصل بشیم.');
    } finally {
      setLoading(false);
    }
  }, [topicId, debouncedQuery]);

  useEffect(() => {
    fetchPlaces();
  }, [fetchPlaces]);

  // Exclude items already present in the user's personal group list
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

    if (shuffleSeed === 0) {
      // Prioritize items with photos first on initial load
      return [...fresh].sort((a, b) => {
        if (Boolean(a.imageUrl) !== Boolean(b.imageUrl)) {
          return a.imageUrl ? -1 : 1;
        }
        return 0;
      });
    }

    // Rotate/shuffle order when user clicks refresh
    return [...fresh].sort((a, b) => {
      const hashA = ((a.pageId + shuffleSeed * 31) % 97) - ((b.pageId + shuffleSeed * 17) % 97);
      return hashA;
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
