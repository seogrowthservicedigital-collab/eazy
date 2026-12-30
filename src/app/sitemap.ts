import type { MetadataRoute } from 'next';
import { INITIAL_GAMES } from '@/lib/games-data';
import { ALL_SEO_GUIDES } from '@/lib/seo-guides';

const BASE_URL = 'https://eazyearning.com';

export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes = [
    '',
    '/yono-games',
    '/yono-games-download',
    '/yono-vip-games',
    '/yono-rummy-store',
    '/yono-rummy-app',
    '/yono-india',
    '/deposit',
    '/withdraw',
    '/rewards',
    '/results',
    '/blog',
    '/about',
    '/privacy-policy',
    '/terms',
    '/cancellation',
    '/login',
    '/signup',
  ].map((route) => ({
    url: `${BASE_URL}${route}`,
    lastModified: new Date(),
    changeFrequency: route === '' ? ('daily' as const) : ('weekly' as const),
    priority: route === '' ? 1.0 : 0.8,
  }));

  const gameRoutes = INITIAL_GAMES.map((game) => ({
    url: `${BASE_URL}/${game.slug}`,
    lastModified: new Date(),
    changeFrequency: 'daily' as const,
    priority: 0.9,
  }));

  const guideRoutes = ALL_SEO_GUIDES.map((guide) => ({
    url: `${BASE_URL}/guides/${guide.slug}`,
    lastModified: new Date(),
    changeFrequency: 'weekly' as const,
    priority: 0.85,
  }));

  return [...staticRoutes, ...gameRoutes, ...guideRoutes];
}
