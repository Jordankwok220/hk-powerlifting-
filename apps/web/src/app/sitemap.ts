import type { MetadataRoute } from 'next';

export default function sitemap(): MetadataRoute.Sitemap {
  const base = 'https://hk-powerlifting.vercel.app';
  return [
    {
      url: base,
      lastModified: new Date('2026-12-23'),
      changeFrequency: 'daily',
      priority: 1,
    },
    {
      url: `${base}/?tab=gyms`,
      lastModified: new Date('2026-12-23'),
      changeFrequency: 'daily',
      priority: 0.9,
    },
    {
      url: `${base}/?tab=train`,
      lastModified: new Date('2026-12-23'),
      changeFrequency: 'weekly',
      priority: 0.85,
    },
    {
      url: `${base}/?tab=tools`,
      lastModified: new Date('2026-12-23'),
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      url: `${base}/?tab=meets`,
      lastModified: new Date('2026-12-23'),
      changeFrequency: 'weekly',
      priority: 0.75,
    },
  ];
}
