import { memo } from 'react';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { useI18n, FAQ_DICTIONARIES } from '@/i18n/I18nContext';

function FaqSection() {
  const { lang, t } = useI18n();
  const faqs = FAQ_DICTIONARIES[lang] ?? FAQ_DICTIONARIES['zh-CN'];

  return (
    <section aria-labelledby="faq-title" className="w-full">
      <div className="max-w-2xl">
        <h2 id="faq-title" className="text-[22px] font-semibold tracking-tight text-foreground md:text-[28px]">
          {t('faq.title')}
        </h2>
      </div>

      <Accordion type="multiple" className="mt-6 space-y-2">
        {faqs.map((faq, idx) => (
          <AccordionItem
            key={idx}
            value={`item-${idx}`}
            className="overflow-hidden rounded-xl border border-border bg-card px-3 data-[state=open]:bg-muted/30 md:px-4"
          >
            <AccordionTrigger className="py-3 text-left hover:no-underline md:py-3.5">
              <span className="pr-2 text-[13px] font-medium leading-snug text-foreground md:text-[14px]">
                {faq.question}
              </span>
            </AccordionTrigger>
            <AccordionContent className="pb-3 pr-2 text-[12px] leading-relaxed text-muted-foreground md:pb-3.5 md:text-[13px]">
              {faq.answer}
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </section>
  );
}

export default memo(FaqSection);
