"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  ChevronRight,
  Lock,
  MapPin,
  Minus,
  Plus,
  ShoppingCart,
  Tag,
  Trash2,
  Truck
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useStoreData } from "@/context/CatalogOverridesContext";
import { formatBRL } from "@/lib/constants";
import { calculateNationalShipping, estimateProductDimensions } from "@/lib/shipping/calculator";
import type { ShippingOption } from "@/lib/types";

export default function CarrinhoPage() {
  const { items, subtotal, pixDiscount, updateQuantity, removeFromCart } = useCart();
  const { shippingSettings, validateCoupon, recordCartVisit } = useStoreData();

  const [cep, setCep] = useState("");
  const [shippingOptions, setShippingOptions] = useState<ShippingOption[]>([]);
  const [selectedShip, setSelectedShip] = useState<ShippingOption | null>(null);
  const [shipError, setShipError] = useState("");

  const [couponInput, setCouponInput] = useState("");
  const [couponDiscount, setCouponDiscount] = useState(0);
  const [couponMessage, setCouponMessage] = useState<{ text: string; ok: boolean } | null>(null);

  useEffect(() => {
    recordCartVisit();
  }, [recordCartVisit]);

  function handleCalcShipping(e: React.FormEvent) {
    e.preventDefault();
    const clean = cep.replace(/\D/g, "");
    if (clean.length !== 8) {
      setShipError("Informe um CEP válido com 8 dígitos.");
      setShippingOptions([]);
      return;
    }

    let totalWeight = 0;
    let maxH = 14;
    let maxW = 20;
    let maxL = 26;

    for (const { product, quantity } of items) {
      const d = estimateProductDimensions(product);
      totalWeight += d.peso_kg * quantity;
      maxH = Math.max(maxH, d.altura_cm);
      maxW = Math.max(maxW, d.largura_cm);
      maxL = Math.max(maxL, d.comprimento_cm);
    }

    const res = calculateNationalShipping({
      cepDestino: clean,
      subtotal,
      pesoKg: totalWeight,
      alturaCm: maxH,
      larguraCm: maxW,
      comprimentoCm: maxL,
      settings: shippingSettings
    });

    setShipError("");
    setShippingOptions(res.opcoes);
    setSelectedShip(res.opcoes[0] || null);
  }

  function handleApplyCoupon(e: React.FormEvent) {
    e.preventDefault();
    const res = validateCoupon(couponInput, subtotal);
    setCouponDiscount(res.discount);
    setCouponMessage({ text: res.message, ok: res.valid });
  }

  const shipValue = selectedShip?.valor || 0;
  const totalCartao = Math.max(0, subtotal - couponDiscount + shipValue);
  const totalPixFinal = Math.max(0, subtotal - pixDiscount - couponDiscount + shipValue);

  return (
    <div className="flex-1 bg-slate-50">
      <div className="bg-slate-100 border-b border-slate-200 py-3 text-xs">
        <div className="max-w-7xl mx-auto px-4 flex items-center space-x-2 text-slate-500">
          <Link href="/" className="hover:text-blue-950 font-medium">
            Catálogo
          </Link>
          <ChevronRight className="w-3 h-3 text-slate-400" aria-hidden="true" />
          <span className="text-slate-800 font-bold">Carrinho de Compras</span>
        </div>
      </div>

      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex items-center space-x-3 mb-6">
          <div className="w-10 h-10 rounded-xl bg-blue-950 text-white flex items-center justify-center">
            <ShoppingCart className="w-5 h-5 text-emerald-400" aria-hidden="true" />
          </div>
          <div>
            <h1 className="text-xl md:text-2xl font-black text-blue-950">Carrinho de Compras</h1>
            <p className="text-xs text-slate-500">
              Simule o frete para sua região, aplique cupons e prossiga com segurança
            </p>
          </div>
        </div>

        {items.length === 0 ? (
          <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center max-w-lg mx-auto shadow-xs space-y-4">
            <div className="w-20 h-20 rounded-full bg-slate-100 text-slate-300 flex items-center justify-center mx-auto">
              <ShoppingCart className="w-10 h-10" aria-hidden="true" />
            </div>
            <h2 className="text-xl font-bold text-slate-800">Seu carrinho está vazio</h2>
            <p className="text-xs text-slate-500">
              Adicione equipamentos e suprimentos médico-hospitalares para iniciar seu pedido.
            </p>
            <Link
              href="/"
              className="inline-block bg-blue-950 hover:bg-blue-900 text-white font-bold px-6 py-3 rounded-xl text-xs uppercase tracking-wider transition shadow"
            >
              Explorar Catálogo
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Items Table & Shipping Simulator */}
            <div className="lg:col-span-8 space-y-5">
              <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                        <th className="py-3 px-4">Item Médico</th>
                        <th className="py-3 px-4">Unitário</th>
                        <th className="py-3 px-4">Qtd</th>
                        <th className="py-3 px-4">Subtotal</th>
                        <th className="py-3 px-4 text-right">Remover</th>
                      </tr>
                    </thead>
                    <tbody>
                      {items.map(({ product, quantity }) => (
                        <tr
                          key={product.id}
                          className="border-b border-slate-100 text-xs text-slate-700"
                        >
                          <td className="py-4 px-4 flex items-center space-x-3">
                            <img
                              src={product.imagem_url}
                              alt={product.nome}
                              className="w-16 h-16 object-contain rounded-xl border border-slate-200 bg-white p-1 shrink-0"
                            />
                            <div>
                              <span className="text-[10px] font-extrabold text-blue-900 uppercase block">
                                {product.marca_nome} • SKU {product.sku}
                              </span>
                              <Link
                                href={`/produto/${product.slug}`}
                                className="font-bold text-slate-800 hover:text-blue-950 text-xs sm:text-sm"
                              >
                                {product.nome}
                              </Link>
                            </div>
                          </td>
                          <td className="py-4 px-4 font-bold text-slate-800 whitespace-nowrap">
                            {formatBRL(product.preco_por)}
                          </td>
                          <td className="py-4 px-4">
                            <div className="flex items-center space-x-2">
                              <button
                                type="button"
                                aria-label="Diminuir quantidade"
                                onClick={() => updateQuantity(product.id, quantity - 1)}
                                className="w-7 h-7 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center"
                              >
                                <Minus className="w-3 h-3" />
                              </button>
                              <span className="font-bold text-sm text-slate-800 w-6 text-center">
                                {quantity}
                              </span>
                              <button
                                type="button"
                                aria-label="Aumentar quantidade"
                                onClick={() => updateQuantity(product.id, quantity + 1)}
                                className="w-7 h-7 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center"
                              >
                                <Plus className="w-3 h-3" />
                              </button>
                            </div>
                          </td>
                          <td className="py-4 px-4 font-black text-slate-900 text-sm whitespace-nowrap">
                            {formatBRL(product.preco_por * quantity)}
                          </td>
                          <td className="py-4 px-4 text-right">
                            <button
                              type="button"
                              aria-label={`Remover ${product.nome}`}
                              onClick={() => removeFromCart(product.id)}
                              className="text-slate-300 hover:text-red-600 transition p-2"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-between items-center text-xs">
                  <Link
                    href="/"
                    className="font-bold text-blue-900 hover:text-blue-950 flex items-center gap-1.5"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Adicionar Mais Produtos</span>
                  </Link>
                </div>
              </div>

              {/* Shipping & Coupon Bar inside Cart */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="bg-white rounded-3xl border border-slate-200 p-5 shadow-xs space-y-3">
                  <h2 className="text-xs font-extrabold text-blue-950 uppercase tracking-wider flex items-center gap-1.5">
                    <Truck className="w-4 h-4 text-blue-900" />
                    <span>Simular Frete e Entrega</span>
                  </h2>
                  <form onSubmit={handleCalcShipping} className="flex gap-2">
                    <div className="relative flex-1">
                      <MapPin className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3" />
                      <input
                        type="text"
                        placeholder="00000-000"
                        maxLength={9}
                        value={cep}
                        onChange={(e) => {
                          let v = e.target.value.replace(/\D/g, "").slice(0, 8);
                          if (v.length > 5) v = `${v.slice(0, 5)}-${v.slice(5)}`;
                          setCep(v);
                        }}
                        className="w-full pl-8 pr-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-mono focus:outline-none focus:ring-2 focus:ring-blue-900"
                      />
                    </div>
                    <button
                      type="submit"
                      className="bg-blue-950 hover:bg-blue-900 text-white font-bold text-xs px-4 py-2 rounded-xl"
                    >
                      Calcular
                    </button>
                  </form>

                  {shipError && <p className="text-xs text-red-600 font-medium">{shipError}</p>}

                  {shippingOptions.length > 0 && (
                    <div className="space-y-1.5 pt-1">
                      {shippingOptions.map((op) => (
                        <label
                          key={op.id}
                          className={`flex items-center justify-between p-2.5 rounded-xl border text-xs cursor-pointer ${
                            selectedShip?.id === op.id
                              ? "border-blue-950 bg-blue-50/50"
                              : "border-slate-200 hover:bg-slate-50"
                          }`}
                        >
                          <span className="flex items-center gap-2">
                            <input
                              type="radio"
                              name="cart-ship"
                              checked={selectedShip?.id === op.id}
                              onChange={() => setSelectedShip(op)}
                            />
                            <span>
                              <strong className="text-slate-800 block">{op.nome}</strong>
                              <span className="text-[11px] text-slate-500">{op.prazo}</span>
                            </span>
                          </span>
                          <strong className="text-emerald-700">{op.valor_formatado}</strong>
                        </label>
                      ))}
                    </div>
                  )}
                </div>

                <div className="bg-white rounded-3xl border border-slate-200 p-5 shadow-xs space-y-3">
                  <h2 className="text-xs font-extrabold text-blue-950 uppercase tracking-wider flex items-center gap-1.5">
                    <Tag className="w-4 h-4 text-emerald-600" />
                    <span>Cupom de Desconto</span>
                  </h2>
                  <form onSubmit={handleApplyCoupon} className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Ex: HOSPITAL5"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                      className="flex-1 px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-mono uppercase focus:outline-none focus:ring-2 focus:ring-blue-900"
                    />
                    <button
                      type="submit"
                      className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs px-4 py-2 rounded-xl"
                    >
                      Aplicar
                    </button>
                  </form>
                  {couponMessage && (
                    <p
                      className={`text-xs font-semibold ${
                        couponMessage.ok ? "text-emerald-700" : "text-red-600"
                      }`}
                    >
                      {couponMessage.text}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Order Summary */}
            <div className="lg:col-span-4">
              <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-4 sticky top-28">
                <h2 className="font-black text-blue-950 text-base border-b pb-3">
                  Resumo do Pedido
                </h2>

                <div className="space-y-2.5 text-xs text-slate-600">
                  <div className="flex justify-between">
                    <span>Subtotal dos Produtos:</span>
                    <strong className="text-slate-900 text-sm">{formatBRL(subtotal)}</strong>
                  </div>
                  {selectedShip && (
                    <div className="flex justify-between">
                      <span>Frete ({selectedShip.nome}):</span>
                      <strong className="text-slate-900">{selectedShip.valor_formatado}</strong>
                    </div>
                  )}
                  {couponDiscount > 0 && (
                    <div className="flex justify-between text-emerald-700">
                      <span>Cupom ({couponInput}):</span>
                      <strong>- {formatBRL(couponDiscount)}</strong>
                    </div>
                  )}
                  {pixDiscount > 0 && (
                    <div className="flex justify-between text-emerald-700 bg-emerald-50 p-2.5 rounded-xl border border-emerald-200">
                      <span className="font-semibold">Economia no PIX:</span>
                      <strong className="font-black text-sm">- {formatBRL(pixDiscount)}</strong>
                    </div>
                  )}
                  <div className="flex justify-between pt-2 border-t border-slate-100">
                    <span className="font-bold text-slate-800 text-sm">Total Cartão / Boleto:</span>
                    <strong className="text-blue-950 text-lg font-black">
                      {formatBRL(totalCartao)}
                    </strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-bold text-emerald-700 text-sm">Total à vista no PIX:</span>
                    <strong className="text-emerald-600 text-xl font-black">
                      {formatBRL(totalPixFinal)}
                    </strong>
                  </div>
                </div>

                <Link
                  href="/checkout"
                  className="w-full bg-red-600 hover:bg-red-700 text-white font-extrabold py-4 px-6 rounded-2xl text-center text-xs uppercase tracking-wider shadow-lg transition flex items-center justify-center gap-2"
                >
                  <span>Prosseguir para o Checkout</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>

                <p className="text-[11px] text-center text-slate-400 flex items-center justify-center gap-1">
                  <Lock className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                  Compra 100% Segura com Certificado SSL
                </p>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
