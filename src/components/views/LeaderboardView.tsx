import { useMemo } from 'react';
import { Trophy, Star, CheckCircle2, MapPin, Users, Utensils } from 'lucide-react';
import { PlaceItem } from '@/src/types';
import { formatPersianNumber } from '@/src/utils/imageCompressor';
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from '@/src/components/ui/card';
import { Progress } from '@/src/components/ui/progress';
import { Button } from '@/src/components/ui/button';
import { Separator } from '@/src/components/ui/separator';

type LeaderboardViewProps = {
  places: PlaceItem[];
  onOpenDetail: (place: PlaceItem) => void;
};

export function LeaderboardView({ places, onOpenDetail }: LeaderboardViewProps) {
  const stats = useMemo(() => {
    const total = places.length;
    const visited = places.filter((p) => p.isVisited).length;
    const progress = total > 0 ? Math.round((visited / total) * 100) : 0;
    const totalVotes = places.reduce((acc, p) => acc + p.ratingsCount, 0);
    return { total, visited, progress, totalVotes };
  }, [places]);

  const topRated = useMemo(() => {
    return [...places]
      .filter((p) => p.ratingsCount > 0)
      .sort((a, b) => {
        if (b.averageRating !== a.averageRating) {
          return b.averageRating - a.averageRating;
        }
        return b.ratingsCount - a.ratingsCount;
      })
      .slice(0, 8);
  }, [places]);

  const friendStats = useMemo(() => {
    const map = new Map<string, { suggested: number; rated: number }>();

    places.forEach((p) => {
      if (p.suggestedBy && p.suggestedBy !== 'گروه دوستان') {
        const cur = map.get(p.suggestedBy) || { suggested: 0, rated: 0 };
        cur.suggested += 1;
        map.set(p.suggestedBy, cur);
      }
      p.ratings.forEach((r) => {
        const cur = map.get(r.userName) || { suggested: 0, rated: 0 };
        cur.rated += 1;
        map.set(r.userName, cur);
      });
    });

    return Array.from(map.entries())
      .map(([name, counts]) => ({
        name,
        ...counts,
        totalActivity: counts.suggested + counts.rated,
      }))
      .sort((a, b) => b.totalActivity - a.totalActivity);
  }, [places]);

  return (
    <div className="space-y-6 sm:space-y-8 min-w-0">
      <div className="space-y-1.5">
        <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-foreground">
          رکوردها و برترین‌های گروه
        </h1>
        <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
          ببینیم تا الان چند تا از پاتوق‌ها رو رفتیم، کدوما بیشتر حال داده و کی از همه پایه‌تره!
        </p>
      </div>

      {/* Top Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
        <Card className="min-w-0">
          <CardHeader className="pb-3">
            <CardDescription>تا الان چند تاش رو رفتیم؟</CardDescription>
            <CardTitle className="text-2xl font-extrabold tabular-nums">
              {formatPersianNumber(stats.visited)} از{' '}
              {formatPersianNumber(stats.total)}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <Progress value={stats.progress} />
            <p className="text-xs text-muted-foreground tabular-nums">
              {formatPersianNumber(stats.progress)}٪ از کل لیست رو تا اینجا تست کردیم
            </p>
          </CardContent>
        </Card>

        <Card className="min-w-0">
          <CardHeader className="pb-3">
            <CardDescription>کل رای‌های بچه‌ها</CardDescription>
            <CardTitle className="text-2xl font-extrabold tabular-nums flex items-center gap-2">
              <Star className="w-6 h-6 text-amber-500 fill-amber-400 shrink-0" />
              <span>{formatPersianNumber(stats.totalVotes)} رای</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-muted-foreground">
              مجموع امتیازها و نظرهایی که بچه‌ها تا الان ثبت کردن
            </p>
          </CardContent>
        </Card>

        <Card className="min-w-0">
          <CardHeader className="pb-3">
            <CardDescription>بچه‌های فعال گروه</CardDescription>
            <CardTitle className="text-2xl font-extrabold tabular-nums flex items-center gap-2">
              <Users className="w-6 h-6 text-primary shrink-0" />
              <span>{formatPersianNumber(friendStats.length)} نفر</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-muted-foreground">
              کسایی که پاتوق معرفی کردن یا تو نظرسنجی‌ها رای دادن
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-start">
        {/* Top Rated Places */}
        <Card className="lg:col-span-7 min-w-0">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Trophy className="w-5 h-5 text-amber-500 shrink-0" />
              <span>محبوب‌ترین پاتوق‌ها از نظر بچه‌ها</span>
            </CardTitle>
            <CardDescription>
              مرتب‌شده بر اساس میانگین امتیازهایی که تو گروه ثبت شده
            </CardDescription>
          </CardHeader>
          <CardContent>
            {topRated.length > 0 ? (
              <div className="divide-y divide-border">
                {topRated.map((item, index) => (
                  <div
                    key={item.id}
                    className="py-3.5 first:pt-0 last:pb-0 flex items-center justify-between gap-2.5 sm:gap-4"
                  >
                    <div className="flex items-center gap-2.5 sm:gap-3.5 min-w-0 flex-1">
                      <span className="w-7 h-7 rounded-lg bg-secondary text-secondary-foreground text-xs font-extrabold flex items-center justify-center shrink-0 tabular-nums">
                        {formatPersianNumber(index + 1)}
                      </span>
                      <div className="min-w-0 flex-1">
                        <button
                          type="button"
                          onClick={() => onOpenDetail(item)}
                          className="text-sm font-bold text-foreground hover:text-primary transition-colors truncate block max-w-full text-right cursor-pointer"
                        >
                          {item.title}
                        </button>
                        <div className="flex items-center gap-1.5 text-xs text-muted-foreground mt-0.5 min-w-0">
                          <MapPin className="w-3 h-3 text-primary shrink-0" />
                          <span className="truncate">{item.locationName}</span>
                          {item.isVisited && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="text-emerald-600 dark:text-emerald-400 inline-flex items-center gap-0.5 shrink-0">
                                <CheckCircle2 className="w-3 h-3" />
                                رفتیم
                              </span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 sm:gap-3 shrink-0">
                      <div className="text-left tabular-nums">
                        <div className="flex items-center gap-1 text-sm font-extrabold text-amber-600 dark:text-amber-400">
                          <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                          <span>
                            {formatPersianNumber(item.averageRating.toFixed(1))}
                          </span>
                        </div>
                        <div className="text-[11px] text-muted-foreground">
                          {formatPersianNumber(item.ratingsCount)} رای
                        </div>
                      </div>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => onOpenDetail(item)}
                        className="h-9 px-2.5 text-xs"
                      >
                        ببین
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-10 text-center space-y-2">
                <Utensils className="w-8 h-8 text-muted-foreground/50 mx-auto" />
                <p className="text-sm font-semibold text-foreground">
                  هنوز امتیازی ثبت نشده!
                </p>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  برگرد صفحه پاتوق‌ها و به جاهایی که رفتی امتیاز بده تا رتبه‌بندی اینجا دربیاد.
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Friends Activity Leaderboard */}
        <Card className="lg:col-span-5 min-w-0">
          <CardHeader>
            <CardTitle>پایه‌ترین‌های گروه</CardTitle>
            <CardDescription>
              تعداد پیشنهادها و رای‌های هر کدوم از بچه‌ها
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {friendStats.map((friend, idx) => (
              <div key={friend.name}>
                <div className="flex items-center justify-between gap-2 py-2">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-8 h-8 rounded-full bg-accent text-accent-foreground text-xs font-extrabold flex items-center justify-center shrink-0">
                      {friend.name.slice(0, 1)}
                    </span>
                    <span className="text-sm font-bold text-foreground truncate">
                      {friend.name}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground tabular-nums shrink-0">
                    <span>
                      {formatPersianNumber(friend.suggested)} پیشنهاد
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{formatPersianNumber(friend.rated)} رای</span>
                  </div>
                </div>
                {idx < friendStats.length - 1 && <Separator />}
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
