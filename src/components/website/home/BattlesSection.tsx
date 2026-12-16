'use client';

import Link from 'next/link';
import { FALLBACK_BATTLE_IMG, eraLabel, hasImage } from './homeUtils';

interface BattlesSectionProps {
  battles: any[];
  loading?: boolean;
  limit?: number;
}

export default function BattlesSection({ battles, loading = false, limit = 3 }: BattlesSectionProps) {
  return (
    <div className="max-w-7xl mx-auto px-6">
      <section className="space-y-6 bg-[#111827]/70 border border-gray-800 p-6 md:p-8 rounded-xl shadow-xl">
        <div className="flex justify-between items-center border-b border-gray-800 pb-3">
          <h2 className="text-lg md:text-xl font-bold text-white tracking-normal font-sans flex items-center gap-2">
            <span>🗺️</span> Tactical map & battles
          </h2>
          <Link href="/battles" className="text-xs text-gray-400 hover:text-amber-500 transition-colors uppercase">
            Full battle map →
          </Link>
        </div>

        {loading ? (
          <p className="text-xs text-amber-500 animate-pulse py-6 text-center">
            [ LOADING TACTICAL BATTLES... ]
          </p>
        ) : battles.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {battles.slice(0, limit).map((battle: any) => {
              const battleSlug = battle.slug || battle._id;
              const battleImg = hasImage(battle)
                ? battle.image || battle.featuredImage || battle.thumbnail
                : FALLBACK_BATTLE_IMG;

              return (
                <Link
                  key={battle._id || battleSlug}
                  href={`/battles/${battleSlug}`}
                  className="bg-[#111827] border border-gray-800 hover:border-amber-500/50 rounded-lg overflow-hidden flex flex-col transition-all group"
                >
                  <div className="h-36 w-full overflow-hidden bg-black/40">
                    <img
                      src={battleImg}
                      alt={battle.name || battle.title || 'Battle'}
                      loading="lazy"
                      onError={(e) => {
                        const img = e.currentTarget;
                        if (img.src !== FALLBACK_BATTLE_IMG) img.src = FALLBACK_BATTLE_IMG;
                      }}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                  <div className="p-4 space-y-1.5 flex-1 flex flex-col justify-between">
                    <div>
                      <p className="text-[10px] text-amber-500 uppercase font-bold">
                        {battle.era ? eraLabel(battle.era) : battle.date || 'Historical Engagement'}
                      </p>
                      <h3 className="text-sm font-bold text-white font-sans line-clamp-1 group-hover:text-amber-500 transition-colors mt-0.5">
                        {battle.name || battle.title}
                      </h3>
                    </div>
                    <span className="text-[11px] font-bold text-amber-500 pt-2 inline-block">
                      Inspect Battle →
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        ) : (
          <p className="text-xs text-gray-500 py-4 text-center">No battles found in archive.</p>
        )}
      </section>
    </div>
  );
}
