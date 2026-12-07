import { memo } from 'react';
import { Link } from 'react-router-dom';
import { NavLink } from '@lark-apaas/client-toolkit-lite';
import { ArrowRight, ShieldCheck, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { useI18n } from '@/i18n/I18nContext';

const FEATURE_DOTS = ['bg-success', 'bg-info', 'bg-warning', 'bg-success'];

function HeroSection() {
  const { t } = useI18n();

  const features = [
    t('hero.features.noInstall'),
    t('hero.features.privacy'),
    t('hero.features.unlimited'),
    t('hero.features.formats'),
  ];

  return (
    <section aria-labelledby="landing-hero-title" className="pt-10 md:pt-16">
      <div className="grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14">
        {/* 文案区 */}
        <div>
          <Badge
            variant="outline"
            className="h-6 rounded-full border-success/40 bg-success/10 px-3 text-[11px] font-medium text-success-foreground"
          >
            <ShieldCheck className="mr-1.5 size-3" aria-hidden="true" />
            {t('landing.eyebrow')}
          </Badge>

          <h1
            id="landing-hero-title"
            className="mt-4 text-[30px] font-semibold leading-[1.15] tracking-tight text-foreground md:text-[44px]"
          >
            {t('hero.title')}
          </h1>

          <p className="mt-3 text-[15px] font-medium leading-relaxed text-foreground/80 md:mt-4 md:text-[18px]">
            {t('landing.tagline')}
          </p>
          <p className="mt-2 max-w-xl text-[13px] leading-relaxed text-muted-foreground md:text-[14px]">
            {t('landing.desc')}
          </p>

          <div className="mt-7 flex flex-col gap-2.5 sm:flex-row sm:items-center">
            <Button asChild size="lg" className="h-11 w-full gap-2 rounded-lg px-6 text-[14px] sm:w-auto">
              <Link to="/convert">
                <Sparkles className="size-4" aria-hidden="true" />
                {t('landing.cta.start')}
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </Button>
            <NavLink
              to="#capabilities"
              className="inline-flex h-11 w-full items-center justify-center gap-1.5 rounded-lg border border-border bg-card px-5 text-[13px] font-medium text-foreground transition-colors hover:border-muted-foreground/40 hover:bg-muted sm:w-auto"
            >
              {t('landing.cta.learn')}
            </NavLink>
          </div>

          <ul className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2" aria-label={t('hero.featuresAria')}>
            {features.map((label, idx) => (
              <li key={label} className="flex items-center gap-1.5 text-[12px] text-muted-foreground md:text-[13px]">
                <span className={cn('size-[6px] shrink-0 rounded-full', FEATURE_DOTS[idx] ?? 'bg-muted-foreground')} aria-hidden="true" />
                <span>{label}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* 转换示意卡片（纯装饰） */}
        <div aria-hidden="true" className="relative">
          <div className="absolute -inset-3 rounded-[26px] bg-linear-to-br from-primary/5 via-transparent to-success/10" />
          <div className="relative rounded-2xl border border-border bg-card p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[12px] text-muted-foreground">IMG_2048.HEIC</span>
              <Badge variant="outline" className="h-5 rounded-full border-border bg-muted px-2 text-[11px] font-medium text-muted-foreground">
                HEIC
              </Badge>
            </div>

            <div className="mt-4 flex items-center gap-3">
              <div className="flex h-20 flex-1 items-center justify-center rounded-xl border border-border bg-muted">
                <span className="font-mono text-[11px] text-muted-foreground">4.2 MB</span>
              </div>
              <div className="flex flex-col items-center gap-1">
                <ArrowRight className="size-4 text-muted-foreground" />
                <span className="rounded-full bg-success/10 px-1.5 py-0.5 text-[10px] font-medium text-success-foreground">
                  68%
                </span>
              </div>
              <div className="flex h-20 flex-1 items-center justify-center rounded-xl border border-success/40 bg-success/5">
                <span className="font-mono text-[11px] text-success-foreground">1.3 MB</span>
              </div>
            </div>

            <div className="mt-4 space-y-2">
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                <div className="h-full w-[72%] rounded-full bg-foreground" />
              </div>
              <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                <span className="font-mono">HEIC → JPG</span>
                <span>3 / 5</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default memo(HeroSection);
