import { memo } from 'react';
import { useI18n } from '@/i18n/I18nContext';

const STEPS = [1, 2, 3, 4];

function StepsSection() {
  const { t } = useI18n();

  return (
    <section aria-labelledby="landing-steps-title">
      <div className="max-w-2xl">
        <h2 id="landing-steps-title" className="text-[22px] font-semibold tracking-tight text-foreground md:text-[28px]">
          {t('landing.steps.title')}
        </h2>
        <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground md:text-[14px]">
          {t('landing.steps.desc')}
        </p>
      </div>

      <ol className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {STEPS.map((step) => (
          <li key={step} className="rounded-xl border border-border bg-card p-4">
            <span className="flex size-7 items-center justify-center rounded-lg bg-foreground font-mono text-[12px] font-medium text-background">
              {step}
            </span>
            <h3 className="mt-3 text-[13px] font-semibold text-foreground md:text-[14px]">
              {t(`hero.step.${step}.title`)}
            </h3>
            <p className="mt-1 text-[12px] leading-relaxed text-muted-foreground">{t(`hero.step.${step}.desc`)}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

export default memo(StepsSection);
