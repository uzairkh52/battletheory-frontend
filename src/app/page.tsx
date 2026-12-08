'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { ExternalLink, Star, Play, Users, Shield, Swords, Map, Cpu } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { fetchAllArticles } from '@/store/slices/articleSlice';
import { fetchNewsList } from '@/store/slices/newsSlice';
import { fetchAllBattles } from '@/store/slices/battleSlice';
import { fetchProducts, trackProductClick, Product } from '@/store/slices/productSlice';

import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay, Navigation, Pagination } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import '@/styles/slider.scss';

const SITE_URL = 'https://www.battletheory.net';
const YOUTUBE_URL = 'https://www.youtube.com/channel/UCKGJjeciArs_N-1jbUGtMrg';
const FACEBOOK_URL = 'https://www.facebook.com/BattleTheory39';

const SLIDER_ARTICLE_LIMIT = 6;

const FALLBACK_BATTLE_IMG =
  'https://images.unsplash.com/photo-1579965101323-8832a84a6b57?w=600&auto=format&fit=crop&q=60';
const FALLBACK_ARTICLE_IMG =
  'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=600&auto=format&fit=crop&q=60';

const ERAS = [
  { label: 'World War I', years: '1914–1918', slug: 'ww1' },
  { label: 'World War II', years: '1939–1945', slug: 'ww2' },
  { label: 'Cold War', years: '1947–1991', slug: 'cold-war' },
  { label: 'Modern Warfare', years: '1991–today', slug: 'modern' },
];

const ERA_LABELS: Record<string, string> = {
  ww1: 'WWI',
  ww2: 'WWII',
  'cold-war': 'Cold War',
  modern: 'Modern',
};

const BRAND_TOPICS = [
  { icon: Swords, label: 'Legendary battles' },
  { icon: Users, label: 'Forgotten heroes' },
  { icon: Cpu, label: 'Military technology' },
  { icon: Map, label: 'Secret missions' },
];

const eraLabel = (e?: string) => (e ? ERA_LABELS[e] || e.toUpperCase() : '');

