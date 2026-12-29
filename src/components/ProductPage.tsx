import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Check,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  MessageCircle,
  Minus,
  Plus,
  Share2,
  ZoomIn
} from 'lucide-react';
import { Category, Product, SiteTexts } from '../types';
import { DEFAULT_SITE_TEXTS, formatWhatsAppTemplate } from '../data/defaultSiteData';
import { onlyDigits, renderLucideIcon } from '../utils/helpers';
import { ImageZoomLightbox } from './ImageZoomLightbox';

interface ProductPageProps {
  product: Product | null;
  allProducts: Product[];
  categories: Category[];
  whatsapp: string;
  texts?: SiteTexts['productPage'];
  whatsappTemplate?: string;
  onAddToQuote: (product: Product, qty?: number) => void;
  onSelectProduct: (product: Product) => void;
  onNavigateHome: () => void;
  onNavigateCategory: (catId: string) => void;
  onBackToCatalog: () => void;
}

function extractBrandFromSpec(spec: string): string | null {
  const match = (spec || '').match(/\bmarca\s+([^,;.\n]+)/i);
  return match && match[1] ? match[1].trim() : null;
}

function getRecommendedProducts(current: Product, allProducts: Product[], count = 3): Product[] {
  const others = allProducts.filter((p) => p.id !== current.id);
  if (others.length === 0) return [];

  if (Array.isArray(current.relatedProductIds) && current.relatedProductIds.length > 0) {
    const byId = new Map<number, Product>();
    others.forEach((p) => byId.set(p.id, p));
    const curated: Product[] = [];
    const seen = new Set<number>();
    current.relatedProductIds.forEach((rawId) => {
      const id = Math.floor(Number(rawId));
      if (!seen.has(id) && byId.has(id)) {
        seen.add(id);
        curated.push(byId.get(id)!);
      }
    });
    if (curated.length > 0) {
      return curated.slice(0, 12);
    }
  }

  const currentWords = (current.name || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length >= 4);

  const scored = others.map((item) => {
    let score = 0;
    if (item.category === current.category) score += 10;

    const itemNorm = (item.name || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');

    currentWords.forEach((word) => {
      if (itemNorm.includes(word)) score += 3;
    });

    // Prioriza itens complementares em vez de apenas variações idênticas de tamanho
    if (item.name === current.name) score -= 4;

    // Bonus leve se tiver foto para deixar as miniaturas mais ricas
    if (item.image) score += 1;

    return { item, score };
  });

  scored.sort((a, b) => b.score - a.score || a.item.id - b.item.id);
  return scored.slice(0, count).map((entry) => entry.item);
}

export const ProductPage: React.FC<ProductPageProps> = ({
  product,
  allProducts,
  categories,
  whatsapp,
  texts = DEFAULT_SITE_TEXTS.productPage,
  whatsappTemplate = DEFAULT_SITE_TEXTS.whatsappTemplates.singleProduct,
  onAddToQuote,
  onSelectProduct,
  onNavigateHome,
  onNavigateCategory,
  onBackToCatalog
}) => {
  const minQty = Math.max(1, Number(product?.qtdMinima) || 1);
  const [qty, setQty] = useState<number>(minQty);
  const [heroImgBroken, setHeroImgBroken] = useState<boolean>(false);
  const [brokenRelatedImgs, setBrokenRelatedImgs] = useState<Record<number, boolean>>({});
  const [addedMain, setAddedMain] = useState<boolean>(false);
  const [addedRelatedId, setAddedRelatedId] = useState<number | null>(null);
  const [sharedFeedback, setSharedFeedback] = useState<boolean>(false);
  const [zoomOpen, setZoomOpen] = useState<boolean>(false);

  useEffect(() => {
    setQty(Math.max(1, Number(product?.qtdMinima) || 1));
    setHeroImgBroken(false);
    setAddedMain(false);
    setSharedFeedback(false);
    setZoomOpen(false);
  }, [product?.id, product?.qtdMinima]);

  useEffect(() => {
    setBrokenRelatedImgs({});
  }, [allProducts]);

  const category = useMemo(
    () => (product ? categories.find((c) => c.id === product.category) || null : null),
    [product, categories]
  );

  const recommended = useMemo(
    () => (product ? getRecommendedProducts(product, allProducts, 3) : []),
    [product, allProducts]
  );

  const hasRelatedCarousel = recommended.length > 3;
  const relatedTrackRef = useRef<HTMLDivElement>(null);
  const [canScrollRelatedPrev, setCanScrollRelatedPrev] = useState(false);
  const [canScrollRelatedNext, setCanScrollRelatedNext] = useState(false);

  const updateRelatedScrollState = useCallback(() => {
    const el = relatedTrackRef.current;
    if (!el) {
      setCanScrollRelatedPrev(false);
      setCanScrollRelatedNext(false);
      return;
    }
    const maxScroll = el.scrollWidth - el.clientWidth;
    setCanScrollRelatedPrev(el.scrollLeft > 4);
    setCanScrollRelatedNext(maxScroll - el.scrollLeft > 4);
  }, []);

  useEffect(() => {
    const el = relatedTrackRef.current;
    if (!hasRelatedCarousel || !el) return;
    el.scrollLeft = 0;

    const handleScroll = () => updateRelatedScrollState();
    const resizeObserver =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(updateRelatedScrollState) : null;
    resizeObserver?.observe(el);

    el.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });
    const raf = window.requestAnimationFrame(updateRelatedScrollState);

    return () => {
      window.cancelAnimationFrame(raf);
      el.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
      resizeObserver?.disconnect();
    };
  }, [hasRelatedCarousel, product?.id, recommended.length, updateRelatedScrollState]);

  const scrollRelatedBy = (direction: -1 | 1) => {
    const el = relatedTrackRef.current;
    if (!el) return;
    const firstCard = el.querySelector('article') as HTMLElement | null;
    const gap = window.innerWidth >= 640 ? 20 : 16;
    const step = firstCard ? firstCard.offsetWidth + gap : Math.max(260, el.clientWidth * 0.85);
    el.scrollBy({ left: direction * step, behavior: 'smooth' });
  };

  if (!product) {
    return (
      <section className="bg-[#F8FAFC] min-h-[65vh] py-16 sm:py-24 px-4 sm:px-6 lg:px-8">
        <div className="max-w-xl mx-auto bg-white border border-slate-200 rounded-2xl p-8 sm:p-10 text-center space-y-4">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            Produto não encontrado
          </h1>
          <p className="text-sm sm:text-base text-slate-600">
            O link acessado pode estar desatualizado ou o item foi removido do catálogo.
          </p>
          <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={onBackToCatalog}
              className="btn-anim min-h-[46px] px-6 py-3 rounded-xl bg-[#004d61] hover:bg-[#003a49] text-white font-semibold text-sm inline-flex items-center gap-2 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Ver catálogo completo</span>
            </button>
          </div>
        </div>
      </section>
    );
  }

  const brand = extractBrandFromSpec(product.spec);
  const whatsDigits = onlyDigits(whatsapp);
  const showHeroPhoto = Boolean(product.image) && !heroImgBroken;

  const whatsMessage = formatWhatsAppTemplate(whatsappTemplate, {
    qty,
    name: product.name,
    sku: product.sku || '',
    measures:
      product.measures && product.measures !== 'Padrão comercial' ? product.measures : ''
  });

  const handleAddMain = () => {
    onAddToQuote(product, qty);
    setAddedMain(true);
    window.setTimeout(() => setAddedMain(false), 1500);
  };

  const handleShareProduct = async () => {
    const shareUrl = window.location.href;
    const shareData = {
      title: `${product.name} — Faberminas`,
      text: `Confira ${product.name} na Faberminas:`,
      url: shareUrl
    };

    try {
      if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
        await navigator.share(shareData);
        return;
      }
    } catch {
      // Usuário cancelou ou navegador bloqueou share nativo — segue para cópia silenciosa
    }

    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareUrl);
      } else {
        const temp = document.createElement('textarea');
        temp.value = shareUrl;
        temp.setAttribute('readonly', '');
        temp.style.position = 'fixed';
        temp.style.opacity = '0';
        document.body.appendChild(temp);
        temp.select();
        document.execCommand('copy');
        document.body.removeChild(temp);
      }
      setSharedFeedback(true);
      window.setTimeout(() => setSharedFeedback(false), 1800);
    } catch {
      // Fallback silencioso sem alert
    }
  };

  const handleAddRelated = (e: React.MouseEvent, item: Product) => {
    e.stopPropagation();
    const itemMin = Math.max(1, Number(item.qtdMinima) || 1);
    onAddToQuote(item, itemMin);
    setAddedRelatedId(item.id);
    window.setTimeout(() => {
      setAddedRelatedId((prev) => (prev === item.id ? null : prev));
    }, 1200);
  };

  const specRows: Array<{ label: string; value: string; mono?: boolean }> = [
    { label: 'Produto', value: product.name },
    ...(category ? [{ label: 'Categoria', value: category.label }] : []),
    ...(brand ? [{ label: 'Marca', value: brand }] : []),
    ...(product.measures && product.measures !== 'Padrão comercial'
      ? [{ label: 'Apresentação / Medidas', value: product.measures }]
      : []),
    { label: 'Especificação', value: product.spec },
    ...(product.sku ? [{ label: 'Código (SKU)', value: product.sku, mono: true }] : []),
    { label: 'Quantidade mínima', value: `${minQty} un.`, mono: true }
  ];

  return (
    <div className="bg-[#F8FAFC] min-h-[75vh] py-6 sm:py-10 animate-view-enter">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 sm:space-y-8">
        {/* Breadcrumb + Voltar */}
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm text-slate-500">
          <nav aria-label="Caminho do produto" className="flex flex-wrap items-center gap-1.5 min-w-0">
            <button
              type="button"
              onClick={onNavigateHome}
              className="hover:text-[#004d61] transition cursor-pointer"
            >
              Início
            </button>
            <span aria-hidden="true">/</span>
            {category && (
              <>
                <button
                  type="button"
                  onClick={() => onNavigateCategory(category.id)}
                  className="hover:text-[#004d61] transition cursor-pointer"
                >
                  {category.label}
                </button>
                <span aria-hidden="true">/</span>
              </>
            )}
            <span className="font-semibold text-[#004d61] truncate max-w-[260px] sm:max-w-md">
              {product.name}
            </span>
          </nav>

          <button
            type="button"
            onClick={onBackToCatalog}
            className="inline-flex items-center gap-1.5 font-semibold text-[#004d61] hover:text-[#003a49] transition cursor-pointer whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Ver catálogo completo</span>
          </button>
        </div>

        {/* Bloco 1: Hero do Produto */}
        <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-8 lg:p-10 shadow-sm">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10 items-center">
            {/* Imagem Principal */}
            <div className="lg:col-span-5">
              {showHeroPhoto ? (
                <button
                  type="button"
                  onClick={() => setZoomOpen(true)}
                  aria-label={`Ampliar foto de ${product.name}`}
                  className="group relative w-full aspect-[4/3] rounded-xl bg-white border border-slate-200 hover:border-[#004d61]/50 flex items-center justify-center overflow-hidden p-4 cursor-zoom-in transition focus:outline-none focus:ring-2 focus:ring-[#004d61]/30"
                >
                  <img
                    src={product.image}
                    alt={product.name}
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgBroken(true)}
                    className="w-full h-full object-contain rounded-lg transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                  <span
                    aria-hidden="true"
                    className="absolute bottom-3 right-3 w-10 h-10 rounded-full bg-[#004d61]/90 group-hover:bg-[#003a49] text-white shadow-md flex items-center justify-center transition"
                  >
                    <ZoomIn className="w-4 h-4" />
                  </span>
                </button>
              ) : (
                <div className="aspect-[4/3] rounded-xl bg-[#f1f5f9] border border-slate-200 flex flex-col items-center justify-center overflow-hidden p-4 text-center">
                  <div className="flex flex-col items-center justify-center gap-3 text-[#004d61]">
                    <div className="w-20 h-20 rounded-2xl bg-white border border-[#004d61]/15 shadow-xs flex items-center justify-center">
                      {renderLucideIcon(category?.icon || 'package', 'w-10 h-10')}
                    </div>
                    <span className="text-xs font-medium text-slate-500">
                      {product.sku ? `SKU: ${product.sku}` : category?.label || 'Material Hospitalar'}
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Informações e CTAs */}
            <div className="lg:col-span-7 space-y-5">
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm text-slate-500">
                  <div className="flex flex-wrap items-center gap-2">
                    {product.sku && (
                      <span className="font-mono font-semibold text-[#004d61] tabular-nums">
                        SKU: {product.sku}
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={handleShareProduct}
                    aria-label="Compartilhar"
                    className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#004d61] hover:text-[#003a49] transition cursor-pointer shrink-0"
                  >
                    {sharedFeedback ? (
                      <Check className="w-4 h-4 shrink-0" />
                    ) : (
                      <Share2 className="w-4 h-4 shrink-0" />
                    )}
                    <span>Compartilhar</span>
                  </button>
                </div>

                <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 tracking-tight leading-tight text-balance">
                  {product.name}
                </h1>

                <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-2xl">
                  {product.about || product.spec}
                </p>
              </div>

              {/* Controle de Quantidade */}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <span className="text-sm font-semibold text-slate-700">Quantidade:</span>
                <div className="inline-flex items-center border border-slate-300 rounded-xl bg-white overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setQty((prev) => Math.max(minQty, prev - 1))}
                    disabled={qty <= minQty}
                    aria-label="Diminuir quantidade"
                    className="w-10 h-10 flex items-center justify-center text-slate-700 hover:bg-slate-100 disabled:opacity-35 transition cursor-pointer disabled:cursor-not-allowed"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="w-12 text-center font-bold text-slate-900 tabular-nums text-sm">
                    {qty}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQty((prev) => prev + 1)}
                    aria-label="Aumentar quantidade"
                    className="w-10 h-10 flex items-center justify-center text-slate-700 hover:bg-slate-100 transition cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
                {minQty > 1 && (
                  <span className="text-xs text-slate-500">
                    Mínimo: {minQty} un.
                  </span>
                )}
              </div>

              {/* Botões Principais */}
              <div className="flex flex-wrap gap-3 pt-1">
                <a
                  href={`https://wa.me/${whatsDigits}?text=${encodeURIComponent(whatsMessage)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-anim min-h-[48px] px-6 py-3 rounded-xl bg-[#004d61] hover:bg-[#003a49] text-white font-bold text-sm sm:text-base inline-flex items-center justify-center gap-2 shadow-sm cursor-pointer"
                >
                  <MessageCircle className="w-4 h-4 icon-pop shrink-0" />
                  <span>{texts.whatsappCtaLabel}</span>
                </a>

                <button
                  type="button"
                  onClick={handleAddMain}
                  className="btn-anim min-h-[48px] px-5 py-3 rounded-xl bg-white hover:bg-[#eef5f7] text-[#004d61] border border-[#004d61] font-bold text-sm sm:text-base inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  {addedMain ? (
                    <>
                      <Check className="w-4 h-4 shrink-0" />
                      <span>{texts.addedToCartLabel}</span>
                    </>
                  ) : (
                    <>
                      <ClipboardList className="w-4 h-4 shrink-0" />
                      <span>{texts.addToCartLabel}</span>
                    </>
                  )}
                </button>
              </div>

              {/* Faixa discreta de confiança (texto limpo, sem bolinhas decorativas) */}
              <div className="pt-4 border-t border-slate-200 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm text-slate-500">
                <span>{texts.trustStrip}</span>
              </div>
            </div>
          </div>
        </section>

        {/* Bloco 2: Ficha Técnica */}
        <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-8 shadow-sm">
          <h2 className="text-xl font-bold text-[#004d61] mb-4">
            {texts.specsTitle}
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <tbody>
                {specRows.map((row) => (
                  <tr key={row.label} className="border-b border-slate-200/80 last:border-b-0">
                    <th
                      scope="row"
                      className="py-3 pr-4 text-left text-sm font-semibold text-slate-500 w-[38%] sm:w-[32%] align-top"
                    >
                      {row.label}
                    </th>
                    <td
                      className={`py-3 text-sm text-slate-900 font-medium ${
                        row.mono ? 'font-mono tabular-nums' : ''
                      }`}
                    >
                      {row.value}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {product.description && (
            <div className="mt-5 pt-5 border-t border-slate-200/80">
              <h3 className="text-sm font-bold text-slate-900 mb-1.5">
                Aplicação e cuidados
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                {product.description}
              </p>
            </div>
          )}
        </section>

        {/* Bloco 3: Produtos Recomendados (com miniatura e descrição curta) */}
        {recommended.length > 0 && (
          <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-8 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
              <h2 className="text-xl font-bold text-[#004d61]">
                {texts.recommendedTitle}
              </h2>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={onBackToCatalog}
                  className="text-sm font-semibold text-[#004d61] hover:underline underline-offset-4 cursor-pointer whitespace-nowrap"
                >
                  Ver todos os itens
                </button>
                {hasRelatedCarousel && (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => scrollRelatedBy(-1)}
                      disabled={!canScrollRelatedPrev}
                      aria-label="Ver recomendados anteriores"
                      className="w-9 h-9 sm:w-10 sm:h-10 rounded-full border border-slate-300 bg-white text-[#004d61] hover:border-[#004d61] hover:bg-[#eef5f7] disabled:opacity-35 disabled:hover:bg-white disabled:hover:border-slate-300 flex items-center justify-center transition cursor-pointer disabled:cursor-not-allowed"
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => scrollRelatedBy(1)}
                      disabled={!canScrollRelatedNext}
                      aria-label="Ver próximos recomendados"
                      className="w-9 h-9 sm:w-10 sm:h-10 rounded-full border border-slate-300 bg-white text-[#004d61] hover:border-[#004d61] hover:bg-[#eef5f7] disabled:opacity-35 disabled:hover:bg-white disabled:hover:border-slate-300 flex items-center justify-center transition cursor-pointer disabled:cursor-not-allowed"
                    >
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  </div>
                )}
              </div>
            </div>

            <div
              ref={hasRelatedCarousel ? relatedTrackRef : undefined}
              className={
                hasRelatedCarousel
                  ? 'flex gap-4 sm:gap-5 overflow-x-auto scroll-smooth snap-x snap-mandatory [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden pb-1'
                  : 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5'
              }
            >
              {recommended.map((item) => {
                const itemCat = categories.find((c) => c.id === item.category);
                const showThumb = Boolean(item.image) && !brokenRelatedImgs[item.id];
                const isAdded = addedRelatedId === item.id;
                const shortDesc =
                  item.about ||
                  (item.measures && item.measures !== 'Padrão comercial'
                    ? `${item.measures} · ${item.spec}`
                    : item.spec);

                return (
                  <article
                    key={item.id}
                    onClick={() => onSelectProduct(item)}
                    className={`product-card border border-slate-200 rounded-xl bg-[#fbfdfe] overflow-hidden flex flex-col justify-between cursor-pointer group ${
                      hasRelatedCarousel
                        ? 'w-[86%] sm:w-[calc((100%-1.25rem)/2)] lg:w-[calc((100%-2.5rem)/3)] shrink-0 snap-start'
                        : ''
                    }`}
                  >
                    <div className="p-4 space-y-3">
                      <div className="flex items-start gap-3.5">
                        {/* Miniatura da foto */}
                        <div className="w-18 h-18 sm:w-20 sm:h-20 rounded-lg bg-white border border-slate-200 flex items-center justify-center shrink-0 overflow-hidden p-1.5">
                          {showThumb ? (
                            <img
                              src={item.image}
                              alt={item.name}
                              loading="lazy"
                              referrerPolicy="no-referrer"
                              onError={() =>
                                setBrokenRelatedImgs((prev) => ({
                                  ...prev,
                                  [item.id]: true
                                }))
                              }
                              className="w-full h-full object-contain rounded"
                            />
                          ) : (
                            <div className="w-full h-full rounded bg-[#eef5f7] text-[#004d61] flex items-center justify-center">
                              {renderLucideIcon(itemCat?.icon || 'package', 'w-7 h-7')}
                            </div>
                          )}
                        </div>

                        <div className="min-w-0 flex-1 space-y-1">
                          {item.sku && (
                            <span className="block font-mono text-[11px] font-semibold text-[#004d61] tabular-nums">
                              SKU: {item.sku}
                            </span>
                          )}
                          <h3 className="font-bold text-slate-900 text-sm leading-snug group-hover:text-[#004d61] transition-colors line-clamp-2">
                            {item.name}
                          </h3>
                        </div>
                      </div>

                      <p className="text-xs text-slate-600 leading-relaxed line-clamp-2">
                        {shortDesc}
                      </p>
                    </div>

                    <div className="px-4 pb-4">
                      <button
                        type="button"
                        onClick={(e) => handleAddRelated(e, item)}
                        className={`w-full min-h-[42px] py-2 px-3 rounded-lg font-semibold text-xs sm:text-sm inline-flex items-center justify-center gap-1.5 transition cursor-pointer ${
                          isAdded
                            ? 'bg-[#004d61] text-white'
                            : 'bg-[#e6f2f5] hover:bg-[#cce5eb] text-[#004d61]'
                        }`}
                      >
                        {isAdded ? (
                          <>
                            <Check className="w-4 h-4 shrink-0" />
                            <span>Adicionado!</span>
                          </>
                        ) : (
                          <>
                            <Plus className="w-4 h-4 shrink-0" />
                            <span>{texts.recommendedCtaLabel}</span>
                          </>
                        )}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        )}
      </div>

      <ImageZoomLightbox
        src={zoomOpen && showHeroPhoto ? product.image : null}
        alt={product.name}
        onClose={() => setZoomOpen(false)}
      />
    </div>
  );
};
