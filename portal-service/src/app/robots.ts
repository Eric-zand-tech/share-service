import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/api';

const PUBLIC_ALLOW_PATHS = [
  '/',
  '/catalog',
  '/products/',
  '/guides/',
  '/compare',
  '/finder',
  '/llms.txt',
  '/llms-full.txt',
];

const PRIVATE_DISALLOW_PATHS = ['/admin', '/admin/'];

const AI_CRAWLER_AGENTS = [
  'GPTBot',
  'OAI-SearchBot',
  'ChatGPT-User',
  'ClaudeBot',
  'PerplexityBot',
  'Google-Extended',
  'Applebot-Extended',
  'Amazonbot',
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: PUBLIC_ALLOW_PATHS,
        disallow: PRIVATE_DISALLOW_PATHS,
      },
      ...AI_CRAWLER_AGENTS.map((userAgent) => ({
        userAgent,
        allow: PUBLIC_ALLOW_PATHS,
        disallow: PRIVATE_DISALLOW_PATHS,
      })),
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
