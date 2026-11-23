'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { fetchProducts, trackProductClick, Product } from '@/store/slices/productSlice';

const CATEGORIES = ['all', 'Books', 'Gear', 'Collectibles', 'Documentaries'];
const ERAS = [
  { label: 'All Eras', value: 'all' },
  { label: 'WWI', value: 'ww1' },
  { label: 'WWII', value: 'ww2' },
  { label: 'Cold War', value: 'cold-war' },
  { label: 'Modern', value: 'modern' },
];

export default function BattleTheoryStorePage() {
  const dispatch = useAppDispatch();
  const { products = [], loading } = useAppSelector((state: any) => state.products);

  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedEra, setSelectedEra] = useState('all');
  const [search, setSearch] = useState('');

  useEffect(() => {
    dispatch(fetchProducts({}));
  }, [dispatch]);

  const filteredProducts = useMemo(() => {
    return products.filter((p: Product) => {
      const matchCat = selectedCategory === 'all' || p.category === selectedCategory;
      const matchEra = selectedEra === 'all' || p.era === selectedEra;
      const q = search.trim().toLowerCase();
      const matchSearch =
        !q ||
        p.title.toLowerCase().includes(q) ||
        (p.authorOrBrand || '').toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q);
      return matchCat && matchEra && matchSearch;
    });
  }, [products, selectedCategory, selectedEra, search]);

  const handleOutboundClick = (productId: string) => {
    dispatch(trackProductClick(productId));
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-10 font-mono">
      {/* Header Banner */}
      <section className="rounded-xl border border-amber-500/25 bg-gradient-to-r from-gray-900 via-[#111827] to-gray-900 p-6 md:p-10 shadow-2xl space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-[11px] font-bold uppercase tracking-widest text-amber-500 bg-amber-500/10 px-3 py-1 rounded border border-amber-500/20">
            [ CURATED HISTORICAL LIBRARY & GEAR ]
          </span>
          <span className="text-[10px] text-gray-400 uppercase tracking-wider">
            Verified Research References
          </span>
        </div>

        <h1 className="text-2xl md:text-4xl font-black text-white uppercase font-sans tracking-tight">
          BattleTheory Reading Room & Armory
        </h1>

        <p className="text-gray-400 text-xs md:text-sm max-w-3xl font-sans leading-relaxed">
          Essential primary-source military history books, tactical analyses, aviation & naval chronicles,
          and historical collectibles used in our documentary research.
        </p>

        {/* Mandatory Amazon Associates Disclosure */}
        <div className="bg-black/40 border border-gray-800 rounded-lg px-4 py-2.5 text-[11px] text-gray-400 font-sans">
          <strong className="text-amber-500">Affiliate Disclosure:</strong> As an Amazon Associate,
          BattleTheory earns from qualifying purchases at no additional cost to you.
        </div>
      </section>

      {/* Filter & Search Bar */}
      <section className="bg-[#111827] border border-gray-800 rounded-xl p-4 md:p-5 space-y-4">
        <div className="flex flex-col md:flex-row gap-4 justify-between">
          {/* Category Pills */}
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-1.5 rounded text-xs uppercase font-bold transition-all ${
                  selectedCategory === cat
                    ? 'bg-amber-600 text-black'
                    : 'bg-black/50 text-gray-300 border border-gray-800 hover:border-amber-500/40'
                }`}
              >
                {cat === 'all' ? 'All Items' : cat}
              </button>
            ))}
          </div>

          {/* Search Input */}
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search books, authors, battles..."
            className="bg-black/60 border border-gray-700 rounded px-3.5 py-2 text-xs text-white focus:outline-none focus:border-amber-500 md:w-72 font-sans"
          />
        </div>

        {/* Era Pills */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-gray-800/80">
          <span className="text-[10px] text-gray-500 uppercase mr-1">Era:</span>
          {ERAS.map((e) => (
            <button
              key={e.value}
              onClick={() => setSelectedEra(e.value)}
              className={`px-2.5 py-1 rounded text-[11px] uppercase transition-colors ${
                selectedEra === e.value
                  ? 'bg-amber-500/20 text-amber-400 border border-amber-500/40 font-bold'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              {e.label}
            </button>
          ))}
        </div>
      </section>

      {/* Product Grid */}
      {loading ? (
        <p className="text-xs text-amber-500 animate-pulse text-center py-12">
          [ ACCESSING ARCHIVE RECOMMENDATIONS... ]
        </p>
      ) : filteredProducts.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProducts.map((item: Product) => (
            <article
              key={item._id}
              className="bg-[#111827] border border-gray-800 rounded-xl overflow-hidden flex flex-col justify-between hover:border-amber-500/50 transition-all shadow-lg"
            >
              <div>
                {/* Cover Image */}
                <div className="relative h-64 bg-black/70 border-b border-gray-800 flex items-center justify-center p-4 overflow-hidden">
                  {item.isFeatured && (
                    <span className="absolute top-3 left-3 z-10 bg-amber-600 text-black text-[10px] font-black px-2.5 py-0.5 rounded uppercase">
                      ★ Editor’s Pick
                    </span>
                  )}
                  <span className="absolute top-3 right-3 z-10 bg-black/80 text-amber-400 border border-amber-500/30 text-[10px] font-bold px-2 py-0.5 rounded uppercase">
                    {item.era}
                  </span>
                  <img
                    src={item.image}
                    alt={item.title}
                    loading="lazy"
                    className="max-h-full w-auto object-contain rounded shadow-md hover:scale-105 transition-transform duration-500"
                  />
                </div>

                {/* Details */}
                <div className="p-5 space-y-2.5">
                  <div className="flex items-center justify-between text-[10px]">
                    <span className="text-amber-500 uppercase font-bold">{item.category}</span>
                    {item.rating && (
                      <span className="text-gray-400">★ {item.rating.toFixed(1)} / 5.0</span>
                    )}
                  </div>

                  <h2 className="text-base font-black text-white font-sans leading-snug">
                    {item.title}
                  </h2>

                  {item.authorOrBrand && (
                    <p className="text-xs text-amber-400/90 font-sans">By {item.authorOrBrand}</p>
                  )}

                  <p className="text-xs text-gray-300 font-sans leading-relaxed">
                    {item.description}
                  </p>

                  {item.whyWeRecommend && (
                    <div className="bg-black/40 border-l-2 border-amber-500 p-2.5 rounded-r text-[11px] text-gray-400 font-sans">
                      <strong className="text-gray-200">BattleTheory Note:</strong>{' '}
                      {item.whyWeRecommend}
                    </div>
                  )}

                  {(item.relatedBattleSlug || item.relatedArticleSlug) && (
                    <div className="pt-1 flex flex-wrap gap-2 text-[10px]">
                      {item.relatedBattleSlug && (
                        <Link
                          href={`/battles/${item.relatedBattleSlug}`}
                          className="text-amber-400 hover:underline"
                        >
                          Related Battle Map →
                        </Link>
                      )}
                      {item.relatedArticleSlug && (
                        <Link
                          href={`/articles/${item.relatedArticleSlug}`}
                          className="text-amber-400 hover:underline"
                        >
                          Read Dossier →
                        </Link>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* CTA Footer */}
              <div className="p-5 pt-0">
                <a
                  href={item.affiliateUrl}
                  target="_blank"
                  rel="nofollow sponsored noopener noreferrer"
                  onClick={() => handleOutboundClick(item._id)}
                  className="block w-full text-center bg-amber-600 hover:bg-amber-500 text-black font-black py-3 rounded text-xs uppercase tracking-widest transition-all shadow-lg shadow-amber-600/20"
                >
                  View on Amazon →
                </a>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="bg-[#111827] border border-gray-800 rounded-xl p-10 text-center space-y-2">
          <p className="text-sm text-white font-bold">No matching recommendations found</p>
          <p className="text-xs text-gray-400 font-sans">
            Try resetting the category or era filters.
          </p>
        </div>
      )}
    </div>
  );
}