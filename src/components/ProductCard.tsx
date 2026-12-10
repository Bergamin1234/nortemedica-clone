"use client";

import React, { useState } from "react";
import Link from "next/link";
import { CheckCircle2, Eye, Flame, MessageCircle } from "lucide-react";
import type { Product } from "@/lib/types";
import { formatBRL } from "@/lib/constants";
import { useStoreData } from "@/context/CatalogOverridesContext";
import { AddToCartButton } from "./AddToCartButton";
import { ProductQuickViewModal } from "./ProductQuickViewModal";

export function ProductCard({ product: rawProduct }: { product: Product }) {
  const { applyProductOverride, storeSettings } = useStoreData();
  const [quickViewOpen, setQuickViewOpen] = useState(false);

  const product = applyProductOverride(rawProduct);

  const precoPor = product.preco_por;
  const precoDe = product.preco_de;
  const isSobConsulta = Boolean(product.sob_consulta || precoPor <= 0);
  const descontoPix = isSobConsulta
    ? 0
    : (product.desconto_pix ?? storeSettings.pix_desconto_padrao);
  const maxParcelas = Math.max(1, product.max_parcelas ?? storeSettings.cartao_max_parcelas);
  const precoFinalVista = precoPor * (1 - descontoPix / 100);
  const parcelaValor =
    product.valor_parcela && product.valor_parcela > 0
      ? product.valor_parcela
      : precoPor / maxParcelas;
  const isOferta =
    !isSobConsulta && (product.oferta !== undefined ? product.oferta === 1 : precoDe > precoPor);
  const isLancamento = product.lancamento === 1;
  const isOutOfStock = !isSobConsulta && product.estoque <= 0;
  const isLowStock =
    storeSettings.alerta_acabando_ativo &&
    product.estoque > 0 &&
    (product.alerta_acabando ||
      product.estoque <= (product.estoque_minimo ?? storeSettings.estoque_minimo_padrao));

  const whatsMsg = encodeURIComponent(
    `Olá! Gostaria de consultar o preço e condições do produto: ${product.nome} (Código: ${product.sku})`
  );

  return (
    <>
      <article className="product-card bg-white rounded-2xl border border-slate-200 hover:border-blue-900/40 overflow-hidden flex flex-col justify-between shadow-xs relative group">
        {/* Image & Badges */}
        <div className="relative bg-white p-4 border-b border-slate-100 flex items-center justify-center h-52 overflow-hidden">
          <div className="absolute top-2.5 left-2.5 flex flex-col gap-1 z-10">
            {isLowStock && (
              <span className="bg-gradient-to-r from-amber-500 to-orange-600 text-white font-black text-[10px] px-2.5 py-0.5 rounded-full uppercase tracking-wider shadow flex items-center gap-1">
                <Flame className="w-3 h-3 shrink-0" aria-hidden="true" />
                <span>Está Acabando!</span>
              </span>
            )}
            {isOferta && (
              <span className="badge-discount text-white font-black text-[10px] px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                Oferta
              </span>
            )}
            {isLancamento && !isLowStock && (
              <span className="bg-blue-950 text-white font-bold text-[10px] px-2.5 py-0.5 rounded-full uppercase tracking-wider shadow">
                Lançamento
              </span>
            )}
            {isSobConsulta && (
              <span className="bg-slate-800 text-white font-bold text-[10px] px-2.5 py-0.5 rounded-full uppercase tracking-wider shadow">
                Sob Consulta
              </span>
            )}
          </div>

          {!isSobConsulta && descontoPix > 0 && (
            <div className="absolute top-2.5 right-2.5 z-10">
              <span className="badge-pix text-white font-black text-[10px] px-2 py-0.5 rounded-full shadow">
                -{descontoPix}% PIX
              </span>
            </div>
          )}

          <Link
            href={`/produto/${product.slug}`}
            className="w-full h-full flex items-center justify-center"
          >
            <img
              src={product.imagem_url}
              alt={product.nome}
              loading="lazy"
              className="max-h-full max-w-full object-contain group-hover:scale-105 transition-transform duration-300"
            />
          </Link>

          {/* Hover Quick View Button */}
          <button
            type="button"
            onClick={() => setQuickViewOpen(true)}
            aria-label={`Visualização rápida de ${product.nome}`}
            className="opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity absolute bottom-2.5 right-2.5 bg-white/95 hover:bg-blue-950 text-slate-700 hover:text-white border border-slate-200 px-2.5 py-1.5 rounded-xl text-[11px] font-bold shadow-md flex items-center gap-1"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Espiar</span>
          </button>
        </div>

        {/* Product Details */}
        <div className="p-4 flex-1 flex flex-col justify-between bg-white">
          <div>
            <div className="flex items-center justify-between text-[10px] mb-1">
              <span className="font-extrabold text-blue-950 uppercase tracking-wider truncate pr-2">
                {product.marca_nome || "NORTEMEDICA"}
              </span>
              <span className="text-slate-400 font-mono shrink-0">Cód: {product.sku}</span>
            </div>

            <h3 className="font-bold text-slate-800 text-xs sm:text-sm leading-snug line-clamp-2 min-h-[2.5rem] hover:text-blue-950 transition">
              <Link href={`/produto/${product.slug}`}>{product.nome}</Link>
            </h3>

            {/* Stock Indicator */}
            <div className="mt-2 flex items-center justify-between text-[11px]">
              {isOutOfStock ? (
                <span className="text-red-600 font-semibold">Sob encomenda</span>
              ) : isLowStock ? (
                <span className="text-amber-700 font-bold">
                  Restam apenas {product.estoque} un.
                </span>
              ) : (
                <span className="text-emerald-700 font-semibold inline-flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" aria-hidden="true" />
                  <span>Em estoque ({product.estoque} un.)</span>
                </span>
              )}
            </div>
          </div>

          {/* Pricing & CTA */}
          <div className="mt-3 pt-3 border-t border-slate-100">
            {isSobConsulta ? (
              <div className="py-1 min-h-[3.25rem] flex flex-col justify-center">
                <span className="text-sm sm:text-base font-black text-blue-950 block">
                  Preço sob consulta
                </span>
                <span className="text-[11px] text-slate-500 block">
                  Cotação rápida p/ hospitais, clínicas e PJ
                </span>
              </div>
            ) : (
              <div className="min-h-[3.25rem]">
                {isOferta && precoDe > precoPor && (
                  <span className="text-slate-400 line-through text-[11px] block">
                    De {formatBRL(precoDe)}
                  </span>
                )}

                <div className="flex items-baseline space-x-1.5">
                  <span className="text-lg sm:text-xl font-black text-emerald-600">
                    {formatBRL(precoFinalVista)}
                  </span>
                  <span className="text-[10px] font-bold text-emerald-700 uppercase">
                    {descontoPix > 0 ? "no Pix" : "à vista"}
                  </span>
                </div>

                {maxParcelas > 1 ? (
                  <div className="text-[11px] text-slate-500 mt-0.5">
                    ou{" "}
                    <strong className="text-slate-700">
                      {maxParcelas}x de {formatBRL(parcelaValor)}
                    </strong>
                    {product.com_juros ? " c/ juros" : ""}
                  </div>
                ) : (
                  <div className="text-[11px] text-slate-500 mt-0.5">À vista no Pix ou Cartão</div>
                )}
              </div>
            )}

            <div className="mt-3.5 flex gap-2">
              {isSobConsulta ? (
                <a
                  href={`https://wa.me/${storeSettings.whatsapp}?text=${whatsMsg}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 px-3 rounded-xl text-xs transition flex items-center justify-center space-x-1.5 shadow-xs"
                >
                  <MessageCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Cotar Preço</span>
                </a>
              ) : (
                <AddToCartButton product={product} />
              )}
              <button
                type="button"
                onClick={() => setQuickViewOpen(true)}
                aria-label={`Visualização rápida de ${product.nome}`}
                title="Visualização rápida"
                className="bg-slate-100 hover:bg-blue-950 text-slate-700 hover:text-white p-2.5 rounded-xl text-xs flex items-center justify-center transition"
              >
                <Eye className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </article>

      {quickViewOpen && (
        <ProductQuickViewModal product={product} onClose={() => setQuickViewOpen(false)} />
      )}
    </>
  );
}
