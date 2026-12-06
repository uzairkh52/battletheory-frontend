'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useDispatch, useSelector } from 'react-redux';
import {
  ArrowLeft,
  ExternalLink,
  ShieldAlert,
  Loader2,
  Share2,
  Check,
  Copy,
} from 'lucide-react';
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

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://battletheory.net';

const normalWrapStyle = {
  overflowWrap: 'normal' as const,
  wordBreak: 'normal' as const,
  hyphens: 'none' as const,
};

function getReadingTimeMinutes(htmlOrText?: string): number {
  if (!htmlOrText) return 1;
  const plain = htmlOrText.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
  const words = plain ? plain.split(' ').length : 0;
  return Math.max(1, Math.ceil(words / 220));
}

export default function NewsDetailClient({ slugProp, initialNews }: NewsDetailClientProps) {
  const params = useParams<{ slug: string }>();
  const slug = slugProp || params?.slug;
  const dispatch = useDispatch<AppDispatch>();
  const fetchedListRef = useRef(false);
  const [copied, setCopied] = useState(false);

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

  useEffect(() => {
    if (selectedNews?.title) {
      document.title = `${selectedNews.title} | Battle Theory`;
    }
  }, [selectedNews]);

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

  const readingMinutes =
    typeof selectedNews.readingTime === 'number' && selectedNews.readingTime > 0
      ? selectedNews.readingTime
      : getReadingTimeMinutes(selectedNews.content || selectedNews.summary || selectedNews.tacticalAnalysis);

  const shareUrl = `${SITE_URL}/news/${selectedNews.slug || slug || ''}`;
  const shareText = `${selectedNews.title} — BattleTheory`;

  const sanitizedContent = String(selectedNews.content || '')
    .replace(/\s(style|class)=["'][^"']*["']/gi, '')
    .replace(/&nbsp;/gi, ' ');

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <article
      style={normalWrapStyle}
      className="news-article-body max-w-4xl mx-auto px-4 py-6 sm:py-10 space-y-8 text-white overflow-x-hidden min-w-0 font-mono"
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

      <div className="flex items-center justify-between gap-3">
        <Link
          href="/news"
          className="inline-flex items-center gap-1.5 font-mono text-xs uppercase text-amber-500 hover:text-amber-400 font-bold tracking-wider transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Defense Wires
        </Link>
      </div>

      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-gray-500">
        <Link href="/" className="hover:text-amber-500 transition-colors">
          HOME
        </Link>
        <span>/</span>
        <Link href="/news" className="hover:text-amber-500 transition-colors">
          NEWS
        </Link>
        <span>/</span>
        <span className="text-amber-500 uppercase truncate max-w-[180px] sm:max-w-xs">
          {selectedNews.slug || slug}
        </span>
      </nav>

      <header className="space-y-4 border-b border-gray-800 pb-6 min-w-0">
        <div className="flex items-center gap-2 text-amber-500 mb-1">
          <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
          <span className="text-[10px] uppercase tracking-widest font-bold">
            DEFENSE INTELLIGENCE WIRE // DISPATCH
          </span>
        </div>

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
          <span className="text-amber-400/90 font-bold">· {readingMinutes} MIN READ</span>
        </div>

        <h1 className="font-sans text-3xl md:text-4xl font-black text-white uppercase tracking-tight leading-tight">
          {selectedNews.title}
        </h1>

        {selectedNews.summary && (
          <p className="text-sm text-gray-400 border-l-2 border-amber-500 pl-4 py-1 italic bg-[#0b0f19] font-sans">
            &ldquo;{selectedNews.summary}&rdquo;
          </p>
        )}

        {/* Share Bar */}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <span className="inline-flex items-center gap-1.5 text-[10px] text-gray-400 uppercase font-bold mr-1">
            <Share2 className="w-3.5 h-3.5 text-amber-500" />
            Share:
          </span>
          <a
            href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[10px] font-bold uppercase px-2.5 py-1 rounded bg-[#1877F2]/15 text-blue-400 border border-blue-500/30 hover:bg-[#1877F2]/25 transition-colors"
          >
            Facebook
          </a>
          <a
            href={`https://wa.me/?text=${encodeURIComponent(`${shareText} ${shareUrl}`)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[10px] font-bold uppercase px-2.5 py-1 rounded bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/25 transition-colors"
          >
            WhatsApp
          </a>
          <a
            href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(shareUrl)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[10px] font-bold uppercase px-2.5 py-1 rounded bg-gray-800 text-gray-200 border border-gray-700 hover:border-amber-500/50 transition-colors"
          >
            X
          </a>
          <button
            type="button"
            onClick={handleCopyLink}
            className="inline-flex items-center gap-1 text-[10px] font-bold uppercase px-2.5 py-1 rounded bg-amber-500/10 text-amber-400 border border-amber-500/30 hover:bg-amber-500/20 transition-colors cursor-pointer"
          >
            {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
            <span>{copied ? 'Copied' : 'Copy Link'}</span>
          </button>
        </div>

        {Array.isArray(selectedNews.tags) && selectedNews.tags.length > 0 && (
          <div className="flex flex-wrap gap-2 pt-2">
            {selectedNews.tags.map((tag: string) => (
              <span
                key={tag}
                className="px-2.5 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 font-mono text-[10px] text-amber-400 uppercase tracking-wider"
              >
                #{tag}
              </span>
            ))}
          </div>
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
        <div className="bg-[#111827] border border-gray-800 rounded-lg p-6 md:p-8 space-y-6 overflow-hidden">
          <h2 className="text-xs text-amber-500 uppercase tracking-widest border-b border-gray-800 pb-2 font-bold">
            DISPATCH BRIEFING BODY
          </h2>

          <div
            style={{
              overflowWrap: 'normal',
              wordBreak: 'normal',
              hyphens: 'none',
            }}
            className="prose prose-invert max-w-none w-full min-w-0 font-sans text-sm md:text-base text-gray-200 leading-relaxed space-y-4 [&>p]:mb-4 [&>h1]:text-2xl [&>h1]:font-black [&>h1]:text-white [&>h1]:mt-6 [&>h1]:mb-3 [&>h2]:text-xl [&>h2]:font-bold [&>h2]:text-amber-500 [&>h2]:mt-6 [&>h2]:mb-3 [&>h3]:text-lg [&>h3]:font-bold [&>h3]:text-amber-400 [&>blockquote]:italic [&>blockquote]:border-l-2 [&>blockquote]:border-amber-500 [&>blockquote]:pl-4 [&>blockquote]:my-4 [&>blockquote]:bg-[#0b0f19] [&>blockquote]:py-2 [&>ul]:list-disc [&>ul]:pl-5 [&>ol]:list-decimal [&>ol]:pl-5 [&>img]:rounded-lg [&>img]:my-6 [&>img]:max-w-full [&>img]:h-auto [&>img]:mx-auto [&_table]:block [&_table]:max-w-full [&_table]:overflow-x-auto"
            dangerouslySetInnerHTML={{
              __html: sanitizedContent,
            }}
          />
        </div>
      )}

      {selectedNews.tacticalAnalysis && (
        <section className="rounded-lg border border-amber-500/30 bg-amber-500/5 p-5 sm:p-6 space-y-2.5 min-w-0">
          <div className="flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-wider text-amber-400">
            <ShieldAlert className="w-4 h-4 shrink-0" />
            <h2>BattleTheory Tactical Assessment</h2>
          </div>
          <p className="font-sans text-sm text-gray-200 leading-relaxed">
            {selectedNews.tacticalAnalysis}
          </p>
        </section>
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
          <div className="flex items-center justify-between border-b border-gray-800 pb-3">
            <h2 className="font-mono text-xs text-amber-500 uppercase tracking-widest font-bold">
              Related Intelligence Briefings
            </h2>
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
                      <h3 className="font-sans text-xs sm:text-sm font-bold text-white group-hover:text-amber-400 line-clamp-2 transition-colors">
                        {rel.title}
                      </h3>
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