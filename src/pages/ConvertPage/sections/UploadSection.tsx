import { memo, useCallback, useRef, useState } from 'react';
import { Upload } from 'lucide-react';
import { cn } from '@/lib/utils';
import { INPUT_FORMATS } from '@/utils/format';
import { usePrefersReducedMotion } from '@/hooks/use-prefers-reduced-motion';
import { useI18n } from '@/i18n/I18nContext';

interface UploadSectionProps {
  onFilesSelected: (files: File[]) => void;
  /** 同一页面存在多份上传区时用于区分 DOM id（移动端 / 桌面端） */
  idPrefix?: string;
}

function isImageExtension(name: string): boolean {
  const exts = ['jpg', 'jpeg', 'png', 'webp', 'gif', 'bmp', 'tiff', 'tif', 'ico', 'svg', 'avif', 'heic', 'heif'];
  const ext = name.split('.').pop()?.toLowerCase();
  return ext ? exts.includes(ext) : false;
}

function UploadSection({ onFilesSelected, idPrefix = 'upload' }: UploadSectionProps) {
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const reducedMotion = usePrefersReducedMotion();
  const { t } = useI18n();

  const headingId = `${idPrefix}-dropzone-heading`;
  const descId = `${idPrefix}-dropzone-desc`;
  const titleId = `${idPrefix}-upload-title`;

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const files = Array.from(e.dataTransfer.files).filter(
        (f) => f.type.startsWith('image/') || isImageExtension(f.name),
      );
      if (files.length > 0) onFilesSelected(files);
    },
    [onFilesSelected],
  );

  const handleFileInput = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = Array.from(e.target.files || []);
      if (files.length > 0) onFilesSelected(files);
      e.target.value = '';
    },
    [onFilesSelected],
  );

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      inputRef.current?.click();
    }
  };

  const uniqueFormats = Array.from(new Set(INPUT_FORMATS.map((f) => f.label)));
  const displayFormats = uniqueFormats.slice(0, 6);
  const moreFormats = uniqueFormats.length - displayFormats.length;

  return (
    <section aria-labelledby={titleId} className="w-full">
      <h2 id={titleId} className="sr-only">
        {t('upload.heading')}
      </h2>

      <div
        role="button"
        tabIndex={0}
        aria-labelledby={headingId}
        aria-describedby={descId}
        onKeyDown={handleKeyDown}
        onClick={() => inputRef.current?.click()}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={cn(
          'relative cursor-pointer rounded-2xl border border-dashed p-6 text-center md:p-8',
          'focus:outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-background',
          !reducedMotion && 'transition-all duration-150',
          isDragging
            ? 'border-foreground bg-muted'
            : 'border-border bg-card hover:border-muted-foreground/40 hover:bg-muted/40',
        )}
      >
        <input
          ref={inputRef}
          type="file"
          multiple
          accept="image/*,.tiff,.tif,.svg,.avif,.ico,.heic,.heif"
          onChange={handleFileInput}
          className="sr-only"
          aria-label={t('upload.selectFiles')}
        />

        <div className="pointer-events-none flex flex-col items-center gap-3">
          <div className="flex size-12 items-center justify-center rounded-xl border border-border bg-muted">
            <Upload className="size-5 text-foreground" aria-hidden="true" />
          </div>
          <div className="space-y-1">
            <p id={headingId} className="text-[14px] font-medium text-foreground">
              <span className="font-semibold">{t('upload.clickToSelect')}</span>
              <span className="hidden text-muted-foreground md:inline">{t('upload.dragHint')}</span>
            </p>
            <p id={descId} className="text-[12px] text-muted-foreground">
              {t('upload.supportedFormats', { n: uniqueFormats.length })}
              <span className="hidden md:inline">
                ：{displayFormats.join('、')}
                {moreFormats > 0 ? t('upload.moreFormats', { n: uniqueFormats.length }) : ''}
              </span>
            </p>
            <p className="text-[11px] text-muted-foreground md:hidden" aria-hidden="true">
              {t('upload.mobileHint')}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

export default memo(UploadSection);
