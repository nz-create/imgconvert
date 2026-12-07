import { useEffect } from 'react';

interface PageMeta {
  title: string;
  description?: string;
  robots?: string;
}

function setMeta(attr: 'name' | 'property', key: string, content: string): void {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

/**
 * 按页面设置 title / description / robots，保证各页面各自的 SEO 信息。
 */
export function usePageMeta({ title, description, robots }: PageMeta): void {
  useEffect(() => {
    document.title = title;
    if (description) {
      setMeta('name', 'description', description);
      setMeta('property', 'og:description', description);
    }
    setMeta('property', 'og:title', title);
    if (robots) setMeta('name', 'robots', robots);
  }, [title, description, robots]);
}
