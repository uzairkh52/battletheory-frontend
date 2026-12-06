import type { Metadata } from 'next';
import { cache } from 'react';
import BattleDetailClient from '@/components/website/BattleDetailClient';
import { getApiBaseUrl } from '@/lib/api';

type Props = {
  params: Promise<{ slug: string }>;
};

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://battletheory.net').replace(/\/+$/, '');

function extractBattle(payload: any) {
  if (!payload) return null;
  const candidate = payload?.battle || payload?.data?.battle || payload?.data || payload;
  if (!candidate || typeof candidate !== 'object') return null;
  if (!candidate.title && !candidate.name && !candidate._id && !candidate.slug) return null;
  return candidate;
}

const getBattle = cache(async (slug: string) => {
  const baseUrl = getApiBaseUrl().replace(/\/+$/, '');
  const encoded = encodeURIComponent(slug);
  const endpoints = [
    `${baseUrl}/battles/slug/${encoded}`,
    `${baseUrl}/battles/${encoded}`,
  ];

  for (const url of endpoints) {
    try {
      const res = await fetch(url, { next: { revalidate: 60 } });
      if (res.ok) {
        const json = await res.json();
        const found = extractBattle(json);
        if (found) return found;
      }
    } catch (error) {
      console.error(`Error fetching battle from ${url}:`, error);
    }
  }

  return null;
});

function getAbsoluteBattleImage(battle: any): string {
  const rawImg = battle?.featuredImage || battle?.imageUrl || battle?.image;
  if (!rawImg || typeof rawImg !== 'string' || rawImg.trim() === '') {
    return `${SITE_URL}/og-image.jpg`;
  }
  if (/^https?:\/\//i.test(rawImg)) return rawImg;
  return rawImg.startsWith('/') ? `${SITE_URL}${rawImg}` : `${SITE_URL}/${rawImg}`;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const battle = slug ? await getBattle(slug) : null;
  const battleUrl = `${SITE_URL}/battles/${slug}`;

  if (battle) {
    const title = battle.title || battle.name || 'Classified Battle Engagement';
    const yearSuffix = battle.year ? ` (${battle.year})` : '';
    const fullTitle = `${title}${yearSuffix} | BattleTheory`;
    const metaDescription =
      battle.summary ||
      (typeof battle.description === 'string'
        ? battle.description.replace(/<[^>]*>/g, '').slice(0, 160).trim()
        : '') ||
      `Declassified military battle archives for ${title}.`;
    const imageUrl = getAbsoluteBattleImage(battle);

    return {
      title: fullTitle,
      description: metaDescription,
      alternates: { canonical: battleUrl },
      openGraph: {
        title: fullTitle,
        description: metaDescription,
        url: battleUrl,
        siteName: 'BattleTheory',
        type: 'article',
        images: [
          {
            url: imageUrl,
            width: 1200,
            height: 630,
            alt: title,
          },
        ],
      },
      twitter: {
        card: 'summary_large_image',
        title: fullTitle,
        description: metaDescription,
        images: [imageUrl],
      },
    };
  }

  return {
    title: 'Declassified Battle Briefing | BattleTheory',
    description: 'Explore tactical engagement briefings and geospatial maps.',
  };
}

export default async function BattleDetailPage({ params }: Props) {
  const { slug } = await params;
  const battle = slug ? await getBattle(slug) : null;

  const battleTitle = battle?.title || battle?.name || 'Classified Battle Engagement';
  const battleUrl = `${SITE_URL}/battles/${slug}`;
  const imageUrl = getAbsoluteBattleImage(battle);
  const description =
    battle?.summary ||
    (typeof battle?.description === 'string'
      ? battle.description.replace(/<[^>]*>/g, '').slice(0, 220).trim()
      : '') ||
    `Historical military engagement briefing for ${battleTitle} on BattleTheory.`;

  const eventJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Event',
    name: battleTitle,
    description,
    image: [imageUrl],
    ...(battle?.location
      ? {
          location: {
            '@type': 'Place',
            name: battle.location,
          },
        }
      : {}),
    organizer: {
      '@type': 'Organization',
      name: 'BattleTheory',
      url: SITE_URL,
    },
  };

  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: SITE_URL,
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'Battles',
        item: `${SITE_URL}/battles`,
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: battleTitle,
        item: battleUrl,
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(eventJsonLd).replace(/</g, '\\u003c'),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbJsonLd).replace(/</g, '\\u003c'),
        }}
      />
      <BattleDetailClient slug={slug} />
    </>
  );
}