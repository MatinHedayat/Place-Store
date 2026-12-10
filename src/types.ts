export type PlaceCategory =
  | 'food'
  | 'cafe'
  | 'nature'
  | 'sights'
  | 'entertainment'
  | 'other'
  | 'place';

export type AppView = 'explore' | 'discover' | 'map' | 'leaderboard' | 'setup';

export type CategoryFilter = 'all' | PlaceCategory;
export type StatusFilter = 'all' | 'pending' | 'visited';
export type SortOption = 'pinned' | 'rating' | 'newest' | 'votes';

export type FriendRating = {
  userName: string;
  score: number;
  comment?: string;
  createdAt: number;
};

export type PlaceItem = {
  id: string;
  title: string;
  category: PlaceCategory;
  locationName: string;
  lat: number;
  lng: number;
  suggestedBy: string;
  isVisited: boolean;
  visitedDate?: string;
  isPinned: boolean;
  notes?: string;
  images: string[];
  ratings: FriendRating[];
  averageRating: number;
  ratingsCount: number;
  groupKey: string;
  createdAt: number;
  updatedAt: number;
};

export type PlaceFormValues = {
  title: string;
  category: PlaceCategory;
  locationName: string;
  lat: number;
  lng: number;
  suggestedBy: string;
  isPinned: boolean;
  notes: string;
  images: string[];
};

export type NeighborhoodPreset = {
  name: string;
  lat: number;
  lng: number;
  city: string;
};

export type DiscoverTopicId =
  | 'cafes-restaurants'
  | 'food-spots'
  | 'tehran-sights'
  | 'tehran-parks'
  | 'north-gilan';

export type DiscoveredPlace = {
  pageId: number;
  title: string;
  description: string;
  locationLabel: string;
  lat: number;
  lng: number;
  imageUrl?: string;
  wikiUrl: string;
  topicId: DiscoverTopicId;
};
