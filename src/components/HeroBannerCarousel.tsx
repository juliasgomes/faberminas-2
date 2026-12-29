import React, { useState, useEffect } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { HeroSlide } from '../types';

interface HeroBannerCarouselProps {
  slides: HeroSlide[];
  onNavigateCta: (ctaLink: string) => void;
}

export const HeroBannerCarousel: React.FC<HeroBannerCarouselProps> = ({
  slides,
  onNavigateCta
}) => {
  const activeSlides = slides.filter((s) => s.enabled);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [brokenSlideImages, setBrokenSlideImages] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setBrokenSlideImages({});
  }, [slides]);

  const safeIndex = activeSlides.length > 0 ? currentIndex % activeSlides.length : 0;

  useEffect(() => {
    if (activeSlides.length <= 1 || paused) return;
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % activeSlides.length);
    }, 6500);
    return () => clearInterval(timer);
  }, [activeSlides.length, paused]);

  if (activeSlides.length === 0) return null;

  const goPrev = () => {
    setCurrentIndex((prev) => (prev - 1 + activeSlides.length) % activeSlides.length);
  };

  const goNext = () => {
    setCurrentIndex((prev) => (prev + 1) % activeSlides.length);
  };

  return (
    <section
      id="inicio"
      aria-label="Destaques Principais Faberminas"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="relative w-full max-w-[1920px] mx-auto overflow-hidden bg-[#003a49] border-b border-white/15"
    >
      {/* Slides empilhados: apenas o slide ativo define a altura exata da seção */}
      <div className="relative w-full">
        {activeSlides.map((slide, idx) => {
          const isActive = idx === safeIndex;
          const desktopCandidate = slide.image || slide.mobileImage || '';
          const mobileCandidate = slide.mobileImage || slide.image || '';
          const desktopSrc =
            desktopCandidate && !brokenSlideImages[`${slide.id}:desktop`] ? desktopCandidate : '';
          const mobileSrc =
            mobileCandidate && !brokenSlideImages[`${slide.id}:mobile`] ? mobileCandidate : '';
          const hasImage = Boolean(desktopSrc || mobileSrc);
          const hasSeparateMobile = Boolean(
            slide.mobileImage && slide.image && slide.mobileImage !== slide.image
          );
          const showBtn = slide.showButton !== false;
          const hasTargetLink = Boolean((slide.ctaLink || '').trim());
          const makeWholeBannerClickable = !showBtn && hasTargetLink;

          const isExternal = hasTargetLink && /^https?:\/\//i.test(slide.ctaLink);
          const imgHoverClass = makeWholeBannerClickable
            ? 'transition-transform duration-500 group-hover:scale-[1.01]'
            : '';
          const hasOverlayText = Boolean(
            slide.title || slide.subtitle || (showBtn && slide.ctaLabel)
          );
          const isPureImageSlide = hasImage && !hasOverlayText;

          // Proporção exata: 1920×600px (16:5) no desktop; 1080×1080px (1:1) no mobile quando há arte mobile separada
          const frameRatioClass = hasImage
            ? hasSeparateMobile
              ? 'aspect-square md:aspect-[1920/600]'
              : 'aspect-[1920/600]'
            : 'min-h-[300px] md:min-h-0 md:aspect-[1920/600]';

          const slideContent = isPureImageSlide ? (
            hasSeparateMobile ? (
              <>
                {desktopSrc && (
                  <img
                    src={desktopSrc}
                    alt={slide.title || `Banner Faberminas ${idx + 1}`}
                    referrerPolicy="no-referrer"
                    onError={() =>
                      setBrokenSlideImages((prev) => ({
                        ...prev,
                        [`${slide.id}:desktop`]: true
                      }))
                    }
                    className={`hidden md:block w-full h-auto ${imgHoverClass}`}
                  />
                )}
                {mobileSrc && (
                  <img
                    src={mobileSrc}
                    alt={slide.title || `Banner Faberminas ${idx + 1}`}
                    referrerPolicy="no-referrer"
                    onError={() =>
                      setBrokenSlideImages((prev) => ({
                        ...prev,
                        [`${slide.id}:mobile`]: true
                      }))
                    }
                    className={`md:hidden block w-full h-auto ${imgHoverClass}`}
                  />
                )}
              </>
            ) : (
              <img
                src={desktopSrc || mobileSrc}
                alt={slide.title || `Banner Faberminas ${idx + 1}`}
                referrerPolicy="no-referrer"
                onError={() =>
                  setBrokenSlideImages((prev) => ({
                    ...prev,
                    [`${slide.id}:desktop`]: true,
                    [`${slide.id}:mobile`]: true
                  }))
                }
                className={`block w-full h-auto ${imgHoverClass}`}
              />
            )
          ) : hasImage ? (
            <>
              {hasSeparateMobile ? (
                <>
                  {desktopSrc && (
                    <img
                      src={desktopSrc}
                      alt={slide.title || `Banner Faberminas ${idx + 1}`}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setBrokenSlideImages((prev) => ({
                          ...prev,
                          [`${slide.id}:desktop`]: true
                        }))
                      }
                      className={`hidden md:block absolute inset-0 w-full h-full object-contain object-center ${imgHoverClass}`}
                    />
                  )}
                  {mobileSrc && (
                    <img
                      src={mobileSrc}
                      alt={slide.title || `Banner Faberminas ${idx + 1}`}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setBrokenSlideImages((prev) => ({
                          ...prev,
                          [`${slide.id}:mobile`]: true
                        }))
                      }
                      className={`md:hidden block absolute inset-0 w-full h-full object-contain object-center ${imgHoverClass}`}
                    />
                  )}
                </>
              ) : (
                <img
                  src={desktopSrc || mobileSrc}
                  alt={slide.title || `Banner Faberminas ${idx + 1}`}
                  referrerPolicy="no-referrer"
                  onError={() =>
                    setBrokenSlideImages((prev) => ({
                      ...prev,
                      [`${slide.id}:desktop`]: true,
                      [`${slide.id}:mobile`]: true
                    }))
                  }
                  className={`absolute inset-0 w-full h-full object-contain object-center ${imgHoverClass}`}
                />
              )}

              <div className="absolute inset-0 bg-gradient-to-r from-[#002b36]/88 via-[#004d61]/65 to-transparent pointer-events-none" />
              <div className="relative max-w-7xl mx-auto w-full px-10 sm:px-16 py-6 sm:py-8 lg:py-12">
                <div className="max-w-2xl space-y-3 sm:space-y-4">
                  {slide.title && (
                    <h1 className="text-xl sm:text-3xl lg:text-5xl font-extrabold text-white tracking-tight leading-tight text-balance">
                      {slide.title}
                    </h1>
                  )}
                  {slide.subtitle && (
                    <p className="text-xs sm:text-base lg:text-lg text-white/90 leading-relaxed line-clamp-3">
                      {slide.subtitle}
                    </p>
                  )}
                  {showBtn && slide.ctaLabel && (
                    <div className="pt-1 sm:pt-2">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onNavigateCta(slide.ctaLink || '#/produtos');
                        }}
                        className="btn-anim min-h-[42px] sm:min-h-[48px] inline-flex items-center gap-2 px-5 sm:px-7 py-2.5 sm:py-3.5 rounded-xl bg-white hover:bg-slate-50 text-[#004d61] font-bold text-xs sm:text-base shadow-xl cursor-pointer"
                      >
                        <span>{slide.ctaLabel}</span>
                        <ArrowRight className="w-4 h-4 icon-right" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </>
          ) : (
            <>
              <div className="absolute inset-0 hero-glow-overlay pointer-events-none" />
              <svg
                aria-hidden="true"
                viewBox="0 0 600 400"
                preserveAspectRatio="none"
                className="pointer-events-none absolute -top-1 -right-1 w-[42%] max-w-[520px] h-[95%] opacity-25"
              >
                <path
                  d="M600,0 L600,320 C460,295 340,210 250,115 C205,68 165,30 120,0 Z"
                  fill="url(#fm-hero-corner-a)"
                />
                <path
                  d="M600,0 L600,190 C505,165 420,115 350,45 C330,25 314,10 302,0 Z"
                  fill="none"
                  stroke="#00d2ff"
                  strokeOpacity="0.45"
                  strokeWidth="1.25"
                />
                <defs>
                  <linearGradient id="fm-hero-corner-a" x1="1" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#00d2ff" stopOpacity="0.32" />
                    <stop offset="100%" stopColor="#004d61" stopOpacity="0" />
                  </linearGradient>
                </defs>
              </svg>
              <svg
                aria-hidden="true"
                viewBox="0 0 420 260"
                preserveAspectRatio="none"
                className="pointer-events-none absolute -bottom-1 -left-1 w-[34%] max-w-[380px] h-[68%] opacity-30"
              >
                <path d="M0,260 L0,40 L260,260 Z" fill="#002b36" fillOpacity="0.55" />
                <line x1="0" y1="88" x2="205" y2="260" stroke="#00d2ff" strokeOpacity="0.35" strokeWidth="1" />
              </svg>
              <div className="hairline-cyan-top absolute inset-x-0 bottom-0 h-px pointer-events-none" />
              <div className="relative max-w-7xl mx-auto w-full px-10 sm:px-16 py-8 sm:py-10 lg:py-12">
                <div className="max-w-3xl mx-auto text-center">
                  {idx === 0 ? (
                    <h1 className="text-2xl sm:text-3xl lg:text-[3rem] font-extrabold text-white tracking-tight leading-[1.13] mb-3 sm:mb-4 text-balance">
                      {slide.title}
                    </h1>
                  ) : (
                    <h2 className="text-2xl sm:text-3xl lg:text-[3rem] font-extrabold text-white tracking-tight leading-[1.13] mb-3 sm:mb-4 text-balance">
                      {slide.title}
                    </h2>
                  )}
                  <p className="text-sm sm:text-base lg:text-xl text-white/90 font-medium leading-relaxed mb-5 sm:mb-7 max-w-2xl mx-auto">
                    {slide.subtitle}
                  </p>
                  {showBtn && (
                    <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                      <button
                        type="button"
                        onClick={() => onNavigateCta(slide.ctaLink || '#/produtos')}
                        className="btn-anim w-full sm:w-auto min-h-[44px] sm:min-h-[48px] inline-flex items-center justify-center gap-2.5 px-6 sm:px-7 py-3 rounded-xl bg-white hover:bg-slate-50 text-[#004d61] font-bold text-sm sm:text-base shadow-xl cursor-pointer"
                      >
                        <span>{slide.ctaLabel || 'Conferir produtos'}</span>
                        <ArrowRight className="w-4 h-4 icon-right" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onNavigateCta('#contato')}
                        className="btn-anim w-full sm:w-auto min-h-[44px] sm:min-h-[48px] inline-flex items-center justify-center gap-2 px-6 sm:px-7 py-3 rounded-xl bg-[#004d61]/80 hover:bg-[#004d61] text-white border-2 border-white font-semibold text-sm sm:text-base cursor-pointer"
                      >
                        <span>Entrar em contato</span>
                        <ArrowRight className="w-4 h-4 icon-right" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </>
          );

          const baseClass = isPureImageSlide
            ? 'relative block w-full overflow-hidden'
            : hasImage
              ? `relative w-full ${frameRatioClass} flex items-center bg-[#003a49] overflow-hidden`
              : `relative w-full ${frameRatioClass} bg-brand-depth flex items-center overflow-hidden`;

          return (
            <div
              key={slide.id}
              aria-hidden={!isActive}
              className={`w-full transition-opacity duration-500 ease-in-out ${
                isActive
                  ? 'relative z-10 opacity-100'
                  : 'absolute inset-0 z-0 opacity-0 pointer-events-none overflow-hidden'
              }`}
            >
              {makeWholeBannerClickable ? (
                <a
                  href={slide.ctaLink}
                  target={isExternal ? '_blank' : undefined}
                  rel={isExternal ? 'noopener noreferrer' : undefined}
                  tabIndex={isActive ? 0 : -1}
                  onClick={(e) => {
                    if (!isExternal) {
                      e.preventDefault();
                      onNavigateCta(slide.ctaLink);
                    }
                  }}
                  aria-label={slide.title || `Acessar destaque ${idx + 1}`}
                  className={`${baseClass} cursor-pointer group`}
                >
                  {slideContent}
                </a>
              ) : (
                <div className={baseClass}>{slideContent}</div>
              )}
            </div>
          );
        })}
      </div>

      {/* Setas < > de navegação do carrossel */}
      {activeSlides.length > 1 && (
        <>
          <button
            type="button"
            onClick={goPrev}
            aria-label="Slide anterior"
            className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white/90 hover:bg-white text-[#004d61] shadow-lg flex items-center justify-center transition cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={goNext}
            aria-label="Próximo slide"
            className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white/90 hover:bg-white text-[#004d61] shadow-lg flex items-center justify-center transition cursor-pointer"
          >
            <ChevronRight className="w-5 h-5" />
          </button>

          {/* Dots de paginação */}
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2">
            {activeSlides.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setCurrentIndex(idx)}
                aria-label={`Ir para slide ${idx + 1}`}
                className={`h-2.5 rounded-full transition-all cursor-pointer ${
                  idx === safeIndex ? 'w-7 bg-white' : 'w-2.5 bg-white/45 hover:bg-white/75'
                }`}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
};
