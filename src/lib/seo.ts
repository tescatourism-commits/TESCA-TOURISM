import { SITE } from '@/data/site';

export function getSiteUrl(): string {
  const raw = (process.env.NEXT_PUBLIC_SITE_URL || SITE.domain).trim();
  return raw.replace(/\/+$/, '');
}

/** Escape `<` to prevent `</script>` breakout inside JSON-LD script tags. */
export function safeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

export function buildBreadcrumbJsonLd(items: Array<{ name: string; path: string }>) {
  const base = getSiteUrl();
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: `${base}${item.path === '/' ? '' : item.path}`,
    })),
  };
}
