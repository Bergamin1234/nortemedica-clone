"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  FileText,
  MapPin,
  MessageCircle,
  Minus,
  Plus,
  ShoppingCart,
  Truck,
  Zap
} from "lucide-react";
import type { Product, ShippingOption } from "@/lib/types";
import { useCart } from "@/context/CartContext";
import { useStoreData } from "@/context/CatalogOverridesContext";
import { calculateNationalShipping, estimateProductDimensions } from "@/lib/shipping/calculator";

export function ProductBuyActions({ product }: { product: Product }) {
  const [qty, setQty] = useState(1);
  const [cep, setCep] = useState("");
  const [shippingResult, setShippingResult] = useState<{
    uf: string;
    pesoTaxavel: number;
    opcoes: ShippingOption[];
  } | null>(null);
  const [shippingError, setShippingError] = useState("");

  const { addToCart } = useCart();
  const { shippingSettings, storeSettings } = useStoreData();
  const router = useRouter();

  const isSobConsulta = Boolean(product.sob_consulta || product.preco_por <= 0);
  const dims = estimateProductDimensions(product);

  function handleBuyNow() {
    addToCart(product, qty, false);
    router.push("/checkout");
  }

  function handleCalcShipping(e: React.FormEvent) {
    e.preventDefault();
    const clean = cep.replace(/\D/g, "");
    if (clean.length !== 8) {
      setShippingError("Digite um CEP válido com 8 números.");
      setShippingResult(null);
      return;
    }

    setShippingError("");
    const calc = calculateNationalShipping({
      cepDestino: clean,
      subtotal: (product.preco_por || 500) * qty,
      pesoKg: dims.peso_kg * qty,
      alturaCm: dims.altura_cm,
      larguraCm: dims.largura_cm,
      comprimentoCm: dims.comprimento_cm,
      settings: shippingSettings
    });

    if (calc.opcoes.length === 0) {
      setShippingError(
        "Este equipamento requer cotação de frete dedicado por peso/cubagem. Chame no WhatsApp para frete imediato."
      );
      setShippingResult(null);
      return;
    }

    setShippingResult({
      uf: calc.uf_destino,
      pesoTaxavel: calc.peso_taxavel_kg,
      opcoes: calc.opcoes
    });
  }

  const whatsMsg = encodeURIComponent(
    `Olá, gostaria de solicitar orçamento para ${qty}x do produto: ${product.nome} (Código: ${product.sku})`
  );

  return (
    <div className="space-y-5">
      {/* Quantity Selector */}
      <div className="flex items-center space-x-4">
        <label htmlFor="prod-qty" className="text-xs font-bold text-slate-700 uppercase">
          Quantidade:
        </label>
        <div className="flex items-center border border-slate-300 rounded-xl bg-white overflow-hidden shadow-xs">
          <button
            type="button"
            aria-label="Diminuir quantidade"
            onClick={() => setQty((q) => Math.max(1, q - 1))}
            className="w-10 h-10 text-slate-600 hover:bg-slate-100 flex items-center justify-center"
          >
            <Minus className="w-3.5 h-3.5" />
          </button>
          <input
            id="prod-qty"
            type="number"
            min={1}
            max={99}
            value={qty}
            onChange={(e) => setQty(Math.max(1, Math.min(99, parseInt(e.target.value) || 1)))}
            className="w-12 h-10 text-center font-bold text-sm border-0 focus:outline-none text-slate-800"
          />
          <button
            type="button"
            aria-label="Aumentar quantidade"
            onClick={() => setQty((q) => Math.min(99, q + 1))}
            className="w-10 h-10 text-slate-600 hover:bg-slate-100 flex items-center justify-center"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Action Buttons */}
      {isSobConsulta ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <a
            href={`https://wa.me/${storeSettings.whatsapp}?text=${whatsMsg}`}
            target="_blank"
            rel="noopener noreferrer"
            className="bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold py-3.5 px-6 rounded-2xl shadow-lg transition flex items-center justify-center space-x-2 text-xs sm:text-sm uppercase tracking-wider"
          >
            <MessageCircle className="w-4 h-4" aria-hidden="true" />
            <span>Consultar no WhatsApp</span>
          </a>

          <Link
            href="/contato"
            className="bg-blue-950 hover:bg-blue-900 text-white font-bold py-3.5 px-6 rounded-2xl shadow transition flex items-center justify-center space-x-2 text-xs sm:text-sm"
          >
            <FileText className="w-4 h-4 text-emerald-400" aria-hidden="true" />
            <span>Proposta Formal PJ</span>
          </Link>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={handleBuyNow}
              className="bg-red-600 hover:bg-red-700 text-white font-extrabold py-3.5 px-6 rounded-2xl shadow-lg hover:shadow-red-600/30 transition flex items-center justify-center space-x-2 text-xs sm:text-sm uppercase tracking-wider"
            >
              <Zap className="w-4 h-4 text-yellow-300" aria-hidden="true" />
              <span>Comprar Agora</span>
            </button>

            <button
              type="button"
              onClick={() => addToCart(product, qty, true)}
              className="bg-blue-950 hover:bg-blue-900 text-white font-bold py-3.5 px-6 rounded-2xl shadow transition flex items-center justify-center space-x-2 text-xs sm:text-sm"
            >
              <ShoppingCart className="w-4 h-4 text-emerald-400" aria-hidden="true" />
              <span>Adicionar ao Carrinho</span>
            </button>
          </div>

          <a
            href={`https://wa.me/${storeSettings.whatsapp}?text=${whatsMsg}`}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300 font-bold py-2.5 px-4 rounded-xl text-center text-xs transition flex items-center justify-center space-x-2"
          >
            <MessageCircle className="w-4 h-4 text-emerald-600" aria-hidden="true" />
            <span>Precisa de Faturamento Hospitalar / Licitação? Fale no WhatsApp</span>
          </a>
        </>
      )}

      {/* National Shipping Simulator (Active for ALL products across Brazil) */}
      <div className="border-t border-slate-200 pt-5">
        <div className="flex items-center justify-between mb-2">
          <label
            htmlFor="simular-cep"
            className="text-xs font-extrabold text-slate-800 flex items-center gap-1.5"
          >
            <Truck className="w-4 h-4 text-blue-900" aria-hidden="true" />
            <span>Calcular Frete e Prazo para Todo o Brasil:</span>
          </label>
          <a
            href="https://buscacepinter.correios.com.br/app/endereco/index.php"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[11px] text-blue-900 hover:underline font-semibold"
          >
            Não sei meu CEP
          </a>
        </div>

        <form onSubmit={handleCalcShipping} className="flex space-x-2">
          <div className="relative flex-1 max-w-xs">
            <MapPin className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3" />
            <input
              id="simular-cep"
              type="text"
              placeholder="00000-000"
              maxLength={9}
              value={cep}
              onChange={(e) => {
                let v = e.target.value.replace(/\D/g, "").slice(0, 8);
                if (v.length > 5) v = `${v.slice(0, 5)}-${v.slice(5)}`;
                setCep(v);
              }}
              className="w-full pl-8 pr-3 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-800 font-mono focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-900"
            />
          </div>
          <button
            type="submit"
            className="bg-slate-900 hover:bg-blue-950 text-white text-xs font-extrabold px-5 py-2.5 rounded-xl transition"
          >
            Calcular Frete
          </button>
        </form>

        {shippingError && (
          <p className="mt-2.5 text-xs text-red-600 font-semibold">{shippingError}</p>
        )}

        {shippingResult && (
          <div className="mt-3 space-y-2">
            <div className="flex items-center justify-between text-[11px] text-slate-500 px-1">
              <span>
                Destino identificado: <strong>{shippingResult.uf}</strong> (Origem: CEP{" "}
                {shippingSettings.cep_origem})
              </span>
              <span>Peso/Cubagem: {shippingResult.pesoTaxavel} kg</span>
            </div>

            <div className="space-y-1.5">
              {shippingResult.opcoes.map((op) => (
                <div
                  key={op.id}
                  className="flex justify-between items-center p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                >
                  <div>
                    <strong className="text-slate-800 block">{op.nome}</strong>
                    <span className="text-[11px] text-slate-500">
                      Prazo estimado: {op.prazo}
                      {op.detalhe ? ` • ${op.detalhe}` : ""}
                    </span>
                  </div>
                  <span
                    className={`font-black text-sm shrink-0 ml-3 ${
                      op.gratis ? "text-emerald-600" : "text-blue-950"
                    }`}
                  >
                    {op.valor_formatado}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
