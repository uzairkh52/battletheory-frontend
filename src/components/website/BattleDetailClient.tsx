'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Share2, Check, Copy } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import {
  fetchBattleByIdOrSlug,
  fetchAllBattles,
  clearBattleState,
} from '@/store/slices/battleSlice';
import CommentSection from '@/components/CommentSection';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://battletheory.net';

function getReadingTimeMinutes(htmlOrText?: string): number {
  if (!htmlOrText) return 1;
  const plain = htmlOrText.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
  const words = plain ? plain.split(' ').length : 0;
  return Math.max(1, Math.ceil(words / 220));
}

export default function BattleDetailClient({ slug }: { slug: string }) {
  const dispatch = useAppDispatch();
  const [copied, setCopied] = useState(false);

  const {
    currentBattle: battle,
    battles = [],
    loading,
    submittingComment,
    error,
  } = useAppSelector((state: any) => state.battles);

  useEffect(() => {
    dispatch(fetchBattleByIdOrSlug(slug));

    return () => {
      dispatch(clearBattleState());
    };
  }, [dispatch, slug]);

  useEffect(() => {
    if (!Array.isArray(battles) || battles.length === 0) {
      dispatch(fetchAllBattles());
    }
  }, [dispatch, battles?.length]);

  // ⚡ INSTANT BROWSER TAB TITLE UPDATE
  useEffect(() => {
    if (battle) {
      const titleName = battle.title || battle.name || 'Classified Engagement';
      const yearStr = battle.year ? ` (${battle.year})` : '';
      document.title = `${titleName}${yearStr} | BattleTheory`;
    }
  }, [battle]);

  const relatedBattles = useMemo(() => {
    if (!battle || !Array.isArray(battles) || battles.length === 0) return [];

    const currentId = battle._id || battle.id;
    const currentSlug = battle.slug || slug;
    const currentTitle = (battle.title || battle.name || '').toLowerCase();

    const candidates = battles.filter((item: any) => {
      if (!item) return false;
      const itemId = item._id || item.id;
      if (currentId && itemId === currentId) return false;
      if (currentSlug && item.slug === currentSlug) return false;
      return true;
    });

    const titleWords = currentTitle
      .split(/\W+/)
      .filter((w: string) => w.length >= 4 && !['battle', 'of', 'the', 'and'].includes(w));

    const scored = candidates.map((item: any) => {
      let score = 0;

      if (
        battle.theater &&
        item.theater &&
        String(battle.theater).toLowerCase() === String(item.theater).toLowerCase()
      ) {
        score += 10;
      }

      if (battle.era && item.era && String(battle.era).toLowerCase() === String(item.era).toLowerCase()) {
        score += 6;
      }

      const otherTitle = String(item.title || item.name || '').toLowerCase();
      if (titleWords.length > 0 && otherTitle) {
        const overlap = titleWords.filter((w: string) => otherTitle.includes(w)).length;
        score += overlap * 5;
      }

      return { item, score };
    });

    scored.sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return new Date(b.item.createdAt || 0).getTime() - new Date(a.item.createdAt || 0).getTime();
    });

    return scored.slice(0, 3).map((entry) => entry.item);
  }, [battle, battles, slug]);

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto my-12 px-4 flex flex-col items-center justify-center min-h-[50vh] space-y-3 font-mono">
        <div className="w-8 h-8 border-2 border-amber-500 border-t-transparent rounded-full animate-spin" />
        <p className="text-xs text-amber-500 animate-pulse">
          [ DECRYPTING CLASSIFIED BATTLE DATA... ]
        </p>
      </div>
    );
  }

  if (error || !battle) {
    return (
      <div className="max-w-3xl mx-auto my-12 p-8 bg-[#111827] border border-red-900/50 rounded-lg text-center space-y-4 font-mono text-white">
        <h2 className="text-xl font-black text-red-400 uppercase tracking-wider">
          CLASSIFIED RECORD NOT FOUND
        </h2>
        <p className="text-xs text-gray-400">
          {error || 'Battle records not found.'}
        </p>
        <Link
          href="/battles"
          className="inline-block px-4 py-2 bg-amber-600 text-black text-xs font-bold uppercase rounded hover:bg-amber-500 transition-colors"
        >
          Return to Battle Archive
        </Link>
      </div>
    );
  }

  const battleTitle = battle.title || battle.name || 'CLASSIFIED ENGAGEMENT';
  const battleSummary = battle.summary || '';

  const rawDescription =
    (battle as any).content ||
    battle.description ||
    'No detailed engagement history logged for this record.';

  const sanitizedDescription = rawDescription
    .replace(/\u00AD/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/(>[^<]*)</g, (match: string) => match.replace(/-/g, '&#8209;'));

  const phasesText = Array.isArray(battle.tacticalPhases)
    ? battle.tacticalPhases
        .map((p: any) => `${p.phaseName || p.name || ''} ${p.details || p.description || ''}`)
        .join(' ')
    : '';

  const readingMinutes = getReadingTimeMinutes(
    `${rawDescription} ${battleSummary} ${phasesText}`
  );

  const shareUrl = `${SITE_URL}/battles/${battle.slug || slug || ''}`;
  const shareText = `${battleTitle}${battle.year ? ` (${battle.year})` : ''} — BattleTheory`;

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
    <article className="max-w-4xl mx-auto my-8 px-4 space-y-8 font-mono text-white">
      <div className="flex items-center justify-between gap-3">
        <Link
          href="/battles"
          className="inline-flex items-center gap-2 text-xs text-amber-500 hover:text-amber-400 font-bold uppercase tracking-wider transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Battle Archive</span>
        </Link>
      </div>

      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-gray-500">
        <Link href="/" className="hover:text-amber-500 transition-colors">
          HOME
        </Link>
        <span>/</span>
        <Link href="/battles" className="hover:text-amber-500 transition-colors">
          BATTLES
        </Link>
        <span>/</span>
        <span className="text-amber-500 uppercase truncate max-w-[180px] sm:max-w-xs">
          {battle.slug || slug}
        </span>
      </nav>

      {/* Header Info Banner */}
      <header className="border-b border-gray-800 pb-6 space-y-4">
        <div className="flex items-center gap-2 text-amber-500 mb-1">
          <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
          <span className="text-[10px] uppercase tracking-widest font-bold">
            GEOSPATIAL RADAR // DIRECTIVE 01
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <span className="text-[10px] font-mono text-amber-500 bg-amber-500/10 border border-amber-500/20 px-2.5 py-1 rounded uppercase font-bold">
            THEATER: {battle.theater || 'OTHER'}
          </span>
          {battle.year && (
            <span className="text-xs font-mono text-gray-300 font-bold bg-gray-800 px-2.5 py-1 rounded">
              {battle.year}
            </span>
          )}
          <span className="text-xs font-mono text-amber-400/90 font-bold">
            • {readingMinutes} MIN READ
          </span>
        </div>

        <h1 className="text-3xl md:text-4xl font-black text-white uppercase tracking-tight leading-tight font-sans">
          {battleTitle} {battle.year ? `(${battle.year})` : ''}
        </h1>

        {battle.location && (
          <p className="text-xs font-mono text-amber-500">
            Sector / Location:{' '}
            <span className="font-semibold text-gray-300">{battle.location}</span>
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
      </header>

      {/* Featured Visual Image */}
      {battle.featuredImage && (
        <div className="w-full h-[320px] sm:h-[400px] rounded-lg overflow-hidden border border-gray-800 bg-black relative">
          <img
            src={battle.featuredImage}
            alt={battleTitle}
            className="w-full h-full object-cover"
          />
        </div>
      )}

      {/* Executive Summary */}
      {battleSummary && (
        <div className="space-y-2">
          <h2 className="text-xs font-mono text-amber-500 uppercase tracking-widest font-bold flex items-center gap-2">
            <span>⚡</span> EXECUTIVE SUMMARY // BRIEFING
          </h2>
          <div className="bg-amber-500/10 border border-amber-500/30 p-4 rounded-lg">
            <p className="text-amber-200 font-sans text-sm leading-relaxed italic">
              &ldquo;{battleSummary}&rdquo;
            </p>
          </div>
        </div>
      )}

      {/* Detailed Content / Description Section */}
      <div className="bg-[#111827] border border-gray-800 p-6 md:p-8 rounded-lg space-y-5 overflow-hidden">
        <h2 className="text-xs font-mono text-amber-500 uppercase tracking-widest border-b border-gray-800 pb-2 font-bold">
          TACTICAL ENGAGEMENT OVERVIEW
        </h2>
        <div
          style={{ wordBreak: 'normal', overflowWrap: 'break-word', hyphens: 'none' }}
          className="prose prose-invert max-w-none text-gray-200 leading-relaxed font-sans text-sm md:text-base ![word-break:normal] ![overflow-wrap:break-word] ![hyphens:none]
                     [&_*]:!text-gray-200 [&_*]:![word-break:normal] [&_*]:![overflow-wrap:break-word] [&_*]:![hyphens:none]
                     [&>p]:mb-4 [&>h1]:text-2xl [&>h1]:font-black [&>h1]:text-white [&>h1]:mt-6 [&>h1]:mb-3 [&>h2]:text-xl [&>h2]:font-bold [&>h2]:text-amber-500 [&>h2]:mt-6 [&>h2]:mb-3 [&>h3]:text-lg [&>h3]:font-bold [&>h3]:text-amber-400 [&>blockquote]:italic [&>blockquote]:border-l-2 [&>blockquote]:border-amber-500 [&>blockquote]:pl-4 [&>blockquote]:my-4 [&>blockquote]:bg-[#0b0f19] [&>blockquote]:py-2 [&>ul]:list-disc [&>ul]:pl-5 [&>ol]:list-decimal [&>ol]:pl-5 [&>img]:rounded-lg [&>img]:my-6 [&>img]:max-w-full [&>img]:h-auto [&>img]:mx-auto
                     [&_br]:block [&_br]:content-[''] [&_br]:my-2
                     [&_a]:!text-amber-500 [&_a]:underline [&_a]:font-bold [&_a]:![word-break:break-all]"
          dangerouslySetInnerHTML={{ __html: sanitizedDescription }}
        />
      </div>

      {/* Tactical Phases */}
      {battle.tacticalPhases && battle.tacticalPhases.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-xs font-mono text-amber-500 uppercase tracking-widest font-bold">
            ENGAGEMENT PHASES
          </h2>
          <div className="space-y-3">
            {battle.tacticalPhases.map((phase: any, idx: number) => (
              <div
                key={idx}
                className="bg-[#111827] border border-gray-800 p-4 rounded-lg flex gap-4 items-start"
              >
                <span className="text-xs font-mono text-amber-500 font-bold">
                  0{idx + 1}.
                </span>
                <div>
                  <h3 className="text-sm font-bold text-white uppercase font-sans">
                    {phase.phaseName || phase.name}
                  </h3>
                  <p className="text-xs text-gray-400 mt-1 font-sans leading-relaxed">
                    {phase.details || phase.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Tactical Video Briefing */}
      {(battle as any).videoEmbed && (battle as any).videoEmbed.trim() !== '' && (
        <section className="space-y-3 max-w-2xl mx-auto pt-2">
          <h2 className="text-xs font-mono text-amber-500 uppercase tracking-widest font-bold flex items-center gap-2">
            <span>🎬</span> TACTICAL VIDEO BRIEFING // EMBED INTEL
          </h2>
          <div className="bg-[#111827] border border-gray-800 p-3 rounded-lg overflow-hidden shadow-lg">
            <div
              className="aspect-video w-full flex justify-center items-center rounded overflow-hidden bg-black
                         [&_iframe]:w-full [&_iframe]:h-full [&_iframe]:border-0 [&_iframe]:rounded"
              dangerouslySetInnerHTML={{ __html: (battle as any).videoEmbed }}
            />
          </div>
        </section>
      )}

      {/* Related Battles */}
      {relatedBattles.length > 0 && (
        <section className="bg-[#111827] border border-gray-800 rounded-lg p-6 md:p-8 space-y-5">
          <div className="flex items-center justify-between border-b border-gray-800 pb-3">
            <h2 className="text-xs text-amber-500 uppercase tracking-widest font-bold">
              RELATED THEATER ENGAGEMENTS
            </h2>
            <Link
              href="/battles"
              className="text-[10px] text-gray-400 hover:text-amber-400 uppercase tracking-wider"
            >
              View All →
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {relatedBattles.map((rel: any) => {
              const relImg = rel.featuredImage || rel.imageUrl || rel.image;
              const relTitle = rel.title || rel.name || 'Battle Record';
              return (
                <Link
                  key={rel._id || rel.id || rel.slug}
                  href={`/battles/${rel.slug || rel._id}`}
                  className="group bg-black/40 border border-gray-800 hover:border-amber-500/50 rounded-lg overflow-hidden flex flex-col transition-all"
                >
                  <div className="h-36 w-full bg-gray-900 overflow-hidden border-b border-gray-800/80">
                    {relImg ? (
                      <img
                        src={relImg}
                        alt={relTitle}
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
                      {relTitle}
                    </h3>
                    <span className="text-[10px] text-amber-500 uppercase tracking-wider font-bold">
                      Inspect Theater →
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* Comments Section */}
      <div className="pt-6 border-t border-gray-800">
        <CommentSection
          battleId={battle._id}
          comments={battle.comments || []}
          submittingComment={submittingComment}
          type="battle"
        />
      </div>
    </article>
  );
}