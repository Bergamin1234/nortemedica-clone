"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Award,
  CheckCircle2,
  ExternalLink,
  Flame,
  MessageCircle,
  ShoppingCart,
  Truck,
  X,
  Zap
} from "lucide-react";
import type { Product } from "@/lib/types";
import { formatBRL } from "@/lib/constants";
import { useCart } from "@/context/CartContext";
import { useStoreData } from "@/context/CatalogOverridesContext";

export function ProductQuickViewModal({
  product,
  onClose
}: {
  product: Product;
  onClose: () => void;
}) {
  const { addToCart } = useCart();
  const { storeSettings } = useStoreData();
  const router = useRouter();

  const precoPor = product.preco_por;
  const precoDe = product.preco_de;
  const isSobConsulta = Boolean(product.sob_consulta || precoPor <= 0);
  const descontoPix = isSobConsulta
    ? 0
    : (product.desconto_pix ?? storeSettings.pix_desconto_padrao);
  const maxParcelas = Math.max(1, product.max_parcelas ?? storeSettings.cartao_max_parcelas);
  const precoVista = precoPor * (1 - descontoPix / 100);
  const valorParcela =
    product.valor_parcela && product.valor_parcela > 0
      ? product.valor_parcela
      : precoPor / maxParcelas;

  const isLowStock =
    storeSettings.alerta_acabando_ativo &&
    product.estoque > 0 &&
    (product.alerta_acabando || product.estoque <= (product.estoque_minimo ?? 5));

  const whatsMsg = encodeURIComponent(
    `Olá! Gostaria de cotar o item: ${product.nome} (SKU: ${product.sku})`
  );

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={`Visualização rápida de ${product.nome}`}
      onClick={onClose}
    >
      <div
        className="bg-white rounded-3xl max-w-3xl w-full shadow-2xl border border-slate-200 overflow-hidden animate-fade-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-3.5 bg-slate-50 border-b border-slate-200">
          <div className="flex items-center gap-2 text-xs">
            <span className="font-extrabold text-blue-950 uppercase">{product.marca_nome}</span>
            <span className="text-slate-300">•</span>
            <span className="font-mono text-slate-500">SKU: {product.sku}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar visualização rápida"
            className="w-8 h-8 rounded-full bg-slate-200/70 hover:bg-red-100 hover:text-red-700 flex items-center justify-center transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
          <div className="md:col-span-5 bg-white border border-slate-100 rounded-2xl p-4 h-64 flex items-center justify-center relative">
            {isLowStock && (
              <span className="absolute top-3 left-3 bg-amber-500 text-white font-black text-[10px] px-2.5 py-1 rounded-full uppercase flex items-center gap-1 shadow">
                <Flame className="w-3 h-3" />
                Está Acabando ({product.estoque} un.)
              </span>
            )}
            <img
              src={product.imagem_url}
              alt={product.nome}
              className="max-h-full max-w-full object-contain"
            />
          </div>

          <div className="md:col-span-7 space-y-4">
            <div>
              <span className="text-[11px] font-semibold text-slate-400">
                {product.categoria_nome}
              </span>
              <h2 className="text-lg font-black text-blue-950 leading-snug mt-0.5">
                {product.nome}
              </h2>
              <p className="text-xs text-slate-600 mt-2 line-clamp-3 leading-relaxed">
                {product.descricao_curta}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 text-[11px]">
              {product.estoque > 0 ? (
                <span className="text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-lg font-bold inline-flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Pronta entrega ({product.estoque} em estoque)
                </span>
              ) : (
                <span className="text-red-700 bg-red-50 border border-red-200 px-2.5 py-1 rounded-lg font-bold">
                  Sob encomenda
                </span>
              )}
              <span className="text-slate-500 inline-flex items-center gap-1">
                <Truck className="w-3.5 h-3.5 text-blue-900" />
                Envio p/ todo o Brasil
              </span>
              <span className="text-slate-500 inline-flex items-center gap-1">
                <Award className="w-3.5 h-3.5 text-blue-900" />
                Garantia &amp; NF-e
              </span>
            </div>

            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200">
              {isSobConsulta ? (
                <div>
                  <span className="text-xl font-black text-blue-950 block">Preço sob consulta</span>
                  <span className="text-xs text-slate-500">
                    Orçamento imediato para clínicas, hospitais e licitações
                  </span>
                </div>
              ) : (
                <>
                  {precoDe > precoPor && (
                    <span className="text-xs text-slate-400 line-through block">
                      De {formatBRL(precoDe)}
                    </span>
                  )}
                  <div className="flex items-baseline gap-2">
                    <span className="text-2xl font-black text-emerald-600">
                      {formatBRL(precoVista)}
                    </span>
                    <span className="text-[11px] font-bold text-emerald-700 uppercase">
                      {descontoPix > 0 ? `à vista no Pix (${descontoPix}% OFF)` : "à vista"}
                    </span>
                  </div>
                  {maxParcelas > 1 && (
                    <p className="text-xs text-slate-600 mt-0.5">
                      ou {formatBRL(precoPor)} em até{" "}
                      <strong>
                        {maxParcelas}x de {formatBRL(valorParcela)}
                      </strong>
                    </p>
                  )}
                </>
              )}
            </div>

            <div className="flex flex-wrap gap-2.5 pt-1">
              {isSobConsulta ? (
                <a
                  href={`https://wa.me/${storeSettings.whatsapp}?text=${whatsMsg}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold py-3 px-4 rounded-xl text-xs flex items-center justify-center gap-2 shadow"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Cotar no WhatsApp</span>
                </a>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      addToCart(product, 1, false);
                      onClose();
                      router.push("/checkout");
                    }}
                    className="flex-1 bg-red-600 hover:bg-red-700 text-white font-extrabold py-3 px-4 rounded-xl text-xs flex items-center justify-center gap-1.5 shadow"
                  >
                    <Zap className="w-4 h-4 text-yellow-300" />
                    <span>Comprar Agora</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      addToCart(product, 1, true);
                      onClose();
                    }}
                    className="flex-1 bg-blue-950 hover:bg-blue-900 text-white font-bold py-3 px-4 rounded-xl text-xs flex items-center justify-center gap-1.5"
                  >
                    <ShoppingCart className="w-4 h-4 text-emerald-400" />
                    <span>Adicionar</span>
                  </button>
                </>
              )}

              <Link
                href={`/produto/${product.slug}`}
                onClick={onClose}
                className="w-full sm:w-auto bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-3 px-4 rounded-xl text-xs flex items-center justify-center gap-1.5"
              >
                <span>Ficha Completa &amp; Frete</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
