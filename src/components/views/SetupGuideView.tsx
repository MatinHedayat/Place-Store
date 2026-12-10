import React, { useRef, useState } from 'react';
import {
  Cloud,
  Database,
  Download,
  Upload,
  RotateCcw,
  CheckCircle2,
  Copy,
  Check,
  Terminal,
  Globe,
} from 'lucide-react';
import firebaseConfig from '../../../firebase-applet-config.json';
import { PlaceItem } from '@/src/types';
import { formatPersianNumber } from '@/src/utils/imageCompressor';
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from '@/src/components/ui/card';
import { Button } from '@/src/components/ui/button';
import { Separator } from '@/src/components/ui/separator';

type SetupGuideViewProps = {
  places: PlaceItem[];
  onRestoreSeed: () => Promise<void>;
  onImportJson: (items: PlaceItem[]) => Promise<void>;
};

export function SetupGuideView({
  places,
  onRestoreSeed,
  onImportJson,
}: SetupGuideViewProps) {
  const [copied, setCopied] = useState(false);
  const [restoring, setRestoring] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleExportJson = () => {
    const dataStr = JSON.stringify(places, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `patoghyab-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setStatusMessage('فایل پشتیبان لیست با موفقیت دانلود شد.');
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      if (!Array.isArray(parsed)) {
        setStatusMessage('فرمت فایل JSON معتبر نیست.');
        return;
      }
      setRestoring(true);
      await onImportJson(parsed);
      setStatusMessage('لیست با موفقیت از فایل پشتیبان بازیابی شد.');
    } catch {
      setStatusMessage('خطا در خواندن فایل JSON.');
    } finally {
      setRestoring(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleCopyConfig = () => {
    navigator.clipboard.writeText(JSON.stringify(firebaseConfig, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleResetToInitial = async () => {
    setRestoring(true);
    setStatusMessage('');
    try {
      await onRestoreSeed();
      setStatusMessage('۲۱ آیتم اولیه گروه تلگرام بررسی و همگام‌سازی شدند.');
    } catch {
      setStatusMessage('خطا در بازگردانی آیتم‌های اولیه.');
    } finally {
      setRestoring(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 min-w-0">
      <div className="space-y-1.5">
        <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-foreground flex items-center gap-2.5">
          <Cloud className="w-6 h-6 text-primary shrink-0" />
          <span>تنظیمات دیتابیس، بکاپ و ورسل</span>
        </h1>
        <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
          از اینجا می‌تونی از لیست گروه بکاپ بگیری یا راهنمای رایگان بردن سایت روی Vercel رو ببینی
        </p>
      </div>

      {statusMessage && (
        <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 text-xs font-medium flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{statusMessage}</span>
        </div>
      )}

      {/* Database Status Card */}
      <Card className="min-w-0">
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <CardTitle className="flex items-center gap-2">
              <Database className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span>دیتابیس: متصل به Firebase Firestore (رایگان)</span>
            </CardTitle>
            <span className="text-xs text-muted-foreground tabular-nums">
              {formatPersianNumber(places.length)} پاتوق فعال تو لیست
            </span>
          </div>
          <CardDescription className="leading-relaxed pt-1">
            کل لیست، عکس‌ها، تیک‌های «رفتیم» و امتیاز بچه‌ها توی فضای ابری رایگان Firebase ذخیره میشه تا روی ورسل هیچ‌وقت نپره و هر تغییری همزمان برای بقیه بچه‌ها هم نشون داده بشه.
          </CardDescription>
        </CardHeader>
      </Card>

      {/* Backup & Seed Management */}
      <Card className="min-w-0">
        <CardHeader>
          <CardTitle>بکاپ گرفتن و همگام‌سازی لیست اولیه</CardTitle>
          <CardDescription>
            می‌تونی از کل پاتوق‌ها فایل JSON خروجی بگیری، فایل قبلی رو برگردونی یا ۲۱ آیتم اولیه تلگرام رو دوباره چک کنی.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3">
          <Button type="button" variant="outline" onClick={handleExportJson} className="w-full sm:w-auto">
            <Download className="w-4 h-4 text-primary" />
            <span>دانلود بکاپ (JSON)</span>
          </Button>

          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            onChange={handleImportFile}
            className="hidden"
          />
          <Button
            type="button"
            variant="outline"
            disabled={restoring}
            onClick={() => fileInputRef.current?.click()}
            className="w-full sm:w-auto"
          >
            <Upload className="w-4 h-4 text-sky-600 dark:text-sky-400" />
            <span>برگردوندن از فایل بکاپ</span>
          </Button>

          <Button
            type="button"
            variant="secondary"
            disabled={restoring}
            onClick={handleResetToInitial}
            className="w-full sm:w-auto"
          >
            <RotateCcw className="w-4 h-4 text-primary" />
            <span>همگام‌سازی ۲۱ آیتم تلگرام</span>
          </Button>
        </CardContent>
      </Card>

      {/* Vercel Guide */}
      <Card className="min-w-0">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Globe className="w-5 h-5 text-primary shrink-0" />
            <span>چطوری رایگان روی Vercel بذاریم؟</span>
          </CardTitle>
          <CardDescription>
            با چند تا کلیک ساده مخزن GitHub رو به ورسل وصل کن و لینک گروه رو بساز
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4 min-w-0">
          <ol className="space-y-3 text-xs sm:text-sm leading-relaxed text-foreground/90 list-decimal list-inside">
            <li>
              کد پروژه رو توی یک مخزن (Repository) روی <strong>GitHub</strong> آپلود کن.
            </li>
            <li>
              وارد پنل <span className="font-mono text-primary">vercel.com</span> شو، گزینه{' '}
              <strong>Add New &rarr; Project</strong> رو بزن و مخزنت رو انتخاب کن.
            </li>
            <li>
              تنظیمات بیلد آماده داخل <code className="px-1.5 py-0.5 rounded bg-muted font-mono text-xs">vercel.json</code> قرار داره (دستور{' '}
              <code className="px-1.5 py-0.5 rounded bg-muted font-mono text-xs">npm run build</code> و پوشه خروجی{' '}
              <code className="px-1.5 py-0.5 rounded bg-muted font-mono text-xs">dist</code>).
            </li>
            <li>
              تنظیمات دیتابیس (<code className="px-1.5 py-0.5 rounded bg-muted font-mono text-xs">firebase-applet-config.json</code>) هم توی پروژه هست؛ پس همون لحظه که{' '}
              <strong>Deploy</strong> رو بزنی، سایت گروه آماده استفاده است!
            </li>
          </ol>

          <Separator />

          <div className="space-y-3 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="text-sm font-bold text-foreground flex items-center gap-2">
                <Terminal className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0" />
                <span>مشخصات اتصال دیتابیس (firebase-applet-config.json)</span>
              </h4>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={handleCopyConfig}
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    <span>کپی شد</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>کپی مشخصات</span>
                  </>
                )}
              </Button>
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">
              اگر بعداً خواستی دیتابیس رو ببری روی اکانت شخصی خودت، فقط کافیه مقادیر این فایل رو عوض کنی:
            </p>
            <pre
              dir="ltr"
              className="p-4 rounded-xl bg-stone-950 text-stone-200 text-xs font-mono max-w-full overflow-x-auto leading-relaxed border border-border"
            >
              {JSON.stringify(
                {
                  projectId: firebaseConfig.projectId,
                  firestoreDatabaseId: firebaseConfig.firestoreDatabaseId,
                  authDomain: firebaseConfig.authDomain,
                },
                null,
                2
              )}
            </pre>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
