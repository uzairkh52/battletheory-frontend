'use client';

import styles from '@/styles/component/article/ArticleDetail.module.scss';
import { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { Edit3, ShieldAlert, Share2, Check, Copy } from 'lucide-react';
import BookmarkButton from '@/components/website/BookmarkButton';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { fetchArticleBySlug, fetchAllArticles } from '@/store/slices/articleSlice';

const CommentSection = dynamic(() => import('@/components/CommentSection'), {
  ssr: false,
});

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://battletheory.net';

function getReadingTimeMinutes(htmlOrText?: string): number {
  if (!htmlOrText) return 1;
  const plain = htmlOrText.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
  const words = plain ? plain.split(' ').length : 0;
  return Math.max(1, Math.ceil(words / 220));
}

export default function ArticleDetailClient({
  slug,
  initialArticle,
}: {
  slug: string;
  initialArticle?: any;
}) {
  const dispatch = useAppDispatch();
  const {
    article: storeArticle,
    articles = [],
    loading,
    submittingComment,
    error,
  } = useAppSelector((state: any) => state.articles);

  const { user } = useAppSelector((state: any) => state.auth);
  const isAdmin = Boolean(user?.isAdmin || user?.role === 'admin');

  const article = initialArticle || storeArticle;
  const [showAllTags, setShowAllTags] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (slug && !initialArticle) {
      dispatch(fetchArticleBySlug(slug));
    }
  }, [slug, dispatch, initialArticle]);

  useEffect(() => {
    if (!articles || articles.length === 0) {
      dispatch(fetchAllArticles());
    }
  }, [dispatch, articles?.length]);

  useEffect(() => {
    if (article?.title) {
      document.title = `${article.title} | Battle Theory`;
    }
  }, [article]);

  // WordPress-style Related Articles (exclude current article, rank by shared tags/category)
  const relatedArticles = useMemo(() => {
    if (!article || !Array.isArray(articles) || articles.length === 0) return [];

    const currentSlug = article.slug || slug;
    const currentId = article._id || article.id;
    const currentTags: string[] = Array.isArray(article.tags)
      ? article.tags.map((t: string) => t.toLowerCase().trim())
      : [];

    const candidates = articles.filter((item: any) => {
      if (!item) return false;
      const itemId = item._id || item.id;
      if (currentId && itemId === currentId) return false;
      if (currentSlug && item.slug === currentSlug) return false;
      return true;
    });

    const scored = candidates.map((item: any) => {
      let score = 0;

      if (currentTags.length > 0 && Array.isArray(item.tags)) {
        const itemTags = item.tags.map((t: string) => t.toLowerCase().trim());
        const overlapCount = itemTags.filter((t: string) => currentTags.includes(t)).length;
        score += overlapCount * 10;
      }

      if (article.category && item.category && article.category === item.category) {
        score += 5;
      }

      return { item, score };
    });

    scored.sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return new Date(b.item.createdAt || 0).getTime() - new Date(a.item.createdAt || 0).getTime();
    });

    return scored.slice(0, 3).map((entry) => entry.item);
  }, [article, articles, slug]);

  if (!article && loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4 font-mono">
        <div className="w-8 h-8 border-2 border-amber-500 border-t-transparent rounded-full animate-spin" />
        <p className="text-xs font-mono text-amber-500 animate-pulse">
          [ DECRYPTING FIELD INTELLIGENCE BRIEFING... ]
        </p>
      </div>
    );
  }

  if (!article && error) {
    return (
      <div className="max-w-3xl mx-auto my-12 p-8 bg-[#111827] border border-red-900/50 rounded-lg text-center space-y-4 font-mono">
        <h2 className="text-xl font-black text-red-400 uppercase tracking-wider">
          CLASSIFIED RECORD NOT FOUND
        </h2>
        <p className="text-xs text-gray-400">
          {error || 'The requested tactical article dossier does not exist or has been redacted.'}
        </p>
        <Link
          href="/articles"
          className="inline-block px-4 py-2 bg-amber-600 text-black text-xs font-bold uppercase rounded hover:bg-amber-500 transition-colors"
        >
          Return to Strategic Dossiers
        </Link>
      </div>
    );
  }

  if (!article) return null;

  const imageUrl = article.featuredImage || article.imageUrl || article.image;
  const articleId = article._id || article.id;
  const createdDate = article.createdAt ? new Date(article.createdAt) : null;
  const readingMinutes = getReadingTimeMinutes(article.content || article.summary);
  const shareUrl = `${SITE_URL}/articles/${article.slug || slug}`;
  const shareText = `${article.title} — BattleTheory`;

  const bookmarkData = {
    itemType: 'article' as const,
    itemId: articleId || article.slug || slug,
    title: article.title,
    slug: article.slug || slug,
    thumbnail: imageUrl || '',
    year: createdDate && !isNaN(createdDate.getTime()) ? String(createdDate.getUTCFullYear()) : '',
    summary: article.summary,
  };

  const sanitizedContent = (article.content || '')
    .replace(/\u00AD/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/(>[^<]*)</g, (match: string) => match.replace(/-/g, '&#8209;'));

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
    <article className={`${styles.articleContainer} max-w-4xl mx-auto my-8 space-y-8 px-4 font-mono relative`}>
      {isAdmin && (
        <div className="bg-amber-500/10 border border-amber-500/30 rounded-lg p-3 flex items-center justify-between shadow-lg backdrop-blur-sm sticky top-4 z-40">
          <div className="flex items-center gap-2 text-amber-400 text-xs font-bold uppercase">
            <ShieldAlert className="w-4 h-4 animate-pulse" />
            <span>[ COMMANDER CLEARANCE: QUICK EDIT ACTIVE ]</span>
          </div>
          {articleId && (
            <Link
              href={`/admin/articles/edit/${articleId}`}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-amber-500 hover:bg-amber-400 text-black text-xs font-bold uppercase rounded transition-colors"
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>Edit Article</span>
            </Link>
          )}
        </div>
      )}

      <div className="flex items-center justify-between gap-3">
        <Link
          href="/articles"
          className="inline-flex items-center gap-2 text-xs text-amber-500 hover:text-amber-400 font-bold uppercase tracking-wider transition-colors"
        >
          <span>←</span> Back to Strategic Dossiers
        </Link>

        <BookmarkButton {...bookmarkData} />
      </div>

      <div className="flex items-center justify-between text-xs text-gray-500">
        <nav aria-label="Breadcrumb" className="flex items-center gap-2">
          <Link href="/" className="hover:text-amber-500 transition-colors">
            HOME
          </Link>
          <span>/</span>
          <Link href="/articles" className="hover:text-amber-500 transition-colors">
            DOSSIERS
          </Link>
          <span>/</span>
          <span className="text-amber-500 uppercase truncate max-w-[180px] sm:max-w-xs">
            {article.slug || slug}
          </span>
        </nav>

        {isAdmin && articleId && (
          <Link
            href={`/admin/articles/edit/${articleId}`}
            className="text-amber-500 hover:text-amber-400 text-[11px] font-bold uppercase underline flex items-center gap-1"
          >
            <Edit3 className="w-3 h-3" /> Edit Intel
          </Link>
        )}
      </div>

      <header className="border-b border-gray-800 pb-6 space-y-4">
        <div className="flex items-center gap-2 text-amber-500 mb-1">
          <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
          <span className="text-[10px] uppercase tracking-widest font-bold">
            STRATEGIC RESEARCH // DIRECTIVE 02
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <span className="text-[10px] text-amber-500 bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 rounded uppercase font-bold">
            TACTICAL ANALYSIS
          </span>
          <span className="text-xs text-gray-500">
            LOG DATE:{' '}
            {new Date(article.createdAt || Date.now()).toLocaleDateString('en-US', {
              year: 'numeric',
              month: 'short',
              day: 'numeric',
            })}
          </span>
          <span className="text-xs text-amber-400/90 font-bold">
            • {readingMinutes} MIN READ
          </span>
        </div>

        <h1 className="text-3xl md:text-4xl font-black text-white uppercase tracking-tight leading-tight">
          {article.title}
        </h1>

        {article.summary && (
          <p className="text-sm text-gray-400 border-l-2 border-amber-500 pl-4 py-1 italic bg-[#0b0f19]">
            &ldquo;{article.summary}&rdquo;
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

        {article.tags && article.tags.length > 0 && (
          <div className="flex flex-col gap-2 pt-2">
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-gray-500 uppercase font-bold">TAGS:</span>
              {article.tags.length > 6 && (
                <button
                  type="button"
                  onClick={() => setShowAllTags(!showAllTags)}
                  className="text-[10px] text-amber-500 hover:text-amber-400 uppercase font-bold transition-colors cursor-pointer"
                >
                  {showAllTags ? 'Show Less ▴' : `+${article.tags.length - 6} More ▾`}
                </button>
              )}
            </div>

            <div
              className={`flex flex-wrap items-center gap-2 overflow-hidden transition-all duration-300 ${
                showAllTags ? 'max-h-96' : 'max-h-[52px]'
              }`}
            >
              {article.tags.map((tag: string, idx: number) => (
                <Link
                  key={idx}
                  href={`/articles/tag/${encodeURIComponent(tag)}`}
                  className="bg-amber-500/10 border border-amber-500/20 hover:border-amber-500 text-amber-400 text-[10px] px-2.5 py-1 rounded-full uppercase tracking-wider font-mono transition-colors"
                >
                  #{tag}
                </Link>
              ))}
            </div>
          </div>
        )}
      </header>

      {imageUrl && (
        <div className="w-full h-72 md:h-96 relative rounded-lg overflow-hidden border border-gray-800 bg-gray-900">
          <img
            src={imageUrl}
            alt={article.title}
            className="w-full h-full object-cover"
          />
        </div>
      )}

      <div className="bg-[#111827] border border-gray-800 rounded-lg p-6 md:p-8 space-y-6 overflow-hidden">
        <h2 className="text-xs text-amber-500 uppercase tracking-widest border-b border-gray-800 pb-2 font-bold">
          DECLASSIFIED BRIEFING BODY
        </h2>

        <div
          className="prose prose-invert max-w-none text-gray-300 font-sans text-sm md:text-base leading-relaxed space-y-4 overflow-hidden [word-break:normal] [overflow-wrap:break-word] [hyphens:none] [&>p]:mb-4 [&>h1]:text-2xl [&>h1]:font-black [&>h1]:text-white [&>h1]:mt-6 [&>h1]:mb-3 [&>h2]:text-xl [&>h2]:font-bold [&>h2]:text-amber-500 [&>h2]:mt-6 [&>h2]:mb-3 [&>h3]:text-lg [&>h3]:font-bold [&>h3]:text-amber-400 [&>blockquote]:italic [&>blockquote]:border-l-2 [&>blockquote]:border-amber-500 [&>blockquote]:pl-4 [&>blockquote]:my-4 [&>blockquote]:bg-[#0b0f19] [&>blockquote]:py-2 [&>ul]:list-disc [&>ul]:pl-5 [&>ol]:list-decimal [&>ol]:pl-5 [&>img]:rounded-lg [&>img]:my-6 [&>img]:max-w-full [&>img]:h-auto [&>img]:mx-auto"
          dangerouslySetInnerHTML={{ __html: sanitizedContent }}
        />

        <div className="pt-4 border-t border-gray-800/80 flex flex-wrap items-center justify-between gap-3">
          <span className="text-[11px] text-gray-400 font-sans">
            Finished reading this briefing? Save it to your reading list.
          </span>
          <BookmarkButton {...bookmarkData} />
        </div>
      </div>

      {article.videoEmbed && (
        <div className="bg-[#111827] border border-gray-800 rounded-lg p-6 md:p-8 space-y-4 overflow-hidden">
          <h2 className="text-xs text-amber-500 uppercase tracking-widest border-b border-gray-800 pb-2 font-bold">
            TACTICAL VIDEO FOOTAGE
          </h2>
          <div
            className="w-full flex justify-center [&>iframe]:w-full [&>iframe]:max-w-2xl [&>iframe]:aspect-video [&>iframe]:rounded-lg"
            dangerouslySetInnerHTML={{ __html: article.videoEmbed }}
          />
        </div>
      )}

      {/* Related Articles (WordPress Style) */}
      {relatedArticles.length > 0 && (
        <section className="bg-[#111827] border border-gray-800 rounded-lg p-6 md:p-8 space-y-5">
          <div className="flex items-center justify-between border-b border-gray-800 pb-3">
            <h2 className="text-xs text-amber-500 uppercase tracking-widest font-bold">
              RELATED INTELLIGENCE DOSSIERS
            </h2>
            <Link
              href="/articles"
              className="text-[10px] text-gray-400 hover:text-amber-400 uppercase tracking-wider"
            >
              View All →
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {relatedArticles.map((rel: any) => {
              const relImg = rel.featuredImage || rel.imageUrl || rel.image;
              return (
                <Link
                  key={rel._id || rel.id || rel.slug}
                  href={`/articles/${rel.slug}`}
                  className="group bg-black/40 border border-gray-800 hover:border-amber-500/50 rounded-lg overflow-hidden flex flex-col transition-all"
                >
                  <div className="h-36 w-full bg-gray-900 overflow-hidden border-b border-gray-800/80">
                    {relImg ? (
                      <img
                        src={relImg}
                        alt={rel.title}
                        loading="lazy"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-[10px] text-gray-500 uppercase">
                        No Image
                      </div>
                    )}
                  </div>

                  <div className="p-3.5 flex-1 flex flex-col justify-between space-y-2">
                    <h3 className="text-xs sm:text-sm font-bold text-white group-hover:text-amber-400 font-sans line-clamp-2 transition-colors">
                      {rel.title}
                    </h3>
                    <span className="text-[10px] text-amber-500 uppercase tracking-wider font-bold">
                      Read Briefing →
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      <CommentSection
        slug={article.slug}
        comments={article.comments || []}
        submittingComment={submittingComment}
        type="article"
      />
    </article>
  );
}