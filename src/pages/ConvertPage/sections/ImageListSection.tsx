import { memo, useState, useEffect } from 'react';
import {
  FileImage,
  X,
  Calculator,
  Info,
  CheckCircle2,
  XCircle,
  Loader2,
  Download,
  Eye,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { Image } from '@/components/ui/image';
import ImagePreview from '@/components/ImagePreview';
import { cn } from '@/lib/utils';
import { formatBytes } from '@/utils/sizeEstimator';
import { downloadBlob } from '@/utils/zip';
import { usePrefersReducedMotion } from '@/hooks/use-prefers-reduced-motion';
import { useI18n, FORMAT_DICTIONARIES } from '@/i18n/I18nContext';
import type { IImageItem, OutputFormat } from '@/types/image';

interface ImageListSectionProps {
  items: IImageItem[];
  onRemoveItem: (id: string) => void;
  totalOriginal: number;
  estimatedTotal: { min: number; max: number; avg: number } | null;
  targetFormat: OutputFormat;
  successCount: number;
  /** 同一页面存在多份列表时用于区分 DOM id（移动端 / 桌面端） */
  idPrefix?: string;
}

function ImageListSection({
  items,
  onRemoveItem,
  totalOriginal,
  estimatedTotal,
  targetFormat,
  successCount,
  idPrefix = 'list',
}: ImageListSectionProps) {
  const [previewIndex, setPreviewIndex] = useState<number | null>(null);
  const reducedMotion = usePrefersReducedMotion();
  const { t, lang } = useI18n();
  const outputFmtDict = FORMAT_DICTIONARIES[lang]?.output ?? FORMAT_DICTIONARIES['zh-CN'].output;
  const titleId = `${idPrefix}-image-list-title`;

  // 监听预览左右切换导航事件
  useEffect(() => {
    const handleNav = (e: Event) => {
      const custom = e as CustomEvent<{ direction: number }>;
      const dir = custom.detail.direction;
      setPreviewIndex((prev) => {
        if (prev === null) return prev;
        const next = prev + dir;
        if (next < 0 || next >= items.length) return prev;
        return next;
      });
    };
    window.addEventListener('image-preview-nav', handleNav);
    return () => window.removeEventListener('image-preview-nav', handleNav);
  }, [items.length]);

  const handleDownload = (item: IImageItem) => {
    if (!item.outputBlob || !item.outputFormat) return;
    const baseName = item.name.replace(/\.[^.]+$/, '');
    downloadBlob(item.outputBlob, `${baseName}.${item.outputFormat}`);
  };

  const formatSize = (bytes?: number): string => {
    if (!bytes) return '-';
    return formatBytes(bytes);
  };

  const getStatusBadge = (status: IImageItem['status']) => {
    switch (status) {
      case 'pending':
        return (
          <Badge variant="outline" className="h-5 rounded-full border-border bg-muted px-2.5 text-[11px] font-medium text-muted-foreground">
            {t('results.status.pending')}
          </Badge>
        );
      case 'converting':
        return (
          <Badge variant="outline" className="h-5 rounded-full border-info/40 bg-info/10 px-2.5 text-[11px] font-medium text-info-foreground">
            <Loader2 className={cn('mr-1 size-3', !reducedMotion && 'animate-spin')} aria-hidden="true" />
            {t('results.status.converting')}
          </Badge>
        );
      case 'success':
        return (
          <Badge variant="outline" className="h-5 rounded-full border-success/40 bg-success/10 px-2.5 text-[11px] font-medium text-success-foreground">
            <CheckCircle2 className="mr-1 size-3" aria-hidden="true" />
            {t('results.status.success')}
          </Badge>
        );
      case 'error':
        return (
          <Badge variant="outline" className="h-5 rounded-full border-destructive/40 bg-destructive/10 px-2.5 text-[11px] font-medium text-destructive-foreground">
            <XCircle className="mr-1 size-3" aria-hidden="true" />
            {t('results.status.error')}
          </Badge>
        );
      default:
        return null;
    }
  };

  const calcSizeChange = (item: IImageItem): string | null => {
    if (!item.outputSize || !item.originalSize) return null;
    const ratio = ((item.outputSize - item.originalSize) / item.originalSize) * 100;
    if (ratio > 0) return `+${ratio.toFixed(1)}%`;
    return `${ratio.toFixed(1)}%`;
  };

  const calcEstimateChange = (item: IImageItem): string | null => {
    if (!item.estimatedSize || !item.originalSize) return null;
    const ratio = ((item.estimatedSize.avg - item.originalSize) / item.originalSize) * 100;
    if (ratio > 0) return `+${ratio.toFixed(1)}%`;
    return `${ratio.toFixed(1)}%`;
  };

  const calcAccuracy = (item: IImageItem): string | null => {
    if (!item.outputSize || !item.estimatedSize) return null;
    const diff = (Math.abs(item.outputSize - item.estimatedSize.avg) / item.estimatedSize.avg) * 100;
    return t('results.deviation', { p: `${diff.toFixed(1)}%` });
  };

  const fmtLabel = outputFmtDict[targetFormat]?.label ?? targetFormat.toUpperCase();

  return (
    <section aria-labelledby={titleId} className="w-full">
      {/* 列表标题栏 */}
      <header className="mb-3 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-col gap-1">
          <h2
            id={titleId}
            className="flex items-center gap-2 text-[15px] font-semibold tracking-tight text-foreground md:text-[16px]"
          >
            <span className="flex size-7 shrink-0 items-center justify-center rounded-lg border border-border bg-muted">
              <FileImage className="size-3.5 text-foreground" aria-hidden="true" />
            </span>
            {t('results.title')}
            <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full border border-border bg-muted px-1.5 text-[11px] font-medium tabular-nums text-muted-foreground">
              {items.length}
            </span>
          </h2>
          {items.length > 0 && (
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 pl-9 text-[12px] text-muted-foreground">
              <span>{t('upload.originalSize', { size: formatBytes(totalOriginal) })}</span>
              {estimatedTotal && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="flex items-center gap-1">
                    <Calculator className="size-3 shrink-0 text-success-foreground" aria-hidden="true" />
                    <span>
                      {t('results.estimated', { format: fmtLabel })}
                      <span className="ml-1 font-medium tabular-nums text-foreground">
                        {formatBytes(estimatedTotal.min)} ~ {formatBytes(estimatedTotal.max)}
                      </span>
                    </span>
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Info className="size-3 shrink-0 cursor-help text-muted-foreground" aria-label={t('upload.estimateInfo')} />
                        </TooltipTrigger>
                        <TooltipContent className="max-w-xs text-[12px]">
                          {t('upload.estimateInfo')}
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  </span>
                </>
              )}
            </div>
          )}
        </div>
      </header>

      {/* 图片列表 */}
      {items.length === 0 ? (
        <Card className="rounded-2xl border-dashed p-8 text-center md:p-10">
          <div className="flex flex-col items-center gap-3">
            <div className="flex size-12 items-center justify-center rounded-xl border border-border bg-muted">
              <FileImage className="size-5 text-muted-foreground" aria-hidden="true" />
            </div>
            <div className="space-y-1">
              <p className="text-[14px] font-medium text-foreground">{t('results.empty.title')}</p>
              <p className="text-[12px] text-muted-foreground">{t('results.empty.desc')}</p>
            </div>
          </div>
        </Card>
      ) : (
        <ul
          className="space-y-2.5"
          aria-label={t('results.listAria', { total: items.length, success: successCount })}
          aria-live="polite"
        >
          {items.map((item, idx) => (
            <li key={item.id}>
              <Card
                className={cn(
                  'rounded-2xl p-3 md:p-4',
                  !reducedMotion && 'transition-colors duration-150',
                  item.status === 'success' && 'border-success/40',
                  item.status === 'error' && 'border-destructive/40',
                )}
              >
                {/* 手机端：上下布局 | 桌面端：左右布局 */}
                <div className="flex flex-col items-start gap-3 md:flex-row md:gap-4">
                  <div className="flex w-full items-start gap-3 md:w-auto">
                    <div className="flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border bg-muted md:size-20">
                      {item.previewUrl ? (
                        <button
                          type="button"
                          className="size-full text-left hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-foreground focus:ring-offset-1"
                          onClick={() => setPreviewIndex(idx)}
                          aria-label={`${t('results.preview')} ${item.name}`}
                        >
                          <Image src={item.previewUrl} alt="" className="size-full object-cover" />
                        </button>
                      ) : (
                        <FileImage className="size-5 text-muted-foreground md:size-6" aria-hidden="true" />
                      )}
                    </div>

                    {/* 移动端信息区 */}
                    <div className="min-w-0 flex-1 space-y-1.5 md:hidden">
                      <div className="flex min-w-0 items-start justify-between gap-2">
                        <span className="flex-1 truncate text-[13px] font-medium text-foreground">{item.name}</span>
                        {getStatusBadge(item.status)}
                      </div>
                      <div className="flex flex-wrap gap-x-3 gap-y-0.5 text-[12px] text-muted-foreground">
                        <span>
                          {item.originalFormat.toUpperCase()}
                          {item.originalWidth && item.originalHeight && (
                            <span className="ml-0.5">
                              {item.originalWidth}×{item.originalHeight}
                            </span>
                          )}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="text-foreground">{formatSize(item.originalSize)}</span>
                      </div>

                      {/* 移动端：预估/输出大小 */}
                      {item.status !== 'success' && item.estimatedSize && (
                        <div className="flex flex-wrap items-center gap-1 text-xs">
                          <Calculator className="size-3 shrink-0 text-success-foreground" aria-hidden="true" />
                          <span className="text-muted-foreground">
                            {t('results.estimated', { format: fmtLabel })}
                          </span>
                          <span
                            className={cn(
                              'font-medium tabular-nums',
                              item.estimatedSize.avg < item.originalSize ? 'text-success-foreground' : 'text-warning-foreground',
                            )}
                          >
                            {formatSize(item.estimatedSize.min)} ~ {formatSize(item.estimatedSize.max)}
                          </span>
                          {calcEstimateChange(item) && (
                            <span
                              className={cn(
                                'tabular-nums',
                                item.estimatedSize.avg < item.originalSize ? 'text-success-foreground' : 'text-warning-foreground',
                              )}
                            >
                              ({calcEstimateChange(item)})
                            </span>
                          )}
                        </div>
                      )}
                      {item.status === 'success' && item.outputFormat && (
                        <div className="space-y-0.5 text-xs">
                          <div className="text-muted-foreground">
                            {t('results.output')}
                            {item.outputFormat.toUpperCase()}
                            {item.outputWidth && item.outputHeight && (
                              <span className="ml-0.5">
                                ({item.outputWidth}×{item.outputHeight})
                              </span>
                            )}
                          </div>
                          <div>
                            <span
                              className={cn(
                                'font-medium tabular-nums',
                                item.outputSize !== undefined && item.outputSize < item.originalSize && 'text-success-foreground',
                                item.outputSize !== undefined && item.outputSize > item.originalSize && 'text-warning-foreground',
                              )}
                            >
                              {formatSize(item.outputSize)}
                            </span>
                            <span className="ml-1 text-muted-foreground">({calcSizeChange(item) || ''})</span>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* 桌面端信息区：2 列，原始 + 输出 */}
                  <div className="hidden min-w-0 flex-1 space-y-1.5 md:block">
                    <div className="flex min-w-0 items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setPreviewIndex(idx)}
                        className={cn(
                          'truncate text-left font-medium text-foreground transition-colors',
                          'hover:text-primary focus:outline-none focus-visible:text-primary focus-visible:underline',
                        )}
                        aria-label={`${item.name}，${t('results.preview').toLowerCase()}`}
                      >
                        {item.name}
                      </button>
                      {getStatusBadge(item.status)}
                    </div>

                    <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-xs text-muted-foreground">
                      <div>
                        <span className="mb-0.5 block text-[11px] uppercase tracking-wide text-muted-foreground/80">
                          {t('results.original')}
                        </span>
                        <div className="font-medium text-foreground">
                          {item.originalFormat.toUpperCase()}
                          {item.originalWidth && item.originalHeight && (
                            <span className="ml-1 font-normal text-muted-foreground">
                              {item.originalWidth}×{item.originalHeight}
                            </span>
                          )}
                          <span className="ml-1.5 font-normal tabular-nums text-muted-foreground">
                            · {formatSize(item.originalSize)}
                          </span>
                        </div>
                      </div>
                      <div>
                        <span className="mb-0.5 block text-[11px] uppercase tracking-wide text-muted-foreground/80">
                          {t('results.output')}
                        </span>
                        <div className="font-medium text-foreground">
                          {item.status === 'success' && item.outputFormat ? (
                            <>
                              {item.outputFormat.toUpperCase()}
                              {item.outputWidth && item.outputHeight && (
                                <span className="ml-1 font-normal text-muted-foreground">
                                  ({item.outputWidth}×{item.outputHeight})
                                </span>
                              )}
                              <span className="ml-1.5 font-normal tabular-nums text-muted-foreground">
                                · {formatSize(item.outputSize)}
                              </span>
                              {calcSizeChange(item) && (
                                <span
                                  className={cn(
                                    'ml-1 font-normal tabular-nums',
                                    (item.outputSize ?? 0) < item.originalSize ? 'text-success-foreground' : 'text-warning-foreground',
                                  )}
                                >
                                  ({calcSizeChange(item)})
                                </span>
                              )}
                            </>
                          ) : item.estimatedSize ? (
                            <>
                              <span className="font-normal text-muted-foreground">
                                {t('results.estimated', { format: fmtLabel })}
                              </span>
                              <span className="ml-1 tabular-nums">
                                {formatSize(item.estimatedSize.min)} ~ {formatSize(item.estimatedSize.max)}
                              </span>
                              {calcEstimateChange(item) && (
                                <span
                                  className={cn(
                                    'ml-1 font-normal tabular-nums',
                                    item.estimatedSize.avg < item.originalSize ? 'text-success-foreground' : 'text-warning-foreground',
                                  )}
                                >
                                  ({calcEstimateChange(item)})
                                </span>
                              )}
                            </>
                          ) : (
                            <span className="font-normal text-muted-foreground">-</span>
                          )}
                        </div>
                      </div>
                    </div>

                    {item.status === 'error' && item.errorMessage && (
                      <div className="mt-1 flex items-start gap-1.5 text-[12px] text-destructive-foreground">
                        <XCircle className="mt-[2px] size-3.5 shrink-0" aria-hidden="true" />
                        <span className="leading-relaxed">
                          {t('results.error.title', { msg: item.errorMessage })}
                        </span>
                      </div>
                    )}

                    {item.status === 'success' && calcAccuracy(item) && (
                      <div className="mt-1 flex items-center gap-1 text-[11px] text-muted-foreground">
                        <Calculator className="size-3 shrink-0" aria-hidden="true" />
                        <span className="tabular-nums">{calcAccuracy(item)}</span>
                      </div>
                    )}
                  </div>

                  {/* 操作按钮 */}
                  <div className="flex w-full items-center gap-2 md:w-auto md:flex-col md:items-end md:justify-between md:self-stretch">
                    <div className="flex items-center gap-1.5">
                      <Button
                        size="icon"
                        variant="outline"
                        className="size-8 rounded-lg text-foreground hover:border-muted-foreground/40 hover:text-primary"
                        onClick={() => setPreviewIndex(idx)}
                        aria-label={`${t('results.preview')} ${item.name}`}
                        title={t('results.preview')}
                      >
                        <Eye className="size-3.5" aria-hidden="true" />
                      </Button>
                      {item.status === 'success' && (
                        <Button
                          size="icon"
                          variant="default"
                          className="size-8 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90"
                          onClick={() => handleDownload(item)}
                          aria-label={`${t('results.download')} ${item.name}`}
                          title={t('results.download')}
                        >
                          <Download className="size-3.5" aria-hidden="true" />
                        </Button>
                      )}
                    </div>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="ml-auto size-8 rounded-lg text-muted-foreground hover:text-destructive-foreground md:ml-0 md:self-start"
                      onClick={() => onRemoveItem(item.id)}
                      aria-label={`${t('upload.remove')} ${item.name}`}
                      title={t('upload.remove')}
                    >
                      <X className="size-4" aria-hidden="true" />
                    </Button>
                  </div>
                </div>

                {/* 移动端：状态详细说明 */}
                <div className="mt-2 md:hidden">
                  {item.status === 'error' && item.errorMessage && (
                    <div className="flex items-start gap-1.5 text-[12px] text-destructive-foreground">
                      <XCircle className="mt-[2px] size-3.5 shrink-0" aria-hidden="true" />
                      <span className="leading-relaxed">
                        {t('results.error.titleShort', { msg: item.errorMessage })}
                      </span>
                    </div>
                  )}
                  {item.status === 'success' && calcAccuracy(item) && (
                    <div className="flex items-center gap-1 text-[11px] text-muted-foreground">
                      <Calculator className="size-3 shrink-0" aria-hidden="true" />
                      <span className="tabular-nums">{calcAccuracy(item)}</span>
                    </div>
                  )}
                </div>
              </Card>
            </li>
          ))}
        </ul>
      )}

      <ImagePreview
        items={items}
        openIndex={previewIndex}
        onOpenChange={(open) => !open && setPreviewIndex(null)}
      />
    </section>
  );
}

export default memo(ImageListSection);
