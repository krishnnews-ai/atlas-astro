import type { APIRoute } from 'astro';
import { posts } from '../lib/content';

const HOST = ['https://', 'www.', 'coinainews.com'].join('');
const SITEMAP_NS = [
  'http://',
  'www.sitemaps.org',
  '/schemas/sitemap/0.9',
].join('');

function toSlug(value: string): string {
  return value
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function formatDate(raw: unknown): string | null {
  if (!raw) return null;
  const parsed = new Date(String(raw));
  if (Number.isNaN(parsed.getTime())) return null;
  return parsed.toISOString();
}

export const GET: APIRoute = () => {
  const urlMap = new Map<string, string | null>();

  const staticPaths = [
    '/',
    '/archive/',
    '/about/',
    '/contact/',
    '/disclaimer/',
    '/privacy-policy/',
    '/author/subhasmita-verma/',
  ];

  for (const path of staticPaths) {
    urlMap.set(`${HOST}${path}`, null);
  }

  const categorySet = new Set<string>([
    'crypto-regulations',
    'market-news',
    'wallet',
    'bitcoin-news',
    'altcoin-news',
    'editors-choice',
    'ethereum-news',
    'stablecoin',
  ]);

  for (const p of posts || []) {
    if (!p || p.draft) continue;

    const cleanSlug = String(p.slug ?? '').replace(/^\/+|\/+$/g, '');
    if (cleanSlug) {
      const lastmod = formatDate(p.updated ?? p.modifiedTime ?? p.date);
      urlMap.set(`${HOST}/${cleanSlug}/`, lastmod);
    }

    if (Array.isArray(p.categories)) {
      for (const c of p.categories) {
        if (typeof c === 'string' && c.trim()) {
          const catSlug = toSlug(c);
          if (catSlug) categorySet.add(catSlug);
        }
      }
    }
    if (typeof p.category === 'string' && p.category.trim()) {
      const catSlug = toSlug(p.category);
      if (catSlug) categorySet.add(catSlug);
    }
  }

  for (const catSlug of categorySet) {
    urlMap.set(`${HOST}/category/${catSlug}/`, null);
  }

  const entriesXml = Array.from(urlMap.entries())
    .map(([loc, lastmod]) => {
      const modTag = lastmod ? `\n    <lastmod>${lastmod}</lastmod>` : '';
      return `  <url>\n    <loc>${escapeXml(loc)}</loc>${modTag}\n  </url>`;
    })
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="${SITEMAP_NS}">
${entriesXml}
</urlset>`;

  return new Response(xml, {
    status: 200,
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
    },
  });
};
