import React, { useState, useMemo, useCallback, Suspense, useEffect } from 'react';
import { Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import { DirectionProvider } from '@base-ui/react/direction-provider';
import {
  CategoryFilter,
  PlaceFormValues,
  PlaceItem,
  SortOption,
  StatusFilter,
} from '@/src/types';
import { useTheme } from '@/src/hooks/useTheme';
import { usePlaces } from '@/src/hooks/usePlaces';
import { useDiscoverPlaces } from '@/src/hooks/useDiscoverPlaces';
import { AppHeader } from '@/src/components/layout/AppHeader';
import { FilterToolbar } from '@/src/components/places/FilterToolbar';
import { PinnedSwiper } from '@/src/components/places/PinnedSwiper';
import { DiscoverStrip } from '@/src/components/places/DiscoverStrip';
import { PlaceCard } from '@/src/components/places/PlaceCard';
import { InteractiveMap } from '@/src/components/places/InteractiveMap';
import { PlaceFormDialog } from '@/src/components/places/PlaceFormDialog';
import { PlaceDetailDialog } from '@/src/components/places/PlaceDetailDialog';
import { Card } from '@/src/components/ui/card';
import { Button } from '@/src/components/ui/button';
import { Skeleton } from '@/src/components/ui/skeleton';
import { Toaster } from '@/src/components/ui/sonner';
import { formatPersianNumber } from '@/src/utils/imageCompressor';

const DiscoverView = React.lazy(() =>
  import('@/src/components/views/DiscoverView').then((mod) => ({
    default: mod.DiscoverView,
  }))
);

const LeaderboardView = React.lazy(() =>
  import('@/src/components/views/LeaderboardView').then((mod) => ({
    default: mod.LeaderboardView,
  }))
);

const SetupGuideView = React.lazy(() =>
  import('@/src/components/views/SetupGuideView').then((mod) => ({
    default: mod.SetupGuideView,
  }))
);

const ITEMS_PER_PAGE = 8;

export function App() {
  const { theme, isDark, toggleTheme } = useTheme();
  const {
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
  } = usePlaces();

  const discover = useDiscoverPlaces(places);
  const navigate = useNavigate();
  const location = useLocation();

  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [friendFilter, setFriendFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<SortOption>('pinned');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [mobileView, setMobileView] = useState<'list' | 'map'>('list');
  const [currentPage, setCurrentPage] = useState<number>(1);

  const [selectedMapPlace, setSelectedMapPlace] = useState<PlaceItem | null>(null);
  const [detailPlaceId, setDetailPlaceId] = useState<string | null>(null);
  const [isFormOpen, setIsFormOpen] = useState<boolean>(false);
  const [editingPlace, setEditingPlace] = useState<PlaceItem | null>(null);

  // Reset page on filter/search change
  useEffect(() => {
    setCurrentPage(1);
  }, [categoryFilter, statusFilter, friendFilter, searchQuery, sortBy]);

  const activeDetailPlace = useMemo(
    () => places.find((p) => p.id === detailPlaceId) || null,
    [places, detailPlaceId]
  );

  const hasActiveFilters =
    categoryFilter !== 'all' ||
    statusFilter !== 'all' ||
    friendFilter !== 'all' ||
    searchQuery.trim() !== '';

  const filteredPlaces = useMemo(() => {
    return places
      .filter((item) => {
        if (categoryFilter !== 'all' && item.category !== categoryFilter) {
          return false;
        }
        if (statusFilter === 'visited' && !item.isVisited) {
          return false;
        }
        if (statusFilter === 'pending' && item.isVisited) {
          return false;
        }
        if (friendFilter !== 'all' && item.suggestedBy !== friendFilter) {
          return false;
        }
        if (searchQuery.trim() !== '') {
          const q = searchQuery.trim().toLowerCase();
          const matchTitle = item.title.toLowerCase().includes(q);
          const matchLoc = item.locationName.toLowerCase().includes(q);
          const matchFriend = item.suggestedBy.toLowerCase().includes(q);
          const matchNotes = (item.notes || '').toLowerCase().includes(q);
          if (!matchTitle && !matchLoc && !matchFriend && !matchNotes) {
            return false;
          }
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'pinned') {
          if (a.isPinned !== b.isPinned) return a.isPinned ? -1 : 1;
          return b.createdAt - a.createdAt;
        }
        if (sortBy === 'rating') {
          if (b.averageRating !== a.averageRating) {
            return b.averageRating - a.averageRating;
          }
          return b.ratingsCount - a.ratingsCount;
        }
        if (sortBy === 'votes') {
          if (b.ratingsCount !== a.ratingsCount) {
            return b.ratingsCount - a.ratingsCount;
          }
          return b.averageRating - a.averageRating;
        }
        return b.createdAt - a.createdAt;
      });
  }, [places, categoryFilter, statusFilter, friendFilter, sortBy, searchQuery]);

  const totalPages = Math.ceil(filteredPlaces.length / ITEMS_PER_PAGE) || 1;
  const paginatedPlaces = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredPlaces.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredPlaces, currentPage]);

  const handleResetFilters = () => {
    setCategoryFilter('all');
    setStatusFilter('all');
    setFriendFilter('all');
    setSearchQuery('');
  };

  const handleRandomPick = () => {
    const unvisited = filteredPlaces.filter((p) => !p.isVisited);
    const pool = unvisited.length > 0 ? unvisited : filteredPlaces;
    if (pool.length === 0) return;
    const randomItem = pool[Math.floor(Math.random() * pool.length)];
    setSelectedMapPlace(randomItem);
    setDetailPlaceId(randomItem.id);
  };

  const handleOpenAdd = useCallback(() => {
    setEditingPlace(null);
    setIsFormOpen(true);
  }, []);

  const handleOpenEdit = useCallback((place: PlaceItem) => {
    setEditingPlace(place);
    setIsFormOpen(true);
  }, []);

  const handleOpenDetailByPlace = useCallback((place: PlaceItem) => {
    setDetailPlaceId(place.id);
  }, []);

  const handleSelectMapPlace = useCallback((place: PlaceItem) => {
    setSelectedMapPlace(place);
  }, []);

  const handleFormSubmit = async (values: PlaceFormValues) => {
    if (editingPlace) {
      await updatePlace(editingPlace.id, values);
    } else {
      await addPlace(values);
    }
  };

  return (
    <DirectionProvider direction="rtl">
      <div className="min-h-screen w-full overflow-x-clip flex flex-col bg-background text-foreground">
        <AppHeader
          isDark={isDark}
          onToggleTheme={toggleTheme}
          onOpenAdd={handleOpenAdd}
          onRandomPick={handleRandomPick}
          stats={stats}
        />

        <main className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-5 sm:py-8">
          <Routes>
            {/* Explore Route (/) */}
            <Route
              path="/"
              element={
                <div className="space-y-6 sm:space-y-7 min-w-0">
                  <FilterToolbar
                    searchQuery={searchQuery}
                    onSearchChange={setSearchQuery}
                    categoryFilter={categoryFilter}
                    onCategoryChange={setCategoryFilter}
                    statusFilter={statusFilter}
                    onStatusChange={setStatusFilter}
                    sortBy={sortBy}
                    onSortChange={setSortBy}
                    friendFilter={friendFilter}
                    onFriendChange={setFriendFilter}
                    existingFriends={existingFriends}
                    mobileView={mobileView}
                    onMobileViewChange={setMobileView}
                    stats={stats}
                    onRandomPick={handleRandomPick}
                    onResetFilters={handleResetFilters}
                    hasActiveFilters={hasActiveFilters}
                  />

                  {!hasActiveFilters && (
                    <>
                      <PinnedSwiper
                        places={places}
                        selectedPlaceId={selectedMapPlace?.id || null}
                        onSelectPlace={(p) => {
                          setSelectedMapPlace(p);
                          setDetailPlaceId(p.id);
                        }}
                      />

                      <DiscoverStrip
                        places={discover.discoveredPlaces}
                        loading={discover.loading}
                        topicId={discover.topicId}
                        onChangeTopic={discover.setTopicId}
                        onRefresh={discover.refreshSuggestions}
                        onOpenDiscoverView={() => navigate('/discover')}
                        onQuickAdd={addPlace}
                      />
                    </>
                  )}

                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                    {/* Cards Grid with Pagination */}
                    <div
                      className={`lg:col-span-7 min-w-0 ${
                        mobileView === 'map' ? 'hidden lg:block' : 'block'
                      }`}
                    >
                      {loading ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
                          {Array.from({ length: 4 }).map((_, i) => (
                            <Skeleton key={i} className="h-48 w-full rounded-2xl" />
                          ))}
                        </div>
                      ) : paginatedPlaces.length > 0 ? (
                        <div className="space-y-6">
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
                            {paginatedPlaces.map((place) => (
                              <PlaceCard
                                key={place.id}
                                place={place}
                                isSelected={selectedMapPlace?.id === place.id}
                                onSelectOnMap={handleSelectMapPlace}
                                onOpenDetail={handleOpenDetailByPlace}
                                onEditPlace={handleOpenEdit}
                                onToggleVisited={toggleVisited}
                              />
                            ))}
                          </div>

                          {/* Pagination Bar */}
                          {totalPages > 1 && (
                            <div className="flex items-center justify-center gap-2 pt-4 pb-2">
                              <Button
                                variant="outline"
                                size="sm"
                                disabled={currentPage === 1}
                                onClick={() => {
                                  setCurrentPage((prev) => Math.max(prev - 1, 1));
                                  window.scrollTo({ top: 0, behavior: 'smooth' });
                                }}
                                className="h-9 px-3.5 rounded-xl text-xs"
                              >
                                قبلی
                              </Button>

                              {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                                <Button
                                  key={page}
                                  variant={currentPage === page ? 'default' : 'outline'}
                                  size="sm"
                                  onClick={() => {
                                    setCurrentPage(page);
                                    window.scrollTo({ top: 0, behavior: 'smooth' });
                                  }}
                                  className={`h-9 w-9 rounded-xl text-xs font-semibold tabular-nums ${
                                    currentPage === page ? 'shadow-xs' : ''
                                  }`}
                                >
                                  {formatPersianNumber(page)}
                                </Button>
                              ))}

                              <Button
                                variant="outline"
                                size="sm"
                                disabled={currentPage === totalPages}
                                onClick={() => {
                                  setCurrentPage((prev) => Math.min(prev + 1, totalPages));
                                  window.scrollTo({ top: 0, behavior: 'smooth' });
                                }}
                                className="h-9 px-3.5 rounded-xl text-xs"
                              >
                                بعدی
                              </Button>
                            </div>
                          )}
                        </div>
                      ) : (
                        <Card className="p-8 sm:p-10 text-center space-y-3">
                          <p className="text-sm font-bold text-foreground">
                            چیزی با این فیلتر پیدا نشد!
                          </p>
                          <p className="text-xs text-muted-foreground">
                            فیلترها رو بردار یا یه پیشنهاد جدید اضافه کن.
                          </p>
                          <div className="pt-2 flex flex-wrap items-center justify-center gap-2.5">
                            <Button
                              type="button"
                              variant="secondary"
                              onClick={handleResetFilters}
                            >
                              نشون دادن همه
                            </Button>
                            <Button type="button" onClick={handleOpenAdd}>
                              + پاتوق جدید
                            </Button>
                          </div>
                        </Card>
                      )}
                    </div>

                    {/* Sticky Interactive Map */}
                    <div
                      className={`lg:col-span-5 lg:sticky lg:top-24 h-[calc(100dvh-200px)] min-h-[400px] lg:h-[calc(100vh-130px)] ${
                        mobileView === 'list' ? 'hidden lg:block' : 'block'
                      }`}
                    >
                      <InteractiveMap
                        places={filteredPlaces}
                        selectedPlace={selectedMapPlace}
                        onSelectPlace={handleSelectMapPlace}
                        onOpenDetail={handleOpenDetailByPlace}
                      />
                    </div>
                  </div>
                </div>
              }
            />

            {/* Discover Route (/discover) */}
            <Route
              path="/discover"
              element={
                <Suspense
                  fallback={
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                      {Array.from({ length: 6 }).map((_, i) => (
                        <Skeleton key={i} className="h-64 w-full rounded-2xl" />
                      ))}
                    </div>
                  }
                >
                  <DiscoverView
                    places={discover.discoveredPlaces}
                    loading={discover.loading}
                    error={discover.error}
                    topicId={discover.topicId}
                    searchQuery={discover.searchQuery}
                    onChangeTopic={discover.setTopicId}
                    onSearchChange={discover.setSearchQuery}
                    onRefresh={discover.refreshSuggestions}
                    onRetry={discover.retryFetch}
                    onQuickAdd={addPlace}
                  />
                </Suspense>
              }
            />

            {/* Map Route (/map) */}
            <Route
              path="/map"
              element={
                <div className="space-y-5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-foreground">
                        نقشه همه پاتوق‌ها
                      </h1>
                      <p className="text-xs sm:text-sm text-muted-foreground">
                        ببین کدوما نزدیکتن؛ روی هر پین بزنی، جزییات و مسیریاب باز میشه
                      </p>
                    </div>
                    <Button type="button" onClick={handleOpenAdd} className="w-full sm:w-auto">
                      + پاتوق جدید روی نقشه
                    </Button>
                  </div>

                  <div className="h-[calc(100dvh-210px)] min-h-[440px] md:h-[calc(100dvh-200px)]">
                    <InteractiveMap
                      places={filteredPlaces}
                      selectedPlace={selectedMapPlace}
                      onSelectPlace={handleSelectMapPlace}
                      onOpenDetail={handleOpenDetailByPlace}
                    />
                  </div>
                </div>
              }
            />

            {/* Leaderboard Route (/leaderboard) */}
            <Route
              path="/leaderboard"
              element={
                <Suspense
                  fallback={
                    <div className="space-y-4">
                      <Skeleton className="h-32 w-full rounded-2xl" />
                      <Skeleton className="h-64 w-full rounded-2xl" />
                    </div>
                  }
                >
                  <LeaderboardView
                    places={places}
                    onOpenDetail={(p) => setDetailPlaceId(p.id)}
                  />
                </Suspense>
              }
            />

            {/* Setup Route (/setup) */}
            <Route
              path="/setup"
              element={
                <Suspense
                  fallback={
                    <div className="max-w-4xl mx-auto space-y-4">
                      <Skeleton className="h-36 w-full rounded-2xl" />
                      <Skeleton className="h-48 w-full rounded-2xl" />
                    </div>
                  }
                >
                  <SetupGuideView
                    places={places}
                    onRestoreSeed={restoreSeed}
                    onImportJson={importJson}
                  />
                </Suspense>
              }
            />
          </Routes>
        </main>

        {/* Quiet Footer */}
        <footer className="hidden md:block border-t border-border bg-card/40">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-6 flex items-center justify-between gap-3 text-xs text-muted-foreground">
            <span>پاتوق‌یاب — لیست اشتراکی شکم‌گردی و گردشگری دوستان</span>
            <button
              type="button"
              onClick={() => navigate('/setup')}
              className="hover:text-foreground transition-colors cursor-pointer"
            >
              تنظیمات و دیپلوی
            </button>
          </div>
        </footer>

        <PlaceFormDialog
          open={isFormOpen}
          onOpenChange={setIsFormOpen}
          onSubmit={handleFormSubmit}
          existingFriends={existingFriends}
          initialData={editingPlace}
        />

        <PlaceDetailDialog
          place={activeDetailPlace}
          onClose={() => setDetailPlaceId(null)}
          onEditPlace={handleOpenEdit}
          onToggleVisited={toggleVisited}
          onTogglePin={togglePin}
          onSubmitRating={submitRating}
          onAddImage={addImage}
          onRemoveImage={removeImage}
          onDeletePlace={deletePlace}
          existingFriends={existingFriends}
        />

        <Toaster theme={theme} />
      </div>
    </DirectionProvider>
  );
}

export default App;
