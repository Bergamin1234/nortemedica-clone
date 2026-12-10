"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import {
  Award,
  Box,
  CheckCircle2,
  ChevronRight,
  ClipboardList,
  Flame,
  Receipt,
  ShieldCheck,
  Zap
} from "lucide-react";
import type { Product } from "@/lib/types";
import { formatBRL } from "@/lib/constants";
import { useStoreData } from "@/context/CatalogOverridesContext";
import { estimateProductDimensions } from "@/lib/shipping/calculator";
import { ProductBuyActions } from "./ProductBuyActions";
import { ProductGalleryZoom } from "./ProductGalleryZoom";
import { ProductQuestionForm } from "./ProductQuestionForm";

function extractTechnicalRows(product: Product): { label: string; value: string }[] {
  const dims = estimateProductDimensions(product);
  const fullText = `${product.descricao_longa || ""}\n${product.especificacoes || ""}`;

  let detectedVoltage = product.voltagem || "";
  if (!detectedVoltage) {
    const vMatch = fullText.match(/\b(BIVOLT(?:\s+AUTOM[ÁA]TICO)?|110\s*V|127\s*V|220\s*V|230\s*V)\b/i);
    detectedVoltage = vMatch ? vMatch[1].toUpperCase() : "Conforme especificação do fabricante";
  }

  const rows: { label: string; value: string }[] = [
    { label: "Fabricante / Marca", value: product.marca_nome || "NORTEMEDICA" },
    { label: "Código / SKU Hospitalar", value: product.sku },
    { label: "Departamento Clínico", value: product.categoria_nome },
    {
      label: "Dimensões para Transporte (A × L × C)",
      value: `${dims.altura_cm} cm × ${dims.largura_cm} cm × ${dims.comprimento_cm} cm`
    },
    { label: "Peso Técnico Estimado", value: `${dims.peso_kg} kg` },
    { label: "Tensão / Alimentação", value: detectedVoltage },
    {
      label: "Garantia & Suporte",
      value: `${product.garantia_meses || 12} meses com Engenharia Clínica Autorizada`
    }
  ];

  if (product.registro_anvisa) {
    rows.splice(3, 0, { label: "Registro ANVISA / MS", value: product.registro_anvisa });
  }

  // Parse additional colon-separated lines from especificacoes
  if (product.especificacoes) {
    const lines = product.especificacoes.split(/\r?\n/);
    for (const line of lines) {
      const idx = line.indexOf(":");
      if (idx > 2 && idx < 45) {
        const key = line.slice(0, idx).trim();
        const val = line.slice(idx + 1).trim();
        if (
          val &&
          !/c[óo]digo refer|marca\/fabricante|cnpj|distribui/i.test(key) &&
          !rows.some((r) => r.label.toLowerCase() === key.toLowerCase())
        ) {
          rows.push({ label: key, value: val });
        }
      }
    }
  }

  return rows;
}

