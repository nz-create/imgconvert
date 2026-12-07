import { memo, useMemo } from 'react';
import { Download, FileImage, CheckCircle2, XCircle, Clock, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { formatBytes } from '@/utils/sizeEstimator';
import { usePrefersReducedMotion } from '@/hooks/use-prefers-reduced-motion';
import { useI18n, FORMAT_DICTIONARIES } from '@/i18n/I18nContext';
import type { IImageItem, OutputFormat } from '@/types/image';

interface SummaryPanelProps {
  items: IImageItem[];
  totalOriginal: number;
  estimatedTotal: { min: number; max: number; avg: number } | null;
  targetFormat: OutputFormat;
  isConverting: boolean;
  isPacking: boolean;
  onStartConvert: () => void;
  onDownloadAll: () => void;
  onClearAll: () => void;
  successCount: number;
  errorCount: number;
  totalOutputSize: number;
  /** 是否显示主转换按钮（桌面端显示；移动端已在配置卡内提供） */
  showConvertButton?: boolean;
}

function SummaryPanel({
  items,
  totalOriginal,
  estimatedTotal,
  targetFormat,
  isConverting,
  isPacking,
  onStartConvert,
  onDownloadAll,
  onClearAll,
  successCount,
  errorCount,
  totalOutputSize,
  showConvertButton = true,
}: SummaryPanelProps) {
  const { t, lang } = useI18n();
  const reducedMotion = usePrefersReducedMotion();
  const outputFmtDict = FORMAT_DICTIONARIES[lang]?.output ?? FORMAT_DICTIONARIES['zh-CN'].output;
  const hasItems = items.length > 0;
  const hasAnyResult = successCount > 0 || errorCount > 0;

  const sizeDelta = useMemo(() => {
    if (!hasAnyResult || totalOriginal === 0 || totalOutputSize === 0) return null;
    const ratio = ((totalOutputSize - totalOriginal) / totalOriginal) * 100;
    return { ratio, saved: ratio < 0 };
  }, [hasAnyResult, totalOriginal, totalOutputSize]);

  const fmtLabel = outputFmtDict[targetFormat]?.label ?? targetFormat.toUpperCase();

  const stats = [
    {
      icon: FileImage,
      label: 'count',
      value: String(items.length),
      sub: t('upload.selectedCount', { n: items.length }),
      tint: 'text-foreground',
    },
    {
      icon: CheckCircle2,
      label: 'success',
      value: String(successCount),
      sub: t('results.status.success'),
      tint: 'text-success-foreground',
    },
    {
      icon: XCircle,
      label: 'error',
      value: String(errorCount),
      sub: t('results.status.error'),
      tint: errorCount > 0 ? 'text-destructive-foreground' : 'text-muted-foreground',
    },
  ];

  return (
    <aside aria-label={t('summary.title')} className="w-full">
      <Card className="space-y-4 rounded-2xl p-4 md:p-5">
        {/* 标题区 */}
        <header className="flex items-center justify-between gap-2">
          <h3 className="flex items-center gap-2 text-[15px] font-semibold tracking-tight text-foreground md:text-[16px]">
            <span className="flex size-7 shrink-0 items-center justify-center rounded-lg border border-border bg-muted">
              <Clock className="size-4 text-foreground" aria-hidden="true" />
            </span>
            {t('summary.title')}
          </h3>
          {hasItems && (
            <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full border border-border bg-muted px-1.5 text-[11px] font-medium tabular-nums text-muted-foreground">
              {items.length}
            </span>
          )}
        </header>

        <div className="border-t border-border" aria-hidden="true" />

        {/* 状态数字 */}
        {hasItems ? (
          <div className="grid grid-cols-3 gap-2">
            {stats.map((s) => {
              const Icon = s.icon;
              return (
                <div key={s.label} className="space-y-1 rounded-xl border border-border bg-muted/60 p-2.5 text-center">
                  <Icon className={cn('mx-auto size-4', s.tint)} aria-hidden="true" />
                  <div className={cn('text-[20px] font-semibold leading-none tracking-tight tabular-nums md:text-[22px]', s.tint)}>
                    {s.value}
                  </div>
                  <div className="truncate text-[11px] text-muted-foreground">{s.sub}</div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-border bg-muted/40 p-4 text-center">
            <p className="text-[12px] text-muted-foreground">{t('config.uploadHint')}</p>
          </div>
        )}

        {/* 大小对比 */}
        {hasItems && (
          <div className="space-y-2 rounded-xl border border-border bg-accent/30 p-3">
            <div className="flex items-center justify-between text-[12px]">
              <span className="text-muted-foreground">{t('upload.originalSize', { size: '' }).trim()}</span>
              <span className="font-medium tabular-nums text-foreground">{formatBytes(totalOriginal)}</span>
            </div>
            {hasAnyResult && totalOutputSize > 0 ? (
              <div className="flex items-center justify-between text-[12px]">
                <span className="text-muted-foreground">
                  {t('results.output')}
                  <span className="ml-1 text-[11px]">{fmtLabel}</span>
                </span>
                <span className="font-semibold tabular-nums text-success-foreground">
                  {formatBytes(totalOutputSize)}
                  {sizeDelta && (
                    <span className="ml-1 text-[11px] font-medium">
                      ({sizeDelta.ratio > 0 ? '+' : ''}
                      {sizeDelta.ratio.toFixed(1)}%)
                    </span>
                  )}
                </span>
              </div>
            ) : estimatedTotal ? (
              <div className="flex items-center justify-between text-[12px]">
                <span className="text-muted-foreground">{t('results.estimated', { format: fmtLabel })}</span>
                <span className="font-medium tabular-nums text-foreground">
                  {formatBytes(estimatedTotal.min)} ~ {formatBytes(estimatedTotal.max)}
                </span>
              </div>
            ) : null}
          </div>
        )}

        {/* 主操作按钮组 */}
        <div className="space-y-2">
          {showConvertButton && (
            <Button
              variant="default"
              size="lg"
              onClick={onStartConvert}
              disabled={isConverting || !hasItems}
              aria-busy={isConverting}
              className={cn(
                'h-11 w-full gap-2 rounded-lg bg-foreground text-[13px] font-medium text-background hover:bg-foreground/90',
                !reducedMotion && 'transition-all duration-150',
              )}
            >
              <Sparkles className="size-4" aria-hidden="true" />
              {isConverting
                ? t('config.converting', { n: successCount })
                : hasItems
                  ? t('config.startConvert')
                  : t('config.pleaseSelect')}
            </Button>
          )}

          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={onClearAll}
              disabled={!hasItems || isConverting}
              className="h-9 flex-1 rounded-lg text-[12px] text-muted-foreground hover:text-destructive-foreground"
            >
              {t('upload.clearAll')}
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={onDownloadAll}
              disabled={isPacking || successCount === 0}
              className="h-9 flex-1 gap-1.5 rounded-lg text-[12px] font-medium text-foreground"
            >
              <Download className="size-3.5" aria-hidden="true" />
              {isPacking ? `${t('results.downloadAll')}...` : t('results.downloadAll')}
            </Button>
          </div>
        </div>
      </Card>
    </aside>
  );
}

export default memo(SummaryPanel);
