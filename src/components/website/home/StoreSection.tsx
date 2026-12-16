'use client';

import { useMemo } from 'react';
import Link from 'next/link';
import { ExternalLink, Star } from 'lucide-react';
import { useAppDispatch } from '@/store/hooks';
import { trackProductClick, Product } from '@/store/slices/productSlice';
import { eraLabel, stripHtml } from './homeUtils';

interface StoreSectionProps {
  products: Product[];
  loading?: boolean;
  limit?: number;
}

export default function StoreSection({ products, loading = false, limit = 4 }: StoreSectionProps) {
  const dispatch = useAppDispatch();

  const featuredStoreProducts = useMemo(() => {
    const list = Array.isArray(products) ? [...products] : [];
    return list
      .sort((a: Product, b: Product) => Number(!!b.isFeatured) - Number(!!a.isFeatured))
      .slice(0, limit);
  }, [products, limit]);

  return (
    <div className="max-w-7xl mx-auto px-6">
      <section className="space-y-6 bg-[#111827]/80 border border-gray-800 p-6 md:p-8 rounded-xl shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-gray-800 pb-3">
          <h2 className="text-lg md:text-xl font-bold text-white tracking-normal font-sans flex items-center gap-2">
            <span>📚</span> Reading Room &amp; Armory
          </h2>
          <Link href="/store" className="text-xs text-gray-400 hover:text-amber-500 transition-colors uppercase">
            All recommendations →
          </Link>
        </div>

        {loading && featuredStoreProducts.length === 0 ? (
          <p className="text-xs text-amber-500 animate-pulse py-6 text-center">
            [ LOADING READING ROOM &amp; ARMORY... ]
          </p>
        ) : featuredStoreProducts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {featuredStoreProducts.map((item: Product) => {
              const desc = stripHtml(item.description || '');
              const outboundProps = item.affiliateUrl
                ? {
                    href: item.affiliateUrl,
                    target: '_blank',
                    rel: 'nofollow sponsored noopener noreferrer',
                    onClick: () => dispatch(trackProductClick(item._id)),
                    onAuxClick: () => dispatch(trackProductClick(item._id)),
                  }
                : null;

              return (
                <article
                  key={item._id}
                  className="group flex flex-col bg-[#0b101b] border border-gray-800 hover:border-amber-500/50 rounded-xl overflow-hidden transition-colors justify-between"
                >
                  <div>
                    <div className="relative h-40 bg-black/60 border-b border-gray-800 overflow-hidden">
                      {item.isFeatured && (
                        <span className="absolute top-2 left-2 z-10 inline-flex items-center gap-1 bg-amber-600 text-black text-[9px] font-black px-2 py-0.5 rounded uppercase">
                          <Star className="w-2.5 h-2.5" fill="currentColor" />
                          <span>Pick</span>
                        </span>
                      )}

                      {outboundProps ? (
                        <a
                          {...outboundProps}
                          aria-label={`View ${item.title} on Amazon`}
                          className="w-full h-full flex items-center justify-center p-3"
                        >
                          {item.image ? (
                            <img
                              src={item.image}
                              alt={item.title}
                              loading="lazy"
                              referrerPolicy="no-referrer"
                              className="max-h-full max-w-full object-contain rounded group-hover:scale-105 transition-transform duration-500"
                            />
                          ) : (
                            <span className="text-[10px] text-gray-500 uppercase">No cover</span>
                          )}
                        </a>
                      ) : (
                        <div className="w-full h-full flex items-center justify-center p-3">
                          {item.image ? (
                            <img
                              src={item.image}
                              alt={item.title}
                              loading="lazy"
                              referrerPolicy="no-referrer"
                              className="max-h-full max-w-full object-contain rounded"
                            />
                          ) : (
                            <span className="text-[10px] text-gray-500 uppercase">No cover</span>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="p-3.5 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-1.5 text-[9px] uppercase tracking-wider">
                        <span className="text-amber-500 font-bold">{item.category}</span>
                        {item.era && (
                          <span className="text-gray-300 bg-gray-800/80 border border-gray-700 px-1.5 py-0.5 rounded">
                            {eraLabel(item.era)}
                          </span>
                        )}
                      </div>

                      <h3 className="font-sans text-sm font-black text-white leading-snug line-clamp-2">
                        {outboundProps ? (
                          <a {...outboundProps} className="hover:text-amber-400 transition-colors">
                            {item.title}
                          </a>
                        ) : (
                          item.title
                        )}
                      </h3>

                      {item.authorOrBrand && (
                        <p className="font-sans text-[11px] text-amber-400/90 truncate">
                          By {item.authorOrBrand}
                        </p>
                      )}

                      {desc && (
                        <p className="font-sans text-[11px] text-gray-400 leading-relaxed line-clamp-2">
                          {desc}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="px-3.5 pb-3.5 pt-1.5">
                    {outboundProps ? (
                      <a
                        {...outboundProps}
                        aria-label={`View ${item.title} on Amazon (affiliate link)`}
                        className="flex items-center justify-center gap-1.5 w-full bg-amber-600 hover:bg-amber-500 text-black font-black py-2 rounded text-[10px] uppercase tracking-wider transition-colors"
                      >
                        View on Amazon <ExternalLink className="w-3 h-3" />
                      </a>
                    ) : (
                      <Link
                        href="/store"
                        className="block w-full text-center bg-gray-800 hover:bg-gray-700 text-gray-300 py-2 rounded text-[10px] uppercase font-bold transition-colors"
                      >
                        Open in Store →
                      </Link>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="bg-[#0b101b] border border-gray-800 rounded-xl p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <p className="text-xs text-gray-400 font-sans">
              Curated military history books, documentaries, and research gear.
            </p>
            <Link
              href="/store"
              className="bg-amber-600 hover:bg-amber-500 text-black font-black px-4 py-2 rounded text-xs uppercase tracking-wider shrink-0"
            >
              Explore Store →
            </Link>
          </div>
        )}

        <p className="font-sans text-[11px] text-gray-500">
          <strong className="text-amber-500">Affiliate disclosure:</strong> As an Amazon Associate,
          Battle Theory earns from qualifying purchases at no extra cost to you.
        </p>
      </section>
    </div>
  );
}
