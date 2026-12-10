"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Box,
  ExternalLink,
  Flame,
  Globe,
  Image as ImageIcon,
  MessageCircle,
  Pencil,
  Percent,
  Plus,
  Save,
  Sparkles,
  Tag,
  Trash2,
  Upload,
  X
} from "lucide-react";
import { getAllBrands, getAllCategories } from "@/lib/catalog";
import { formatBRL } from "@/lib/constants";
import { slugifyText, useStoreData } from "@/context/CatalogOverridesContext";
import { estimateProductDimensions } from "@/lib/shipping/calculator";
import type { Product } from "@/lib/types";

interface AdminProductModalProps {
  mode: "create" | "edit";
  product?: Product | null;
  onClose: () => void;
  onSaved: (msg: string) => void;
}

export function AdminProductModal({
  mode,
  product,
  onClose,
  onSaved
}: AdminProductModalProps) {
  const { createCustomProduct, saveProductOverride, storeSettings } = useStoreData();
  const allCategories = getAllCategories();
  const allBrands = getAllBrands();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const dims = estimateProductDimensions(product || {});

  const [nome, setNome] = useState(product?.nome || "");
  const [sku, setSku] = useState(product?.sku || `NM-${Math.floor(100000 + Math.random() * 900000)}`);
  const [marcaNome, setMarcaNome] = useState(product?.marca_nome || "NORTEMEDICA");
  const [categoriaNome, setCategoriaNome] = useState(
    product?.categoria_nome || allCategories[0]?.nome || "Equipamentos & Suprimentos Hospitalares"
  );
  const [subcategoria, setSubcategoria] = useState(product?.subcategoria || "");

  const [sobConsulta, setSobConsulta] = useState(
    mode === "edit" ? Boolean(product?.sob_consulta || (product?.preco_por ?? 0) <= 0) : false
  );
  const [precoDe, setPrecoDe] = useState(product?.preco_de ?? 0);
  const [precoPor, setPrecoPor] = useState(product?.preco_por ?? 450);
  const [descontoPix, setDescontoPix] = useState(
    product?.desconto_pix ?? storeSettings.pix_desconto_padrao
  );
  const [maxParcelas, setMaxParcelas] = useState(
    product?.max_parcelas ?? storeSettings.cartao_max_parcelas
  );
  const [parcelasSemJuros, setParcelasSemJuros] = useState(
    product?.parcelas_sem_juros ?? storeSettings.cartao_parcelas_sem_juros
  );
  const [lancamento, setLancamento] = useState(product?.lancamento ?? 1);
  const [oferta, setOferta] = useState(
    product?.oferta ?? ((product?.preco_de ?? 0) > (product?.preco_por ?? 0) ? 1 : 0)
  );
  const [ativo, setAtivo] = useState(product?.ativo ?? 1);

  const [estoque, setEstoque] = useState(product?.estoque ?? 10);
  const [estoqueMinimo, setEstoqueMinimo] = useState(
    product?.estoque_minimo ?? storeSettings.estoque_minimo_padrao
  );
  const [alertaAcabando, setAlertaAcabando] = useState(
    product?.alerta_acabando ?? (product ? product.estoque <= (product.estoque_minimo ?? 5) : false)
  );
  const [gtinEan, setGtinEan] = useState(product?.gtin_ean || "");
  const [freteGratisItem, setFreteGratisItem] = useState(Boolean(product?.frete_gratis_item));
  const [valorAdicionalFrete, setValorAdicionalFrete] = useState(product?.valor_adicional_frete ?? 0);
  const [dispSemEstoque, setDispSemEstoque] = useState(Boolean(product?.disponibilizar_sem_estoque));

  // Gallery of multiple photos with ordering
  const initialGallery =
    product?.galeria_fotos && product.galeria_fotos.length > 0
      ? product.galeria_fotos
      : product?.imagem_url
        ? [product.imagem_url]
        : [];
  const [gallery, setGallery] = useState<string[]>(initialGallery);
  const [newImageUrl, setNewImageUrl] = useState("");

  // Descriptions & Medical Specs
  const [descricaoCurta, setDescricaoCurta] = useState(product?.descricao_curta || "");
  const [descricaoLonga, setDescricaoLonga] = useState(product?.descricao_longa || "");
  const [especificacoes, setEspecificacoes] = useState(product?.especificacoes || "");
  const [voltagem, setVoltagem] = useState(product?.voltagem || "Bivolt Automático");
  const [registroAnvisa, setRegistroAnvisa] = useState(product?.registro_anvisa || "");
  const [garantiaMeses, setGarantiaMeses] = useState(product?.garantia_meses ?? 12);

  // Real Weight & Dimensions for Freight Cubage
  const [pesoKg, setPesoKg] = useState(dims.peso_kg);
  const [alturaCm, setAlturaCm] = useState(dims.altura_cm);
  const [larguraCm, setLarguraCm] = useState(dims.largura_cm);
  const [comprimentoCm, setComprimentoCm] = useState(dims.comprimento_cm);

  // SEO Fields
  const [seoTitulo, setSeoTitulo] = useState(product?.seo_titulo || product?.nome || "");
  const [seoDescricao, setSeoDescricao] = useState(
    product?.seo_descricao || product?.descricao_curta || ""
  );
  const [slugUrl, setSlugUrl] = useState(product?.slug || "");

  const pesoCubado = Number(((comprimentoCm * larguraCm * alturaCm) / 6000).toFixed(2));
  const precoPixPreview = sobConsulta ? 0 : precoPor * (1 - descontoPix / 100);

  function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    Array.from(files).forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        const img = new window.Image();
        img.onload = () => {
          const canvas = document.createElement("canvas");
          const maxDim = 800;
          let w = img.width;
          let h = img.height;
          if (w > maxDim || h > maxDim) {
            if (w > h) {
              h = Math.round((h * maxDim) / w);
              w = maxDim;
            } else {
              w = Math.round((w * maxDim) / h);
              h = maxDim;
            }
          }
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext("2d");
          if (ctx) {
            ctx.fillStyle = "#ffffff";
            ctx.fillRect(0, 0, w, h);
            ctx.drawImage(img, 0, 0, w, h);
            const dataUrl = canvas.toDataURL("image/jpeg", 0.86);
            setGallery((prev) => [...prev, dataUrl]);
          }
        };
        if (typeof reader.result === "string") {
          img.src = reader.result;
        }
      };
      reader.readAsDataURL(file);
    });
    e.target.value = "";
  }

  function addUrlToGallery() {
    const trimmed = newImageUrl.trim();
    if (!trimmed) return;
    setGallery((prev) => [...prev, trimmed]);
    setNewImageUrl("");
  }

  function movePhoto(idx: number, dir: -1 | 1) {
    setGallery((prev) => {
      const target = idx + dir;
      if (target < 0 || target >= prev.length) return prev;
      const copy = [...prev];
      const [item] = copy.splice(idx, 1);
      copy.splice(target, 0, item);
      return copy;
    });
  }

  function removePhoto(idx: number) {
    setGallery((prev) => prev.filter((_, i) => i !== idx));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const cleanNome = nome.trim();
    if (!cleanNome) return;

    const finalGallery = gallery.length > 0 ? gallery : ["/images/icon.png"];
    const coverImg = finalGallery[0];
    const cleanSlug = slugUrl.trim() ? slugifyText(slugUrl) : slugifyText(cleanNome);
    const finalOferta = !sobConsulta && (oferta === 1 || precoDe > precoPor) ? 1 : 0;
    const finalPrecoDe =
      !sobConsulta && finalOferta === 1 && precoDe <= precoPor
        ? Number((precoPor * 1.15).toFixed(2))
        : sobConsulta
          ? 0
          : precoDe;

    if (mode === "create") {
      const created = createCustomProduct({
        nome: cleanNome,
        slug: cleanSlug,
        sku: sku.trim(),
        marca_nome: marcaNome.trim().toUpperCase(),
        categoria_nome: categoriaNome,
        subcategoria: subcategoria.trim(),
        sob_consulta: sobConsulta,
        preco_por: sobConsulta ? 0 : precoPor,
        preco_de: finalPrecoDe,
        desconto_pix: sobConsulta ? 0 : descontoPix,
        max_parcelas: maxParcelas,
        parcelas_sem_juros: Math.min(maxParcelas, parcelasSemJuros),
        lancamento,
        oferta: finalOferta,
        ativo,
        estoque,
        estoque_minimo: estoqueMinimo,
        disponibilizar_sem_estoque: dispSemEstoque,
        alerta_acabando: alertaAcabando,
        gtin_ean: gtinEan.trim(),
        frete_gratis_item: freteGratisItem,
        valor_adicional_frete: valorAdicionalFrete,
        imagem_url: coverImg,
        galeria_fotos: finalGallery,
        descricao_curta: descricaoCurta.trim() || cleanNome,
        descricao_longa: descricaoLonga.trim() || cleanNome,
        especificacoes: especificacoes.trim(),
        voltagem: voltagem.trim(),
        registro_anvisa: registroAnvisa.trim(),
        garantia_meses: garantiaMeses,
        peso_kg: pesoKg,
        altura_cm: alturaCm,
        largura_cm: larguraCm,
        comprimento_cm: comprimentoCm,
        seo_titulo: seoTitulo.trim() || cleanNome,
        seo_descricao: seoDescricao.trim() || descricaoCurta.trim() || cleanNome
      });
      onSaved(`Novo equipamento "${created.nome}" cadastrado com sucesso!`);
      onClose();
      return;
    }

    if (product) {
      saveProductOverride(product.id, {
        nome: cleanNome,
        slug: cleanSlug,
        sku: sku.trim(),
        marca_nome: marcaNome.trim().toUpperCase(),
        categoria_nome: categoriaNome,
        categoria_slug: slugifyText(categoriaNome),
        subcategoria: subcategoria.trim(),
        sob_consulta: sobConsulta,
        preco_por: sobConsulta ? 0 : precoPor,
        preco_de: finalPrecoDe,
        desconto_pix: sobConsulta ? 0 : descontoPix,
        max_parcelas: maxParcelas,
        parcelas_sem_juros: Math.min(maxParcelas, parcelasSemJuros),
        lancamento,
        oferta: finalOferta,
        ativo,
        estoque,
        estoque_minimo: estoqueMinimo,
        disponibilizar_sem_estoque: dispSemEstoque,
        alerta_acabando: alertaAcabando,
        gtin_ean: gtinEan.trim(),
        frete_gratis_item: freteGratisItem,
        valor_adicional_frete: valorAdicionalFrete,
        imagem_url: coverImg,
        galeria_fotos: finalGallery,
        descricao_curta: descricaoCurta.trim(),
        descricao_longa: descricaoLonga.trim(),
        especificacoes: especificacoes.trim(),
        voltagem: voltagem.trim(),
        registro_anvisa: registroAnvisa.trim(),
        garantia_meses: garantiaMeses,
        peso_kg: pesoKg,
        altura_cm: alturaCm,
        largura_cm: larguraCm,
        comprimento_cm: comprimentoCm,
        seo_titulo: seoTitulo.trim() || cleanNome,
        seo_descricao: seoDescricao.trim() || descricaoCurta.trim()
      });
      onSaved(`Produto "${cleanNome}" atualizado com sucesso!`);
      onClose();
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label={mode === "create" ? "Novo Produto" : "Editar Produto"}
    >
      <div className="bg-white w-full max-w-6xl rounded-3xl shadow-2xl border border-slate-200 overflow-hidden my-auto max-h-[94vh] flex flex-col">
        {/* Header */}
        <div className="bg-blue-950 text-white px-6 py-4 flex items-center justify-between border-b border-blue-900 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-500 text-blue-950 flex items-center justify-center font-black">
              {mode === "create" ? <Plus className="w-5 h-5" /> : <Pencil className="w-4 h-4" />}
            </div>
            <div>
              <h2 className="font-black text-sm sm:text-base">
                {mode === "create"
                  ? "Cadastrar Novo Equipamento / Item Médico"
                  : `Editar Produto • SKU ${sku}`}
              </h2>
              <p className="text-[11px] text-slate-300">
                Identificação, fotos múltiplas, preços, estoque mínimo (&ldquo;Está Acabando&rdquo;),
                cubagem de frete e SEO
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {mode === "edit" && product && (
              <Link
                href={`/produto/${product.slug}`}
                target="_blank"
                className="hidden sm:inline-flex items-center gap-1 text-xs bg-white/10 hover:bg-white/20 px-3 py-1.5 rounded-xl font-bold"
              >
                <span>Ver na Loja</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </Link>
            )}
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-white/10 hover:bg-red-600 flex items-center justify-center transition"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Form Body */}
        <form
          onSubmit={handleSubmit}
          className="flex-1 overflow-y-auto p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 text-xs"
        >
          {/* Left Column: Badges, Gallery & Dimensions/Cubage */}
          <div className="lg:col-span-5 space-y-5">
            {/* Status & Badges */}
            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-black text-blue-950 uppercase tracking-wider text-[11px]">
                  Status &amp; Selos de Conversão
                </span>
                <button
                  type="button"
                  onClick={() => setAtivo((v) => (v === 1 ? 0 : 1))}
                  className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase ${
                    ativo === 1
                      ? "bg-emerald-100 text-emerald-800"
                      : "bg-red-100 text-red-700"
                  }`}
                >
                  {ativo === 1 ? "● Ativo na Vitrine" : "○ Oculto / Inativo"}
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setAlertaAcabando((v) => !v)}
                  className={`col-span-2 p-2.5 rounded-xl border-2 font-black flex items-center justify-between transition ${
                    alertaAcabando
                      ? "bg-gradient-to-r from-amber-500 to-orange-600 text-white border-amber-500 shadow"
                      : "bg-white text-slate-600 border-slate-200"
                  }`}
                >
                  <span className="flex items-center gap-1.5">
                    <Flame className="w-4 h-4" />
                    <span>SELO &ldquo;ESTÁ ACABANDO!&rdquo;</span>
                  </span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-black/20">
                    {alertaAcabando ? "ATIVADO" : "AUTOMÁTICO POR ESTOQUE"}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setLancamento((v) => (v === 1 ? 0 : 1))}
                  className={`p-2 rounded-xl border-2 font-black flex items-center justify-between ${
                    lancamento === 1
                      ? "bg-blue-950 text-white border-blue-950"
                      : "bg-white text-slate-500 border-slate-200"
                  }`}
                >
                  <span className="flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5" /> LANÇAMENTO
                  </span>
                  <span>{lancamento === 1 ? "SIM" : "NÃO"}</span>
                </button>

                <button
                  type="button"
                  disabled={sobConsulta}
                  onClick={() => setOferta((v) => (v === 1 ? 0 : 1))}
                  className={`p-2 rounded-xl border-2 font-black flex items-center justify-between disabled:opacity-40 ${
                    !sobConsulta && oferta === 1
                      ? "bg-red-600 text-white border-red-600"
                      : "bg-white text-slate-500 border-slate-200"
                  }`}
                >
                  <span className="flex items-center gap-1">
                    <Tag className="w-3.5 h-3.5" /> OFERTA
                  </span>
                  <span>{!sobConsulta && oferta === 1 ? "SIM" : "NÃO"}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setSobConsulta((v) => !v)}
                  className={`col-span-2 p-2 rounded-xl border-2 font-black flex items-center justify-between ${
                    sobConsulta
                      ? "bg-slate-800 text-white border-slate-800"
                      : "bg-white text-slate-600 border-slate-200"
                  }`}
                >
                  <span className="flex items-center gap-1.5">
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>MODO SOB CONSULTA (Cotação WhatsApp)</span>
                  </span>
                  <span>{sobConsulta ? "SIM" : "NÃO"}</span>
                </button>
              </div>
            </div>

            {/* Multiple Photos Upload & Ordering */}
            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-3">
              <div className="flex items-center justify-between">
                <label className="font-black text-blue-950 uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                  <ImageIcon className="w-4 h-4 text-blue-900" />
                  <span>Galeria de Fotos ({gallery.length})</span>
                </label>
                <span className="text-[10px] text-slate-400">1ª foto = Capa</span>
              </div>

              {gallery.length > 0 ? (
                <div className="grid grid-cols-3 gap-2">
                  {gallery.map((url, idx) => (
                    <div
                      key={`${url.slice(0, 24)}-${idx}`}
                      className={`relative bg-white rounded-xl border-2 p-2 flex flex-col items-center justify-between h-28 ${
                        idx === 0 ? "border-emerald-500" : "border-slate-200"
                      }`}
                    >
                      {idx === 0 && (
                        <span className="absolute top-1 left-1 bg-emerald-600 text-white text-[9px] font-black px-1.5 rounded">
                          CAPA
                        </span>
                      )}
                      <img
                        src={url}
                        alt={`Foto ${idx + 1}`}
                        className="h-16 w-full object-contain"
                      />
                      <div className="flex items-center justify-between w-full pt-1 border-t border-slate-100">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => movePhoto(idx, -1)}
                          className="p-1 text-slate-500 hover:text-blue-950 disabled:opacity-30"
                          title="Mover para esquerda"
                        >
                          <ArrowLeft className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => removePhoto(idx)}
                          className="p-1 text-red-500 hover:text-red-700"
                          title="Remover foto"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === gallery.length - 1}
                          onClick={() => movePhoto(idx, 1)}
                          className="p-1 text-slate-500 hover:text-blue-950 disabled:opacity-30"
                          title="Mover para direita"
                        >
                          <ArrowRight className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-6 bg-white rounded-xl border border-dashed border-slate-300 text-center text-slate-400">
                  Nenhuma foto adicionada ainda.
                </div>
              )}

              <div className="flex gap-2">
                <input
                  type="text"
                  value={newImageUrl}
                  onChange={(e) => setNewImageUrl(e.target.value)}
                  placeholder="Colar URL de imagem (https://...)"
                  className="flex-1 px-3 py-2 bg-white border border-slate-300 rounded-xl font-mono text-[11px]"
                />
                <button
                  type="button"
                  onClick={addUrlToGallery}
                  className="bg-blue-950 text-white font-bold px-3 py-2 rounded-xl"
                >
                  Adicionar
                </button>
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                multiple
                onChange={handleFileUpload}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full bg-white hover:bg-blue-50 text-blue-950 border border-blue-300 font-bold py-2.5 px-3 rounded-xl flex items-center justify-center gap-2 transition"
              >
                <Upload className="w-4 h-4 text-blue-900" />
                <span>Enviar Foto(s) do Computador</span>
              </button>
            </div>

            {/* Weight & Real Dimensions for Exact Freight Calculation */}
            <div className="bg-blue-50/60 p-4 rounded-2xl border border-blue-200 space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-black text-blue-950 uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                  <Box className="w-4 h-4 text-blue-900" />
                  <span>Peso e Dimensões p/ Cálculo de Frete</span>
                </span>
                <span className="text-[10px] font-bold text-blue-900">
                  Cubado: {pesoCubado} kg
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Peso Real (kg) *</label>
                  <input
                    type="number"
                    step="0.05"
                    min={0.05}
                    value={pesoKg}
                    onChange={(e) => setPesoKg(parseFloat(e.target.value) || 0.5)}
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl font-bold"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Altura (cm) *</label>
                  <input
                    type="number"
                    min={2}
                    value={alturaCm}
                    onChange={(e) => setAlturaCm(parseFloat(e.target.value) || 10)}
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl font-bold"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Largura (cm) *</label>
                  <input
                    type="number"
                    min={11}
                    value={larguraCm}
                    onChange={(e) => setLarguraCm(parseFloat(e.target.value) || 15)}
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl font-bold"
                  />
                </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Comprimento (cm) *</label>
                    <input
                      type="number"
                      min={16}
                      value={comprimentoCm}
                      onChange={(e) => setComprimentoCm(parseFloat(e.target.value) || 20)}
                      className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl font-bold"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Valor Somado ao Frete (R$)</label>
                    <input
                      type="number"
                      step="0.5"
                      min={0}
                      value={valorAdicionalFrete}
                      onChange={(e) => setValorAdicionalFrete(parseFloat(e.target.value) || 0)}
                      className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">GTIN / EAN</label>
                    <input
                      type="text"
                      value={gtinEan}
                      onChange={(e) => setGtinEan(e.target.value)}
                      placeholder="Código de barras"
                      className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl font-mono"
                    />
                  </div>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-blue-200/70">
                  <label className="flex items-center gap-1.5 font-bold text-blue-950 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={freteGratisItem}
                      onChange={(e) => setFreteGratisItem(e.target.checked)}
                    />
                    <span>Frete Grátis neste item</span>
                  </label>
                  <label className="flex items-center gap-1.5 font-bold text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={dispSemEstoque}
                      onChange={(e) => setDispSemEstoque(e.target.checked)}
                    />
                    <span>Disponibilizar mesmo sem estoque</span>
                  </label>
                </div>
            </div>
          </div>

          {/* Right Column: Info, Stock, Pricing, Technical Specs & SEO */}
          <div className="lg:col-span-7 space-y-5">
            {/* 1. Identification */}
            <div className="bg-slate-50 p-4 sm:p-5 rounded-2xl border border-slate-200 space-y-3">
              <h3 className="font-black text-blue-950 uppercase tracking-wider text-[11px] border-b border-slate-200 pb-2">
                1. Identificação, Marca e Categoria
              </h3>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Nome Completo do Equipamento / Item *
                </label>
                <input
                  type="text"
                  required
                  value={nome}
                  onChange={(e) => {
                    setNome(e.target.value);
                    if (mode === "create" && !slugUrl) {
                      setSeoTitulo(e.target.value);
                    }
                  }}
                  className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl font-bold text-slate-900"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">SKU / Código *</label>
                  <input
                    type="text"
                    required
                    value={sku}
                    onChange={(e) => setSku(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl font-mono font-bold"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Marca / Fabricante *</label>
                  <input
                    type="text"
                    list="nm-brands-datalist"
                    required
                    value={marcaNome}
                    onChange={(e) => setMarcaNome(e.target.value.toUpperCase())}
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl font-extrabold uppercase text-blue-950"
                  />
                  <datalist id="nm-brands-datalist">
                    {allBrands.map((b) => (
                      <option key={b.id} value={b.nome} />
                    ))}
                  </datalist>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Categoria Médica *</label>
                  <select
                    value={categoriaNome}
                    onChange={(e) => setCategoriaNome(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl font-semibold"
                  >
                    {allCategories.map((c) => (
                      <option key={c.id} value={c.nome}>
                        {c.nome}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Subcategoria (Opcional)
                  </label>
                  <input
                    type="text"
                    value={subcategoria}
                    onChange={(e) => setSubcategoria(e.target.value)}
                    placeholder="Ex: Peças p/ Autoclave, Neonatal..."
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl"
                  />
                </div>
              </div>
            </div>

            {/* 2. Pricing & Stock */}
            <div className="bg-emerald-50/60 p-4 sm:p-5 rounded-2xl border border-emerald-200 space-y-3">
              <div className="flex items-center justify-between border-b border-emerald-200 pb-2">
                <h3 className="font-black text-emerald-950 uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                  <Percent className="w-3.5 h-3.5 text-emerald-700" />
                  <span>2. Preços, Parcelamento e Controle de Estoque</span>
                </h3>
                <span className="font-black text-emerald-700">
                  {sobConsulta ? "Sob Consulta" : `Pix: ${formatBRL(precoPixPreview)}`}
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Preço Promocional / Venda (R$)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min={0}
                    disabled={sobConsulta}
                    value={precoPor}
                    onChange={(e) => setPrecoPor(parseFloat(e.target.value) || 0)}
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl font-black disabled:opacity-50"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Preço Normal / &ldquo;De&rdquo; (R$)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min={0}
                    disabled={sobConsulta}
                    value={precoDe}
                    onChange={(e) => setPrecoDe(parseFloat(e.target.value) || 0)}
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl font-semibold disabled:opacity-50"
                  />
                </div>

                <div>
                  <label className="block font-bold text-emerald-900 mb-1">Desconto Pix (%)</label>
                  <input
                    type="number"
                    min={0}
                    max={90}
                    disabled={sobConsulta}
                    value={descontoPix}
                    onChange={(e) => setDescontoPix(parseFloat(e.target.value) || 0)}
                    className="w-full px-3 py-2 bg-white border border-emerald-400 rounded-xl font-black text-emerald-700 disabled:opacity-50"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Estoque Atual (un.)</label>
                  <input
                    type="number"
                    min={0}
                    value={estoque}
                    onChange={(e) => setEstoque(parseInt(e.target.value) || 0)}
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl font-black"
                  />
                </div>

                <div>
                  <label className="block font-bold text-amber-900 mb-1">
                    Estoque Mínimo (Alerta)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={estoqueMinimo}
                    onChange={(e) => setEstoqueMinimo(parseInt(e.target.value) || 0)}
                    className="w-full px-3 py-2 bg-white border border-amber-300 rounded-xl font-bold text-amber-800"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Parcelas Máx. / S/J</label>
                  <div className="flex gap-1.5">
                    <input
                      type="number"
                      min={1}
                      max={24}
                      disabled={sobConsulta}
                      value={maxParcelas}
                      onChange={(e) => setMaxParcelas(parseInt(e.target.value) || 12)}
                      title="Máximo de parcelas"
                      className="w-1/2 px-2 py-2 bg-white border border-slate-300 rounded-xl font-bold text-center"
                    />
                    <input
                      type="number"
                      min={1}
                      max={maxParcelas}
                      disabled={sobConsulta}
                      value={parcelasSemJuros}
                      onChange={(e) => setParcelasSemJuros(parseInt(e.target.value) || 1)}
                      title="Parcelas sem juros"
                      className="w-1/2 px-2 py-2 bg-white border border-slate-300 rounded-xl font-bold text-center"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* 3. Rich Description & Medical Technical Specs */}
            <div className="bg-slate-50 p-4 sm:p-5 rounded-2xl border border-slate-200 space-y-3">
              <h3 className="font-black text-blue-950 uppercase tracking-wider text-[11px] border-b border-slate-200 pb-2">
                3. Descrição &amp; Ficha Técnica Médica
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Voltagem / Tensão</label>
                  <input
                    type="text"
                    value={voltagem}
                    onChange={(e) => setVoltagem(e.target.value)}
                    placeholder="Ex: Bivolt, 220V, N/A"
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Registro ANVISA</label>
                  <input
                    type="text"
                    value={registroAnvisa}
                    onChange={(e) => setRegistroAnvisa(e.target.value)}
                    placeholder="Ex: 80123450001 / Isento"
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl font-mono"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Garantia (Meses)</label>
                  <input
                    type="number"
                    min={1}
                    value={garantiaMeses}
                    onChange={(e) => setGarantiaMeses(parseInt(e.target.value) || 12)}
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl font-bold"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Resumo / Descrição Curta</label>
                <textarea
                  rows={2}
                  value={descricaoCurta}
                  onChange={(e) => setDescricaoCurta(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Descrição Completa do Produto
                </label>
                <textarea
                  rows={3}
                  value={descricaoLonga}
                  onChange={(e) => setDescricaoLonga(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Parâmetros da Ficha Técnica (use &ldquo;Chave: Valor&rdquo; por linha)
                </label>
                <textarea
                  rows={3}
                  value={especificacoes}
                  onChange={(e) => setEspecificacoes(e.target.value)}
                  placeholder={"Material: Aço Inox Cirúrgico\nCapacidade: 5 Litros\nAplicação: UTI e Centro Cirúrgico"}
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl font-mono text-[11px]"
                />
              </div>
            </div>

            {/* 4. SEO Technical Fields */}
            <div className="bg-slate-50 p-4 sm:p-5 rounded-2xl border border-slate-200 space-y-3">
              <h3 className="font-black text-blue-950 uppercase tracking-wider text-[11px] border-b border-slate-200 pb-2 flex items-center gap-1.5">
                <Globe className="w-3.5 h-3.5 text-emerald-600" />
                <span>4. Otimização para Buscadores (SEO Nacional)</span>
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Título SEO (Meta Title)</label>
                  <input
                    type="text"
                    value={seoTitulo}
                    onChange={(e) => setSeoTitulo(e.target.value)}
                    placeholder="Título exibido no Google"
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">URL Amigável (Slug)</label>
                  <input
                    type="text"
                    value={slugUrl}
                    onChange={(e) => setSlugUrl(e.target.value)}
                    placeholder={slugifyText(nome || "equipamento-medico")}
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl font-mono text-[11px]"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Meta Descrição SEO</label>
                <textarea
                  rows={2}
                  value={seoDescricao}
                  onChange={(e) => setSeoDescricao(e.target.value)}
                  placeholder="Resumo atrativo para resultados de busca nacional no Google..."
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl"
                />
              </div>
            </div>

            {/* Footer Save Actions */}
            <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold transition"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black uppercase tracking-wider shadow-lg transition flex items-center gap-2"
              >
                <Save className="w-4 h-4" />
                <span>
                  {mode === "create" ? "Cadastrar Produto na Loja" : "Salvar Alterações"}
                </span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
