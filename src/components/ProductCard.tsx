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
  const { applyProductOverride, storeSettings, activeTheme } = useStoreData();
  const [quickViewOpen, setQuickViewOpen] = useState(false);

  const product = applyProductOverride(rawProduct);

  const precoPor = product.preco_por;
  const precoDe = product.preco_de;
  const isModoVitrine = storeSettings.estilo_negocio === "modo_vitrine";
  const isSobConsulta = Boolean(product.sob_consulta || precoPor <= 0);
  const descontoPix = isSobConsulta
    ? 0
    : (product.desconto_pix ?? storeSettings.pix_desconto_padrao);
  const maxParcelas = Math.max(1, product.max_parcelas ?? storeSettings.cartao_max_parcelas);
  const semJuros = Math.min(maxParcelas, storeSettings.cartao_parcelas_sem_juros || 3);
  const precoFinalVista = precoPor * (1 - descontoPix / 100);
  const parcelaSemJurosValor = precoPor / Math.max(1, semJuros);

  const isOferta =
    !isSobConsulta && (product.oferta !== undefined ? product.oferta === 1 : precoDe > precoPor);
  const isLancamento = product.lancamento === 1;
  const isOutOfStock = !isSobConsulta && product.estoque <= 0 && !product.disponibilizar_sem_estoque;
  const isLowStock =
    storeSettings.alerta_acabando_ativo &&
    product.estoque > 0 &&
    (product.alerta_acabando ||
      product.estoque <= (product.estoque_minimo ?? storeSettings.estoque_minimo_padrao));

  const cardShapeClass =
    activeTheme.estilo_cards === "clinico_retangular"
      ? "rounded-lg border-slate-300"
      : activeTheme.estilo_cards === "elevado"
        ? "rounded-3xl border-slate-100 shadow-md"
        : "rounded-2xl border-slate-200 shadow-xs";

  const whatsMsg = encodeURIComponent(
    `${storeSettings.whatsapp_mensagem_padrao || "Olá! Gostaria de informações sobre "}${product.nome} (Código: ${product.sku})`
  );

  return (
    <>
      <article
        className={`product-card bg-white border hover:border-blue-900/40 overflow-hidden flex flex-col justify-between relative group ${cardShapeClass}`}
      >
        {/* Image & Badges */}
        <div className="relative bg-white p-4 border-b border-slate-100 flex items-center justify-center h-52 overflow-hidden">
          <div className="absolute top-2.5 left-2.5 flex flex-col gap-1 z-10">
            {isLowStock && (
              <span className="bg-gradient-to-r from-amber-500 to-orange-600 text-white font-black text-[10px] px-2.5 py-0.5 rounded-full uppercase tracking-wider shadow flex items-center gap-1">
                <Flame className="w-3 h-3 shrink-0" aria-hidden="true" />
                <span>Está Acabando!</span>
              </span>
            )}
            {product.frete_gratis_item && (
              <span className="bg-emerald-600 text-white font-black text-[10px] px-2.5 py-0.5 rounded-full uppercase tracking-wider shadow">
                Frete Grátis
              </span>
            )}
            {isOferta && (
              <span className="badge-discount text-white font-black text-[10px] px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                Oferta
              </span>
            )}
            {isLancamento && !isLowStock && (
              <span
                style={{ backgroundColor: activeTheme.cor_primaria }}
                className="text-white font-bold text-[10px] px-2.5 py-0.5 rounded-full uppercase tracking-wider shadow"
              >
                Lançamento
              </span>
            )}
            {isSobConsulta && !isModoVitrine && (
              <span className="bg-slate-800 text-white font-bold text-[10px] px-2.5 py-0.5 rounded-full uppercase tracking-wider shadow">
                Sob Consulta
              </span>
            )}
          </div>

          {!isSobConsulta && !isModoVitrine && descontoPix > 0 && (
            <div className="absolute top-2.5 right-2.5 z-10">
              <span className="badge-pix text-white font-black text-[10px] px-2 py-0.5 rounded-full shadow">
                -{descontoPix}% PIX
              </span>
            </div>
          )}

          <Link
            href={`/produto/${product.slug}`}
            className="w-full h-full flex items-center justify-center relative"
          >
            <img
              src={product.imagem_url}
              alt={product.nome}
              loading="lazy"
              className="max-h-full max-w-full object-contain group-hover:scale-105 transition-transform duration-300"
            />
            {activeTheme.marca_dagua_ativa && (
              <span className="absolute inset-0 flex items-center justify-center pointer-events-none select-none">
                <span className="text-slate-900/15 font-black text-sm tracking-widest uppercase -rotate-12 border border-slate-900/10 px-2 py-0.5 rounded">
                  {activeTheme.marca_dagua_texto || "NORTEMEDICA"}
                </span>
              </span>
            )}
          </Link>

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

            {storeSettings.mostrar_estoque_vitrine && (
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
                    <span>Disponível em estoque</span>
                  </span>
                )}
              </div>
            )}
          </div>

          {/* Pricing & CTA */}
          <div className="mt-3 pt-3 border-t border-slate-100">
            {isModoVitrine ? (
              <Link
                href={`/produto/${product.slug}`}
                className="w-full bg-slate-900 hover:bg-blue-950 text-white font-bold py-2.5 px-3 rounded-xl text-xs flex items-center justify-center gap-1.5 transition"
              >
                <Eye className="w-3.5 h-3.5" />
                <span>Ver Especificações</span>
              </Link>
            ) : (
              <>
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
                      <span
                        style={{ color: activeTheme.cor_preco }}
                        className="text-lg sm:text-xl font-black"
                      >
                        {formatBRL(precoFinalVista)}
                      </span>
                      <span className="text-[10px] font-bold text-emerald-700 uppercase">
                        {descontoPix > 0 ? "no Pix" : "à vista"}
                      </span>
                    </div>

                    {semJuros > 1 ? (
                      <div className="text-[11px] text-slate-500 mt-0.5">
                        ou até{" "}
                        <strong className="text-slate-700">
                          {semJuros}x de {formatBRL(parcelaSemJurosValor)} s/ juros
                        </strong>
                      </div>
                    ) : (
                      <div className="text-[11px] text-slate-500 mt-0.5">
                        Em até {maxParcelas}x no Cartão
                      </div>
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
              </>
            )}
          </div>
        </div>
      </article>

      {quickViewOpen && (
        <ProductQuickViewModal product={product} onClose={() => setQuickViewOpen(false)} />
      )}
    </>
  );
}
