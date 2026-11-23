'use client';

import { useEffect, useMemo, useRef } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useDispatch, useSelector } from 'react-redux';
import { ArrowLeft, ExternalLink, ShieldAlert, Loader2 } from 'lucide-react';
import type { AppDispatch, RootState } from '@/store/store';
import {
  fetchNewsList,
  fetchNewsBySlug,
  setSelectedNews,
  NewsItem,
} from '@/store/slices/newsSlice';

interface NewsDetailClientProps {
  slugProp?: string;
  initialNews?: NewsItem | null;
}

const normalWrapStyle = {
  overflowWrap: 'normal' as const,
  wordBreak: 'normal' as const,
  hyphens: 'none' as const,
};

export default function NewsDetailClient({ slugProp, initialNews }: NewsDetailClientProps) {
  const params = useParams<{ slug: string }>();
  const slug = slugProp || params?.slug;
  const dispatch = useDispatch<AppDispatch>();
  const fetchedListRef = useRef(false);

  const {
    items: allNews = [],
    selectedNews: storeNews,
    detailLoading,
    error,
  } = useSelector((state: RootState) => state.news);

  const selectedNews =
    storeNews && (!slug || storeNews.slug === slug || !storeNews.slug)
      ? storeNews
      : initialNews || storeNews;

  useEffect(() => {
    if (!slug) return;

    if (initialNews) {
      dispatch(setSelectedNews(initialNews));
    } else {
      dispatch(fetchNewsBySlug(slug));
    }
  }, [dispatch, slug, initialNews]);

  useEffect(() => {
    if (!fetchedListRef.current && (!Array.isArray(allNews) || allNews.length === 0)) {
      fetchedListRef.current = true;
      dispatch(fetchNewsList({ page: 1, limit: 20 }));
    }
  }, [dispatch, allNews]);

  const relatedNews = useMemo(() => {
    if (!selectedNews || !Array.isArray(allNews) || allNews.length === 0) return [];

    const currentId = selectedNews._id;
    const currentSlug = selectedNews.slug || slug;

    const candidates = allNews.filter((item: NewsItem) => {
      if (!item) return false;
      if (currentId && item._id === currentId) return false;
      if (currentSlug && item.slug === currentSlug) return false;
      return true;
    });

    const stopWords = [
      'with',
      'from',
      'that',
      'this',
      'into',
      'after',
      'over',
      'amid',
      'says',
      'report',
      'news',
      'against',
      'their',
      'about',
    ];

    const titleWords = (selectedNews.title || '')
      .toLowerCase()
      .split(/\W+/)
      .filter((w: string) => w.length >= 4 && !stopWords.includes(w));

    const scored = candidates.map((item: NewsItem) => {
      let score = 0;

      if (
        selectedNews.category &&
        item.category &&
        selectedNews.category.toLowerCase() === item.category.toLowerCase()
      ) {
        score += 10;
      }

      if (titleWords.length > 0 && item.title) {
        const otherTitle = item.title.toLowerCase();
        const matches = titleWords.filter((w: string) => otherTitle.includes(w)).length;
        score += matches * 5;
      }

      return { item, score };
    });

    scored.sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      const dateA = new Date(a.item.publishedAt || a.item.createdAt || 0).getTime();
      const dateB = new Date(b.item.publishedAt || b.item.createdAt || 0).getTime();
      return dateB - dateA;
    });

    return scored.slice(0, 3).map((entry) => entry.item);
  }, [selectedNews, allNews, slug]);

  if (!selectedNews && detailLoading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 flex items-center justify-center gap-3 font-mono text-xs text-gray-400">
        <Loader2 className="w-4 h-4 animate-spin text-amber-500" />
        Loading briefing...
      </div>
    );
  }

  if (!selectedNews && error) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-4 font-mono">
        <p className="text-sm text-red-400">{error || 'Briefing not found.'}</p>
        <Link
          href="/news"
          className="inline-flex items-center gap-2 text-xs uppercase text-amber-500 hover:underline"
        >
          <ArrowLeft className="w-4 h-4" /> Back to News
        </Link>
      </div>
    );
  }

  if (!selectedNews) return null;

  const image = selectedNews.image || selectedNews.imageUrl || selectedNews.thumbnail;
  const imageAlt = selectedNews.imageAlt || selectedNews.title || 'BattleTheory News';
  const externalUrl = selectedNews.sourceUrl || selectedNews.link;
  const rawDate = selectedNews.publishedAt || selectedNews.createdAt;
  const parsedDate = rawDate ? new Date(rawDate) : null;
  const formattedDate =
    parsedDate && !isNaN(parsedDate.getTime())
      ? parsedDate.toLocaleDateString('en-GB', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
          timeZone: 'UTC',
        })
      : '';

  return (
    <article
      style={normalWrapStyle}
      className="news-article-body max-w-4xl mx-auto px-4 py-6 sm:py-10 space-y-6 text-white overflow-x-hidden min-w-0"
    >
      <style>{`
        .news-article-body,
        .news-article-body p,
        .news-article-body h1,
        .news-article-body h2,
        .news-article-body h3,
        .news-article-body h4,
        .news-article-body li,
        .news-article-body span,
        .news-article-body div {
          overflow-wrap: normal !important;
          word-break: normal !important;
          hyphens: none !important;
        }
        .news-article-body pre,
        .news-article-body code {
          white-space: pre-wrap !important;
          overflow-wrap: anywhere !important;
          word-break: break-word !important;
        }
      `}</style>

      <div>
        <Link
          href="/news"
          className="inline-flex items-center gap-1.5 font-mono text-xs uppercase text-amber-500 hover:underline"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> All Briefings
        </Link>
      </div>

      <header className="space-y-4 border-b border-gray-800 pb-6 min-w-0">
        <div className="flex flex-wrap items-center gap-2.5 font-mono text-[11px] uppercase tracking-wider">
          <span className="text-amber-400 bg-amber-500/10 border border-amber-500/20 px-2.5 py-0.5 rounded font-bold">
            {selectedNews.category || 'Defense'}
          </span>
          {selectedNews.isBreaking && (
            <span className="text-red-400 bg-red-500/10 border border-red-500/30 px-2.5 py-0.5 rounded font-bold">
              Breaking
            </span>
          )}
          <span className="text-gray-400">
            {selectedNews.author || selectedNews.source || 'BattleTheory Editorial'}
          </span>
          {formattedDate && <span className="text-gray-600">· {formattedDate}</span>}
          {typeof selectedNews.readingTime === 'number' && selectedNews.readingTime > 0 && (
            <span className="text-gray-500">· {selectedNews.readingTime} min read</span>
          )}
        </div>

        <h1 className="font-sans text-2xl sm:text-4xl font-black leading-tight">
          {selectedNews.title}
        </h1>

        {selectedNews.summary && (
          <p className="font-sans text-base text-gray-300 leading-relaxed">
            {selectedNews.summary}
          </p>
        )}
      </header>

      {image && (
        <div className="relative w-full aspect-video rounded-lg overflow-hidden border border-gray-800 bg-gray-900">
          <img
            src={image}
            alt={imageAlt}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </div>
      )}

      {selectedNews.content && (
        <div
          style={{
            overflowWrap: 'normal',
            wordBreak: 'normal',
            hyphens: 'none',
          }}
          className="prose prose-invert max-w-none w-full min-w-0 font-sans text-gray-200 leading-relaxed space-y-4 [&_table]:block [&_table]:max-w-full [&_table]:overflow-x-auto"
          dangerouslySetInnerHTML={{
            __html: String(selectedNews.content)
              .replace(/\s(style|class)=["'][^"']*["']/gi, '')
              .replace(/&nbsp;/gi, ' '),
          }}
        />
      )}

      {selectedNews.tacticalAnalysis && (
        <section className="mt-8 rounded-lg border border-amber-500/30 bg-amber-500/5 p-5 sm:p-6 space-y-2.5 min-w-0">
          <div className="flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-wider text-amber-400">
            <ShieldAlert className="w-4 h-4 shrink-0" />
            BattleTheory Tactical Assessment
          </div>
          <p className="font-sans text-sm text-gray-200 leading-relaxed">
            {selectedNews.tacticalAnalysis}
          </p>
        </section>
      )}

      {Array.isArray(selectedNews.tags) && selectedNews.tags.length > 0 && (
        <div className="flex flex-wrap gap-2 pt-2">
          {selectedNews.tags.map((tag: string) => (
            <span
              key={tag}
              className="px-2.5 py-1 rounded bg-gray-900 border border-gray-800 font-mono text-[11px] text-gray-300"
            >
              #{tag}
            </span>
          ))}
        </div>
      )}

      {externalUrl && (
        <div className="pt-4 border-t border-gray-800">
          <a
            href={externalUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 font-mono text-xs uppercase text-amber-500 hover:underline break-all"
          >
            View Reference Source <ExternalLink className="w-3.5 h-3.5 shrink-0" />
          </a>
        </div>
      )}

      {/* Related News Briefings */}
      {relatedNews.length > 0 && (
        <section className="mt-8 pt-6 border-t border-gray-800 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-mono text-xs text-amber-500 uppercase tracking-widest font-bold">
              Related Intelligence Briefings
            </h3>
            <Link
              href="/news"
              className="font-mono text-[11px] text-gray-400 hover:text-amber-400 uppercase"
            >
              All Wires →
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {relatedNews.map((rel: NewsItem) => {
              const relImg = rel.image || rel.imageUrl || rel.thumbnail;
              const relDate = rel.publishedAt || rel.createdAt;
              const parsedRelDate = relDate ? new Date(relDate) : null;
              const validRelDate =
                parsedRelDate && !isNaN(parsedRelDate.getTime())
                  ? parsedRelDate.toLocaleDateString('en-GB', {
                      day: '2-digit',
                      month: 'short',
                      timeZone: 'UTC',
                    })
                  : null;

              return (
                <Link
                  key={rel._id || rel.slug}
                  href={`/news/${rel.slug}`}
                  className="group bg-[#111827] border border-gray-800 hover:border-amber-500/50 rounded-lg overflow-hidden flex flex-col transition-all"
                >
                  <div className="h-36 w-full bg-gray-900 overflow-hidden border-b border-gray-800">
                    {relImg ? (
                      <img
                        src={relImg}
                        alt={rel.title}
                        referrerPolicy="no-referrer"
                        loading="lazy"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center font-mono text-[10px] text-gray-500 uppercase">
                        Intelligence Wire
                      </div>
                    )}
                  </div>

                  <div className="p-3.5 flex-1 flex flex-col justify-between space-y-2">
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between font-mono text-[10px] text-amber-400 uppercase">
                        <span>{rel.category || 'Defense'}</span>
                        {validRelDate && <span className="text-gray-500">{validRelDate}</span>}
                      </div>
                      <h4 className="font-sans text-xs sm:text-sm font-bold text-white group-hover:text-amber-400 line-clamp-2 transition-colors">
                        {rel.title}
                      </h4>
                    </div>

                    <span className="font-mono text-[10px] text-amber-500 uppercase tracking-wider font-bold">
                      Read Wire →
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}
    </article>
  );
}