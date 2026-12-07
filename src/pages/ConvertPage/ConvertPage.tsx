import { useState, useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { scopedStorage } from '@lark-apaas/client-toolkit-lite';
import { ArrowLeft, ShieldCheck } from 'lucide-react';
import ConfigSection from './sections/ConfigSection';
import ImageListSection from './sections/ImageListSection';
import SummaryPanel from './sections/SummaryPanel';
import UploadSection from './sections/UploadSection';
import BrandMark from '@/components/BrandMark';
import LanguageSwitcher from '@/components/LanguageSwitcher';
import { Badge } from '@/components/ui/badge';
import { convertImage, createObjectURLSafe, revokeObjectURLSafe, loadImageFile } from '@/utils/imageConverter';
import { getExtFromFileName } from '@/utils/format';
import { estimateOutputSize } from '@/utils/sizeEstimator';
import { packImagesToZip, downloadZip } from '@/utils/zip';
import { useA11yAnnounce } from '@/components/A11yLiveRegion';
import { useI18n } from '@/i18n/I18nContext';
import { usePageMeta } from '@/hooks/use-page-meta';
import type { IImageItem, OutputFormat } from '@/types/image';

const STORAGE_KEY_FORMAT = 'img-convert:targetFormat';
const STORAGE_KEY_QUALITY = 'img-convert:quality';

function loadSavedFormat(): OutputFormat {
  const saved = scopedStorage.getItem(STORAGE_KEY_FORMAT);
  if (
    saved === 'jpg' ||
    saved === 'png' ||
    saved === 'webp' ||
    saved === 'bmp' ||
    saved === 'gif' ||
    saved === 'ico' ||
    saved === 'avif'
  ) {
    return saved;
  }
  return 'jpg';
}

function loadSavedQuality(): number {
  const saved = scopedStorage.getItem(STORAGE_KEY_QUALITY);
  if (saved) {
    const num = parseFloat(saved);
    if (!isNaN(num) && num >= 0.1 && num <= 1) return num;
  }
  return 0.8;
}

let idCounter = 0;
function genId(): string {
  idCounter += 1;
  return `img_${Date.now()}_${idCounter}`;
}

export default function ConvertPage() {
  const [items, setItems] = useState<IImageItem[]>([]);
  const [targetFormat, setTargetFormat] = useState<OutputFormat>(loadSavedFormat);
  const [quality, setQuality] = useState<number>(loadSavedQuality);
  const [isConverting, setIsConverting] = useState(false);
  const [isPacking, setIsPacking] = useState(false);
  const [cancelRequested, setCancelRequested] = useState(false);
  const { announce } = useA11yAnnounce();
  const { t } = useI18n();

  usePageMeta({
    title: `${t('brand.name')} · ${t('hero.title')}`,
    description: t('landing.desc'),
    robots: 'index,follow',
  });

  const successCount = useMemo(() => items.filter((i) => i.status === 'success').length, [items]);

  const errorCount = useMemo(() => items.filter((i) => i.status === 'error').length, [items]);

  const totalOutputSize = useMemo(() => items.reduce((s, i) => s + (i.outputSize ?? 0), 0), [items]);

  // 每张图片的预估输出大小（随目标格式和质量实时更新）
  const itemsWithEstimate = useMemo(() => {
    return items.map((item) => {
      if (item.status === 'success' && item.outputSize !== undefined) {
        return item;
      }
      const est = estimateOutputSize(
        item.originalWidth,
        item.originalHeight,
        item.originalSize,
        item.originalFormat,
        targetFormat,
        quality,
      );
      return { ...item, estimatedSize: est };
    });
  }, [items, targetFormat, quality]);

  const totalEstimate = useMemo(() => {
    const totalOriginal = items.reduce((s, i) => s + i.originalSize, 0);
    let estMin = 0;
    let estMax = 0;
    let estAvg = 0;
    let count = 0;
    for (const item of itemsWithEstimate) {
      if (item.status === 'success' && item.outputSize !== undefined) {
        estMin += item.outputSize;
        estMax += item.outputSize;
        estAvg += item.outputSize;
        count += 1;
      } else if (item.estimatedSize) {
        estMin += item.estimatedSize.min;
        estMax += item.estimatedSize.max;
        estAvg += item.estimatedSize.avg;
        count += 1;
      }
    }
    return {
      totalOriginal,
      estimated: count > 0 ? { min: estMin, max: estMax, avg: estAvg } : null,
      estimatedCount: count,
    };
  }, [items, itemsWithEstimate]);

  const handleFormatChange = useCallback((format: OutputFormat) => {
    setTargetFormat(format);
    scopedStorage.setItem(STORAGE_KEY_FORMAT, format);
  }, []);

  const handleQualityChange = useCallback((q: number) => {
    setQuality(q);
    scopedStorage.setItem(STORAGE_KEY_QUALITY, String(q));
  }, []);

  const handleFilesSelected = useCallback((files: File[]) => {
    const newItems: IImageItem[] = files.map((file) => {
      const ext = getExtFromFileName(file.name) || file.type.split('/')[1] || 'unknown';
      // 仅浏览器原生支持的图片格式可以直接用文件 URL 预览
      const nativeFormats = ['jpg', 'jpeg', 'png', 'gif', 'webp', 'bmp', 'ico'];
      let previewUrl: string | undefined;
      if (
        nativeFormats.includes(ext) ||
        (file.type.startsWith('image/') &&
          ext !== 'tiff' &&
          ext !== 'tif' &&
          ext !== 'svg' &&
          ext !== 'heic' &&
          ext !== 'heif' &&
          ext !== 'avif')
      ) {
        previewUrl = createObjectURLSafe(file);
      }
      return {
        id: genId(),
        file,
        name: file.name,
        originalFormat: ext,
        originalSize: file.size,
        status: 'pending' as const,
        previewUrl,
      };
    });
    setItems((prev) => [...prev, ...newItems]);

    // 异步加载每张图片的尺寸信息 + 生成预览图（非原生格式需加载后生成）
    newItems.forEach((item) => {
      loadImageFile(item.file)
        .then(({ width, height }) => {
          // 如果没有原生预览（tiff/heic/svg 等），加载成功后用 canvas 生成缩略图
          if (!item.previewUrl) {
            loadImageFile(item.file)
              .then(({ image }) => {
                if (image) {
                  const canvas = document.createElement('canvas');
                  const maxDim = 200;
                  const scale = Math.min(maxDim / image.naturalWidth, maxDim / image.naturalHeight, 1);
                  canvas.width = Math.round(image.naturalWidth * scale);
                  canvas.height = Math.round(image.naturalHeight * scale);
                  const ctx = canvas.getContext('2d');
                  if (ctx) {
                    ctx.fillStyle = '#ffffff';
                    ctx.fillRect(0, 0, canvas.width, canvas.height);
                    ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
                    const thumbUrl = canvas.toDataURL('image/jpeg', 0.7);
                    setItems((prev) =>
                      prev.map((i) =>
                        i.id === item.id
                          ? { ...i, originalWidth: width, originalHeight: height, previewUrl: thumbUrl }
                          : i,
                      ),
                    );
                    return;
                  }
                }
                setItems((prev) =>
                  prev.map((i) =>
                    i.id === item.id ? { ...i, originalWidth: width, originalHeight: height } : i,
                  ),
                );
              })
              .catch(() => {
                setItems((prev) =>
                  prev.map((i) =>
                    i.id === item.id ? { ...i, originalWidth: width, originalHeight: height } : i,
                  ),
                );
              });
          } else {
            setItems((prev) =>
              prev.map((i) =>
                i.id === item.id ? { ...i, originalWidth: width, originalHeight: height } : i,
              ),
            );
          }
        })
        .catch(() => {
          // 读取失败则保持无尺寸，预估将基于原文件大小粗略计算
        });
    });
  }, []);

  const handleRemoveItem = useCallback((id: string) => {
    setItems((prev) => {
      const item = prev.find((i) => i.id === id);
      if (item) {
        revokeObjectURLSafe(item.previewUrl);
        revokeObjectURLSafe(item.outputUrl);
      }
      return prev.filter((i) => i.id !== id);
    });
  }, []);

  const handleClearAll = useCallback(() => {
    setItems((prev) => {
      for (const item of prev) {
        revokeObjectURLSafe(item.previewUrl);
        revokeObjectURLSafe(item.outputUrl);
      }
      return [];
    });
  }, []);

  const handleStartConvert = useCallback(async () => {
    if (isConverting || items.length === 0) return;

    setIsConverting(true);
    setCancelRequested(false);
    announce(t('a11y.startConvert', { n: items.length }));

    const pendingIds = items
      .filter((i) => i.status === 'pending' || i.status === 'error')
      .map((i) => i.id);

    let success = 0;
    let failed = 0;

    for (const id of pendingIds) {
      if (cancelRequested) break;

      setItems((prev) => prev.map((i) => (i.id === id ? { ...i, status: 'converting' as const } : i)));

      const currentItem = items.find((i) => i.id === id);
      if (!currentItem) continue;

      try {
        const result = await convertImage(currentItem.file, targetFormat, quality);
        const outputUrl = createObjectURLSafe(result.blob);

        setItems((prev) =>
          prev.map((i) =>
            i.id === id
              ? {
                  ...i,
                  status: 'success' as const,
                  outputFormat: targetFormat,
                  outputWidth: result.width,
                  outputHeight: result.height,
                  outputSize: result.blob.size,
                  outputBlob: result.blob,
                  outputUrl,
                }
              : i,
          ),
        );
        success += 1;
      } catch (err) {
        const message = err instanceof Error ? err.message : 'unknown error';
        setItems((prev) =>
          prev.map((i) =>
            i.id === id
              ? {
                  ...i,
                  status: 'error' as const,
                  errorMessage: message,
                }
              : i,
          ),
        );
        failed += 1;
      }
    }

    setIsConverting(false);
    setCancelRequested(false);

    if (cancelRequested) {
      announce(t('a11y.convertCancelled'));
    } else {
      const failedSuffix = failed > 0 ? t('a11y.convertFailedSuffix', { n: failed }) : '';
      announce(t('a11y.convertComplete', { success, failedSuffix }));
    }
  }, [isConverting, items, targetFormat, quality, cancelRequested, announce, t]);

  const handleDownloadAll = useCallback(async () => {
    if (isPacking) return;
    setIsPacking(true);
    announce(t('a11y.packing'));
    try {
      const zipBlob = await packImagesToZip(items);
      const dateStr = new Date().toISOString().slice(0, 10);
      downloadZip(zipBlob, `converted_${dateStr}.zip`);
      announce(t('a11y.packDone'));
    } catch {
      announce(t('a11y.packFailed'));
    } finally {
      setIsPacking(false);
    }
  }, [items, isPacking, announce, t]);

  const listProps = {
    items: itemsWithEstimate,
    onRemoveItem: handleRemoveItem,
    totalOriginal: totalEstimate.totalOriginal,
    estimatedTotal: totalEstimate.estimated,
    targetFormat,
    successCount,
  };

  const summaryProps = {
    items: itemsWithEstimate,
    totalOriginal: totalEstimate.totalOriginal,
    estimatedTotal: totalEstimate.estimated,
    targetFormat,
    isConverting,
    isPacking,
    onStartConvert: handleStartConvert,
    onDownloadAll: handleDownloadAll,
    onClearAll: handleClearAll,
    successCount,
    errorCount,
    totalOutputSize,
  };

  return (
    <div className="min-h-screen bg-background">
      {/* 精简工具栏：返回介绍页 + 品牌 + 语言切换 */}
      <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/85 backdrop-blur-md">
        <div className="mx-auto flex h-14 w-full max-w-6xl items-center justify-between gap-3 px-4 md:px-6">
          <Link
            to="/"
            aria-label={t('convert.toolbar.back')}
            title={t('convert.toolbar.back')}
            className="group flex min-w-0 items-center gap-2 rounded-lg py-1 pr-1 transition-opacity hover:opacity-75"
          >
            <span className="flex size-7 shrink-0 items-center justify-center rounded-lg border border-border bg-card text-muted-foreground transition-colors group-hover:text-foreground">
              <ArrowLeft className="size-3.5" aria-hidden="true" />
            </span>
            <BrandMark size="sm" />
          </Link>

          <div className="flex shrink-0 items-center gap-2">
            <Badge
              variant="outline"
              className="hidden h-6 items-center gap-1 rounded-full border-success/40 bg-success/10 px-2.5 text-[11px] font-medium text-success-foreground sm:inline-flex"
            >
              <ShieldCheck className="size-3" aria-hidden="true" />
              {t('hero.safetyBadgeShort')}
            </Badge>
            <LanguageSwitcher />
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl px-4 pb-12 md:px-6 md:pb-16">
        <div className="flex flex-col gap-1 pt-5 md:pt-7">
          <h1 className="text-[18px] font-semibold tracking-tight text-foreground md:text-[21px]">
            {t('hero.title')}
          </h1>
          <p className="text-[12px] text-muted-foreground md:text-[13px]">{t('landing.eyebrow')}</p>
        </div>

        {/* 工作区 */}
        <div className="mt-5 w-full md:mt-6">
          {/* 移动端：上传 → 配置 → 列表 → 汇总 */}
          <div className="space-y-4 lg:hidden">
            <UploadSection onFilesSelected={handleFilesSelected} idPrefix="m-upload" />
            <ConfigSection
              targetFormat={targetFormat}
              onFormatChange={handleFormatChange}
              quality={quality}
              onQualityChange={handleQualityChange}
              isConverting={isConverting}
              hasItems={items.length > 0}
              onStartConvert={handleStartConvert}
              successCount={successCount}
              showMainAction
              idPrefix="m-config"
            />
            <ImageListSection {...listProps} idPrefix="m-list" />
            <SummaryPanel {...summaryProps} showConvertButton={false} />
          </div>

          {/* 桌面端：左 8 主视觉（上传 + 列表） | 右 4 配置与操作（sticky） */}
          <div className="hidden items-start gap-6 lg:grid lg:grid-cols-12">
            <div className="col-span-8 space-y-4">
              <UploadSection onFilesSelected={handleFilesSelected} idPrefix="d-upload" />
              <ImageListSection {...listProps} idPrefix="d-list" />
            </div>
            <div className="col-span-4">
              <div className="sticky top-20 space-y-4">
                <ConfigSection
                  targetFormat={targetFormat}
                  onFormatChange={handleFormatChange}
                  quality={quality}
                  onQualityChange={handleQualityChange}
                  isConverting={isConverting}
                  hasItems={items.length > 0}
                  onStartConvert={handleStartConvert}
                  successCount={successCount}
                  showMainAction={false}
                  idPrefix="d-config"
                />
                <SummaryPanel {...summaryProps} showConvertButton />
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
