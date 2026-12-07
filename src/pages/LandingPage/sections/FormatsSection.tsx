import { memo, useMemo } from 'react';
import { ArrowRight, Download, Upload } from 'lucide-react';
import { INPUT_FORMATS, OUTPUT_FORMATS, OUTPUT_FORMAT_LABELS } from '@/utils/format';
import { useI18n } from '@/i18n/I18nContext';

function FormatsSection() {
  const { t } = useI18n();

  const inputLabels = useMemo(() => {
    const seen = new Set<string>();
    const labels: string[] = [];
    INPUT_FORMATS.forEach((item) => {
      if (seen.has(item.label)) return;
      seen.add(item.label);
      labels.push(item.label);
    });
    return labels;
  }, []);

  const outputLabels = OUTPUT_FORMATS.map((format) => OUTPUT_FORMAT_LABELS[format]);

  return (
    <section aria-labelledby="landing-formats-title">
      <div className="max-w-2xl">
        <h2 id="landing-formats-title" className="text-[22px] font-semibold tracking-tight text-foreground md:text-[28px]">
          {t('landing.formats.title')}
        </h2>
        <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground md:text-[14px]">
          {t('landing.formats.desc')}
        </p>
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-border bg-card p-5">
          <div className="flex items-center gap-2 text-[13px] font-semibold text-foreground">
            <Upload className="size-4 text-muted-foreground" aria-hidden="true" />
            {t('landing.formats.input')}
          </div>
          <ul className="mt-3 flex flex-wrap gap-2">
            {inputLabels.map((label) => (
              <li
                key={`in-${label}`}
                className="rounded-full border border-border bg-muted px-3 py-1 font-mono text-[11px] font-medium text-muted-foreground md:text-[12px]"
              >
                {label}
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-xl border border-border bg-card p-5">
          <div className="flex items-center gap-2 text-[13px] font-semibold text-foreground">
            <Download className="size-4 text-muted-foreground" aria-hidden="true" />
            {t('landing.formats.output')}
          </div>
          <ul className="mt-3 flex flex-wrap gap-2">
            {outputLabels.map((label) => (
              <li
                key={`out-${label}`}
                className="rounded-full border border-foreground/15 bg-foreground px-3 py-1 font-mono text-[11px] font-medium text-background md:text-[12px]"
              >
                {label}
              </li>
            ))}
          </ul>
          <p className="mt-3 flex items-center gap-1.5 text-[11px] text-muted-foreground">
            <ArrowRight className="size-3" aria-hidden="true" />
            {t('hero.step.2.desc')}
          </p>
        </div>
      </div>
    </section>
  );
}

export default memo(FormatsSection);
