import { memo, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useI18n } from '@/i18n/I18nContext';
import LanguageSwitcher from '@/components/LanguageSwitcher';

function NotFoundPage() {
  const navigate = useNavigate();
  const { t } = useI18n();

  const heroItems = useMemo(() => [
    { label: t('notFound.title') },
  ], [t]);

  void heroItems;

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-b border-border/30">
        <div className="max-w-4xl mx-auto px-4 md:px-6 flex h-14 items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <div
              className="size-7 rounded-lg bg-accent text-accent-foreground flex items-center justify-center shrink-0"
              aria-hidden="true"
            >
              <span className="text-[11px] font-bold font-mono tracking-tight">IC</span>
            </div>
            <span className="text-[14px] font-semibold text-foreground tracking-tight">
              {t('brand.name')}
            </span>
          </Link>
          <LanguageSwitcher />
        </div>
      </div>

      <div className="text-center space-y-3 max-w-md pt-14">
        <p className="text-[64px] font-black text-foreground/10 font-mono tracking-tight">404</p>
        <h1 className="text-xl font-semibold text-foreground">
          {t('notFound.title')}
        </h1>
        <p className="text-sm text-muted-foreground">
          {t('notFound.desc')}
        </p>
        <div className="pt-2 flex items-center justify-center gap-3">
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate(-1)}
            className="rounded-[8px]"
          >
            <ArrowLeft className="size-3.5 mr-1" aria-hidden="true" />
            {t('notFound.back')}
          </Button>
        </div>
      </div>
    </div>
  );
}

export default memo(NotFoundPage);
