import { memo } from 'react';
import { Images } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useI18n } from '@/i18n/I18nContext';

interface BrandMarkProps {
  className?: string;
  /** 是否显示工具名称 */
  withName?: boolean;
  size?: 'sm' | 'md';
}

function BrandMark({ className, withName = true, size = 'md' }: BrandMarkProps) {
  const { t } = useI18n();

  return (
    <span className={cn('flex min-w-0 items-center gap-2', className)}>
      <span
        className={cn(
          'flex shrink-0 items-center justify-center rounded-lg border border-border bg-foreground text-background',
          size === 'sm' ? 'size-7' : 'size-8',
        )}
        aria-hidden="true"
      >
        <Images className={size === 'sm' ? 'size-3.5' : 'size-4'} />
      </span>
      {withName && (
        <span className="truncate text-[14px] font-semibold tracking-tight text-foreground md:text-[15px]">
          {t('brand.name')}
        </span>
      )}
    </span>
  );
}

export default memo(BrandMark);