export function ProductDetailClient({
  initialProduct,
  initialRelated
}: {
  initialProduct: Product;
  initialRelated: Product[];
}) {
  const { applyProductOverride, storeSettings } = useStoreData();
  const product = applyProductOverride(initialProduct);
  const related = initialRelated.map(applyProductOverride);

  const precoPor = product.preco_por;
  const precoDe = product.preco_de;
  const isSobConsulta = Boolean(product.sob_consulta || precoPor <= 0);
  const descontoPix = isSobConsulta
    ? 0
    : (product.desconto_pix ?? storeSettings.pix_desconto_padrao);
  const maxParcelas = Math.max(1, product.max_parcelas ?? storeSettings.cartao_max_parcelas);
  const parcelasSemJuros = Math.max(
    1,
    Math.min(maxParcelas, product.parcelas_sem_juros ?? storeSettings.cartao_parcelas_sem_juros)
  );
  const precoFinalVista = precoPor * (1 - descontoPix / 100);
  const parcelaMax =
    product.valor_parcela && product.valor_parcela > 0
      ? product.valor_parcela
      : precoPor / maxParcelas;
  const parcelaSemJuros = precoPor / parcelasSemJuros;
  const isOferta =
    !isSobConsulta && (product.oferta !== undefined ? product.oferta === 1 : precoDe > precoPor);
  const isLancamento = product.lancamento === 1;
  const isLowStock =
    storeSettings.alerta_acabando_ativo &&
    product.estoque > 0 &&
    (product.alerta_acabando ||
      product.estoque <= (product.estoque_minimo ?? storeSettings.estoque_minimo_padrao));

  const techRows = useMemo(() => extractTechnicalRows(product), [product]);
  const galleryImages =
    product.galeria_fotos && product.galeria_fotos.length > 0
      ? product.galeria_fotos
      : [product.imagem_url];

  return (
    <div className="flex-1 bg-slate-50">
      {/* Breadcrumbs */}
      <div className="bg-slate-100 border-b border-slate-200 py-3 text-xs">
        <div className="max-w-7xl mx-auto px-4 flex items-center space-x-2 text-slate-500 overflow-x-auto whitespace-nowrap">
          <Link href="/" className="hover:text-blue-950 font-medium">
            Catálogo
          </Link>
          <ChevronRight className="w-3 h-3 text-slate-400 shrink-0" aria-hidden="true" />
          <Link
            href={`/?categoria=${product.categoria_slug}`}
            className="hover:text-blue-950 font-medium"
          >
            {product.categoria_nome}
          </Link>
          <ChevronRight className="w-3 h-3 text-slate-400 shrink-0" aria-hidden="true" />
          <span className="text-slate-800 font-bold truncate max-w-xs md:max-w-md">
            {product.nome}
          </span>
        </div>
      </div>

      <main className="max-w-7xl mx-auto px-4 py-8">
        {/* Main Product Panel */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 md:p-9 shadow-xs grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
          {/* Left: Gallery with Zoom */}
          <div className="lg:col-span-6 flex flex-col justify-between">
            <ProductGalleryZoom
              images={galleryImages}
              productName={product.nome}
              isLancamento={isLancamento}
              isOferta={isOferta}
              isSobConsulta={isSobConsulta}
              isLowStock={isLowStock}
              descontoPix={descontoPix}
            />

            <div className="mt-4 pt-4 border-t border-slate-100 grid grid-cols-3 gap-2 text-[11px] text-slate-600 text-center">
              <div className="bg-slate-50 p-2.5 rounded-xl flex flex-col items-center gap-1">
                <Award className="w-4 h-4 text-blue-900" />
                <span className="font-bold">Padrão ANVISA</span>
              </div>
              <div className="bg-slate-50 p-2.5 rounded-xl flex flex-col items-center gap-1">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span className="font-bold">Garantia Oficial</span>
              </div>
              <div className="bg-slate-50 p-2.5 rounded-xl flex flex-col items-center gap-1">
                <Receipt className="w-4 h-4 text-amber-500" />
                <span className="font-bold">NF-e p/ CPF e CNPJ</span>
              </div>
            </div>
          </div>

          {/* Right: Info, Pricing & Immediate National Shipping */}
          <div className="lg:col-span-6 flex flex-col justify-between space-y-5">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2.5 text-xs">
                <Link
                  href={`/?marca=${product.marca_slug}`}
                  className="bg-blue-950 hover:bg-blue-900 text-white font-extrabold px-3 py-1 rounded-lg uppercase tracking-wider text-[11px]"
                >
                  {product.marca_nome || "NORTEMEDICA"}
                </Link>
                <span className="text-slate-400 font-mono">SKU: {product.sku}</span>

                {isLowStock ? (
                  <span className="text-amber-800 bg-amber-50 border border-amber-200 font-extrabold px-2.5 py-0.5 rounded-full text-[11px] flex items-center gap-1">
                    <Flame className="w-3.5 h-3.5 text-amber-600" />
                    Últimas {product.estoque} unidades!
                  </span>
                ) : product.estoque > 0 ? (
                  <span className="text-emerald-700 bg-emerald-50 font-bold px-2.5 py-0.5 rounded-full text-[11px] flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Pronta Entrega ({product.estoque} un.)
                  </span>
                ) : (
                  <span className="text-slate-600 bg-slate-100 font-bold px-2.5 py-0.5 rounded-full text-[11px]">
                    Sob Encomenda
                  </span>
                )}
              </div>

              <h1 className="text-xl sm:text-2xl md:text-3xl font-black text-blue-950 leading-tight">
                {product.nome}
              </h1>

              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                {product.descricao_curta}
              </p>
            </div>

            {/* Pricing Box */}
            <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 space-y-2">
              {isSobConsulta ? (
                <>
                  <span className="text-2xl sm:text-3xl font-black text-blue-950 block">
                    Preço sob consulta
                  </span>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Equipamento com condições especiais para hospitais, clínicas, laboratórios e
                    órgãos públicos. Solicite cotação imediata no WhatsApp ou simule o prazo
                    logístico abaixo.
                  </p>
                </>
              ) : (
                <>
                  {isOferta && precoDe > precoPor && (
                    <span className="text-xs text-slate-400 line-through block">
                      De {formatBRL(precoDe)}
                    </span>
                  )}

                  <div className="flex flex-wrap items-baseline gap-2">
                    <span className="text-3xl sm:text-4xl font-black text-emerald-600">
                      {formatBRL(precoFinalVista)}
                    </span>
                    <span className="text-xs font-bold text-emerald-800 uppercase bg-emerald-100 px-2.5 py-0.5 rounded-md">
                      {descontoPix > 0 ? `à vista no Pix (${descontoPix}% OFF)` : "à vista"}
                    </span>
                  </div>

                  {maxParcelas > 1 && (
                    <div className="text-xs text-slate-600">
                      {descontoPix > 0 ? (
                        <>
                          ou <strong>{formatBRL(precoPor)}</strong> no cartão em até{" "}
                        </>
                      ) : (
                        <>ou em até </>
                      )}
                      <strong>
                        {maxParcelas}x de {formatBRL(parcelaMax)}
                      </strong>{" "}
                      {product.com_juros
                        ? "com juros"
                        : parcelasSemJuros > 1
                          ? `(até ${parcelasSemJuros}x sem juros de ${formatBRL(parcelaSemJuros)})`
                          : ""}
                    </div>
                  )}
                </>
              )}
            </div>

            <ProductBuyActions product={product} />
          </div>
        </div>

        {/* Structured Medical Technical Datasheet & Full Description */}
        <section className="mt-10 bg-white rounded-3xl border border-slate-200 p-6 md:p-9 shadow-xs space-y-8">
          <div className="border-b border-slate-200 pb-4 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg md:text-xl font-black text-blue-950 flex items-center gap-2.5">
              <ClipboardList className="w-5 h-5 text-emerald-600" aria-hidden="true" />
              <span>Ficha Técnica Estruturada &amp; Descrição Clínica</span>
            </h2>
            <span className="text-xs text-slate-400 font-mono">SKU: {product.sku}</span>
          </div>

          {/* Structured Key-Value Clinical Table */}
          <div>
            <h3 className="text-xs font-extrabold text-blue-950 uppercase tracking-wider mb-3 flex items-center gap-1.5">
              <Box className="w-4 h-4 text-blue-900" />
              <span>Parâmetros Técnicos e Logísticos</span>
            </h3>
            <div className="border border-slate-200 rounded-2xl overflow-hidden">
              <table className="w-full text-xs">
                <tbody className="divide-y divide-slate-200">
                  {techRows.map((row, idx) => (
                    <tr key={idx} className={idx % 2 === 0 ? "bg-slate-50/70" : "bg-white"}>
                      <th className="py-3 px-4 text-left font-bold text-slate-700 w-1/3 border-r border-slate-200">
                        {row.label}
                      </th>
                      <td className="py-3 px-4 text-slate-800 font-medium">{row.value}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Detailed Description */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 text-sm text-slate-700 leading-relaxed">
            <div className="lg:col-span-8 space-y-3">
              <h3 className="font-extrabold text-slate-900 text-base">
                Descrição Detalhada do Equipamento / Item
              </h3>
              <p className="whitespace-pre-line text-xs sm:text-sm leading-relaxed">
                {product.descricao_longa}
              </p>
            </div>

            <div className="lg:col-span-4 bg-blue-50/60 border border-blue-100 rounded-2xl p-5 text-xs space-y-3 self-start">
              <div className="flex items-center gap-2 font-extrabold text-blue-950 text-sm">
                <Zap className="w-4 h-4 text-emerald-600" />
                <span>Diferenciais Norte Médica</span>
              </div>
              <ul className="space-y-2 text-slate-700">
                <li>• Equipamentos novos, originais e lacrados com Nota Fiscal Eletrônica.</li>
                <li>• Suporte pós-venda por equipe própria de Engenharia Clínica.</li>
                <li>• Embalagem reforçada e seguro integral no transporte para todo o Brasil.</li>
              </ul>
            </div>
          </div>
        </section>

        {/* Product Questions & Answers (Connected to Admin Timeline) */}
        <ProductQuestionForm product={product} />

        {/* Related Medical Equipment */}
        {related.length > 0 && (
          <section className="mt-12">
            <h2 className="text-lg md:text-xl font-black text-blue-950 mb-5">
              Itens Médicos Relacionados
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
              {related.map((rel) => {
                const relSobConsulta = Boolean(rel.sob_consulta || rel.preco_por <= 0);
                const relDescontoPix = relSobConsulta
                  ? 0
                  : (rel.desconto_pix ?? storeSettings.pix_desconto_padrao);
                const relPixPrice = rel.preco_por * (1 - relDescontoPix / 100);
                return (
                  <Link
                    key={rel.id}
                    href={`/produto/${rel.slug}`}
                    className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs hover:shadow-md hover:border-blue-900/40 transition flex flex-col justify-between group"
                  >
                    <div className="h-40 bg-white rounded-xl p-3 flex items-center justify-center mb-3 border border-slate-100">
                      <img
                        src={rel.imagem_url}
                        alt={rel.nome}
                        loading="lazy"
                        className="max-h-full max-w-full object-contain group-hover:scale-105 transition"
                      />
                    </div>
                    <div>
                      <span className="text-[10px] font-extrabold text-blue-900 uppercase block">
                        {rel.marca_nome}
                      </span>
                      <h3 className="text-xs font-bold text-slate-800 line-clamp-2 mt-0.5">
                        {rel.nome}
                      </h3>
                      <div className="text-sm font-black text-emerald-600 mt-2">
                        {relSobConsulta ? (
                          <span className="text-blue-950 text-xs">Preço sob consulta</span>
                        ) : (
                          <>
                            {formatBRL(relPixPrice)}{" "}
                            <span className="text-[10px] font-normal text-slate-500">
                              {relDescontoPix > 0 ? "no Pix" : "à vista"}
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
