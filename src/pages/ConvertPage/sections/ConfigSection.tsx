import { memo, useMemo } from 'react';
import { Settings, Sparkles, Info, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { OUTPUT_FORMATS, isLossyFormat, isOutputSupported } from '@/utils/format';
import { cn } from '@/lib/utils';
import { usePrefersReducedMotion } from '@/hooks/use-prefers-reduced-motion';
import { useI18n, FORMAT_DICTIONARIES } from '@/i18n/I18nContext';
import type { OutputFormat } from '@/types/image';

interface ConfigSectionProps {
  targetFormat: OutputFormat;
  onFormatChange: (format: OutputFormat) => void;
  quality: number;
  onQualityChange: (quality: number) => void;
  isConverting: boolean;
  hasItems: boolean;
  onStartConvert: () => void;
  successCount: number;
  /** 是否显示主转换按钮（移动端在配置卡内展示，桌面端由汇总面板承担） */
  showMainAction?: boolean;
  /** 同一页面存在多份配置卡时用于区分 DOM id */
  idPrefix?: string;
}

const QUICK_QUALITIES = [
  { value: 0.6, key: 'config.quickQuality.small' },
  { value: 0.8, key: 'config.quickQuality.balanced' },
  { value: 0.95, key: 'config.quickQuality.high' },
];

function ConfigSection({
  targetFormat,
  onFormatChange,
  quality,
  onQualityChange,
  isConverting,
  hasItems,
  onStartConvert,
  successCount,
  showMainAction = true,
  idPrefix = 'config',
}: ConfigSectionProps) {
  const lossy = isLossyFormat(targetFormat);
  const supported = isOutputSupported(targetFormat);
  const reducedMotion = usePrefersReducedMotion();
  const { t, lang } = useI18n();

  const titleId = `${idPrefix}-config-title`;
  const formatLabelId = `${idPrefix}-target-format-label`;
  const formatDescId = `${idPrefix}-target-format-desc`;
  const qualitySliderId = `${idPrefix}-quality-slider`;
  const qualityDescId = `${idPrefix}-quality-desc`;
  const qualityValueId = `${idPrefix}-quality-value`;

  const formatItems = useMemo(() => {
    const fmtDict = FORMAT_DICTIONARIES[lang]?.output ?? FORMAT_DICTIONARIES['zh-CN'].output;
    return OUTPUT_FORMATS.map((fmt) => ({
      value: fmt,
      label: fmtDict[fmt]?.label ?? fmt.toUpperCase(),
      desc: fmtDict[fmt]?.description ?? '',
      lossy: isLossyFormat(fmt),
      supported: isOutputSupported(fmt),
    }));
  }, [lang]);

  const quickQualities = QUICK_QUALITIES.map((q) => ({ ...q, label: t(q.key) }));

  const formatHint = lossy
    ? t('config.formatHint.lossy')
    : targetFormat === 'ico'
      ? t('config.formatHint.ico')
      : t('config.formatHint.lossless');

  return (
    <section aria-labelledby={titleId} className="w-full">
      <div className="space-y-4 rounded-2xl border border-border bg-card p-4 md:p-5">
        {/* 标题区 */}
        <header className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="flex size-7 shrink-0 items-center justify-center rounded-lg border border-border bg-muted">
              <Settings className="size-4 text-foreground" aria-hidden="true" />
            </div>
            <h2 id={titleId} className="text-[15px] font-semibold tracking-tight text-foreground md:text-[16px]">
              {t('config.title')}
            </h2>
          </div>
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  size="icon"
                  variant="ghost"
                  className="size-7 rounded-lg text-muted-foreground hover:text-foreground"
                  aria-label={t('config.aboutFormat')}
                >
                  <Info className="size-3.5" aria-hidden="true" />
                </Button>
              </TooltipTrigger>
              <TooltipContent className="max-w-xs text-[12px]">
                <p className="font-medium">{t('config.aboutFormat.title')}</p>
                <p>{t('config.aboutFormat.body')}</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </header>

        <div className="border-t border-border" aria-hidden="true" />

        {/* 目标格式 */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label id={formatLabelId} className="text-[12px] font-medium uppercase tracking-wide text-foreground">
              {t('config.targetFormat')}
            </Label>
            {!supported && (
              <Badge variant="outline" className="h-5 border-warning/50 bg-warning/10 px-2 text-[11px] font-medium text-warning-foreground">
                {t('config.willFallback')}
              </Badge>
            )}
          </div>
          <Select
            value={targetFormat}
            onValueChange={(v) => onFormatChange(v as OutputFormat)}
            disabled={isConverting}
            name={`${idPrefix}-target-format`}
          >
            <SelectTrigger
              className="h-9 w-full rounded-lg text-[13px] font-medium"
              aria-labelledby={formatLabelId}
              aria-describedby={formatDescId}
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent
              className="max-h-[320px] w-[min(360px,calc(100vw-2rem))] min-w-[var(--radix-select-trigger-width)] overflow-x-hidden"
              collisionPadding={8}
            >
              {formatItems.map((item) => {
                const badgeClass = item.lossy
                  ? 'text-warning-foreground border-warning/60 bg-warning/10'
                  : 'text-success-foreground border-success/60 bg-success/10';
                return (
                  <SelectItem
                    key={item.value}
                    value={item.value}
                    className="min-h-11 w-full py-2 md:min-h-10 [&>span:last-of-type]:w-full [&>span:last-of-type]:min-w-0"
                  >
                    <div className="flex w-full min-w-0 flex-col gap-1 pr-4">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-semibold text-foreground">{item.label}</span>
                        <Badge variant="outline" className={cn('h-5 px-2 text-[11px] font-medium tracking-wide md:text-xs', badgeClass)}>
                          {item.lossy ? t('formatCategory.lossy') : t('formatCategory.lossless')}
                        </Badge>
                        {!item.supported && (
                          <Badge variant="outline" className="h-5 border-border bg-muted/50 px-2 text-[11px] font-medium text-muted-foreground md:text-xs">
                            {t('formatCategory.needsFallback')}
                          </Badge>
                        )}
                      </div>
                      <p className="text-xs font-normal leading-relaxed break-words whitespace-normal text-muted-foreground">
                        {item.desc}
                      </p>
                    </div>
                  </SelectItem>
                );
              })}
            </SelectContent>
          </Select>
          <p id={formatDescId} className="text-xs leading-relaxed text-muted-foreground">
            {formatHint}
          </p>
        </div>

        {/* 图片质量 */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label htmlFor={qualitySliderId} className="text-[12px] font-medium uppercase tracking-wide text-foreground">
              {t('config.quality')}
            </Label>
            <span
              id={qualityValueId}
              className={cn('text-[14px] font-semibold tabular-nums', lossy ? 'text-foreground' : 'text-muted-foreground')}
              aria-live="polite"
              aria-atomic="true"
            >
              {Math.round(quality * 100)}%
            </span>
          </div>

          <Slider
            id={qualitySliderId}
            value={[quality]}
            onValueChange={(vals) => onQualityChange(vals[0])}
            min={0.1}
            max={1}
            step={0.05}
            disabled={isConverting || !lossy}
            aria-label={t('config.qualityAria')}
            aria-valuemin={10}
            aria-valuemax={100}
            aria-valuenow={Math.round(quality * 100)}
            aria-describedby={qualityDescId}
            className={cn(!lossy && 'pointer-events-none opacity-40')}
          />

          {lossy ? (
            <div className="flex items-center gap-1.5" role="group" aria-label={t('config.quickAria')}>
              {quickQualities.map((q) => {
                const active = Math.abs(quality - q.value) < 0.025;
                return (
                  <button
                    key={q.value}
                    type="button"
                    onClick={() => onQualityChange(q.value)}
                    disabled={isConverting}
                    aria-pressed={active}
                    aria-label={`${q.label}，${Math.round(q.value * 100)}%`}
                    className={cn(
                      'h-7 flex-1 rounded-lg border text-[11px] font-medium',
                      !reducedMotion && 'transition-all duration-150',
                      active
                        ? 'border-foreground bg-foreground text-background'
                        : 'border-border bg-background text-muted-foreground hover:border-muted-foreground/40 hover:text-foreground',
                      isConverting && 'cursor-not-allowed opacity-50',
                    )}
                  >
                    {q.label}
                  </button>
                );
              })}
            </div>
          ) : (
            <p id={qualityDescId} className="text-xs text-muted-foreground">
              {targetFormat === 'ico'
                ? t('config.lossy.qualityNotApplicableIco')
                : t('config.lossy.qualityNotApplicable')}
            </p>
          )}
        </div>

        {/* 安全提示条 */}
        <div role="note" className="flex items-center gap-2 rounded-xl border border-accent/60 bg-accent px-3 py-2.5">
          <ShieldCheck className="size-4 shrink-0 text-accent-foreground" aria-hidden="true" />
          <p
            className="text-[12px] leading-relaxed text-accent-foreground md:text-[13px]"
            dangerouslySetInnerHTML={{ __html: t('config.safetyNote') }}
          />
        </div>

        {/* 主操作按钮（移动端） */}
        {showMainAction && (
          <div className="space-y-2 pt-1">
            <Button
              size="lg"
              className={cn(
                'h-11 w-full gap-2 rounded-lg bg-primary text-[13px] font-medium text-primary-foreground hover:bg-primary/90',
                !reducedMotion && 'transition-all duration-150',
              )}
              onClick={onStartConvert}
              disabled={isConverting || !hasItems}
              aria-busy={isConverting}
            >
              <Sparkles className="size-4" aria-hidden="true" />
              {isConverting
                ? t('config.converting', { n: successCount })
                : hasItems
                  ? t('config.startConvert')
                  : t('config.pleaseSelect')}
            </Button>
            {!hasItems && (
              <p className="text-center text-xs text-muted-foreground">{t('config.uploadHint')}</p>
            )}
          </div>
        )}
      </div>
    </section>
  );
}

export default memo(ConfigSection);
