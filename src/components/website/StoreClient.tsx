'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { Search, X, Star, BookOpen, ExternalLink, RefreshCw } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { fetchProducts, trackProductClick, Product } from '@/store/slices/productSlice';

const PAGE_SIZE = 12;

const ERA_LABELS: Record<string, string> = {
  ww1: 'WWI',
  ww2: 'WWII',
  'cold-war': 'Cold War',
  modern: 'Modern',
};
const ERA_ORDER = ['ww1', 'ww2', 'cold-war', 'modern'];
const CATEGORY_ORDER = ['Books', 'Gear', 'Collectibles', 'Documentaries'];

const eraLabel = (e?: string) => (e ? ERA_LABELS[e] || e.toUpperCase() : '');

// HTML tags / entities / extra spaces hata kar saaf text
const clean = (text?: string) =>
  (text || '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&#8217;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();

/* ---------- Cover image (toot jaye to placeholder) ---------- */

function Cover({ src, alt }: { src?: string; alt: string }) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) {
    return (
      <div className="flex flex-col items-center justify-center text-gray-600 gap-1">
        <BookOpen className="w-7 h-7" />
        <span className="text-[9px] uppercase tracking-widest">No cover</span>
      </div>
    );
  }
  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className="max-h-full max-w-full object-contain rounded shadow-lg group-hover:scale-105 transition-transform duration-500"
    />
  );
}

/* ---------- Product card ---------- */

function ProductCard({ item, onOutbound }: { item: Product; onOutbound: (id: string) => void }) {
  const [expanded, setExpanded] = useState(false);

  const description = clean(item.description);
  const note = clean(item.whyWeRecommend);
  const rating = Number(item.rating);
  const hasRating = Number.isFinite(rating) && rating > 0;
  const isLongDesc = description.length > 85;

  const linkProps = item.affiliateUrl
    ? {
        href: item.affiliateUrl,
        target: '_blank',
        rel: 'nofollow sponsored noopener noreferrer',
        onClick: () => onOutbound(item._id),
        onAuxClick: () => onOutbound(item._id),
      }
    : null;

  return (
    <article className="group flex flex-row sm:flex-col bg-[#111827] border border-gray-800 hover:border-amber-500/50 rounded-xl overflow-hidden transition-colors">
      {/* Cover (Clickable) */}
      <div className="relative w-24 sm:w-full shrink-0 sm:h-40 self-stretch bg-black/60 border-r sm:border-r-0 sm:border-b border-gray-800 overflow-hidden">
        {item.isFeatured && (
          <span className="absolute top-1.5 left-1.5 z-10 inline-flex items-center gap-1 bg-amber-600 text-black text-[9px] font-black px-1.5 py-0.5 rounded uppercase pointer-events-none">
            <Star className="w-2.5 h-2.5" fill="currentColor" />
            <span>Pick</span>
          </span>
        )}

        {linkProps ? (
          <a
            {...linkProps}
            aria-label={`View ${item.title} on Amazon`}
            className="w-full h-full flex items-center justify-center p-2.5 sm:p-3 cursor-pointer"
          >
            <Cover src={item.image} alt={item.title} />
          </a>
        ) : (
          <div className="w-full h-full flex items-center justify-center p-2.5 sm:p-3">
            <Cover src={item.image} alt={item.title} />
          </div>
        )}
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0 p-3 sm:p-3.5 flex flex-col gap-1.5">
        <div className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-[9px] uppercase tracking-wider">
          <span className="text-amber-500 font-bold">{item.category}</span>
          {item.era && (
            <span className="text-gray-300 bg-gray-800/80 border border-gray-700 px-1.5 py-0.5 rounded">
              {eraLabel(item.era)}
            </span>
          )}
          {hasRating && (
            <span className="text-gray-400 inline-flex items-center gap-0.5 ml-auto">
              <Star className="w-2.5 h-2.5 text-amber-500" fill="currentColor" />
              {rating.toFixed(1)}
            </span>
          )}
        </div>

        {/* Title (Clickable) */}
        <h2 className="font-sans text-sm font-black text-white leading-snug line-clamp-2">
          {linkProps ? (
            <a {...linkProps} className="hover:text-amber-400 transition-colors">
              {item.title}
            </a>
          ) : (
            item.title
          )}
        </h2>

        {item.authorOrBrand && (
          <p className="font-sans text-[11px] text-amber-400/90 truncate">By {item.authorOrBrand}</p>
        )}

        {/* Short Description + Read More */}
        {description && (
          <div className="font-sans text-[11px] text-gray-400 leading-relaxed">
            <p className={expanded ? '' : 'line-clamp-2'}>{description}</p>
            {isLongDesc && (
              <button
                type="button"
                onClick={() => setExpanded((prev) => !prev)}
                className="text-amber-500 hover:underline font-semibold text-[10px] mt-0.5 inline-block"
              >
                {expanded ? 'Show less' : 'Read more'}
              </button>
            )}
          </div>
        )}

        {note && (
          <p className="font-sans text-[10px] text-gray-400 leading-snug line-clamp-1 border-l-2 border-amber-500 pl-2">
            <strong className="text-gray-200">Note:</strong> {note}
          </p>
        )}

        {(item.relatedBattleSlug || item.relatedArticleSlug) && (
          <div className="flex flex-wrap gap-x-3 gap-y-1 text-[10px]">
            {item.relatedBattleSlug && (
              <Link href={`/battles/${item.relatedBattleSlug}`} className="text-amber-400 hover:underline">
                Battle map →
              </Link>
            )}
            {item.relatedArticleSlug && (
              <Link href={`/articles/${item.relatedArticleSlug}`} className="text-amber-400 hover:underline">
                Read article →
              </Link>
            )}
          </div>
        )}

        <div className="mt-auto pt-1.5">
          {linkProps ? (
            <a
              {...linkProps}
              aria-label={`View ${item.title} on Amazon (affiliate link)`}
              className="flex items-center justify-center gap-1.5 w-full bg-amber-600 hover:bg-amber-500 text-black font-black py-2 rounded text-[10px] sm:text-[11px] uppercase tracking-wider transition-colors"
            >
              View on Amazon <ExternalLink className="w-3 h-3" />
            </a>
          ) : (
            <span className="block w-full text-center bg-gray-800 text-gray-500 py-2 rounded text-[10px] uppercase">
              Unavailable
            </span>
          )}
        </div>
      </div>
    </article>
  );
}

