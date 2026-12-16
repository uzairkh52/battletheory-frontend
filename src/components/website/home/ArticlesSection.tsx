'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay, Navigation, Pagination } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import '@/styles/slider.scss';
import {
  getArticleCategory,
  getArticleImage,
  getArticleVideoUrl,
  getYouTubeEmbedUrl,
  isDirectVideoFile,
  stripHtml,
} from './homeUtils';

const SLIDER_ARTICLE_LIMIT = 6;

interface ArticlesSectionProps {
  articles: any[]; // already sorted, latest first
  loading?: boolean;
  limit?: number;
}

export default function ArticlesSection({
  articles,
  loading = false,
  limit = SLIDER_ARTICLE_LIMIT,
}: ArticlesSectionProps) {
  const [activeVideoArticleId, setActiveVideoArticleId] = useState<string | null>(null);

  const sliderArticles = useMemo(() => articles.slice(0, limit), [articles, limit]);

  return (
    <div className="max-w-7xl mx-auto px-6">
      <section className="space-y-6 bg-[#0b1220] border border-gray-800 p-6 md:p-8 rounded-xl shadow-xl">
        <div className="flex justify-between items-center border-b border-gray-800 pb-3">
          <h2 className="text-lg md:text-xl font-bold text-white tracking-normal font-sans flex items-center gap-2">
            <span>📖</span> Latest field reports & video briefings
          </h2>
          <Link href="/articles" className="text-xs text-gray-400 hover:text-amber-500 transition-colors uppercase">
            All articles →
          </Link>
        </div>

        {loading ? (
          <p className="text-xs text-amber-500 animate-pulse py-8 text-center">
            [ LOADING CLASSIFIED ARCHIVES... ]
          </p>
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
                          <Link
                            href={articleLink}
                            className="w-full sm:w-36 h-28 shrink-0 block overflow-hidden rounded bg-black/40"
                          >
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

            {articles.length > limit && (
              <div className="text-center pt-2">
                <Link
                  href="/articles"
                  className="inline-block border border-amber-500/40 text-amber-500 hover:bg-amber-500 hover:text-black px-6 py-2.5 rounded text-xs font-bold uppercase tracking-widest transition-all"
                >
                  View all {articles.length} articles →
                </Link>
              </div>
            )}
          </>
        ) : (
          <p className="text-xs text-gray-500 py-4 text-center">No articles found in archive.</p>
        )}
      </section>
    </div>
  );
}
