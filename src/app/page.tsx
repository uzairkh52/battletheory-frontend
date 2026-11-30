'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { fetchAllArticles } from '@/store/slices/articleSlice';
import { fetchNewsList } from '@/store/slices/newsSlice';
import { fetchAllBattles } from '@/store/slices/battleSlice';

import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay, Navigation, Pagination } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import '@/styles/slider.scss';

const SITE_URL = 'https://www.battletheory.net';
const YOUTUBE_URL = 'https://www.youtube.com/channel/UCKGJjeciArs_N-1jbUGtMrg';
const FACEBOOK_URL = 'https://www.facebook.com/BattleTheory39';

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

const stripHtml = (html: string) => {
  if (!html) return '';
  return html
    .replace(/<[^>]*>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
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

  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const [activeVideoArticleId, setActiveVideoArticleId] = useState<string | null>(null);

  useEffect(() => {
    dispatch(fetchAllBattles());
    dispatch(fetchAllArticles());
    dispatch(fetchNewsList());
  }, [dispatch]);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (email) {
      setSubscribed(true);
      setEmail('');
    }
  };

  // Latest articles sorted newest-first
  const sortedArticles = useMemo(() => {
    const time = (a: any) =>
      new Date(a?.publishedAt || a?.createdAt || a?.updatedAt || 0).getTime() || 0;
    const list = Array.isArray(articles) ? [...articles] : [];
    const hasDates = list.some((a: any) => time(a) > 0);
    return hasDates ? list.sort((x: any, y: any) => time(y) - time(x)) : list;
  }, [articles]);

  // Hero: top 3 latest articles
  const heroArticles = useMemo(() => {
    const withImg = sortedArticles.filter((a: any) => hasImage(a));
    if (withImg.length >= 3) return withImg.slice(0, 3);
    const remaining = sortedArticles.filter((a: any) => !withImg.includes(a));
    return [...withImg, ...remaining].slice(0, 3);
  }, [sortedArticles]);

  // Featured article with related video (for quick video briefing highlight if available)
  const featuredVideoArticle = useMemo(
    () => sortedArticles.find((a: any) => Boolean(getArticleVideoUrl(a))) || null,
    [sortedArticles]
  );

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
                [ TACTICAL OPERATIONS ARCHIVE v1.6 ]
              </span>
              <h1 className="v1 text-3xl md:text-5xl font-black text-white tracking-tight leading-tight uppercase font-sans">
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

            {/* Top 3 Latest Articles Carousel (with related video indicator) */}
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
          <h2 className="text-sm font-black tracking-widest text-amber-500 uppercase">Browse by era</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {ERAS.map((era) => (
              <Link
                key={era.slug}
                href={`/articles?era=${era.slug}`}
                className="bg-[#111827] border border-gray-800 rounded-lg p-5 hover:border-amber-500/50 transition-colors"
              >
                <p className="text-white font-black uppercase text-sm font-sans">{era.label}</p>
                <p className="text-xs text-gray-500 mt-1">{era.years}</p>
              </Link>
            ))}
          </div>
        </section>
      </div>

      {/* 3. Priority Section: Field Reports, Articles & Related Videos */}
      <div className="max-w-6xl mx-auto px-4">
        <section className="space-y-6 bg-[#0b1220] border border-gray-800 p-6 md:p-8 rounded-xl shadow-xl">
          <div className="flex justify-between items-center border-b border-gray-800 pb-2">
            <h2 className="text-sm font-black tracking-widest text-amber-500 uppercase flex items-center gap-2">
              <span>📖</span> Latest Field Reports & Video Briefings
            </h2>
            <Link href="/articles" className="text-xs text-gray-400 hover:text-amber-500 transition-colors uppercase">
              All articles →
            </Link>
          </div>

          {loadingArticles ? (
            <p className="text-xs text-amber-500 animate-pulse py-8 text-center">[ LOADING CLASSIFIED ARCHIVES... ]</p>
          ) : sortedArticles.length > 0 ? (
            <Swiper
              modules={[Autoplay, Navigation, Pagination]}
              spaceBetween={24}
              slidesPerView={1}
              loop={sortedArticles.length > 2}
              autoplay={{ delay: 4500, disableOnInteraction: false }}
              pagination={{ clickable: true }}
              navigation={true}
              breakpoints={{ 768: { slidesPerView: 2 } }}
              className="articles-slider pb-12 pt-2 px-10"
            >
              {sortedArticles.map((article: any) => {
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
                            <h3 className="text-base font-black text-white font-sans line-clamp-2 leading-snug">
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
          ) : (
            <p className="text-xs text-gray-500 py-4 text-center">No articles found in archive.</p>
          )}
        </section>
      </div>

      {/* 4. Defense news wire */}
      <div className="max-w-6xl mx-auto px-4">
        <section className="space-y-6 bg-[#111827]/70 border border-gray-800 p-6 md:p-8 rounded-xl shadow-xl">
          <div className="flex justify-between items-center border-b border-gray-800 pb-2">
            <h2 className="text-sm font-black tracking-widest text-amber-500 uppercase flex items-center gap-2">
              <span>📡</span> Defense Intelligence & News Wire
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
                        <h3 className="text-sm md:text-base font-black text-white hover:text-amber-500 transition-colors uppercase font-sans line-clamp-2 leading-snug">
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

      {/* 5. Battle maps & tactical archives */}
      <div className="max-w-6xl mx-auto px-4">
        <section className="space-y-6">
          <div className="flex justify-between items-center border-b border-gray-800 pb-2">
            <h2 className="text-sm font-black tracking-widest text-amber-500 uppercase flex items-center gap-2">
              <span>⚡</span> Battle Maps & Operations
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
                          <h3 className="text-base font-black text-white uppercase line-clamp-2">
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

      {/* 6. About + YouTube + Facebook Community 60k+ */}
      <div className="max-w-6xl mx-auto px-4">
        <section className="grid md:grid-cols-3 gap-6">
          <div className="bg-[#111827] border border-gray-800 rounded-xl p-6 md:p-8 space-y-3 flex flex-col justify-between">
            <div className="space-y-3">
              <h2 className="text-sm font-black tracking-widest text-amber-500 uppercase">About BattleTheory</h2>
              <p className="text-gray-300 text-sm font-sans leading-relaxed">
                BattleTheory tells stories from military history, with a focus on World War II: legendary battles,
                forgotten heroes, military technology, secret missions, and the commanders and strategies that shaped them.
              </p>
            </div>
          </div>

          <div className="bg-[#111827] border border-gray-800 rounded-xl p-6 md:p-8 space-y-3 flex flex-col justify-between">
            <div className="space-y-3">
              <h2 className="text-sm font-black tracking-widest text-amber-500 uppercase">Watch on YouTube</h2>
              <p className="text-gray-300 text-sm font-sans leading-relaxed">
                The same battles in video form. New briefings are posted on the BattleTheory channel.
              </p>
            </div>
            <a
              href={YOUTUBE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="self-start bg-amber-600 hover:bg-amber-500 text-black font-black px-6 py-3 rounded text-xs uppercase tracking-widest transition-all"
            >
              Open channel →
            </a>
          </div>

          <div className="bg-[#111827] border border-gray-800 rounded-xl p-6 md:p-8 space-y-3 flex flex-col justify-between relative overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 bg-blue-600/10 rounded-full blur-xl pointer-events-none" />
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-black tracking-widest text-amber-500 uppercase">Facebook Community</h2>
                <span className="text-[10px] bg-blue-500/20 text-blue-400 font-bold px-2 py-0.5 rounded border border-blue-500/30">
                  60K+ FOLLOWERS
                </span>
              </div>
              <p className="text-gray-300 text-sm font-sans leading-relaxed">
                Join our active community of military history enthusiasts, veterans, and researchers for daily tactical briefings.
              </p>
            </div>
            <a
              href={FACEBOOK_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="self-start bg-blue-600 hover:bg-blue-500 text-white font-black px-6 py-3 rounded text-xs uppercase tracking-widest transition-all shadow-lg shadow-blue-600/20"
            >
              Join Community →
            </a>
          </div>
        </section>
      </div>

      {/* 7. Newsletter */}
      <div className="max-w-6xl mx-auto px-4">
        <section className="relative rounded-xl border border-amber-500/30 bg-gradient-to-r from-amber-950/40 via-[#111827] to-amber-950/40 p-8 md:p-10 text-center space-y-4 shadow-2xl">
          <span className="text-[10px] font-bold uppercase tracking-widest text-amber-500 bg-amber-500/10 px-3 py-1 rounded border border-amber-500/20">
            [ WEEKLY TACTICAL DISPATCH ]
          </span>
          <h2 className="text-2xl md:text-3xl font-black text-white uppercase tracking-wider">
            Subscribe to Military History Briefings
          </h2>
          <p className="text-gray-400 text-xs md:text-sm max-w-xl mx-auto font-sans">
            Receive exclusive tactical analyses, newly unclassified battle maps, and deep-dive weapon doctrine
            reviews directly in your inbox.
          </p>

          {subscribed ? (
            <div className="p-4 bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs rounded max-w-md mx-auto">
              ✓ You have been added to the dispatch list.
            </div>
          ) : (
            <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-2 max-w-md mx-auto pt-2">
              <input
                type="email"
                required
                placeholder="Enter your email..."
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="flex-1 bg-black/60 border border-gray-700 rounded px-4 py-2.5 text-xs text-white focus:outline-none focus:border-amber-500 font-sans"
              />
              <button
                type="submit"
                className="bg-amber-600 hover:bg-amber-500 text-black font-black px-6 py-2.5 rounded text-xs uppercase tracking-widest transition-all"
              >
                Subscribe
              </button>
            </form>
          )}
        </section>
      </div>
    </div>
  );
}