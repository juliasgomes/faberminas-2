import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  ClipboardList
} from 'lucide-react';
import { Category, Product, SiteTexts } from '../types';
import { DEFAULT_SITE_TEXTS } from '../data/defaultSiteData';
import { renderLucideIcon } from '../utils/helpers';

export const POPULAR_PRODUCT_SKUS = [
  'MH00467',
  'MSO71',
  '1686844',
  'MSO55',
  'MH00402',
  'TLG7364',
  'MH101148',
  'PRD00030',
  'MSO45',
  'FM0001',
  'PRD00031',
  'LOLLY1971-00-AZ'
];

export function selectPopularProducts(products: Product[], maxItems = 12): Product[] {
  if (!products.length) return [];

  const bySku = new Map<string, Product>();
  products.forEach((p) => {
    if (p.sku) {
      bySku.set(p.sku.trim().toUpperCase(), p);
    }
  });

  const picked: Product[] = [];
  const usedIds = new Set<number>();

  POPULAR_PRODUCT_SKUS.forEach((sku) => {
    const match = bySku.get(sku.toUpperCase());
    if (match && !usedIds.has(match.id)) {
      picked.push(match);
      usedIds.add(match.id);
    }
  });

  if (picked.length < Math.min(8, products.length)) {
    for (const p of products) {
      if (picked.length >= maxItems) break;
      if (!usedIds.has(p.id)) {
        picked.push(p);
        usedIds.add(p.id);
      }
    }
  }

  return picked.slice(0, maxItems);
}

interface PopularProductsCarouselProps {
  products: Product[];
  categories: Category[];
  homeTexts?: Pick<SiteTexts['home'], 'popularTitle' | 'popularSubtitle' | 'popularViewAllLabel'>;
  ctaLabel?: string;
  addedLabel?: string;
  onAddToQuote: (product: Product, qty?: number) => void;
  onSelectProduct: (product: Product) => void;
  onViewAllProducts: () => void;
}

