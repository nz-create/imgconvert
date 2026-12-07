import { memo } from 'react';
import { Calculator, Eye, Images, Layers, SlidersHorizontal, WifiOff, type LucideIcon } from 'lucide-react';
import { useI18n } from '@/i18n/I18nContext';

interface Capability {
  key: string;
  icon: LucideIcon;
}

const CAPABILITIES: Capability[] = [
  { key: 'formats', icon: Images },
  { key: 'batch', icon: Layers },
  { key: 'estimate', icon: Calculator },
  { key: 'preview', icon: Eye },
  { key: 'offline', icon: WifiOff },
  { key: 'quality', icon: SlidersHorizontal },
];

function CapabilitiesSection() {
  const { t } = useI18n();

  return (
    <section id="capabilities" aria-labelledby="landing-capabilities-title" className="scroll-mt-24">
      <div className="max-w-2xl">
        <h2
          id="landing-capabilities-title"
          className="text-[22px] font-semibold tracking-tight text-foreground md:text-[28px]"
        >
          {t('landing.capabilities.title')}
        </h2>
        <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground md:text-[14px]">
          {t('landing.capabilities.desc')}
        </p>
      </div>

      <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {CAPABILITIES.map(({ key, icon: Icon }) => (
          <li
            key={key}
            className="flex h-full flex-col gap-3 rounded-xl border border-border bg-card p-5 transition-colors hover:border-muted-foreground/30"
          >
            <span className="flex size-9 items-center justify-center rounded-lg border border-border bg-muted text-foreground">
              <Icon className="size-[18px]" aria-hidden="true" />
            </span>
            <h3 className="text-[14px] font-semibold text-foreground">{t(`landing.cap.${key}.title`)}</h3>
            <p className="text-[12px] leading-relaxed text-muted-foreground md:text-[13px]">
              {t(`landing.cap.${key}.desc`)}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default memo(CapabilitiesSection);
