import { memo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import BrandMark from '@/components/BrandMark';
import LanguageSwitcher from '@/components/LanguageSwitcher';
import { useI18n } from '@/i18n/I18nContext';
import { usePageMeta } from '@/hooks/use-page-meta';
import HeroSection from './sections/HeroSection';
import CapabilitiesSection from './sections/CapabilitiesSection';
import FormatsSection from './sections/FormatsSection';
import StepsSection from './sections/StepsSection';
import PrivacySection from './sections/PrivacySection';
import FaqSection from './sections/FaqSection';

function LandingPage() {
  const { t } = useI18n();

  usePageMeta({
    title: `${t('brand.name')} · ${t('hero.title')}`,
    description: `${t('landing.tagline')} ${t('landing.desc')}`,
    robots: 'index,follow,max-image-preview:large',
  });

  const footerFeatures = [
    t('footer.features.batch'),
    t('footer.features.quality'),
    t('footer.features.preview'),
    t('footer.features.zip'),
  ];

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/85 backdrop-blur-md">
        <div className="mx-auto flex h-14 w-full max-w-6xl items-center justify-between gap-3 px-4 md:h-16 md:px-6">
          <Link to="/" aria-label={t('brand.name')} className="min-w-0">
            <BrandMark />
          </Link>
          <div className="flex shrink-0 items-center gap-2">
            <Button asChild variant="outline" size="sm" className="hidden h-8 gap-1.5 rounded-lg px-3 text-[12px] sm:inline-flex">
              <Link to="/convert">
                {t('landing.cta.start')}
                <ArrowRight className="size-3.5" aria-hidden="true" />
              </Link>
            </Button>
            <LanguageSwitcher />
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl px-4 md:px-6">
        <div className="space-y-14 pb-16 md:space-y-20 md:pb-24">
          <HeroSection />
          <CapabilitiesSection />
          <FormatsSection />
          <StepsSection />
          <PrivacySection />
          <FaqSection />
        </div>
      </main>

      <footer className="w-full border-t border-border bg-card">
        <div className="mx-auto w-full max-w-6xl px-4 py-10 md:px-6 md:py-12">
          <div className="grid gap-8 md:grid-cols-3">
            <div>
              <BrandMark size="sm" />
              <p className="mt-3 text-[12px] leading-relaxed text-muted-foreground">{t('footer.about.body')}</p>
            </div>
            <div>
              <h2 className="text-[12px] font-semibold uppercase tracking-wide text-foreground">
                {t('footer.formats.title')}
              </h2>
              <p className="mt-3 text-[12px] leading-relaxed text-muted-foreground">{t('footer.formats.body')}</p>
            </div>
            <div>
              <h2 className="text-[12px] font-semibold uppercase tracking-wide text-foreground">
                {t('footer.features.title')}
              </h2>
              <ul className="mt-3 space-y-1.5">
                {footerFeatures.map((item) => (
                  <li key={item} className="flex items-center gap-1.5 text-[12px] text-muted-foreground">
                    <span className="size-1 shrink-0 rounded-full bg-muted-foreground" aria-hidden="true" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="mt-8 flex flex-col gap-2 border-t border-border pt-5 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[11px] text-muted-foreground">
              {t('footer.copyright', { year: new Date().getFullYear() })}
            </p>
            <Link
              to="/convert"
              className="inline-flex items-center gap-1 text-[11px] font-medium text-foreground hover:text-foreground/70"
            >
              {t('landing.cta.start')}
              <ArrowRight className="size-3" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default memo(LandingPage);