export const PopularProductsCarousel: React.FC<PopularProductsCarouselProps> = ({
  products,
  categories,
  homeTexts = DEFAULT_SITE_TEXTS.home,
  ctaLabel = DEFAULT_SITE_TEXTS.catalog.cardCtaLabel,
  addedLabel = DEFAULT_SITE_TEXTS.catalog.cardAddedLabel,
  onAddToQuote,
  onSelectProduct,
  onViewAllProducts
}) => {
  const trackRef = useRef<HTMLDivElement>(null);
  const [canScrollPrev, setCanScrollPrev] = useState(false);
  const [canScrollNext, setCanScrollNext] = useState(false);
  const [activePage, setActivePage] = useState(0);
  const [pageCount, setPageCount] = useState(1);
  const [recentlyAddedId, setRecentlyAddedId] = useState<number | null>(null);
  const [brokenImages, setBrokenImages] = useState<Record<number, boolean>>({});

  const popularProducts = useMemo(() => selectPopularProducts(products, 12), [products]);

  useEffect(() => {
    setBrokenImages({});
  }, [products]);

  const updateScrollState = () => {
    const el = trackRef.current;
    if (!el) return;
    const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
    const left = el.scrollLeft;

    setCanScrollPrev(left > 6);
    setCanScrollNext(left < maxScroll - 6);

    const step = Math.max(1, el.clientWidth);
    const computedPages = maxScroll <= 6 ? 1 : Math.ceil(el.scrollWidth / step);
    setPageCount(computedPages);

    if (maxScroll <= 6) {
      setActivePage(0);
    } else if (left >= maxScroll - 6) {
      setActivePage(computedPages - 1);
    } else {
      setActivePage(Math.min(computedPages - 1, Math.round(left / step)));
    }
  };

  useEffect(() => {
    updateScrollState();
    const el = trackRef.current;
    if (!el) return;

    const onScroll = () => updateScrollState();
    el.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', updateScrollState);

    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(() => updateScrollState());
      resizeObserver.observe(el);
    }

    return () => {
      el.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', updateScrollState);
      resizeObserver?.disconnect();
    };
  }, [popularProducts.length]);

  if (popularProducts.length === 0) return null;

  const scrollByDirection = (direction: -1 | 1) => {
    const el = trackRef.current;
    if (!el) return;
    const distance = Math.max(260, Math.round(el.clientWidth * 0.85));
    el.scrollBy({ left: direction * distance, behavior: 'smooth' });
  };

  const scrollToPage = (pageIndex: number) => {
    const el = trackRef.current;
    if (!el) return;
    const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
    if (pageCount <= 1) return;
    const targetLeft =
      pageIndex >= pageCount - 1
        ? maxScroll
        : Math.min(maxScroll, pageIndex * el.clientWidth);
    el.scrollTo({ left: targetLeft, behavior: 'smooth' });
  };

  const handleQuickQuote = (e: React.MouseEvent, product: Product) => {
    e.stopPropagation();
    const minQty = Math.max(1, Number(product.qtdMinima) || 1);
    onAddToQuote(product, minQty);
    setRecentlyAddedId(product.id);
    setTimeout(() => {
      setRecentlyAddedId((prev) => (prev === product.id ? null : prev));
    }, 1100);
  };

  return (
    <section
      id="populares"
      aria-label="Produtos mais populares"
      className="relative bg-[#F8FAFC] py-14 sm:py-20 border-b border-slate-200/80"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Cabeçalho da seção com controles de navegação do carrossel */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 mb-8 sm:mb-10">
          <div className="max-w-2xl">
            <div className="w-12 h-1 rounded-full bg-[#004d61] mb-4" />
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight text-balance">
              {homeTexts.popularTitle}
            </h2>
            <p className="text-sm sm:text-base text-slate-600 mt-2 leading-relaxed">
              {homeTexts.popularSubtitle}
            </p>
          </div>

          <div className="flex items-center justify-between md:justify-end gap-3 shrink-0">
            <button
              type="button"
              onClick={onViewAllProducts}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#004d61] hover:text-[#003a49] underline-offset-4 hover:underline transition whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>{homeTexts.popularViewAllLabel}</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => scrollByDirection(-1)}
                disabled={!canScrollPrev}
                aria-label="Ver produtos anteriores"
                className="w-10 h-10 sm:w-11 sm:h-11 rounded-full border border-slate-300 bg-white text-[#004d61] hover:border-[#004d61] hover:bg-[#eef5f7] disabled:opacity-35 disabled:hover:bg-white disabled:hover:border-slate-300 flex items-center justify-center transition cursor-pointer disabled:cursor-not-allowed"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() => scrollByDirection(1)}
                disabled={!canScrollNext}
                aria-label="Ver próximos produtos"
                className="w-10 h-10 sm:w-11 sm:h-11 rounded-full border border-slate-300 bg-white text-[#004d61] hover:border-[#004d61] hover:bg-[#eef5f7] disabled:opacity-35 disabled:hover:bg-white disabled:hover:border-slate-300 flex items-center justify-center transition cursor-pointer disabled:cursor-not-allowed"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>

        {/* Trilho horizontal deslizante */}
        <div
          ref={trackRef}
          role="region"
          aria-roledescription="carrossel"
          aria-label="Lista deslizável de produtos mais populares"
          className="flex gap-4 sm:gap-5 overflow-x-auto scroll-smooth snap-x snap-mandatory no-scrollbar pb-3 -mx-4 px-4 sm:mx-0 sm:px-0"
        >
          {popularProducts.map((product) => {
            const cat = categories.find((c) => c.id === product.category);
            const showPhoto = Boolean(product.image) && !brokenImages[product.id];
            const isAdded = recentlyAddedId === product.id;

            return (
              <article
                key={product.id}
                onClick={() => onSelectProduct(product)}
                className="product-card snap-start shrink-0 w-[74vw] max-w-[290px] sm:max-w-none sm:w-[calc((100%-1.25rem)/2)] md:w-[calc((100%-2.5rem)/3)] lg:w-[calc((100%-3.75rem)/4)] bg-white rounded-2xl border border-slate-200/90 overflow-hidden flex flex-col justify-between cursor-pointer group"
              >
                <div>
                  <div className="relative h-40 sm:h-44 bg-white border-b border-slate-100 flex items-center justify-center overflow-hidden p-3">
                    {showPhoto ? (
                      <img
                        src={product.image}
                        alt={product.name}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setBrokenImages((prev) => ({ ...prev, [product.id]: true }))
                        }
                        className="w-full h-full object-contain sm:object-cover rounded-lg"
                      />
                    ) : (
                      <div className="product-icon-wrap w-16 h-16 rounded-2xl bg-[#eef5f7] text-[#004d61] flex items-center justify-center border border-[#004d61]/10">
                        {renderLucideIcon(cat?.icon || 'package', 'w-8 h-8')}
                      </div>
                    )}
                  </div>

                  <div className="p-4 space-y-1.5">
                    <div className="flex items-center gap-1.5 text-[11px] text-slate-500 min-w-0">
                      {product.sku && (
                        <span className="font-mono tabular-nums text-slate-400 shrink-0">
                          {product.sku}
                        </span>
                      )}
                      {product.sku && cat && (
                        <span aria-hidden="true" className="text-slate-300 shrink-0">
                          ·
                        </span>
                      )}
                      {cat && (
                        <span className="truncate font-medium text-[#004d61]">
                          {cat.label}
                        </span>
                      )}
                    </div>

                    <h3 className="font-bold text-slate-900 text-sm sm:text-[15px] leading-snug group-hover:text-[#004d61] transition-colors line-clamp-2 min-h-[2.6em]">
                      {product.name}
                    </h3>

                    <p className="text-xs text-slate-600 leading-relaxed line-clamp-2 min-h-[2.5em]">
                      {product.measures && product.measures !== 'Padrão comercial'
                        ? `${product.measures} · ${product.spec}`
                        : product.spec}
                    </p>
                  </div>
                </div>

                <div className="px-4 pb-4 pt-1">
                  <button
                    type="button"
                    onClick={(e) => handleQuickQuote(e, product)}
                    className={`btn-anim w-full min-h-[44px] py-2.5 px-4 rounded-xl font-bold text-xs sm:text-sm inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap ${
                      isAdded
                        ? 'bg-[#003a49] text-white'
                        : 'bg-[#004d61] hover:bg-[#003a49] text-white'
                    }`}
                  >
                    {isAdded ? (
                      <>
                        <Check className="w-4 h-4 shrink-0" />
                        <span>{addedLabel}</span>
                      </>
                    ) : (
                      <>
                        <ClipboardList className="w-4 h-4 icon-pop shrink-0" />
                        <span>{ctaLabel}</span>
                      </>
                    )}
                  </button>
                </div>
              </article>
            );
          })}
        </div>

        {/* Indicadores de página do carrossel */}
        {pageCount > 1 && (
          <div
            className="mt-5 flex items-center justify-center gap-2"
            role="tablist"
            aria-label="Páginas de produtos mais populares"
          >
            {Array.from({ length: pageCount }).map((_, idx) => (
              <button
                key={idx}
                type="button"
                role="tab"
                aria-selected={idx === activePage}
                aria-label={`Ir para grupo ${idx + 1} de produtos populares`}
                onClick={() => scrollToPage(idx)}
                className={`h-2 rounded-full transition-all cursor-pointer ${
                  idx === activePage
                    ? 'w-7 bg-[#004d61]'
                    : 'w-2 bg-slate-300 hover:bg-[#004d61]/50'
                }`}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
};
