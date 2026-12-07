import { memo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useI18n } from '@/i18n/I18nContext';

const POINTS = [1, 2, 3];

function PrivacySection() {
  const { t } = useI18n();

  return (
    <section aria-labelledby="landing-privacy-title">
      <div className="rounded-2xl border border-success/25 bg-accent p-6 md:p-8">
        <div className="grid items-center gap-6 lg:grid-cols-[1.5fr_auto] lg:gap-10">
          <div>
            <div className="flex items-center gap-2">
              <span className="flex size-8 items-center justify-center rounded-lg border border-success/30 bg-card text-success-foreground">
                <ShieldCheck className="size-4" aria-hidden="true" />
              </span>
              <h2
                id="landing-privacy-title"
                className="text-[16px] font-semibold tracking-tight text-foreground md:text-[20px]"
              >
                {t('landing.privacy.title')}
              </h2>
            </div>
            <p className="mt-3 max-w-2xl text-[12px] leading-relaxed text-muted-foreground md:text-[13px]">
              {t('landing.privacy.desc')}
            </p>
            <ul className="mt-4 grid gap-2 sm:grid-cols-3">
              {POINTS.map((point) => (
                <li key={point} className="flex items-start gap-1.5 text-[12px] text-foreground/80 md:text-[13px]">
                  <Check className="mt-0.5 size-3.5 shrink-0 text-success-foreground" aria-hidden="true" />
                  <span className="leading-snug">{t(`landing.privacy.point${point}`)}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:text-right">
            <Button asChild size="lg" className="h-11 w-full gap-2 rounded-lg px-6 text-[14px] lg:w-auto">
              <Link to="/convert">
                {t('landing.cta.start')}
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </Button>
            <p className="mt-2 text-[11px] text-muted-foreground">{t('landing.cta.desc')}</p>
          </div>
        </div>
      </div>
    </section>
  );
}

export default memo(PrivacySection);
