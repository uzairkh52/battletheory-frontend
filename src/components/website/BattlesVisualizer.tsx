'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { fetchAllBattles, Battle } from '@/store/slices/battleSlice';
import BookmarkButton from '@/components/website/BookmarkButton';
import Breadcrumbs from '@/components/website/Breadcrumbs';

// SSR Bypass for Leaflet Map
const BattleMap = dynamic(() => import('@/components/BattleMap'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-[380px] bg-[#111827] border border-gray-800 rounded-lg flex items-center justify-center">
      <p className="text-xs font-mono text-amber-500 animate-pulse">
        [ INITIALIZING GEOSPATIAL RADAR & MAP TILES... ]
      </p>
    </div>
  ),
});

export default function BattlesVisualizer() {
  const dispatch = useAppDispatch();
  const { battles, loading, error } = useAppSelector((state) => state.battles);

  const [selectedBattle, setSelectedBattle] = useState<Battle | null>(null);
  const [filterTheater, setFilterTheater] = useState<string>('All');

  useEffect(() => {
    dispatch(fetchAllBattles());
  }, [dispatch]);

  // Default selection jab battles load ho jayein
  useEffect(() => {
    if (battles.length > 0 && !selectedBattle) {
      setSelectedBattle(battles[0]);
    }
  }, [battles, selectedBattle]);

  const filteredBattles =
    filterTheater === 'All'
      ? battles
      : battles.filter(
          (b) => b.theater?.toLowerCase() === filterTheater.toLowerCase()
        );

  return (
    <div className="space-y-6 my-8 max-w-7xl mx-auto px-6 overflow-hidden">
      <Breadcrumbs items={[{ label: 'Battles' }]} />

      {/* Header & Filters */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-gray-800 pb-4">
        <div>
          <span className="text-[10px] font-mono text-amber-500 uppercase tracking-widest block">
            TACTICAL MAP & GEOSPATIAL INTELLIGENCE
          </span>
          <h1 className="text-2xl font-black text-white uppercase tracking-wider">
            Historic Battles Archive
          </h1>
        </div>

        {/* Theater Filter Pills */}
        <div className="flex flex-wrap gap-2 text-xs font-mono">
          {['All', 'European', 'Pacific', 'Eastern Front', 'North Africa', 'Other'].map(
            (t) => (
              <button
                key={t}
                onClick={() => setFilterTheater(t)}
                className={`px-3 py-1.5 rounded transition-colors uppercase ${
                  filterTheater === t
                    ? 'bg-amber-600 text-black font-bold'
                    : 'bg-gray-800 text-gray-400 hover:text-white'
                }`}
              >
                {t}
              </button>
            )
          )}
        </div>
      </div>

      {loading ? (
        <p className="text-xs font-mono text-amber-500 animate-pulse">
          [ LOADING GEOSPATIAL TACTICAL DATA... ]
        </p>
      ) : error ? (
        <div className="p-4 bg-red-900/30 border border-red-800 text-red-400 text-xs font-mono rounded">
          {error}
        </div>
      ) : (
        <div className="space-y-6">
          {/* Interactive Tactical Map */}
          <BattleMap
            battles={filteredBattles}
            selectedBattle={selectedBattle}
            onSelectBattle={(b) => setSelectedBattle(b)}
          />

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Battle Selector List */}
            <div className="space-y-3 lg:col-span-1 max-h-[60vh] overflow-y-auto pr-2">
              <h3 className="text-xs font-mono text-gray-400 uppercase tracking-wider mb-2">
                Select Battle Engagement ({filteredBattles.length})
              </h3>
              {filteredBattles.map((b) => {
                const displayName =
                  b.title || b.name || `ENGAGEMENT-${b._id.slice(-4)}`;
                return (
                  <div
                    key={b._id}
                    onClick={() => setSelectedBattle(b)}
                    className={`p-3 rounded border cursor-pointer transition-all flex items-center justify-between gap-3 ${
                      selectedBattle?._id === b._id
                        ? 'bg-amber-500/10 border-amber-500 text-white'
                        : 'bg-[#111827] border-gray-800 text-gray-400 hover:border-gray-700'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      {/* Small Thumbnail on List item if available */}
                      {b.featuredImage && (
                        <img
                          src={b.featuredImage}
                          alt={displayName}
                          className="w-10 h-10 object-cover rounded border border-gray-700 shrink-0"
                        />
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="flex justify-between items-center mb-1">
                          <h4 className="font-bold text-xs text-white uppercase truncate">
                            {displayName}
                          </h4>
                        </div>
                        <p className="text-[10px] font-mono text-amber-500 truncate">
                          {b.year || 'N/A'} • {b.theater || 'CLASSIFIED'}
                        </p>
                      </div>
                    </div>

                    {/* Bookmark Button in List Item */}
                    <div onClick={(e) => e.stopPropagation()}>
                      <BookmarkButton
                        itemType="battle"
                        itemId={b._id}
                        title={displayName}
                        slug={b.slug || b._id}
                        thumbnail={b.featuredImage}
                        theater={b.theater}
                        year={b.year}
                        summary={b.description || b.summary}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Tactical Visualizer Panel */}
            <div className="lg:col-span-2 bg-[#111827] border border-gray-800 rounded-lg p-6 flex flex-col justify-between min-h-[450px] overflow-hidden">
              {selectedBattle ? (
                <div className="space-y-6 flex-1 flex flex-col justify-between overflow-hidden">
                  <div className="space-y-6 overflow-hidden">
                    <div className="border-b border-gray-800 pb-4 flex justify-between items-start gap-4">
                      <div className="min-w-0 flex-1">
                        <span className="text-[10px] font-mono text-amber-500 bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 rounded uppercase">
                          THEATER: {selectedBattle.theater || 'EUROPEAN'}
                        </span>
                        <h2 className="text-2xl font-black text-white uppercase mt-2 break-words">
                          {selectedBattle.title || selectedBattle.name}{' '}
                          {selectedBattle.year ? `(${selectedBattle.year})` : ''}
                        </h2>
                        {selectedBattle.location && (
                          <p className="text-xs font-mono text-amber-500 mt-1 break-words">
                            📍 {selectedBattle.location}
                          </p>
                        )}
                      </div>

                      {/* Bookmark Button on Selected Panel Header */}
                      <BookmarkButton
                        itemType="battle"
                        itemId={selectedBattle._id}
                        title={selectedBattle.title || selectedBattle.name}
                        slug={selectedBattle.slug || selectedBattle._id}
                        thumbnail={selectedBattle.featuredImage}
                        theater={selectedBattle.theater}
                        year={selectedBattle.year}
                        summary={selectedBattle.description || selectedBattle.summary}
                      />
                    </div>

                    {/* Featured Image Display */}
                    {selectedBattle.featuredImage && (
                      <div className="w-full h-[240px] rounded-lg overflow-hidden border border-gray-800 bg-black/50 relative">
                        <img
                          src={selectedBattle.featuredImage}
                          alt={selectedBattle.title || selectedBattle.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}

                    {/* 🌟 TACTICAL BRIEFING OVERVIEW (DANGEROUSLY SET HTML + SPACING + COLOR & OVERFLOW FIX) */}
                    <div className="overflow-hidden">
                      <h4 className="text-xs font-mono text-gray-400 uppercase tracking-widest mb-2">
                        BRIEFING & OVERVIEW
                      </h4>
                      <div
                        className="text-gray-200 leading-relaxed font-sans text-sm break-words [word-break:break-word] 
                                   [&_*]:!text-gray-200 [&_p]:!text-gray-200 [&_span]:!text-gray-200
                                   [&_p]:mb-4 [&_br]:block [&_br]:content-[''] [&_br]:my-2
                                   [&_a]:!text-amber-500 [&_a]:underline [&_a]:font-bold [&_a]:my-2 [&_a]:inline-block"
                        dangerouslySetInnerHTML={{
                          __html:
                            selectedBattle.description ||
                            selectedBattle.summary ||
                            'No detailed briefing provided.',
                        }}
                      />
                    </div>

                    {/* Tactical Phases / Timeline */}
                    {selectedBattle.tacticalPhases &&
                      selectedBattle.tacticalPhases.length > 0 && (
                        <div>
                          <h4 className="text-xs font-mono text-gray-400 uppercase tracking-widest mb-3">
                            ENGAGEMENT PHASES
                          </h4>
                          <div className="space-y-3">
                            {selectedBattle.tacticalPhases.map((phase, idx) => (
                              <div
                                key={idx}
                                className="p-3 bg-[#0b0f19] border border-gray-800 rounded flex gap-3 items-start break-words overflow-hidden"
                              >
                                <span className="text-xs font-mono text-amber-500 font-bold shrink-0">
                                  0{idx + 1}.
                                </span>
                                <div className="min-w-0 flex-1">
                                  <h5 className="text-xs font-bold text-white uppercase break-words">
                                    {phase.phaseName}
                                  </h5>
                                  <p className="text-xs text-gray-400 mt-0.5 break-words">
                                    {phase.details}
                                  </p>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                  </div>

                  {/* Routing Link Button */}
                  <div className="pt-6 border-t border-gray-800 mt-auto">
                    <Link
                      href={`/battles/${selectedBattle.slug || selectedBattle._id}`}
                      className="inline-block w-full text-center py-3 bg-amber-600 hover:bg-amber-500 text-black font-black text-xs uppercase tracking-widest rounded transition-colors"
                    >
                      EXPLORE FULL TACTICAL BRIEFING & MAP →
                    </Link>
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-center m-auto">
                  <p className="text-xs font-mono text-gray-500">
                    Select a battle from the roster or map marker.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}