function Skeleton() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
      {Array.from({ length: 8 }).map((_, i) => (
        <div key={i} className="flex flex-row sm:flex-col bg-[#111827] border border-gray-800 rounded-xl overflow-hidden animate-pulse">
          <div className="w-24 sm:w-full h-36 sm:h-40 bg-gray-800/60 shrink-0" />
          <div className="flex-1 p-3.5 space-y-2.5">
            <div className="h-2.5 w-1/3 bg-gray-800 rounded" />
            <div className="h-3.5 w-full bg-gray-800 rounded" />
            <div className="h-2.5 w-full bg-gray-800/70 rounded" />
            <div className="h-2.5 w-2/3 bg-gray-800/70 rounded" />
          </div>
        </div>
      ))}
    </div>
  );
}

/* ---------- Filter chip ---------- */

function Chip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`shrink-0 px-3.5 py-2 rounded-full text-[11px] uppercase tracking-wider font-bold border transition-colors ${
        active
          ? 'bg-amber-500 text-black border-amber-500'
          : 'border-gray-700 text-gray-400 hover:border-amber-500/50 hover:text-amber-500'
      }`}
    >
      {children}
    </button>
  );
}

const SCROLL_ROW =
  '-mx-4 px-4 flex items-center gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden';

/* ---------- Page ---------- */

