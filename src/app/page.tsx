'use client';

import { useEffect, useMemo } from 'react';
import Link from 'next/link';
import { Play, Users, Shield, Swords, Map, Cpu } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { fetchAllArticles } from '@/store/slices/articleSlice';
import { fetchNewsList } from '@/store/slices/newsSlice';
import { fetchAllBattles } from '@/store/slices/battleSlice';
import { fetchProducts } from '@/store/slices/productSlice';
import VeteransSection from '@/components/website/VeteransSection';
import ArticlesSection from '@/components/website/home/ArticlesSection';
import NewsSection from '@/components/website/home/NewsSection';
import StoreSection from '@/components/website/home/StoreSection';
import BattlesSection from '@/components/website/home/BattlesSection';
import {
  getArticleCategory,
  getArticleImage,
  getArticleVideoUrl,
  hasImage,
} from '@/components/website/home/homeUtils';

import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay, Pagination } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/pagination';
import '@/styles/slider.scss';

const SITE_URL = 'https://www.battletheory.net';
const YOUTUBE_URL = 'https://www.youtube.com/channel/UCKGJjeciArs_N-1jbUGtMrg';
const FACEBOOK_URL = 'https://www.facebook.com/BattleTheory39';

const ERAS = [
  { label: 'World War I', years: '1914–1918', slug: 'ww1' },
  { label: 'World War II', years: '1939–1945', slug: 'ww2' },
  { label: 'Cold War', years: '1947–1991', slug: 'cold-war' },
  { label: 'Modern Warfare', years: '1991–today', slug: 'modern' },
];

const BRAND_TOPICS = [
  { icon: Swords, label: 'Legendary battles' },
  { icon: Users, label: 'Forgotten heroes' },
  { icon: Cpu, label: 'Military technology' },
  { icon: Map, label: 'Secret missions' },
];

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
      <div className="max-w-7xl mx-auto px-6">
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
                          <Link href={articleHref} className="block w-full h-full" draggable={false}>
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
      <div className="max-w-7xl mx-auto px-6">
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

      {/* 3. Articles slider (latest 6) */}
      <ArticlesSection articles={sortedArticles} loading={loadingArticles} />



      {/* 6. Defense news wire */}
      <NewsSection items={defenseNewsItems} loading={loadingNews} />

      {/* 7. Tactical map & battles */}
      <BattlesSection battles={battles} loading={loadingBattles} />

      {/* 5. Legend & His Family Component */}
      <VeteransSection />
      {/* 4. Store: Reading Room & Armory */}
      <StoreSection products={products} loading={loadingProducts} />
      {/* 8. Brand: About + YouTube + Facebook */}
      <div className="max-w-7xl mx-auto px-6">
        <section className="relative rounded-2xl border border-amber-500/20 bg-gradient-to-br from-[#0b1220] via-[#111827] to-[#0b1220] p-6 md:p-10 overflow-hidden shadow-2xl">
          <div className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full bg-amber-500/10 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-red-500/10 blur-3xl" />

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

            <div className="lg:col-span-2 flex flex-col gap-6">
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
