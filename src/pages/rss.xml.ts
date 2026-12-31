import type { APIRoute } from 'astro';
import { posts } from '../lib/content';

const HOST = ['https://', 'www.', 'coinainews.com'].join('');
const FEED_URL = `${HOST}/rss.xml`;
const HUB_URL = ['https://', 'pubsubhubbub.', 'appspot.com'].join('');
const ATOM_NS = ['http://', 'www.w3.org/', '2005/Atom'].join('');

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export const GET: APIRoute = () => {
  const latestPosts = (posts || [])
    .map((p) => {
      const parsed = p.date ? new Date(p.date) : null;
      const timestamp =
        parsed && !Number.isNaN(parsed.getTime()) ? parsed.getTime() : 0;
      return { post: p, parsed, timestamp };
    })
    .sort((a, b) => b.timestamp - a.timestamp)
    .slice(0, 50);

  const itemsXml = latestPosts
    .map(({ post, parsed }) => {
      const cleanSlug = String(post.slug ?? '').replace(/^\/+|\/+$/g, '');
      const link = `${HOST}/${cleanSlug}/`;
      const title = escapeXml(String(post.title ?? cleanSlug));
      const description = escapeXml(
        String(post.description ?? post.excerpt ?? post.title ?? '')
      );
      const pubDate = (
        parsed && !Number.isNaN(parsed.getTime()) ? parsed : new Date()
      ).toUTCString();

      return `    <item>
      <title>${title}</title>
      <link>${escapeXml(link)}</link>
      <guid isPermaLink="true">${escapeXml(link)}</guid>
      <pubDate>${pubDate}</pubDate>
      <description>${description}</description>
    </item>`;
    })
    .join('\n');

  const lastBuildDate = new Date().toUTCString();

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="${ATOM_NS}">
  <channel>
    <title>CoinAI News</title>
    <link>${HOST}/</link>
    <description>Latest crypto, Bitcoin, Ethereum, regulation, and AI news from CoinAI News.</description>
    <language>en-us</language>
    <lastBuildDate>${lastBuildDate}</lastBuildDate>
    <atom:link href="${FEED_URL}" rel="self" type="application/rss+xml" />
    <atom:link href="${HUB_URL}" rel="hub" />
${itemsXml}
  </channel>
</rss>`;

  return new Response(xml, {
    status: 200,
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
    },
  });
};