const stripHtml = (html: string) => {
  if (!html) return '';
  return html
    .replace(/<[^>]*>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&#8217;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
};

const hasImage = (item: any) => {
  const img = item?.image || item?.featuredImage || item?.thumbnail || '';
  return typeof img === 'string' && img.trim() !== '';
};

const getArticleImage = (article: any) =>
  article?.image || article?.featuredImage || article?.thumbnail || FALLBACK_ARTICLE_IMG;

const getArticleCategory = (article: any) =>
  typeof article?.category === 'object' && article?.category !== null
    ? article.category.name
    : article?.category || 'WWII / DOCTRINE';

const getArticleVideoUrl = (article: any): string | null => {
  const raw =
    article?.videoUrl ||
    article?.video_url ||
    article?.youtubeUrl ||
    article?.youtube_url ||
    article?.relatedVideoUrl ||
    (typeof article?.video === 'string' ? article.video : article?.video?.url) ||
    (typeof article?.relatedVideo === 'string' ? article.relatedVideo : article?.relatedVideo?.url) ||
    '';

  if (typeof raw === 'string' && raw.trim() !== '') {
    return raw.trim();
  }

  const videoId = article?.videoId || article?.youtubeId || article?.video?.youtubeId;
  if (typeof videoId === 'string' && videoId.trim() !== '') {
    return `https://www.youtube.com/watch?v=${videoId.trim()}`;
  }

  return null;
};

const getYouTubeEmbedUrl = (url: string): string | null => {
  try {
    const parsed = new URL(url);
    if (parsed.hostname.includes('youtu.be')) {
      const id = parsed.pathname.replace('/', '').trim();
      return id ? `https://www.youtube.com/embed/${id}` : null;
    }
    if (parsed.hostname.includes('youtube.com')) {
      const v = parsed.searchParams.get('v');
      if (v) return `https://www.youtube.com/embed/${v}`;
      const parts = parsed.pathname.split('/').filter(Boolean);
      const embedIdx = parts.findIndex((p) => p === 'embed' || p === 'shorts');
      if (embedIdx !== -1 && parts[embedIdx + 1]) {
        return `https://www.youtube.com/embed/${parts[embedIdx + 1]}`;
      }
    }
  } catch {
    return null;
  }
  return null;
};

const isDirectVideoFile = (url: string) => /\.(mp4|webm|ogg)(\?.*)?$/i.test(url);

export default function Home() {
  const dispatch = useAppDispatch();

  const { articles = [], loading: loadingArticles } = useAppSelector((state: any) => state.articles);
  const newsState = useAppSelector((state: any) => state.news);
  const { battles = [], loading: loadingBattles } = useAppSelector((state: any) => state.battles);
  const { products = [], loading: loadingProducts } = useAppSelector((state: any) => state.products);

  const defenseNewsItems = Array.isArray(newsState?.news?.news)
    ? newsState.news.news
    : Array.isArray(newsState?.items?.news)
    ? newsState.items.news
    : Array.isArray(newsState?.news)
    ? newsState.news
    : Array.isArray(newsState?.items)
    ? newsState.items
    : [];

  const loadingNews = newsState?.loading || false;

  const [activeVideoArticleId, setActiveVideoArticleId] = useState<string | null>(null);

  useEffect(() => {
    dispatch(fetchAllBattles());
    dispatch(fetchAllArticles());
    dispatch(fetchNewsList());
    dispatch(fetchProducts({}));
  }, [dispatch]);

  const sortedArticles = useMemo(() => {
    const time = (a: any) =>
      new Date(a?.publishedAt || a?.createdAt || a?.updatedAt || 0).getTime() || 0;
    const list = Array.isArray(articles) ? [...articles] : [];
    const hasDates = list.some((a: any) => time(a) > 0);
    return hasDates ? list.sort((x: any, y: any) => time(y) - time(x)) : list;
  }, [articles]);

  // Slider mein sirf latest 6 articles
  const sliderArticles = useMemo(
    () => sortedArticles.slice(0, SLIDER_ARTICLE_LIMIT),
    [sortedArticles]
  );

  const heroArticles = useMemo(() => {
    const withImg = sortedArticles.filter((a: any) => hasImage(a));
    if (withImg.length >= 3) return withImg.slice(0, 3);
    const remaining = sortedArticles.filter((a: any) => !withImg.includes(a));
    return [...withImg, ...remaining].slice(0, 3);
  }, [sortedArticles]);

  const featuredVideoArticle = useMemo(
    () => sortedArticles.find((a: any) => Boolean(getArticleVideoUrl(a))) || null,
    [sortedArticles]
  );

  const featuredStoreProducts = useMemo(() => {
    const list = Array.isArray(products) ? [...products] : [];
    return list
      .sort((a: Product, b: Product) => Number(!!b.isFeatured) - Number(!!a.isFeatured))
      .slice(0, 4);
  }, [products]);

  const stats = [
    { value: '60K+', label: 'Trusted community' },
    { value: '✓', label: 'Well-researched & verified' },
    { value: sortedArticles.length > 0 ? `${sortedArticles.length}` : '—', label: 'Field articles' },
  ];

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': `${SITE_URL}/#website`,
        url: SITE_URL,
        name: 'BattleTheory',
        description:
          'Tactical history, battle maps, declassified archives, and modern military tech analysis.',
        publisher: { '@id': `${SITE_URL}/#org` },
      },
      {
        '@type': 'Organization',
        '@id': `${SITE_URL}/#org`,
        name: 'BattleTheory',
        url: SITE_URL,
        logo: 'https://i.postimg.cc/FsJRPMys/web-logo.png',
        sameAs: [
          FACEBOOK_URL,
          'https://www.instagram.com/BattleTheory39',
          YOUTUBE_URL,
        ],
      },
    ],
  };

  return (
    <div className="space-y-14 py-6 font-mono w-full">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
      />

      {/* 1. Hero: Top 3 Latest Articles + Related Video */}
      <div className="max-w-6xl mx-auto px-4">
        <section className="relative rounded-xl border border-amber-500/20 bg-gradient-to-r from-gray-900 via-[#111827] to-gray-900 p-8 md:p-12 overflow-hidden shadow-2xl">
          <div className="grid md:grid-cols-5 gap-8 items-center">
            <div className="md:col-span-3 space-y-4">
              <span className="text-xs font-bold uppercase tracking-widest text-amber-500 bg-amber-500/10 px-3 py-1 rounded border border-amber-500/20">
                [ TACTICAL OPERATIONS ARCHIVE v1.01 ]
              </span>
              <h1 className="text-3xl md:text-5xl font-bold text-white tracking-normal leading-tight font-sans">
                Deep-dive military history & tactical analysis
              </h1>
              <p className="text-gray-400 text-sm md:text-base leading-relaxed font-sans">
                Unraveling pivotal battles, war doctrines, and high-performance military innovations
                with high-precision historical breakdowns, video briefings, and interactive maps.
              </p>
              <div className="flex flex-wrap gap-4 pt-2">
                <Link
                  href="/articles"
                  className="bg-amber-600 hover:bg-amber-500 text-black font-black px-6 py-3 rounded text-xs uppercase tracking-widest transition-all shadow-lg shadow-amber-600/20"
                >
                  Explore Latest Articles →
                </Link>
                {featuredVideoArticle ? (
                  <a
                    href={getArticleVideoUrl(featuredVideoArticle) || YOUTUBE_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="border border-gray-700 bg-gray-800/50 text-gray-200 px-6 py-3 rounded font-bold hover:border-amber-500/50 hover:text-amber-500 transition-all text-xs uppercase tracking-widest"
                  >
                    ▶ Watch Briefing Video
                  </a>
                ) : (
                  <Link
                    href="/battles"
                    className="border border-gray-700 bg-gray-800/50 text-gray-200 px-6 py-3 rounded font-bold hover:border-amber-500/50 hover:text-amber-500 transition-all text-xs uppercase tracking-widest"
                  >
                    Launch Tactical Map
                  </Link>
                )}
              </div>
            </div>

            {heroArticles.length > 0 && (
              <div className="md:col-span-2 relative rounded-lg overflow-hidden border border-gray-800 aspect-[4/3]">
                <Swiper
                  modules={[Autoplay, Pagination]}
                  slidesPerView={1}
                  grabCursor={true}
                  simulateTouch={true}
                  loop={heroArticles.length > 1}
                  autoplay={{ delay: 4500, disableOnInteraction: false, pauseOnMouseEnter: true }}
                  pagination={{ clickable: true }}
                  className="hero-slider h-full w-full [&_.swiper-pagination]:!bottom-3 [&_.swiper-pagination]:!text-left [&_.swiper-pagination]:!left-4 [&_.swiper-pagination]:!w-auto [&_.swiper-pagination-bullet]:!bg-gray-400 [&_.swiper-pagination-bullet-active]:!bg-amber-500"
                >
                  {heroArticles.map((article: any, idx: number) => {
                    const articleHref = `/articles/${article.slug || article._id}`;
                    const videoUrl = getArticleVideoUrl(article);

                    return (
                      <SwiperSlide key={article._id || article.slug || idx}>
                        <div className="group relative block w-full h-full">
                          <Link
                            href={articleHref}
                            className="block w-full h-full"
                            draggable={false}
                          >
                            <img
                              src={getArticleImage(article)}
                              alt={article.title || 'Latest article'}
                              draggable={false}
                              className="absolute inset-0 w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-700 select-none"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/45 to-transparent" />
                          </Link>

                          <div className="absolute bottom-0 left-0 right-0 p-4 pb-9 space-y-1.5">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[10px] text-amber-400 uppercase font-bold">
                                #{idx + 1} Latest Article · {getArticleCategory(article)}
                              </span>
                              {videoUrl && (
                                <a
                                  href={videoUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-[10px] bg-amber-500 text-black font-black px-2 py-0.5 rounded uppercase hover:bg-amber-400 transition-colors shrink-0"
                                >
                                  ▶ Video
                                </a>
                              )}
                            </div>

                            <Link href={articleHref}>
                              <p className="text-white font-black uppercase text-sm font-sans line-clamp-2 hover:text-amber-400 transition-colors">
                                {article.title}
                              </p>
                            </Link>
                          </div>
                        </div>
                      </SwiperSlide>
                    );
                  })}
                </Swiper>
              </div>
            )}
          </div>

          <dl className="mt-8 pt-6 border-t border-gray-800 grid grid-cols-3 gap-4 md:gap-0 md:divide-x md:divide-gray-800">
            {stats.map((s) => (
              <div key={s.label} className="md:px-8 md:first:pl-0 flex flex-col gap-1">
                <dd className="text-2xl md:text-4xl font-black text-amber-500 font-sans leading-none">
                  {s.value}
                </dd>
                <dt className="text-[10px] md:text-[11px] text-gray-400 uppercase tracking-wider">
                  {s.label}
                </dt>
              </div>
            ))}
          </dl>
        </section>
      </div>

      {/* 2. Browse by era */}
      <div className="max-w-6xl mx-auto px-4">
        <section className="space-y-4">
          <h2 className="text-lg md:text-xl font-bold text-white tracking-normal font-sans">
            Browse by era
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {ERAS.map((era) => (
              <Link
                key={era.slug}
                href={`/articles?era=${era.slug}`}
                className="bg-[#111827] border border-gray-800 rounded-lg p-5 hover:border-amber-500/50 transition-colors"
              >
                <p className="text-white font-bold text-sm font-sans">{era.label}</p>
                <p className="text-xs text-gray-500 mt-1">{era.years}</p>
              </Link>
            ))}
          </div>
        </section>
      </div>

      {/* 3. Priority Section: Field Reports, Articles & Related Videos (latest 6 only) */}
      <div className="max-w-6xl mx-auto px-4">
        <section className="space-y-6 bg-[#0b1220] border border-gray-800 p-6 md:p-8 rounded-xl shadow-xl">
          <div className="flex justify-between items-center border-b border-gray-800 pb-3">
            <h2 className="text-lg md:text-xl font-bold text-white tracking-normal font-sans flex items-center gap-2">
              <span>📖</span> Latest field reports & video briefings
            </h2>
            <Link href="/articles" className="text-xs text-gray-400 hover:text-amber-500 transition-colors uppercase">
              All articles →
            </Link>
          </div>

          {loadingArticles ? (
            <p className="text-xs text-amber-500 animate-pulse py-8 text-center">[ LOADING CLASSIFIED ARCHIVES... ]</p>
          ) : sliderArticles.length > 0 ? (
            <>
              <Swiper
                modules={[Autoplay, Navigation, Pagination]}
                spaceBetween={24}
                slidesPerView={1}
                loop={sliderArticles.length > 2}
                autoplay={{ delay: 4500, disableOnInteraction: false }}
                pagination={{ clickable: true }}
                navigation={true}
                breakpoints={{ 768: { slidesPerView: 2 } }}
                className="articles-slider pb-12 pt-2 px-10"
              >
                {sliderArticles.map((article: any) => {
                  const articleId = String(article._id || article.slug || article.title);
                  const articleLink = `/articles/${article.slug || article._id}`;
                  const image = getArticleImage(article);
                  const categoryName = getArticleCategory(article);
                  const cleanArticleSummary = stripHtml(article.summary || article.description || '');
                  const videoUrl = getArticleVideoUrl(article);
                  const embedUrl = videoUrl ? getYouTubeEmbedUrl(videoUrl) : null;
                  const isVideoOpen = activeVideoArticleId === articleId;

                  return (
                    <SwiperSlide key={articleId}>
                      <div className="flex flex-col gap-4 bg-[#111827] p-5 rounded-lg border border-gray-800 hover:border-amber-500/50 transition-all h-full justify-between">
                        {isVideoOpen && videoUrl ? (
                          <div className="space-y-2">
                            <div className="relative w-full aspect-video rounded overflow-hidden border border-amber-500/40 bg-black">
                              {embedUrl ? (
                                <iframe
                                  src={embedUrl}
                                  title={article.title}
                                  className="w-full h-full"
                                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                  allowFullScreen
                                />
                              ) : isDirectVideoFile(videoUrl) ? (
                                <video src={videoUrl} controls autoPlay className="w-full h-full object-cover" />
                              ) : (
                                <div className="flex flex-col items-center justify-center h-full p-4 text-center space-y-2">
                                  <p className="text-xs text-gray-300 font-sans">
                                    Watch the related briefing video on external player:
                                  </p>
                                  <a
                                    href={videoUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="bg-amber-600 hover:bg-amber-500 text-black font-black px-4 py-2 rounded text-xs uppercase"
                                  >
                                    Open Video →
                                  </a>
                                </div>
                              )}
                            </div>
                            <div className="flex justify-between items-center text-[11px]">
                              <span className="text-amber-400 font-bold uppercase">Related Video</span>
                              <button
                                type="button"
                                onClick={() => setActiveVideoArticleId(null)}
                                className="text-gray-400 hover:text-white underline"
                              >
                                Back to Article Preview
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div className="flex flex-col sm:flex-row gap-4 items-start">
                            <Link href={articleLink} className="w-full sm:w-36 h-28 shrink-0 block overflow-hidden rounded bg-black/40">
                              <img
                                src={image}
                                alt={article.title}
                                loading="lazy"
                                className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                              />
                            </Link>
                            <div className="space-y-2 flex-1 min-w-0">
                              <span className="text-[9px] text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded uppercase font-bold inline-block">
                                {categoryName}
                              </span>
                              <h3 className="text-base font-bold text-white font-sans line-clamp-2 leading-snug">
                                <Link href={articleLink} className="hover:text-amber-500 transition-colors">
                                  {article.title}
                                </Link>
                              </h3>
                              <p className="text-xs text-gray-400 font-sans line-clamp-2 leading-relaxed">
                                {cleanArticleSummary || 'Tactical research article analysis...'}
                              </p>
                            </div>
                          </div>
                        )}

                        <div className="pt-3 border-t border-gray-800/80 flex items-center justify-between gap-3">
                          <Link
                            href={articleLink}
                            className="inline-block text-[11px] font-bold text-amber-500 hover:underline"
                          >
                            Read Analysis →
                          </Link>
                          {videoUrl && (
                            <button
                              type="button"
                              onClick={() => setActiveVideoArticleId(isVideoOpen ? null : articleId)}
                              className="text-[11px] font-bold text-amber-400 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 px-2.5 py-1 rounded transition-colors"
                            >
                              {isVideoOpen ? 'Close Video' : '▶ Related Video'}
                            </button>
                          )}
                        </div>
                      </div>
                    </SwiperSlide>
                  );
                })}
              </Swiper>

              {sortedArticles.length > SLIDER_ARTICLE_LIMIT && (
                <div className="text-center pt-2">
                  <Link
                    href="/articles"
                    className="inline-block border border-amber-500/40 text-amber-500 hover:bg-amber-500 hover:text-black px-6 py-2.5 rounded text-xs font-bold uppercase tracking-widest transition-all"
                  >
                    View all {sortedArticles.length} articles →
                  </Link>
                </div>
              )}
            </>
          ) : (
            <p className="text-xs text-gray-500 py-4 text-center">No articles found in archive.</p>
          )}
        </section>
      </div>

      {/* 4. Reading Room & Armory (Store Section Below Articles) */}
      <div className="max-w-6xl mx-auto px-4">
        <section className="space-y-6 bg-[#111827]/80 border border-gray-800 p-6 md:p-8 rounded-xl shadow-xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-gray-800 pb-3">
            <h2 className="text-lg md:text-xl font-bold text-white tracking-normal font-sans flex items-center gap-2">
              <span>📚</span> Reading Room &amp; Armory
            </h2>
            <Link
              href="/store"
              className="text-xs text-gray-400 hover:text-amber-500 transition-colors uppercase"
            >
              All recommendations →
            </Link>
          </div>

          {loadingProducts && featuredStoreProducts.length === 0 ? (
            <p className="text-xs text-amber-500 animate-pulse py-6 text-center">
              [ LOADING READING ROOM &amp; ARMORY... ]
            </p>
          ) : featuredStoreProducts.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {featuredStoreProducts.map((item: Product) => {
                const desc = stripHtml(item.description || '');
                const outboundProps = item.affiliateUrl
                  ? {
                      href: item.affiliateUrl,
                      target: '_blank',
                      rel: 'nofollow sponsored noopener noreferrer',
                      onClick: () => dispatch(trackProductClick(item._id)),
                      onAuxClick: () => dispatch(trackProductClick(item._id)),
                    }
                  : null;

                return (
                  <article
                    key={item._id}
                    className="group flex flex-col bg-[#0b101b] border border-gray-800 hover:border-amber-500/50 rounded-xl overflow-hidden transition-colors justify-between"
                  >
                    <div>
                      <div className="relative h-40 bg-black/60 border-b border-gray-800 overflow-hidden">
                        {item.isFeatured && (
                          <span className="absolute top-2 left-2 z-10 inline-flex items-center gap-1 bg-amber-600 text-black text-[9px] font-black px-2 py-0.5 rounded uppercase">
                            <Star className="w-2.5 h-2.5" fill="currentColor" />
                            <span>Pick</span>
                          </span>
                        )}

                        {outboundProps ? (
                          <a
                            {...outboundProps}
                            aria-label={`View ${item.title} on Amazon`}
                            className="w-full h-full flex items-center justify-center p-3"
                          >
                            {item.image ? (
                              <img
                                src={item.image}
                                alt={item.title}
                                loading="lazy"
                                referrerPolicy="no-referrer"
                                className="max-h-full max-w-full object-contain rounded group-hover:scale-105 transition-transform duration-500"
                              />
                            ) : (
                              <span className="text-[10px] text-gray-500 uppercase">No cover</span>
                            )}
                          </a>
                        ) : (
                          <div className="w-full h-full flex items-center justify-center p-3">
                            {item.image ? (
                              <img
                                src={item.image}
                                alt={item.title}
                                loading="lazy"
                                referrerPolicy="no-referrer"
                                className="max-h-full max-w-full object-contain rounded"
                              />
                            ) : (
                              <span className="text-[10px] text-gray-500 uppercase">No cover</span>
                            )}
                          </div>
                        )}
                      </div>

                      <div className="p-3.5 space-y-1.5">
                        <div className="flex flex-wrap items-center gap-1.5 text-[9px] uppercase tracking-wider">
                          <span className="text-amber-500 font-bold">{item.category}</span>
                          {item.era && (
                            <span className="text-gray-300 bg-gray-800/80 border border-gray-700 px-1.5 py-0.5 rounded">
                              {eraLabel(item.era)}
                            </span>
                          )}
                        </div>

                        <h3 className="font-sans text-sm font-black text-white leading-snug line-clamp-2">
                          {outboundProps ? (
                            <a {...outboundProps} className="hover:text-amber-400 transition-colors">
                              {item.title}
                            </a>
                          ) : (
                            item.title
                          )}
                        </h3>

                        {item.authorOrBrand && (
                          <p className="font-sans text-[11px] text-amber-400/90 truncate">
                            By {item.authorOrBrand}
                          </p>
                        )}

                        {desc && (
                          <p className="font-sans text-[11px] text-gray-400 leading-relaxed line-clamp-2">
                            {desc}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="px-3.5 pb-3.5 pt-1.5">
                      {outboundProps ? (
                        <a
                          {...outboundProps}
                          aria-label={`View ${item.title} on Amazon (affiliate link)`}
                          className="flex items-center justify-center gap-1.5 w-full bg-amber-600 hover:bg-amber-500 text-black font-black py-2 rounded text-[10px] uppercase tracking-wider transition-colors"
                        >
                          View on Amazon <ExternalLink className="w-3 h-3" />
                        </a>
                      ) : (
                        <Link
                          href="/store"
                          className="block w-full text-center bg-gray-800 hover:bg-gray-700 text-gray-300 py-2 rounded text-[10px] uppercase font-bold transition-colors"
                        >
                          Open in Store →
                        </Link>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="bg-[#0b101b] border border-gray-800 rounded-xl p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <p className="text-xs text-gray-400 font-sans">
                Curated military history books, documentaries, and research gear.
              </p>
              <Link
                href="/store"
                className="bg-amber-600 hover:bg-amber-500 text-black font-black px-4 py-2 rounded text-xs uppercase tracking-wider shrink-0"
              >
                Explore Store →
              </Link>
            </div>
          )}

          <p className="font-sans text-[11px] text-gray-500">
            <strong className="text-amber-500">Affiliate disclosure:</strong> As an Amazon Associate,
            Battle Theory earns from qualifying purchases at no extra cost to you.
          </p>
        </section>
      </div>

      {/* 5. Defense news wire */}
      <div className="max-w-6xl mx-auto px-4">
        <section className="space-y-6 bg-[#111827]/70 border border-gray-800 p-6 md:p-8 rounded-xl shadow-xl">
          <div className="flex justify-between items-center border-b border-gray-800 pb-3">
            <h2 className="text-lg md:text-xl font-bold text-white tracking-normal font-sans flex items-center gap-2">
              <span>📡</span> Defense intelligence & news wire
            </h2>
            <Link href="/news" className="text-xs text-gray-400 hover:text-amber-500 transition-colors uppercase">
              All dispatches →
            </Link>
          </div>

          {loadingNews ? (
            <p className="text-xs text-amber-500 animate-pulse">[ RECEIVING DEFENSE WIRE FEEDS... ]</p>
          ) : defenseNewsItems.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {defenseNewsItems.slice(0, 4).map((news: any, i: number) => {
                const newsLink = `/news/${news.slug || news._id}`;
                const cleanNewsSummary = stripHtml(news.summary || news.description || '');
                const newsThumb =
                  news.image || news.imageUrl || news.thumbnail || news.featuredImage || FALLBACK_BATTLE_IMG;

                return (
                  <div
                    key={news._id || news.slug || i}
                    className="bg-black/50 border border-gray-800/80 p-4 rounded-lg hover:border-amber-500/40 transition-all flex flex-col sm:flex-row gap-4 items-start"
                  >
                    <Link
                      href={newsLink}
                      className="w-full sm:w-32 h-36 sm:h-28 shrink-0 block overflow-hidden rounded border border-gray-800 bg-gray-900"
                    >
                      <img
                        src={newsThumb}
                        alt={news.imageAlt || news.title || 'Defense News'}
                        referrerPolicy="no-referrer"
                        loading="lazy"
                        className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                      />
                    </Link>

                    <div className="flex-1 min-w-0 flex flex-col justify-between space-y-2.5 h-full">
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap justify-between items-center gap-1 text-[10px]">
                          <span className="text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20 uppercase font-bold">
                            {news.category || 'DEFENSE TECH'}
                          </span>
                          <span className="text-gray-500 truncate max-w-[120px]">
                            {news.source || 'Intelligence Wire'}
                          </span>
                        </div>
                        <h3 className="text-sm md:text-base font-bold text-white hover:text-amber-500 transition-colors font-sans line-clamp-2 leading-snug">
                          <Link href={newsLink}>{news.title}</Link>
                        </h3>
                        <p className="text-xs text-gray-400 font-sans leading-relaxed line-clamp-2">
                          {cleanNewsSummary}
                        </p>
                      </div>

                      <div className="pt-2 border-t border-gray-900 flex justify-end">
                        <Link href={newsLink} className="text-[11px] font-bold text-amber-500 hover:underline">
                          Read Wire Report →
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-xs text-gray-500">[ NO DEFENSE NEWS DISPATCHES AVAILABLE ]</p>
          )}
        </section>
      </div>

      {/* 6. Battle maps & tactical archives */}
      <div className="max-w-6xl mx-auto px-4">
        <section className="space-y-6">
          <div className="flex justify-between items-center border-b border-gray-800 pb-3">
            <h2 className="text-lg md:text-xl font-bold text-white tracking-normal font-sans flex items-center gap-2">
              <span>⚡</span> Battle maps & operations
            </h2>
            <Link href="/battles" className="text-xs text-gray-400 hover:text-amber-500 transition-colors uppercase">
              View all maps →
            </Link>
          </div>

          {loadingBattles ? (
            <p className="text-xs text-amber-500 animate-pulse">[ SCANNING BATTLE ARCHIVES... ]</p>
          ) : battles.length > 0 ? (
            <Swiper
              modules={[Autoplay, Navigation, Pagination]}
              spaceBetween={24}
              slidesPerView={1}
              loop={battles.length > 3}
              autoplay={{ delay: 4000, disableOnInteraction: false }}
              pagination={{ clickable: true }}
              navigation={true}
              breakpoints={{ 640: { slidesPerView: 2 }, 1024: { slidesPerView: 3 } }}
              className="battles-slider pb-12 pt-2"
            >
              {battles.map((b: any) => {
                const battleLink = `/battles/${b.slug || b._id}`;
                const thumbnail = hasImage(b) ? b.featuredImage : FALLBACK_BATTLE_IMG;
                const cleanDesc = stripHtml(b.summary || b.description || '');

                return (
                  <SwiperSlide key={b._id || b.slug}>
                    <div className="bg-[#111827] border border-gray-800 rounded-lg overflow-hidden flex flex-col justify-between hover:border-amber-500/50 transition-all h-full">
                      <Link href={battleLink} className="w-full h-40 overflow-hidden bg-black/40 border-b border-gray-800 block">
                        <img
                          src={thumbnail}
                          alt={b.title || b.name || 'Battle Archive'}
                          loading="lazy"
                          className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                        />
                      </Link>
                      <div className="p-5 space-y-3 flex-1 flex flex-col justify-between">
                        <div className="space-y-2">
                          <div className="flex justify-between items-center text-[10px]">
                            <span className="text-amber-500 bg-amber-500/10 px-2 py-0.5 rounded uppercase">
                              {b.theater || 'EUROPEAN'}
                            </span>
                            <span className="text-gray-400 font-bold">{b.year || 'N/A'}</span>
                          </div>
                          <h3 className="text-base font-bold text-white line-clamp-2">
                            <Link href={battleLink} className="hover:text-amber-500 transition-colors">
                              {b.title || b.name}
                            </Link>
                          </h3>
                          <p className="text-xs text-gray-400 line-clamp-2 font-sans">
                            {cleanDesc || 'Tactical overview of engagement parameters...'}
                          </p>
                        </div>
                        <Link
                          href={battleLink}
                          className="inline-block text-xs font-bold text-amber-500 hover:underline pt-2 border-t border-gray-800/60"
                        >
                          Access Briefing File →
                        </Link>
                      </div>
                    </div>
                  </SwiperSlide>
                );
              })}
            </Swiper>
          ) : (
            <p className="text-xs text-gray-500">No battle records found in archives.</p>
          )}
        </section>
      </div>

      {/* 7. Brand: About + YouTube + Facebook */}
      <div className="max-w-6xl mx-auto px-4">
        <section className="relative rounded-2xl border border-amber-500/20 bg-gradient-to-br from-[#0b1220] via-[#111827] to-[#0b1220] p-6 md:p-10 overflow-hidden shadow-2xl">
          {/* glow background */}
          <div className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full bg-amber-500/10 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-red-500/10 blur-3xl" />

          {/* Heading */}
          <div className="relative text-center max-w-2xl mx-auto space-y-3 mb-10">
            <span className="inline-block text-[10px] font-bold uppercase tracking-widest text-amber-500 bg-amber-500/10 px-3 py-1 rounded border border-amber-500/20">
              [ WHO WE ARE ]
            </span>
            <h2 className="text-2xl md:text-4xl font-black text-white font-sans leading-tight">
              History told like <span className="text-amber-500">it happened</span>
            </h2>
            <p className="text-gray-400 text-sm font-sans leading-relaxed">
              Articles, video briefings, battle maps and a 60K+ community — all in one place.
            </p>
          </div>

          <div className="relative grid lg:grid-cols-5 gap-6">
            {/* About - big card */}
            <div className="lg:col-span-3 bg-black/40 border border-gray-800 hover:border-amber-500/40 rounded-xl p-6 md:p-8 flex flex-col justify-between gap-6 transition-colors">
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <span className="w-11 h-11 rounded-lg bg-amber-500/10 border border-amber-500/30 flex items-center justify-center">
                    <Shield className="w-5 h-5 text-amber-500" />
                  </span>
                  <h3 className="text-xl font-black text-white font-sans">About BattleTheory</h3>
                </div>
                <p className="text-gray-300 text-sm md:text-base font-sans leading-relaxed">
                  BattleTheory tells stories from military history, with a focus on World War II:
                  legendary battles, forgotten heroes, military technology, secret missions, and the
                  commanders and strategies that shaped them.
                </p>
              </div>

              <ul className="grid grid-cols-2 gap-3">
                {BRAND_TOPICS.map(({ icon: Icon, label }) => (
                  <li
                    key={label}
                    className="flex items-center gap-2 text-xs text-gray-300 font-sans bg-[#111827] border border-gray-800 rounded-lg px-3 py-2.5"
                  >
                    <Icon className="w-4 h-4 text-amber-500 shrink-0" />
                    {label}
                  </li>
                ))}
              </ul>
            </div>

            {/* Right column: YouTube + Facebook */}
            <div className="lg:col-span-2 flex flex-col gap-6">
              {/* YouTube */}
              <a
                href={YOUTUBE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="group relative flex-1 overflow-hidden rounded-xl border border-red-500/30 hover:border-red-500/70 bg-gradient-to-br from-red-950/50 to-[#111827] p-6 transition-all hover:-translate-y-0.5"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-2">
                    <h3 className="text-lg font-black text-white font-sans">Watch on YouTube</h3>
                    <p className="text-gray-300 text-xs font-sans leading-relaxed">
                      The same battles in video form. New briefings are posted on the BattleTheory channel.
                    </p>
                  </div>
                  <span className="shrink-0 w-12 h-12 rounded-full bg-red-600 group-hover:bg-red-500 flex items-center justify-center shadow-lg shadow-red-600/30 transition-colors">
                    <Play className="w-5 h-5 text-white" fill="currentColor" />
                  </span>
                </div>
                <span className="mt-4 inline-block bg-red-600 group-hover:bg-red-500 text-white font-black px-5 py-2.5 rounded text-xs uppercase tracking-widest transition-colors">
                  Open channel →
                </span>
              </a>

              {/* Facebook */}
              <a
                href={FACEBOOK_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="group relative flex-1 overflow-hidden rounded-xl border border-blue-500/30 hover:border-blue-500/70 bg-gradient-to-br from-blue-950/50 to-[#111827] p-6 transition-all hover:-translate-y-0.5"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-2">
                    <h3 className="text-lg font-black text-white font-sans">Join on Facebook</h3>
                    <p className="text-gray-300 text-xs font-sans leading-relaxed">
                      Daily historical dispatches, battle breakdowns, and community discussions on BattleTheory.
                    </p>
                  </div>
                  <span className="shrink-0 w-12 h-12 rounded-full bg-blue-600 group-hover:bg-blue-500 flex items-center justify-center shadow-lg shadow-blue-600/30 transition-colors">
                    <Users className="w-5 h-5 text-white" />
                  </span>
                </div>
                <span className="mt-4 inline-block bg-blue-600 group-hover:bg-blue-500 text-white font-black px-5 py-2.5 rounded text-xs uppercase tracking-widest transition-colors">
                  Join community →
                </span>
              </a>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