export default function StoreClient() {
  const dispatch = useAppDispatch();
  const { products = [], loading, error } = useAppSelector((state: any) => state.products);

  const [category, setCategory] = useState('all');
  const [era, setEra] = useState('all');
  const [search, setSearch] = useState('');
  const [visible, setVisible] = useState(PAGE_SIZE);

  useEffect(() => {
    dispatch(fetchProducts({}));
  }, [dispatch]);

  const resetVisible = () => setVisible(PAGE_SIZE);

  // Sirf wohi categories/eras dikhao jo data mein hain
  const categories = useMemo(() => {
    const present = Array.from(new Set(products.map((p: Product) => p.category).filter(Boolean))) as string[];
    return present.sort((a, b) => {
      const ia = CATEGORY_ORDER.indexOf(a);
      const ib = CATEGORY_ORDER.indexOf(b);
      return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
    });
  }, [products]);

  const eras = useMemo(() => {
    const present = Array.from(new Set(products.map((p: Product) => p.era).filter(Boolean))) as string[];
    return present.sort((a, b) => {
      const ia = ERA_ORDER.indexOf(a);
      const ib = ERA_ORDER.indexOf(b);
      return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
    });
  }, [products]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = products.filter((p: Product) => {
      if (category !== 'all' && p.category !== category) return false;
      if (era !== 'all' && p.era !== era) return false;
      if (!q) return true;
      return (
        (p.title || '').toLowerCase().includes(q) ||
        (p.authorOrBrand || '').toLowerCase().includes(q) ||
        clean(p.description).toLowerCase().includes(q)
      );
    });
    // Editor's pick pehle
    return [...list].sort((a: Product, b: Product) => Number(!!b.isFeatured) - Number(!!a.isFeatured));
  }, [products, category, era, search]);

  const shown = filtered.slice(0, visible);
  const filtersActive = category !== 'all' || era !== 'all' || search.trim() !== '';

  const clearFilters = () => {
    setCategory('all');
    setEra('all');
    setSearch('');
    resetVisible();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 sm:py-10 space-y-6 sm:space-y-8 font-mono text-white">
      {/* Header */}
      <header className="relative rounded-xl border border-amber-500/25 bg-gradient-to-br from-gray-900 via-[#111827] to-gray-900 p-5 sm:p-8 overflow-hidden space-y-4">
        <div className="absolute -top-20 -right-20 w-64 h-64 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative space-y-3">
          <span className="inline-block text-[10px] sm:text-[11px] font-bold uppercase tracking-widest text-amber-500 bg-amber-500/10 px-3 py-1 rounded border border-amber-500/20">
            [ Curated library &amp; gear ]
          </span>
          <h1 className="font-sans text-2xl sm:text-3xl md:text-4xl font-black uppercase tracking-tight leading-tight">
            Reading Room &amp; Armory
          </h1>
          <p className="font-sans text-gray-400 text-sm max-w-2xl leading-relaxed">
            Military history books, documentaries and collectibles we use in our own research,
            picked by hand.
          </p>
          <p className="font-sans text-[11px] text-gray-400 bg-black/40 border border-gray-800 rounded-lg px-3 py-2">
            <strong className="text-amber-500">Affiliate disclosure:</strong> As an Amazon Associate,
            Battle Theory earns from qualifying purchases at no extra cost to you.
          </p>
        </div>
      </header>

      {/* Filters */}
      <section className="space-y-3" aria-label="Filters">
        <div className="relative">
          <Search className="w-4 h-4 text-gray-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              resetVisible();
            }}
            placeholder="Search books, authors, battles..."
            aria-label="Search products"
            className="w-full bg-[#111827] border border-gray-700 rounded-lg pl-10 pr-10 py-3 text-sm text-white placeholder:text-gray-600 focus:outline-none focus:border-amber-500 font-sans"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              aria-label="Clear search"
              className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-gray-500 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {categories.length > 0 && (
          <div className={SCROLL_ROW}>
            <Chip active={category === 'all'} onClick={() => { setCategory('all'); resetVisible(); }}>
              All
            </Chip>
            {categories.map((c) => (
              <Chip key={c} active={category === c} onClick={() => { setCategory(c); resetVisible(); }}>
                {c}
              </Chip>
            ))}
          </div>
        )}

        {eras.length > 1 && (
          <div className={SCROLL_ROW}>
            <span className="shrink-0 text-[10px] text-gray-500 uppercase">Era</span>
            <Chip active={era === 'all'} onClick={() => { setEra('all'); resetVisible(); }}>
              All
            </Chip>
            {eras.map((e) => (
              <Chip key={e} active={era === e} onClick={() => { setEra(e); resetVisible(); }}>
                {eraLabel(e)}
              </Chip>
            ))}
          </div>
        )}
      </section>

      {/* Results */}
      {loading && products.length === 0 ? (
        <Skeleton />
      ) : error && products.length === 0 ? (
        <div className="bg-[#111827] border border-red-900/40 rounded-xl p-8 text-center space-y-4">
          <p className="text-xs text-red-400 uppercase">Could not load recommendations</p>
          <button
            type="button"
            onClick={() => dispatch(fetchProducts({}))}
            className="inline-flex items-center gap-2 border border-amber-500/40 text-amber-500 hover:bg-amber-500 hover:text-black px-4 py-2 rounded text-xs uppercase font-bold transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Retry
          </button>
        </div>
      ) : filtered.length > 0 ? (
        <>
          <div className="flex items-center justify-between text-[11px] text-gray-500 uppercase tracking-wider">
            <span>
              {filtered.length} {filtered.length === 1 ? 'item' : 'items'}
            </span>
            {filtersActive && (
              <button type="button" onClick={clearFilters} className="text-amber-500 hover:underline font-bold">
                Clear filters
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {shown.map((item: Product) => (
              <ProductCard
                key={item._id}
                item={item}
                onOutbound={(id) => dispatch(trackProductClick(id))}
              />
            ))}
          </div>

          {filtered.length > visible && (
            <div className="text-center pt-2">
              <button
                type="button"
                onClick={() => setVisible((v) => v + PAGE_SIZE)}
                className="w-full sm:w-auto px-8 py-3.5 bg-amber-500/10 border border-amber-500/30 text-amber-500 hover:bg-amber-500 hover:text-black font-black text-xs uppercase tracking-widest rounded-md transition-all"
              >
                Show more ({filtered.length - visible} left)
              </button>
            </div>
          )}
        </>
      ) : (
        <div className="bg-[#111827] border border-gray-800 rounded-xl p-10 text-center space-y-4">
          <p className="text-sm text-white font-bold">No matching recommendations</p>
          <p className="text-xs text-gray-400 font-sans">Try a different search or remove a filter.</p>
          {filtersActive && (
            <button
              type="button"
              onClick={clearFilters}
              className="inline-block border border-amber-500/40 text-amber-500 hover:bg-amber-500 hover:text-black px-4 py-2 rounded text-xs uppercase font-bold transition-colors"
            >
              Reset filters
            </button>
          )}
        </div>
      )}

      <p className="font-sans text-[11px] text-gray-600 text-center pt-2">
        Battle Theory is a participant in the Amazon Services LLC Associates Program. Product details and
        availability may change on Amazon.
      </p>
    </div>
  );
}