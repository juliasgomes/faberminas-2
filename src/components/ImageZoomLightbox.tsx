import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { X, ZoomIn, ZoomOut } from 'lucide-react';

interface ImageZoomLightboxProps {
  src: string | null;
  alt: string;
  onClose: () => void;
}

const ZOOM_SCALE = 2.2;

export const ImageZoomLightbox: React.FC<ImageZoomLightboxProps> = ({
  src,
  alt,
  onClose
}) => {
  const [zoomed, setZoomed] = useState(false);
  const [origin, setOrigin] = useState({ x: 50, y: 50 });
  const stageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setZoomed(false);
    setOrigin({ x: 50, y: 50 });
  }, [src]);

  useEffect(() => {
    if (!src) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown, true);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown, true);
    };
  }, [src, onClose]);

  if (!src) return null;

  const updateOriginFromPointer = (clientX: number, clientY: number) => {
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    const x = Math.max(0, Math.min(100, ((clientX - rect.left) / rect.width) * 100));
    const y = Math.max(0, Math.min(100, ((clientY - rect.top) / rect.height) * 100));
    setOrigin({ x, y });
  };

  const handleImageClick = (e: React.MouseEvent<HTMLImageElement>) => {
    e.stopPropagation();
    if (!zoomed) {
      updateOriginFromPointer(e.clientX, e.clientY);
      setZoomed(true);
    } else {
      setZoomed(false);
      setOrigin({ x: 50, y: 50 });
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!zoomed) return;
    updateOriginFromPointer(e.clientX, e.clientY);
  };

  const toggleZoomButton = (e: React.MouseEvent) => {
    e.stopPropagation();
    setZoomed((prev) => {
      if (prev) setOrigin({ x: 50, y: 50 });
      return !prev;
    });
  };

  const lightboxNode = (
    <div
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`Visualização ampliada: ${alt}`}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 10050,
        backdropFilter: 'blur(8px)',
        WebkitBackdropFilter: 'blur(8px)'
      }}
      className="bg-slate-950/85 flex flex-col items-center justify-center p-3 sm:p-6 animate-fade-in"
    >
      {/* Barra superior discreta */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-5xl flex items-center justify-between gap-3 mb-3 text-white"
      >
        <p className="text-sm sm:text-base font-semibold truncate">{alt}</p>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={toggleZoomButton}
            aria-label={zoomed ? 'Reduzir zoom' : 'Ampliar foto'}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs sm:text-sm font-semibold transition cursor-pointer"
          >
            {zoomed ? (
              <>
                <ZoomOut className="w-4 h-4 shrink-0" />
                <span className="hidden sm:inline">Reduzir</span>
              </>
            ) : (
              <>
                <ZoomIn className="w-4 h-4 shrink-0" />
                <span className="hidden sm:inline">Ampliar</span>
              </>
            )}
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar visualização"
            className="w-10 h-10 rounded-xl bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Área da foto com lupa (clique para ampliar, clique novamente para voltar) */}
      <div
        ref={stageRef}
        onClick={(e) => e.stopPropagation()}
        onMouseMove={handleMouseMove}
        className="relative w-full max-w-5xl max-h-[82vh] bg-white rounded-2xl shadow-2xl border border-white/20 overflow-hidden flex items-center justify-center p-3 sm:p-6"
        style={{ height: 'min(78vh, 720px)' }}
      >
        <img
          src={src}
          alt={alt}
          referrerPolicy="no-referrer"
          draggable={false}
          onClick={handleImageClick}
          style={{
            transformOrigin: `${origin.x}% ${origin.y}%`,
            transform: zoomed ? `scale(${ZOOM_SCALE})` : 'scale(1)'
          }}
          className={`max-w-full max-h-full w-auto h-auto object-contain select-none transition-transform duration-200 ease-out ${
            zoomed ? 'cursor-zoom-out' : 'cursor-zoom-in'
          }`}
        />

        {/* Dica sutil inferior com ícone de lupa */}
        <button
          type="button"
          onClick={toggleZoomButton}
          className="absolute bottom-3 left-1/2 -translate-x-1/2 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#004d61]/90 hover:bg-[#003a49] text-white text-xs font-medium shadow-lg transition cursor-pointer whitespace-nowrap"
        >
          {zoomed ? (
            <>
              <ZoomOut className="w-3.5 h-3.5 shrink-0" />
              <span>Clique para tirar o zoom</span>
            </>
          ) : (
            <>
              <ZoomIn className="w-3.5 h-3.5 shrink-0" />
              <span>Clique na foto para ampliar</span>
            </>
          )}
        </button>
      </div>
    </div>
  );

  return createPortal(lightboxNode, document.body);
};
