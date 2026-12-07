import { memo, useState } from 'react';
import { Languages } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useI18n, type LanguageCode } from '@/i18n/I18nContext';

function LanguageSwitcher() {
  const { lang, setLang, t, languageNames } = useI18n();
  const [open, setOpen] = useState(false);

  const options: LanguageCode[] = ['zh-CN', 'zh-TW', 'en', 'ja', 'ko', 'es'];

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className="h-8 px-2.5 rounded-[8px] gap-1.5 text-[12px] font-medium"
          aria-label={t('lang.select')}
          title={t('lang.select')}
        >
          <Languages className="size-3.5" aria-hidden="true" />
          <span className="hidden sm:inline">{languageNames[lang]}</span>
          <span className="sm:hidden font-mono text-[11px] uppercase">
            {lang === 'zh-CN' ? '简' : lang === 'zh-TW' ? '繁' : lang.slice(0, 2)}
          </span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="rounded-[12px]">
        {options.map((code) => {
          const selected = code === lang;
          return (
            <DropdownMenuItem
              key={code}
              onClick={() => {
                setLang(code);
                setOpen(false);
              }}
              className={selected ? 'bg-muted font-medium' : ''}
              aria-selected={selected}
            >
              {languageNames[code]}
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export default memo(LanguageSwitcher);
