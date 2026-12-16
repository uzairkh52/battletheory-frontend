'use client';

import Link from 'next/link';
import { FALLBACK_BATTLE_IMG, stripHtml } from './homeUtils';

interface NewsSectionProps {
  items: any[];
  loading?: boolean;
  limit?: number;
}

export default function NewsSection({ items, loading = false, limit = 3 }: NewsSectionProps) {
  return (
    <div className="max-w-7xl mx-auto px-6">
      <section className="space-y-6 bg-[#111827]/70 border border-gray-800 p-6 md:p-8 rounded-xl shadow-xl">
        <div className="flex justify-between items-center border-b border-gray-800 pb-3">
          <h2 className="text-lg md:text-xl font-bold text-white tracking-normal font-sans flex items-center gap-2">
            <span>📡</span> Defense intelligence & news wire
          </h2>
          <Link href="/news" className="text-xs text-gray-400 hover:text-amber-500 transition-colors uppercase">
            All defense news →
          </Link>
        </div>

        {loading ? (
          <p className="text-xs text-amber-500 animate-pulse py-6 text-center">[ SCANNING DEFENSE WIRE... ]</p>
        ) : items.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {items.slice(0, limit).map((newsItem: any) => {
              const newsSlug = newsItem.slug || newsItem._id;
              const cleanSummary = stripHtml(newsItem.summary || newsItem.content || '');
              const newsImage =
                newsItem.image ||
                newsItem.imageUrl ||
                newsItem.thumbnail ||
                newsItem.featuredImage ||
                FALLBACK_BATTLE_IMG;

              return (
                <Link
                  key={newsItem._id || newsSlug}
                  href={`/news/${newsSlug}`}
                  className="bg-[#111827] border border-gray-800 hover:border-amber-500/50 rounded-lg overflow-hidden flex flex-col justify-between transition-all group"
                >
                  <div>
                    <div className="relative h-40 w-full overflow-hidden bg-black/40 border-b border-gray-800">
                      <img
                        src={newsImage}
                        alt={newsItem.imageAlt || newsItem.title || 'Defense news'}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        onError={(e) => {
                          const img = e.currentTarget;
                          if (img.src !== FALLBACK_BATTLE_IMG) img.src = FALLBACK_BATTLE_IMG;
                        }}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#111827]/80 via-transparent to-transparent" />
                      <span className="absolute top-2 left-2 text-[9px] bg-amber-600 text-black font-black px-2 py-0.5 rounded uppercase">
                        {newsItem.category || 'Defense Wire'}
                      </span>
                    </div>

                    <div className="p-4 space-y-2">
                      <p className="text-[10px] text-gray-500 uppercase">
                        {newsItem.publishedAt || newsItem.createdAt
                          ? new Date(newsItem.publishedAt || newsItem.createdAt).toLocaleDateString()
                          : 'Live'}
                        {newsItem.source ? ` · ${newsItem.source}` : ''}
                      </p>
                      <h3 className="text-sm font-bold text-white font-sans line-clamp-2 group-hover:text-amber-500 transition-colors">
                        {newsItem.title}
                      </h3>
                      {cleanSummary && (
                        <p className="text-xs text-gray-400 font-sans line-clamp-2">{cleanSummary}</p>
                      )}
                    </div>
                  </div>

                  <span className="text-[11px] font-bold text-amber-500 px-4 pb-4 inline-block">
                    Read Briefing →
                  </span>
                </Link>
              );
            })}
          </div>
        ) : (
          <p className="text-xs text-gray-500 py-4 text-center">No defense news items available.</p>
        )}
      </section>
    </div>
  );
}
