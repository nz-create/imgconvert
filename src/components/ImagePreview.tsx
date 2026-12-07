import { useCallback, useEffect, useRef, useState, memo } from 'react';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogClose, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Image } from '@/components/ui/image';
import { cn } from '@/lib/utils';
import { usePrefersReducedMotion } from '@/hooks/use-prefers-reduced-motion';
import { useI18n } from '@/i18n/I18nContext';
import { downloadBlob } from '@/utils/zip';
import type { IImageItem } from '@/types/image';

interface ImagePreviewProps {
  items: IImageItem[];
  openIndex: number | null;
  onOpenChange: (open: boolean) => void;
}

type ViewMode = 'original' | 'output' | 'compare';

function ImagePreview({ items, openIndex, onOpenChange }: ImagePreviewProps) {
  const [viewMode, setViewMode] = useState<ViewMode>('output');
  const [sliderPosition, setSliderPosition] = useState(50);
  const [isDragging, setIsDragging] = useState(false);
  const compareRef = useRef<HTMLDivElement>(null);
  const sliderHandleRef = useRef<HTMLDivElement>(null);
  const touchStartX = useRef<number | null>(null);
  const touchStartY = useRef<number | null>(null);
  const compareTouchId = useRef<number | null>(null);
  const reducedMotion = usePrefersReducedMotion();
  const { t } = useI18n();

  const VIEW_MODES: Array<{ value: ViewMode; label: string }> = [
    { value: 'original', label: t('preview.original') },
    { value: 'compare', label: t('preview.compare') },
    { value: 'output', label: t('preview.output') },
  ];

  const currentItem = openIndex !== null && openIndex >= 0 && openIndex < items.length
    ? items[openIndex]
    : null;

  const hasOutput = currentItem?.status === 'success' && currentItem.outputUrl;

  useEffect(() => {
    if (openIndex !== null && openIndex >= 0 && openIndex < items.length) {
      const item = items[openIndex];
      if (item.status === 'success' && item.outputUrl) {
        setViewMode('compare');
      } else {
        setViewMode('original');
      }
      setSliderPosition(50);
    }
  }, [openIndex, items]);

  const handlePrev = useCallback(() => {
    if (openIndex === null || openIndex <= 0) return;
    const event = new CustomEvent('image-preview-nav', { detail: { direction: -1 } });
    window.dispatchEvent(event);
  }, [openIndex]);

  const handleNext = useCallback(() => {
    if (openIndex === null || openIndex >= items.length - 1) return;
    const event = new CustomEvent('image-preview-nav', { detail: { direction: 1 } });
    window.dispatchEvent(event);
  }, [openIndex, items.length]);

  const handleDownload = () => {
    if (!currentItem?.outputBlob || !currentItem.outputFormat) return;
    const baseName = currentItem.name.replace(/\.[^.]+$/, '');
    downloadBlob(currentItem.outputBlob, `${baseName}.${currentItem.outputFormat}`);
  };

  // 对比滑块键盘操作
  const handleSliderKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (viewMode !== 'compare') return;
      const step = e.shiftKey ? 10 : 2;
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setSliderPosition((prev) => Math.max(0, prev - step));
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        setSliderPosition((prev) => Math.min(100, prev + step));
      } else if (e.key === 'Home') {
        e.preventDefault();
        setSliderPosition(0);
      } else if (e.key === 'End') {
        e.preventDefault();
        setSliderPosition(100);
      }
    },
    [viewMode],
  );

  // 键盘导航（仅当对话框打开且焦点在对话框内时响应左右键）
  useEffect(() => {
    if (openIndex === null) return;
    const handleKey = (e: KeyboardEvent) => {
      const activeEl = document.activeElement;
      if (viewMode === 'compare' && activeEl && sliderHandleRef.current?.contains(activeEl)) {
        return;
      }
      if (e.key === 'Tab') return;

      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handlePrev();
      }
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleNext();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [openIndex, handlePrev, handleNext, viewMode]);

  // 触屏滑动切换图片
  const handleTouchStart = (e: React.TouchEvent) => {
    if (viewMode === 'compare' && isDragging) return;
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (viewMode === 'compare' && isDragging) return;
    if (touchStartX.current === null || touchStartY.current === null) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    const dy = e.changedTouches[0].clientY - touchStartY.current;
    const absX = Math.abs(dx);
    const absY = Math.abs(dy);

    if (absX > 50 && absX > absY) {
      if (dx < 0) handleNext();
      else handlePrev();
    }
    if (dy > 80 && absY > absX) {
      onOpenChange(false);
    }

    touchStartX.current = null;
    touchStartY.current = null;
  };

  // 对比滑块交互
  const handleSliderMove = useCallback((clientX: number) => {
    if (!compareRef.current) return;
    const rect = compareRef.current.getBoundingClientRect();
    const x = clientX - rect.left;
    const pct = (x / rect.width) * 100;
    setSliderPosition(Math.max(0, Math.min(100, pct)));
  }, []);

  const handleCompareMouseDown = (e: React.MouseEvent) => {
    if (viewMode !== 'compare') return;
    e.preventDefault();
    setIsDragging(true);
    handleSliderMove(e.clientX);
  };

  const handleCompareTouchStart = (e: React.TouchEvent) => {
    if (viewMode !== 'compare') return;
    const touch = e.touches[0];
    compareTouchId.current = touch.identifier;
    setIsDragging(true);
    handleSliderMove(touch.clientX);
  };

  useEffect(() => {
    if (!isDragging) return;

    const handleMove = (e: MouseEvent) => handleSliderMove(e.clientX);
    const handleTouchMove = (e: TouchEvent) => {
      if (compareTouchId.current !== null) {
        for (let i = 0; i < e.touches.length; i++) {
          if (e.touches[i].identifier === compareTouchId.current) {
            handleSliderMove(e.touches[i].clientX);
            break;
          }
        }
      }
    };
    const handleUp = () => {
      setIsDragging(false);
      compareTouchId.current = null;
    };

    window.addEventListener('mousemove', handleMove);
    window.addEventListener('mouseup', handleUp);
    window.addEventListener('touchmove', handleTouchMove, { passive: true });
    window.addEventListener('touchend', handleUp);

    return () => {
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('mouseup', handleUp);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleUp);
    };
  }, [isDragging, handleSliderMove]);

  if (!currentItem) return null;

  const originalSrc = currentItem.previewUrl || '';
  const outputSrc = currentItem.outputUrl || '';

  const renderOriginal = (className = '') => (
    originalSrc ? (
      <Image
        src={originalSrc}
        alt={`${currentItem.name} ${t('preview.original').toLowerCase()}`}
        className={cn('max-h-[75vh] md:max-h-[80vh] max-w-full object-contain select-none', className)}
        draggable={false}
      />
    ) : (
      <div className="text-gray-300 text-sm" role="status">
        {t('preview.original')} N/A
      </div>
    )
  );

  const renderOutput = (className = '') => (
    outputSrc ? (
      <Image
        src={outputSrc}
        alt={`${currentItem.name} ${t('preview.output').toLowerCase()}`}
        className={cn('max-h-[75vh] md:max-h-[80vh] max-w-full object-contain select-none', className)}
        draggable={false}
      />
    ) : (
      <div className="text-gray-300 text-sm" role="status">
        {t('preview.output')} N/A
      </div>
    )
  );

  return (
    <Dialog open={openIndex !== null} onOpenChange={onOpenChange}>
      <DialogContent
        className="max-w-[98vw] md:max-w-[92vw] p-0 bg-transparent border-0 shadow-none overflow-hidden"
        showCloseButton={false}
        onInteractOutside={(e) => e.preventDefault()}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <DialogTitle className="sr-only">
          {t('preview.close')}: {currentItem.name}
        </DialogTitle>
        <DialogDescription className="sr-only">
          {t('preview.original')} / {t('preview.compare')} / {t('preview.output')}
        </DialogDescription>

        {/* 顶部工具栏 */}
        <div className="absolute top-0 left-0 right-0 z-30 flex items-center justify-between px-3 md:px-4 py-3 bg-gradient-to-b from-black/70 to-transparent text-white pointer-events-none">
          <div className="flex items-center gap-2 min-w-0 flex-1 pointer-events-auto">
            <span className="text-sm font-medium truncate max-w-[55vw] md:max-w-none">{currentItem.name}</span>
            {items.length > 1 && (
              <span className="text-xs text-white/70 shrink-0" aria-hidden="true">
                {openIndex !== null && `${openIndex + 1} / ${items.length}`}
              </span>
            )}
          </div>
          <div className="flex items-center gap-1 md:gap-2 shrink-0 pointer-events-auto">
            {hasOutput && (
              <div
                role="tablist"
                aria-label={t('preview.compare')}
                className="flex items-center bg-black/40 rounded-md p-0.5 text-xs"
              >
                {VIEW_MODES.map((mode) => {
                  const isSelected = viewMode === mode.value;
                  return (
                    <button
                      key={mode.value}
                      type="button"
                      role="tab"
                      aria-selected={isSelected}
                      tabIndex={isSelected ? 0 : -1}
                      onClick={() => setViewMode(mode.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'ArrowRight') {
                          e.preventDefault();
                          const idx = VIEW_MODES.findIndex((m) => m.value === viewMode);
                          const next = (idx + 1) % VIEW_MODES.length;
                          setViewMode(VIEW_MODES[next].value);
                        } else if (e.key === 'ArrowLeft') {
                          e.preventDefault();
                          const idx = VIEW_MODES.findIndex((m) => m.value === viewMode);
                          const prev = (idx - 1 + VIEW_MODES.length) % VIEW_MODES.length;
                          setViewMode(VIEW_MODES[prev].value);
                        }
                      }}
                      className={cn(
                        'px-2 md:px-3 py-1.5 rounded transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-white/70',
                        isSelected ? 'bg-white/20 text-white' : 'text-white/70 hover:text-white',
                        reducedMotion && 'transition-none',
                      )}
                    >
                      {mode.label}
                    </button>
                  );
                })}
              </div>
            )}
            {hasOutput && (
              <Button
                size="icon"
                variant="ghost"
                className="text-white hover:bg-white/20 size-10 md:size-9"
                onClick={handleDownload}
                aria-label={t('preview.download')}
              >
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="size-4 md:size-[18px]" aria-hidden="true">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                  <polyline points="7 10 12 15 17 10" />
                  <line x1="12" y1="15" x2="12" y2="3" />
                </svg>
              </Button>
            )}
            <DialogClose asChild>
              <Button
                size="icon"
                variant="ghost"
                className="text-white hover:bg-white/20 size-10 md:size-9"
                aria-label={t('preview.close')}
              >
                <X className="size-5 md:size-[18px]" aria-hidden="true" />
              </Button>
            </DialogClose>
          </div>
        </div>

        {/* 主体：根据视图模式渲染 */}
        <div className="relative flex items-center justify-center min-h-[60vh]">
          {viewMode === 'original' && renderOriginal()}
          {viewMode === 'output' && renderOutput()}

          {viewMode === 'compare' && (
            <div
              ref={compareRef}
              className="relative cursor-ew-res select-none"
              onMouseDown={handleCompareMouseDown}
              onTouchStart={handleCompareTouchStart}
            >
              {/* 底图（完整） */}
              {renderOriginal()}

              {/* 上层（裁剪显示） */}
              <div
                className="absolute inset-0 overflow-hidden"
                style={{ width: `${sliderPosition}%` }}
                aria-hidden="true"
              >
                {outputSrc && (
                  <Image
                    src={outputSrc}
                    alt=""
                    className="max-h-[75vh] md:max-h-[80vh] max-w-full object-contain select-none w-full h-full"
                    draggable={false}
                  />
                )}
              </div>

              {/* 分割线 + 手柄 */}
              <div
                ref={sliderHandleRef}
                className="absolute top-0 bottom-0 w-[2px] bg-white/90 shadow-lg z-10"
                style={{ left: `calc(${sliderPosition}% - 1px)` }}
                role="slider"
                tabIndex={0}
                aria-label={t('preview.compare')}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round(sliderPosition)}
                onKeyDown={handleSliderKeyDown}
              >
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 size-8 md:size-10 rounded-full bg-white/90 shadow-lg flex items-center justify-center text-foreground">
                  <ChevronLeft className="size-3 md:size-4 -ml-0.5" aria-hidden="true" />
                  <ChevronRight className="size-3 md:size-4 -ml-1" aria-hidden="true" />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* 左右翻页按钮（桌面端） */}
        {items.length > 1 && (
          <>
            {openIndex !== null && openIndex > 0 && (
              <Button
                size="icon"
                variant="ghost"
                className="hidden md:flex absolute left-2 top-1/2 -translate-y-1/2 text-white hover:bg-white/20 size-10 rounded-full bg-black/30 z-20"
                onClick={handlePrev}
                aria-label={t('preview.prev')}
              >
                <ChevronLeft className="size-5" aria-hidden="true" />
              </Button>
            )}
            {openIndex !== null && openIndex < items.length - 1 && (
              <Button
                size="icon"
                variant="ghost"
                className="hidden md:flex absolute right-2 top-1/2 -translate-y-1/2 text-white hover:bg-white/20 size-10 rounded-full bg-black/30 z-20"
                onClick={handleNext}
                aria-label={t('preview.next')}
              >
                <ChevronRight className="size-5" aria-hidden="true" />
              </Button>
            )}
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

export default memo(ImagePreview);
