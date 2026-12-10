"use client";

import React, { useState } from "react";
import { Flame, Maximize2, X, ZoomIn } from "lucide-react";

interface ProductGalleryZoomProps {
  images: string[];
  productName: string;
  isLancamento?: boolean;
  isOferta?: boolean;
  isSobConsulta?: boolean;
  isLowStock?: boolean;
  descontoPix?: number;
}

export function ProductGalleryZoom({
  images,
  productName,
  isLancamento,
  isOferta,
  isSobConsulta,
  isLowStock,
  descontoPix = 0
}: ProductGalleryZoomProps) {
  const validImages = images.filter(Boolean);
  const gallery = validImages.length > 0 ? validImages : ["/images/icon.png"];
  const [activeIdx, setActiveIdx] = useState(0);
  const [zoomPos, setZoomPos] = useState<{ x: number; y: number } | null>(null);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const currentImg = gallery[Math.min(activeIdx, gallery.length - 1)];

  function handleMouseMove(e: React.MouseEvent<HTMLDivElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setZoomPos({ x, y });
  }

  return (
    <div className="w-full space-y-3">
      {/* Main Frame with Interactive Hover Zoom */}
      <div
        onMouseMove={handleMouseMove}
        onMouseLeave={() => setZoomPos(null)}
        onClick={() => setLightboxOpen(true)}
        className="relative w-full h-80 sm:h-96 md:h-[430px] bg-white rounded-2xl border border-slate-200 p-6 flex items-center justify-center overflow-hidden cursor-zoom-in group"
      >
        <div className="absolute top-3.5 left-3.5 flex flex-col gap-1.5 z-10 pointer-events-none">
          {isLowStock && (
            <span className="bg-gradient-to-r from-amber-500 to-orange-600 text-white font-black text-xs px-3 py-1 rounded-full uppercase tracking-wider shadow inline-flex items-center gap-1">
              <Flame className="w-3.5 h-3.5" />
              <span>Está Acabando!</span>
            </span>
          )}
          {isOferta && (
            <span className="badge-discount text-white font-black text-xs px-3 py-1 rounded-full uppercase tracking-wider shadow">
              Oferta Especial
            </span>
          )}
          {isLancamento && (
            <span className="bg-blue-950 text-white font-black text-xs px-3 py-1 rounded-full uppercase tracking-wider shadow">
              Lançamento
            </span>
          )}
          {isSobConsulta && (
            <span className="bg-slate-800 text-white font-black text-xs px-3 py-1 rounded-full uppercase tracking-wider shadow">
              Sob Consulta
            </span>
          )}
        </div>

        {!isSobConsulta && descontoPix > 0 && (
          <span className="absolute top-3.5 right-3.5 badge-pix text-white font-black text-xs px-3 py-1 rounded-full shadow z-10 pointer-events-none">
            -{descontoPix}% no PIX
          </span>
        )}

        <img
          src={currentImg}
          alt={productName}
          style={
            zoomPos
              ? {
                  transformOrigin: `${zoomPos.x}% ${zoomPos.y}%`,
                  transform: "scale(1.85)"
                }
              : undefined
          }
          className="max-h-full max-w-full object-contain transition-transform duration-150"
        />

        <div className="absolute bottom-3 right-3 bg-slate-900/75 text-white text-[11px] font-semibold px-2.5 py-1 rounded-lg flex items-center gap-1.5 pointer-events-none opacity-80 group-hover:opacity-100 transition">
          <ZoomIn className="w-3.5 h-3.5 text-emerald-400" />
          <span>Passe o mouse ou clique p/ ampliar</span>
        </div>
      </div>

      {/* Thumbnails Strip */}
      {gallery.length > 1 && (
        <div className="flex items-center gap-2.5 overflow-x-auto pb-1">
          {gallery.map((imgUrl, idx) => (
            <button
              key={`${imgUrl}-${idx}`}
              type="button"
              onClick={() => setActiveIdx(idx)}
              className={`w-16 h-16 rounded-xl border-2 p-1.5 bg-white shrink-0 flex items-center justify-center transition ${
                idx === activeIdx
                  ? "border-blue-950 shadow-xs"
                  : "border-slate-200 opacity-70 hover:opacity-100"
              }`}
            >
              <img src={imgUrl} alt={`${productName} foto ${idx + 1}`} className="max-h-full max-w-full object-contain" />
            </button>
          ))}
        </div>
      )}

      {/* Fullscreen Lightbox */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setLightboxOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Imagem ampliada do equipamento"
        >
          <div
            className="relative bg-white rounded-3xl max-w-4xl w-full max-h-[90vh] p-6 flex flex-col items-center justify-center"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-full flex items-center justify-between pb-3 mb-3 border-b border-slate-100">
              <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5 truncate pr-4">
                <Maximize2 className="w-3.5 h-3.5 text-blue-900 shrink-0" />
                {productName}
              </span>
              <button
                type="button"
                onClick={() => setLightboxOpen(false)}
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-red-100 hover:text-red-600 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 overflow-auto flex items-center justify-center max-h-[75vh]">
              <img
                src={currentImg}
                alt={productName}
                className="max-h-[72vh] max-w-full object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
