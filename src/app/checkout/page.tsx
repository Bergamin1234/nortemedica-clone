"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Barcode, Building2, ChevronRight, CreditCard, Lock, QrCode, ShieldCheck, Tag } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useStoreData } from "@/context/CatalogOverridesContext";
import { formatBRL } from "@/lib/constants";
import { calculateNationalShipping, estimateProductDimensions } from "@/lib/shipping/calculator";
import type { ShippingOption } from "@/lib/types";

export default function CheckoutPage() {
  const router = useRouter();
  const { items, subtotal, clearCart, showToast } = useCart();
  const { shippingSettings, storeSettings, validateCoupon, registerOrder } = useStoreData();

  const [tipoCliente, setTipoCliente] = useState<"PF" | "PJ">("PF");
  const [nomeCliente, setNomeCliente] = useState("");
  const [documento, setDocumento] = useState("");
  const [telefone, setTelefone] = useState("");
  const [email, setEmail] = useState("");

  const [cep, setCep] = useState("");
  const [cepLoading, setCepLoading] = useState(false);
  const [endereco, setEndereco] = useState("");
  const [numero, setNumero] = useState("");
  const [complemento, setComplemento] = useState("");
  const [bairro, setBairro] = useState("");
  const [cidade, setCidade] = useState("");
  const [estado, setEstado] = useState("");

  const [shippingOptions, setShippingOptions] = useState<ShippingOption[]>([]);
  const [selectedShipping, setSelectedShipping] = useState<ShippingOption | null>(null);

  const [couponCode, setCouponCode] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<{ code: string; discount: number } | null>(
    null
  );
  const [couponFeedback, setCouponFeedback] = useState<{ text: string; ok: boolean } | null>(null);

  const [metodo, setMetodo] = useState<"PIX" | "CARTAO" | "BOLETO" | "DEPOSITO">("PIX");
  const [cartaoParcelas, setCartaoParcelas] = useState(1);
  const [observacoes, setObservacoes] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Calculate Pix discount dynamically from items or store default
  const pixDiscount = items.reduce((acc, i) => {
    const pct = i.product.desconto_pix ?? storeSettings.pix_desconto_padrao;
    return acc + (i.product.preco_por * i.quantity * pct) / 100;
  }, 0);

  const freteValor = selectedShipping?.valor ?? 0;
  const cupomDesconto = appliedCoupon?.discount ?? 0;
  const descontoMetodo = metodo === "PIX" ? pixDiscount : 0;

  // Exact Cielo interest rate table from official LojaVirtual panel (1x-3x: 0%, 4x: 7.76% .. 12x: 11.43%)
  const semJurosLimit = storeSettings.cartao_parcelas_sem_juros;
  const cieloPct =
    storeSettings.cartao_tabela_juros?.[cartaoParcelas] ??
    (cartaoParcelas > semJurosLimit
      ? storeSettings.cartao_taxa_juros_mensal * (cartaoParcelas - semJurosLimit)
      : 0);
  const jurosCartao =
    metodo === "CARTAO" && cieloPct > 0
      ? Number(((subtotal * cieloPct) / 100).toFixed(2))
      : 0;

  const totalFinal = Math.max(
    0,
    subtotal - descontoMetodo - cupomDesconto + freteValor + jurosCartao
  );

  function computeCartShipping(cleanCep: string) {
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

    const calc = calculateNationalShipping({
      cepDestino: cleanCep,
      subtotal,
      pesoKg: totalWeight,
      alturaCm: maxH,
      larguraCm: maxW,
      comprimentoCm: maxL,
      settings: shippingSettings
    });

    setShippingOptions(calc.opcoes);
    setSelectedShipping(calc.opcoes[0] || null);
    if (!estado && calc.uf_destino) {
      setEstado(calc.uf_destino);
    }
  }

  async function handleCepBlur() {
    const clean = cep.replace(/\D/g, "");
    if (clean.length !== 8) return;
    setCepLoading(true);
    computeCartShipping(clean);

    try {
      const viaRes = await fetch(`https://viacep.com.br/ws/${clean}/json/`);
      const viaData = await viaRes.json();
      if (!viaData.erro) {
        setEndereco(viaData.logradouro || "");
        setBairro(viaData.bairro || "");
        setCidade(viaData.localidade || "");
        setEstado(viaData.uf || "");
      }
    } catch {
      // fallback already handled by national CEP range engine
    } finally {
      setCepLoading(false);
    }
  }

  function handleApplyCoupon() {
    const res = validateCoupon(couponCode, subtotal);
    if (res.valid && res.coupon) {
      setAppliedCoupon({ code: res.coupon.codigo, discount: res.discount });
    } else {
      setAppliedCoupon(null);
    }
    setCouponFeedback({ text: res.message, ok: res.valid });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (items.length === 0) {
      showToast("Seu carrinho está vazio.", "error");
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        tipo_cliente: tipoCliente,
        nome_cliente: nomeCliente,
        documento,
        email,
        telefone,
        cep,
        endereco,
        numero,
        complemento,
        bairro,
        cidade,
        estado,
        frete_tipo: selectedShipping?.nome || "Correios PAC",
        frete_valor: freteValor,
        prazo_estimado: selectedShipping?.prazo,
        desconto_pix_total: pixDiscount,
        desconto_cupom: cupomDesconto,
        cupom_codigo: appliedCoupon?.code,
        taxas: jurosCartao,
        chave_pix: storeSettings.pix_chave,
        dados_bancarios: `${storeSettings.deposito_banco} | Ag: ${storeSettings.deposito_agencia} | Conta: ${storeSettings.deposito_conta} | ${storeSettings.deposito_titular}`,
        boleto_prazo_dias: storeSettings.boleto_prazo_dias,
        metodo_pagamento: metodo,
        cartao_parcelas: cartaoParcelas,
        observacoes,
        itens: items.map(({ product, quantity }) => ({
          produto_id: product.id,
          sku: product.sku,
          nome_produto: product.nome,
          preco_unitario: product.preco_por,
          quantidade: quantity,
          subtotal: product.preco_por * quantity
        }))
      };

      const res = await fetch("/api/pedidos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      if (data.success && data.order) {
        registerOrder(data.order);
        clearCart();
        router.push(`/pedido-sucesso/${data.order.codigo_pedido}`);
      } else {
        showToast(data.message || "Erro ao concluir pedido.", "error");
      }
    } catch {
      showToast("Erro de comunicação ao finalizar compra.", "error");
    } finally {
      setSubmitting(false);
    }
  }

  if (items.length === 0) {
    return (
      <main className="max-w-xl mx-auto px-4 py-16 text-center space-y-4 flex-1">
        <h1 className="text-2xl font-black text-blue-950">Seu carrinho está vazio</h1>
        <p className="text-xs text-slate-500">
          Adicione equipamentos médicos antes de acessar o checkout.
        </p>
        <Link
          href="/"
          className="inline-block bg-blue-950 text-white font-bold px-6 py-3 rounded-xl text-xs"
        >
          Voltar para o Catálogo
        </Link>
      </main>
    );
  }

  const maxInstallments = Math.max(1, storeSettings.cartao_max_parcelas);

  return (
    <div className="flex-1 bg-slate-50">
      <div className="bg-slate-100 border-b border-slate-200 py-3 text-xs">
        <div className="max-w-7xl mx-auto px-4 flex items-center space-x-2 text-slate-500">
          <Link href="/" className="hover:text-blue-950 font-medium">
            Catálogo
          </Link>
          <ChevronRight className="w-3 h-3 text-slate-400" aria-hidden="true" />
          <Link href="/carrinho" className="hover:text-blue-950 font-medium">
            Carrinho
          </Link>
          <ChevronRight className="w-3 h-3 text-slate-400" aria-hidden="true" />
          <span className="text-slate-800 font-bold">Checkout Seguro</span>
        </div>
      </div>

      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex items-center space-x-3 mb-6">
          <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shadow">
            <Lock className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <h1 className="text-xl md:text-2xl font-black text-blue-950">Finalização de Pedido</h1>
            <p className="text-xs text-slate-500">
              Atendimento e entrega garantida para todos os estados do Brasil com emissão de NF-e
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-8 space-y-6">
              {/* Step 1: Buyer Info */}
              <section className="bg-white rounded-3xl border border-slate-200 p-6 md:p-8 shadow-xs space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                  <div className="flex items-center space-x-3">
                    <span className="w-7 h-7 rounded-full bg-blue-950 text-white font-bold text-xs flex items-center justify-center">
                      1
                    </span>
                    <h2 className="font-bold text-blue-950 text-base">
                      Identificação do Comprador
                    </h2>
                  </div>

                  <div className="flex bg-slate-100 p-1 rounded-xl text-xs">
                    <button
                      type="button"
                      onClick={() => setTipoCliente("PF")}
                      className={`px-3 py-1.5 rounded-lg font-bold transition ${
                        tipoCliente === "PF"
                          ? "bg-white text-blue-950 shadow-xs"
                          : "text-slate-500"
                      }`}
                    >
                      Pessoa Física (CPF)
                    </button>
                    <button
                      type="button"
                      onClick={() => setTipoCliente("PJ")}
                      className={`px-3 py-1.5 rounded-lg font-bold transition ${
                        tipoCliente === "PJ"
                          ? "bg-white text-blue-950 shadow-xs"
                          : "text-slate-500"
                      }`}
                    >
                      Clínica / Hospital (CNPJ)
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  <div className="md:col-span-2">
                    <label className="block font-bold text-slate-700 mb-1">
                      {tipoCliente === "PJ"
                        ? "Razão Social / Nome do Hospital ou Clínica *"
                        : "Nome Completo *"}
                    </label>
                    <input
                      type="text"
                      required
                      value={nomeCliente}
                      onChange={(e) => setNomeCliente(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-blue-900 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      {tipoCliente === "PJ" ? "CNPJ *" : "CPF *"}
                    </label>
                    <input
                      type="text"
                      required
                      value={documento}
                      onChange={(e) => setDocumento(e.target.value)}
                      placeholder={
                        tipoCliente === "PJ" ? "00.000.000/0000-00" : "000.000.000-00"
                      }
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-blue-900 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      Telefone / WhatsApp *
                    </label>
                    <input
                      type="text"
                      required
                      value={telefone}
                      onChange={(e) => setTelefone(e.target.value)}
                      placeholder="(00) 90000-0000"
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-blue-900 focus:outline-none"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block font-bold text-slate-700 mb-1">
                      E-mail para Envio da Nota Fiscal e Rastreio *
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="compras@instituicao.com.br"
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-blue-900 focus:outline-none"
                    />
                  </div>
                </div>
              </section>

              {/* Step 2: Address & National Shipping */}
              <section className="bg-white rounded-3xl border border-slate-200 p-6 md:p-8 shadow-xs space-y-5">
                <div className="flex items-center space-x-3 border-b border-slate-100 pb-4">
                  <span className="w-7 h-7 rounded-full bg-blue-950 text-white font-bold text-xs flex items-center justify-center">
                    2
                  </span>
                  <h2 className="font-bold text-blue-950 text-base">
                    Endereço de Entrega &amp; Transportadora
                  </h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      CEP *{" "}
                      {cepLoading && (
                        <span className="text-blue-600 font-normal">calculando...</span>
                      )}
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={9}
                      value={cep}
                      onBlur={handleCepBlur}
                      onChange={(e) => {
                        let v = e.target.value.replace(/\D/g, "").slice(0, 8);
                        if (v.length > 5) v = `${v.slice(0, 5)}-${v.slice(5)}`;
                        setCep(v);
                        if (v.replace(/\D/g, "").length === 8) {
                          computeCartShipping(v.replace(/\D/g, ""));
                        }
                      }}
                      placeholder="00000-000"
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-mono focus:bg-white focus:ring-2 focus:ring-blue-900 focus:outline-none"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block font-bold text-slate-700 mb-1">Logradouro *</label>
                    <input
                      type="text"
                      required
                      value={endereco}
                      onChange={(e) => setEndereco(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-blue-900 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Número *</label>
                    <input
                      type="text"
                      required
                      value={numero}
                      onChange={(e) => setNumero(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-blue-900 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Complemento</label>
                    <input
                      type="text"
                      value={complemento}
                      onChange={(e) => setComplemento(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-blue-900 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Bairro *</label>
                    <input
                      type="text"
                      required
                      value={bairro}
                      onChange={(e) => setBairro(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-blue-900 focus:outline-none"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block font-bold text-slate-700 mb-1">Cidade *</label>
                    <input
                      type="text"
                      required
                      value={cidade}
                      onChange={(e) => setCidade(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-blue-900 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">UF *</label>
                    <input
                      type="text"
                      required
                      maxLength={2}
                      value={estado}
                      onChange={(e) => setEstado(e.target.value.toUpperCase())}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl uppercase focus:bg-white focus:ring-2 focus:ring-blue-900 focus:outline-none"
                    />
                  </div>
                </div>

                {shippingOptions.length > 0 && (
                  <div className="pt-4 border-t border-slate-100 space-y-2">
                    <span className="block font-bold text-xs text-slate-800">
                      Modalidades de Envio Disponíveis para seu CEP:
                    </span>
                    {shippingOptions.map((op) => (
                      <label
                        key={op.id}
                        className={`flex items-center justify-between p-3.5 border rounded-2xl cursor-pointer transition ${
                          selectedShipping?.id === op.id
                            ? "border-blue-950 bg-blue-50/40"
                            : "border-slate-200 hover:bg-slate-50"
                        }`}
                      >
                        <div className="flex items-center space-x-3">
                          <input
                            type="radio"
                            name="frete"
                            checked={selectedShipping?.id === op.id}
                            onChange={() => setSelectedShipping(op)}
                          />
                          <div>
                            <span className="font-bold text-xs text-slate-800 block">
                              {op.nome}
                            </span>
                            <span className="text-[11px] text-slate-500">
                              Prazo estimado: {op.prazo}
                              {op.detalhe ? ` • ${op.detalhe}` : ""}
                            </span>
                          </div>
                        </div>
                        <span className="text-xs font-black text-emerald-700">
                          {op.valor_formatado}
                        </span>
                      </label>
                    ))}
                  </div>
                )}
              </section>

              {/* Step 3: Payment */}
              <section className="bg-white rounded-3xl border border-slate-200 p-6 md:p-8 shadow-xs space-y-5">
                <div className="flex items-center space-x-3 border-b border-slate-100 pb-4">
                  <span className="w-7 h-7 rounded-full bg-blue-950 text-white font-bold text-xs flex items-center justify-center">
                    3
                  </span>
                  <h2 className="font-bold text-blue-950 text-base">Forma de Pagamento</h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                  {storeSettings.pix_ativo && (
                    <button
                      type="button"
                      onClick={() => setMetodo("PIX")}
                      className={`p-4 rounded-2xl border-2 text-left transition ${
                        metodo === "PIX"
                          ? "border-emerald-600 bg-emerald-50/50"
                          : "border-slate-200 hover:border-slate-300"
                      }`}
                    >
                      <QrCode className="w-6 h-6 text-emerald-600 mb-2" />
                      <strong className="block text-slate-900">PIX Oficial</strong>
                      <span className="text-[11px] text-emerald-700 font-semibold">
                        QR Code imediato ({storeSettings.pix_chave})
                      </span>
                    </button>
                  )}

                  {storeSettings.cartao_ativo && (
                    <button
                      type="button"
                      onClick={() => setMetodo("CARTAO")}
                      className={`p-4 rounded-2xl border-2 text-left transition ${
                        metodo === "CARTAO"
                          ? "border-blue-950 bg-blue-50/40"
                          : "border-slate-200 hover:border-slate-300"
                      }`}
                    >
                      <CreditCard className="w-6 h-6 text-blue-950 mb-2" />
                      <strong className="block text-slate-900">Cartão (Cielo)</strong>
                      <span className="text-[11px] text-slate-500">
                        Até {maxInstallments}x ({semJurosLimit}x sem juros)
                      </span>
                    </button>
                  )}

                  {storeSettings.deposito_ativo && (
                    <button
                      type="button"
                      onClick={() => setMetodo("DEPOSITO")}
                      className={`p-4 rounded-2xl border-2 text-left transition ${
                        metodo === "DEPOSITO"
                          ? "border-blue-950 bg-blue-50/40"
                          : "border-slate-200 hover:border-slate-300"
                      }`}
                    >
                      <Building2 className="w-6 h-6 text-amber-600 mb-2" />
                      <strong className="block text-slate-900">Depósito / TED</strong>
                      <span className="text-[11px] text-slate-500">
                        {storeSettings.deposito_banco}
                      </span>
                    </button>
                  )}

                  {storeSettings.boleto_ativo && (
                    <button
                      type="button"
                      onClick={() => setMetodo("BOLETO")}
                      className={`p-4 rounded-2xl border-2 text-left transition ${
                        metodo === "BOLETO"
                          ? "border-blue-950 bg-blue-50/40"
                          : "border-slate-200 hover:border-slate-300"
                      }`}
                    >
                      <Barcode className="w-6 h-6 text-slate-800 mb-2" />
                      <strong className="block text-slate-900">Boleto PJ</strong>
                      <span className="text-[11px] text-slate-500">
                        Vencimento em {storeSettings.boleto_prazo_dias} dias
                      </span>
                    </button>
                  )}
                </div>

                {metodo === "DEPOSITO" && (
                  <div className="bg-amber-50/70 p-4 rounded-2xl border border-amber-200 text-xs space-y-1 text-slate-800">
                    <strong className="text-amber-950 block">
                      Dados Oficiais para Depósito / Transferência Bancária:
                    </strong>
                    <p>
                      <strong>Banco:</strong> {storeSettings.deposito_banco} •{" "}
                      <strong>Agência:</strong> {storeSettings.deposito_agencia} •{" "}
                      <strong>Conta:</strong> {storeSettings.deposito_conta}
                    </p>
                    <p>
                      <strong>Favorecido:</strong> {storeSettings.deposito_titular}
                    </p>
                  </div>
                )}

                {metodo === "CARTAO" && (
                  <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                    <div className="md:col-span-2">
                      <label className="block font-bold text-slate-700 mb-1">
                        Número do Cartão *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="0000 0000 0000 0000"
                        className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl font-mono"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">
                        Nome Impresso no Cartão *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="NOME COMO NO CARTÃO"
                        className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl uppercase"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block font-bold text-slate-700 mb-1">Validade *</label>
                        <input
                          type="text"
                          required
                          placeholder="MM/AA"
                          className="w-full px-3 py-2.5 bg-white border border-slate-300 rounded-xl font-mono"
                        />
                      </div>
                      <div>
                        <label className="block font-bold text-slate-700 mb-1">CVV *</label>
                        <input
                          type="text"
                          required
                          maxLength={4}
                          placeholder="123"
                          className="w-full px-3 py-2.5 bg-white border border-slate-300 rounded-xl font-mono"
                        />
                      </div>
                    </div>
                    <div className="md:col-span-2">
                      <label className="block font-bold text-slate-700 mb-1">Parcelamento</label>
                      <select
                        value={cartaoParcelas}
                        onChange={(e) => setCartaoParcelas(Number(e.target.value) || 1)}
                        className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl font-bold"
                      >
                        {Array.from({ length: maxInstallments }, (_, idx) => idx + 1)
                          .filter(
                            (n) =>
                              n === 1 ||
                              subtotal / n >= (storeSettings.cartao_parcela_minima || 30)
                          )
                          .map((n) => {
                            const ratePct =
                              storeSettings.cartao_tabela_juros?.[n] ??
                              (n > semJurosLimit
                                ? storeSettings.cartao_taxa_juros_mensal * (n - semJurosLimit)
                                : 0);
                            const interestAmt = ratePct > 0 ? (subtotal * ratePct) / 100 : 0;
                            const tot = Math.max(
                              0,
                              subtotal - cupomDesconto + freteValor + interestAmt
                            );
                            return (
                              <option key={n} value={n}>
                                {n}x de {formatBRL(tot / n)}{" "}
                                {ratePct > 0 ? `(c/ juros ${ratePct.toFixed(2)}%)` : "(sem juros)"}
                              </option>
                            );
                          })}
                      </select>
                    </div>
                  </div>
                )}

                <div className="text-xs">
                  <label className="block font-bold text-slate-700 mb-1">
                    Observações do Pedido / Dados para Nota Fiscal (Opcional)
                  </label>
                  <textarea
                    rows={2}
                    value={observacoes}
                    onChange={(e) => setObservacoes(e.target.value)}
                    placeholder="Ex: Entregar na recepção da Engenharia Clínica / Número da Ordem de Compra..."
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>
              </section>
            </div>

            {/* Right Summary & Coupon */}
            <div className="lg:col-span-4 space-y-5 sticky top-28">
              <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-4">
                <h2 className="font-black text-blue-950 text-base border-b pb-3">
                  Resumo da Compra ({items.length} {items.length === 1 ? "item" : "itens"})
                </h2>

                <div className="max-h-56 overflow-y-auto divide-y divide-slate-100 text-xs">
                  {items.map(({ product, quantity }) => (
                    <div key={product.id} className="py-2.5 flex justify-between gap-3">
                      <span className="text-slate-700 line-clamp-2">
                        <strong>{quantity}x</strong> {product.nome}
                      </span>
                      <strong className="text-slate-900 shrink-0">
                        {formatBRL(product.preco_por * quantity)}
                      </strong>
                    </div>
                  ))}
                </div>

                {/* Coupon Field */}
                <div className="pt-2 border-t border-slate-100">
                  <label className="text-[11px] font-bold text-slate-600 flex items-center gap-1 mb-1.5">
                    <Tag className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Cupom Promocional</span>
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                      placeholder="Ex: HOSPITAL5"
                      className="flex-1 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono uppercase"
                    />
                    <button
                      type="button"
                      onClick={handleApplyCoupon}
                      className="bg-slate-800 hover:bg-blue-950 text-white text-xs font-bold px-3.5 py-2 rounded-xl"
                    >
                      Aplicar
                    </button>
                  </div>
                  {couponFeedback && (
                    <p
                      className={`text-[11px] mt-1 font-semibold ${
                        couponFeedback.ok ? "text-emerald-700" : "text-red-600"
                      }`}
                    >
                      {couponFeedback.text}
                    </p>
                  )}
                </div>

                <div className="space-y-2 pt-3 border-t border-slate-100 text-xs text-slate-600">
                  <div className="flex justify-between">
                    <span>Subtotal:</span>
                    <strong className="text-slate-900">{formatBRL(subtotal)}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span>Frete:</span>
                    <strong className="text-slate-900">
                      {selectedShipping ? selectedShipping.valor_formatado : "Informe o CEP"}
                    </strong>
                  </div>
                  {descontoMetodo > 0 && (
                    <div className="flex justify-between text-emerald-700">
                      <span>Desconto PIX:</span>
                      <strong>- {formatBRL(descontoMetodo)}</strong>
                    </div>
                  )}
                  {cupomDesconto > 0 && (
                    <div className="flex justify-between text-emerald-700">
                      <span>Cupom ({appliedCoupon?.code}):</span>
                      <strong>- {formatBRL(cupomDesconto)}</strong>
                    </div>
                  )}
                  {jurosCartao > 0 && (
                    <div className="flex justify-between text-slate-500">
                      <span>Acréscimo parcelamento:</span>
                      <strong>+ {formatBRL(jurosCartao)}</strong>
                    </div>
                  )}

                  <div className="flex justify-between pt-3 border-t border-slate-200 items-baseline">
                    <span className="font-black text-blue-950 text-sm">Total Final:</span>
                    <strong className="text-2xl font-black text-emerald-600">
                      {formatBRL(totalFinal)}
                    </strong>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full bg-red-600 hover:bg-red-700 disabled:opacity-60 text-white font-extrabold py-4 px-6 rounded-2xl text-xs uppercase tracking-wider shadow-lg transition flex items-center justify-center gap-2"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>{submitting ? "Processando Pedido..." : "Confirmar e Finalizar Pedido"}</span>
                </button>
              </div>
            </div>
          </div>
        </form>
      </main>
    </div>
  );
}
