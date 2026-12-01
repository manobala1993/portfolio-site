import type { MetadataRoute } from 'next';
import { GUIDES, TOOLS } from '@/lib/registry';
import { SITE } from '@/lib/site';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ['/', '/tools/', '/guides/', '/about/', '/contact/', '/privacy/'];
  return [
    ...pages.map((p) => ({ url: SITE.url + p })),
    ...TOOLS.map((t) => ({ url: `${SITE.url}/tools/${t.slug}/` })),
    ...GUIDES.map((g) => ({ url: `${SITE.url}/guides/${g.slug}/` })),
  ];
}
