"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import {
  Check,
  Copy,
  ExternalLink,
  Eye,
  Image as ImageIcon,
  Layers,
  Palette,
  Pencil,
  Plus,
  Save,
  Sliders,
  Sparkles,
  Trash2,
  Upload,
  X
} from "lucide-react";
import { useStoreData } from "@/context/CatalogOverridesContext";
import {
  CATALOG_TEMPLATE_GALLERY,
  THEME_BUSINESS_CATEGORIES
} from "@/lib/themes-defaults";
import type { StoreThemeConfig } from "@/lib/types";

type EditorTab = "logotipo" | "cores" | "fundo_layout" | "outros";

export function AdminThemesManager({ onNotify }: { onNotify: (msg: string) => void }) {
  const {
    savedThemes,
    activeTheme,
    activateTheme,
    saveTheme,
    duplicateTheme,
    renameTheme,
    deleteTheme,
    installCatalogTemplate
  } = useStoreData();

  const [viewMode, setViewMode] = useState<"meus_temas" | "galeria">("meus_temas");
  const [selectedCategory, setSelectedCategory] = useState(THEME_BUSINESS_CATEGORIES[0]);
  const [editingTheme, setEditingTheme] = useState<StoreThemeConfig | null>(null);
  const [editorTab, setEditorTab] = useState<EditorTab>("logotipo");
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameText, setRenameText] = useState("");
  const logoInputRef = useRef<HTMLInputElement>(null);

  const filteredGallery = CATALOG_TEMPLATE_GALLERY.filter(
    (tpl) =>
      selectedCategory === THEME_BUSINESS_CATEGORIES[0] ||
      tpl.categoria === selectedCategory
  );

  function handleLogoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file || !editingTheme) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setEditingTheme({ ...editingTheme, logo_url: reader.result });
      }
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  }

  function handleSaveEditor(e: React.FormEvent) {
    e.preventDefault();
    if (!editingTheme) return;
    saveTheme(editingTheme);
    onNotify(`Configurações visuais de "${editingTheme.nome_exibicao}" aplicadas com sucesso!`);
    setEditingTheme(null);
  }

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-blue-950 text-emerald-400 flex items-center justify-center">
            <Palette className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg font-black text-blue-950">
              Aparência da Loja &amp; Gerenciador de Temas
            </h1>
            <p className="text-xs text-slate-500">
              Personalize logotipo, cores, grade de produtos, marca d&apos;água ou alterne entre os
              templates da Norte Médica em 1 clique
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs font-extrabold">
          <button
            type="button"
            onClick={() => setViewMode("meus_temas")}
            className={`px-4 py-2.5 rounded-xl transition ${
              viewMode === "meus_temas"
                ? "bg-blue-950 text-white"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200"
            }`}
          >
            Meus Temas Salvos ({savedThemes.length})
          </button>
          <button
            type="button"
            onClick={() => setViewMode("galeria")}
            className={`px-4 py-2.5 rounded-xl flex items-center gap-1.5 transition ${
              viewMode === "galeria"
                ? "bg-emerald-600 text-white"
                : "bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100"
            }`}
          >
            <Plus className="w-4 h-4" />
            <span>Adicionar Novo Template (Galeria)</span>
          </button>
          <Link
            href="/"
            target="_blank"
            className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 inline-flex items-center gap-1.5"
          >
            <Eye className="w-4 h-4" />
            <span>Visualizar Loja</span>
          </Link>
        </div>
      </div>

      {viewMode === "meus_temas" ? (
        <>
          {/* Active Theme Highlight Card */}
          <section className="bg-gradient-to-r from-blue-950 via-slate-900 to-blue-950 text-white rounded-3xl p-6 shadow-lg border border-blue-800 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-7 space-y-3">
              <div className="inline-flex items-center gap-1.5 bg-emerald-500 text-blue-950 text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-wider">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Tema Ativo na Loja Pública • {activeTheme.codigo_tema}</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black">{activeTheme.nome_exibicao}</h2>
              <p className="text-xs text-slate-300 leading-relaxed max-w-2xl">
                {activeTheme.descricao}
              </p>

              {/* Color Swatches Summary */}
              <div className="flex flex-wrap items-center gap-3 pt-2 text-xs">
                <span className="flex items-center gap-1.5 bg-white/10 px-2.5 py-1 rounded-lg">
                  <span
                    style={{ backgroundColor: activeTheme.cor_primaria }}
                    className="w-3.5 h-3.5 rounded-full border border-white/40 inline-block"
                  />
                  Primária
                </span>
                <span className="flex items-center gap-1.5 bg-white/10 px-2.5 py-1 rounded-lg">
                  <span
                    style={{ backgroundColor: activeTheme.cor_secundaria }}
                    className="w-3.5 h-3.5 rounded-full border border-white/40 inline-block"
                  />
                  Secundária
                </span>
                <span className="flex items-center gap-1.5 bg-white/10 px-2.5 py-1 rounded-lg">
                  <span
                    style={{ backgroundColor: activeTheme.cor_botao_compra }}
                    className="w-3.5 h-3.5 rounded-full border border-white/40 inline-block"
                  />
                  Botão Compra
                </span>
                <span className="bg-white/10 px-2.5 py-1 rounded-lg font-semibold">
                  Vitrine: {activeTheme.colunas_vitrine} Colunas • Logo:{" "}
                  {activeTheme.logo_tamanho.toUpperCase()}
                </span>
              </div>

              <div className="flex flex-wrap gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setEditingTheme(activeTheme);
                    setEditorTab("logotipo");
                  }}
                  className="bg-emerald-500 hover:bg-emerald-400 text-blue-950 font-black px-5 py-2.5 rounded-xl text-xs uppercase tracking-wider flex items-center gap-2 transition shadow"
                >
                  <Sliders className="w-4 h-4" />
                  <span>Configurar / Personalizar Tema</span>
                </button>
                <Link
                  href="/"
                  target="_blank"
                  className="bg-white/10 hover:bg-white/20 text-white font-bold px-4 py-2.5 rounded-xl text-xs flex items-center gap-1.5 transition"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Abrir Vitrine</span>
                </Link>
              </div>
            </div>

            {/* Mini Live Storefront Mockup */}
            <div className="lg:col-span-5">
              <div
                style={{ backgroundColor: activeTheme.cor_fundo_pagina }}
                className="rounded-2xl border-2 border-white/20 overflow-hidden shadow-2xl text-slate-800"
              >
                <div
                  style={{ backgroundColor: activeTheme.cor_primaria }}
                  className="px-4 py-2.5 flex items-center justify-between text-white text-[10px]"
                >
                  <span className="font-black tracking-wider">NORTE MÉDICA</span>
                  <span
                    style={{ backgroundColor: activeTheme.cor_secundaria }}
                    className="text-slate-950 font-black px-2 py-0.5 rounded"
                  >
                    {activeTheme.codigo_tema}
                  </span>
                </div>
                <div className="p-3 grid grid-cols-3 gap-2">
                  {[1, 2, 3].map((i) => (
                    <div
                      key={i}
                      className="bg-white p-2 rounded-xl border border-slate-200 space-y-1.5"
                    >
                      <div className="h-10 bg-slate-100 rounded-lg" />
                      <div className="h-2 bg-slate-200 rounded w-3/4" />
                      <div
                        style={{ color: activeTheme.cor_preco }}
                        className="text-[10px] font-black"
                      >
                        R$ 350,00
                      </div>
                      <div
                        style={{ backgroundColor: activeTheme.cor_botao_compra }}
                        className="h-4 rounded text-white text-[8px] font-bold flex items-center justify-center"
                      >
                        Comprar
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* All Saved Account Themes Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {savedThemes.map((th) => (
              <div
                key={th.id}
                className={`bg-white rounded-2xl border-2 p-5 flex flex-col justify-between space-y-4 shadow-xs transition ${
                  th.ativo ? "border-emerald-500 ring-2 ring-emerald-500/15" : "border-slate-200"
                }`}
              >
                <div className="space-y-3">
                  {/* Visual Header Strip */}
                  <div className="h-24 rounded-xl border border-slate-200 overflow-hidden flex flex-col justify-between p-3" style={{ backgroundColor: th.cor_fundo_pagina }}>
                    <div className="flex items-center justify-between">
                      <span
                        style={{ backgroundColor: th.cor_primaria }}
                        className="text-white text-[10px] font-black px-2.5 py-1 rounded-lg"
                      >
                        {th.codigo_tema}
                      </span>
                      <div className="flex items-center gap-1">
                        {[th.cor_primaria, th.cor_secundaria, th.cor_botao_compra, th.cor_preco].map(
                          (hex, idx) => (
                            <span
                              key={idx}
                              style={{ backgroundColor: hex }}
                              className="w-4 h-4 rounded-full border border-white shadow-xs"
                            />
                          )
                        )}
                      </div>
                    </div>
                    <div className="flex items-center justify-between text-[10px] text-slate-500 font-semibold">
                      <span>Grade: {th.colunas_vitrine} colunas</span>
                      <span>Logo: {th.logo_tamanho}</span>
                    </div>
                  </div>

                  {renamingId === th.id ? (
                    <div className="flex gap-1.5 text-xs">
                      <input
                        type="text"
                        value={renameText}
                        onChange={(e) => setRenameText(e.target.value)}
                        className="flex-1 px-2.5 py-1.5 border rounded-lg font-bold"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          renameTheme(th.id, renameText);
                          setRenamingId(null);
                          onNotify("Nome do tema atualizado!");
                        }}
                        className="px-2.5 py-1.5 bg-emerald-600 text-white rounded-lg font-bold"
                      >
                        OK
                      </button>
                    </div>
                  ) : (
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-black text-sm text-blue-950 line-clamp-1">
                          {th.nome_exibicao}
                        </h3>
                        {th.ativo && (
                          <span className="bg-emerald-100 text-emerald-800 text-[10px] font-black px-2 py-0.5 rounded-full shrink-0">
                            ATIVO
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-500 mt-1 line-clamp-2">
                        {th.descricao}
                      </p>
                    </div>
                  )}
                </div>

                {/* Card Actions: Ativar, Editar, Renomear, Duplicar, Remover */}
                <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-1.5">
                    {!th.ativo && (
                      <button
                        type="button"
                        onClick={() => {
                          activateTheme(th.id);
                          onNotify(`Tema "${th.nome_exibicao}" ativado na vitrine!`);
                        }}
                        className="bg-blue-950 hover:bg-emerald-600 text-white font-extrabold px-3 py-1.5 rounded-xl transition flex items-center gap-1"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>Ativar Tema</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setEditingTheme(th);
                        setEditorTab("logotipo");
                      }}
                      className="bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold px-3 py-1.5 rounded-xl flex items-center gap-1"
                    >
                      <Sliders className="w-3.5 h-3.5" />
                      <span>Editar</span>
                    </button>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        setRenamingId(th.id);
                        setRenameText(th.nome_exibicao);
                      }}
                      title="Renomear tema"
                      className="p-1.5 rounded-lg bg-slate-100 hover:bg-blue-100 text-slate-600"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        duplicateTheme(th.id);
                        onNotify(`Cópia de "${th.codigo_tema}" adicionada aos seus temas!`);
                      }}
                      title="Duplicar tema"
                      className="p-1.5 rounded-lg bg-slate-100 hover:bg-blue-100 text-slate-600"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                    {!th.ativo && savedThemes.length > 1 && (
                      <button
                        type="button"
                        onClick={() => {
                          deleteTheme(th.id);
                          onNotify("Tema removido da lista.");
                        }}
                        title="Remover tema"
                        className="p-1.5 rounded-lg bg-slate-100 hover:bg-red-100 text-slate-500 hover:text-red-600"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      ) : (
        /* Template Gallery (13 Business Categories — LojaVirtual Reference) */
        <section className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-4">
            <div>
              <h2 className="text-base font-black text-blue-950">
                Catálogo de Templates Oficiais
              </h2>
              <p className="text-xs text-slate-500">
                Filtre por segmento de negócio e adicione novos templates para personalizar
              </p>
            </div>

            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="px-3.5 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-bold text-slate-800"
            >
              {THEME_BUSINESS_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
            {filteredGallery.map((tpl) => (
              <div
                key={tpl.numero}
                className="rounded-2xl border border-slate-200 p-4 flex flex-col justify-between space-y-3 hover:border-blue-900 transition"
              >
                <div className="space-y-2">
                  <div
                    style={{ backgroundColor: tpl.cor_primaria }}
                    className="h-24 rounded-xl p-3 text-white flex flex-col justify-between"
                  >
                    <div className="flex justify-between items-center">
                      <span className="font-black text-[11px]">{tpl.codigo}</span>
                      <span
                        style={{ backgroundColor: tpl.cor_botao_compra }}
                        className="text-[9px] font-bold px-2 py-0.5 rounded"
                      >
                        {tpl.colunas} Colunas
                      </span>
                    </div>
                    <span className="text-[10px] opacity-85 truncate">{tpl.categoria}</span>
                  </div>
                  <strong className="text-slate-900 text-sm block">{tpl.nome}</strong>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    const added = installCatalogTemplate(tpl);
                    setViewMode("meus_temas");
                    onNotify(`"${added.nome_exibicao}" adicionado aos seus temas!`);
                  }}
                  className="w-full bg-blue-950 hover:bg-emerald-600 text-white font-extrabold py-2.5 rounded-xl transition flex items-center justify-center gap-1.5"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Adicionar aos Meus Temas</span>
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* MODAL: Editar Configurações Tema (As 4 Abas Oficiais: Logotipo | Cores | Imagem de Fundo | Outros) */}
      {editingTheme && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
          onClick={() => setEditingTheme(null)}
        >
          <form
            onSubmit={handleSaveEditor}
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl max-w-3xl w-full shadow-2xl border border-slate-200 overflow-hidden my-auto text-xs"
          >
            {/* Modal Header */}
            <div className="bg-blue-950 text-white px-6 py-4 flex items-center justify-between">
              <div>
                <h2 className="font-black text-base">
                  Editar Configurações do Tema • {editingTheme.codigo_tema}
                </h2>
                <span className="text-[11px] text-slate-300">{editingTheme.nome_exibicao}</span>
              </div>
              <button
                type="button"
                onClick={() => setEditingTheme(null)}
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-red-600 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* 4 Official LojaVirtual Theme Editor Tabs */}
            <div className="bg-slate-100 px-6 pt-3 border-b border-slate-200 flex gap-2 overflow-x-auto font-extrabold">
              {[
                { id: "logotipo", label: "1. Logotipo & Favicon" },
                { id: "cores", label: "2. Cores do Tema" },
                { id: "fundo_layout", label: "3. Imagem de Fundo & Vitrine" },
                { id: "outros", label: "4. Outros (Marca D'água & CSS)" }
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setEditorTab(t.id as EditorTab)}
                  className={`px-4 py-2.5 rounded-t-xl border-t border-x transition whitespace-nowrap ${
                    editorTab === t.id
                      ? "bg-white text-blue-950 border-slate-200"
                      : "bg-transparent text-slate-500 border-transparent hover:text-slate-800"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <div className="p-6 space-y-5 max-h-[70vh] overflow-y-auto">
              {/* TAB 1: LOGOTIPO */}
              {editorTab === "logotipo" && (
                <div className="space-y-4">
                  <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 flex items-center justify-between gap-4">
                    <div>
                      <strong className="block text-slate-800">Logotipo Atual</strong>
                      <span className="text-[11px] text-slate-500">
                        Recomendado para {editingTheme.codigo_tema}: mín. 168 × 95 px (PNG, JPG ou
                        WEBP até 15 MB)
                      </span>
                    </div>
                    <img
                      src={editingTheme.logo_url || "/images/logo.png"}
                      alt="Preview Logo"
                      className="h-12 w-auto object-contain bg-white p-2 rounded-xl border"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block font-bold mb-1">URL do Logotipo</label>
                      <input
                        type="text"
                        value={editingTheme.logo_url}
                        onChange={(e) =>
                          setEditingTheme({ ...editingTheme, logo_url: e.target.value })
                        }
                        className="w-full px-3 py-2 bg-slate-50 border rounded-xl font-mono"
                      />
                    </div>
                    <div>
                      <label className="block font-bold mb-1">Enviar Arquivo de Logotipo</label>
                      <input
                        ref={logoInputRef}
                        type="file"
                        accept="image/*"
                        onChange={handleLogoUpload}
                        className="hidden"
                      />
                      <button
                        type="button"
                        onClick={() => logoInputRef.current?.click()}
                        className="w-full py-2 px-3 bg-blue-50 hover:bg-blue-100 text-blue-950 border border-blue-200 rounded-xl font-bold flex items-center justify-center gap-1.5"
                      >
                        <Upload className="w-3.5 h-3.5" />
                        <span>Selecionar Imagem</span>
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block font-bold mb-1.5">Tamanho do Logotipo no Cabeçalho</label>
                    <div className="grid grid-cols-3 gap-3">
                      {[
                        { id: "pequeno", label: "Pequeno (Compacto)" },
                        { id: "medio", label: "Médio (Padrão 193×105)" },
                        { id: "grande", label: "Grande (Destaque)" }
                      ].map((sz) => (
                        <button
                          key={sz.id}
                          type="button"
                          onClick={() =>
                            setEditingTheme({
                              ...editingTheme,
                              logo_tamanho: sz.id as "pequeno" | "medio" | "grande"
                            })
                          }
                          className={`py-2.5 px-3 rounded-xl border-2 font-bold ${
                            editingTheme.logo_tamanho === sz.id
                              ? "border-blue-950 bg-blue-50 text-blue-950"
                              : "border-slate-200 text-slate-600"
                          }`}
                        >
                          {sz.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block font-bold mb-1">
                      Favicon (Ícone da Aba do Navegador — máx. 128×128 px)
                    </label>
                    <input
                      type="text"
                      value={editingTheme.favicon_url}
                      onChange={(e) =>
                        setEditingTheme({ ...editingTheme, favicon_url: e.target.value })
                      }
                      className="w-full px-3 py-2 bg-slate-50 border rounded-xl font-mono"
                    />
                  </div>
                </div>
              )}

              {/* TAB 2: CORES */}
              {editorTab === "cores" && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {[
                    {
                      key: "cor_primaria" as const,
                      label: "Cor Primária (Cabeçalho & Barra de Categorias)"
                    },
                    {
                      key: "cor_secundaria" as const,
                      label: "Cor Secundária (Destaques & Ícones)"
                    },
                    {
                      key: "cor_botao_compra" as const,
                      label: "Cor do Botão Comprar / Finalizar"
                    },
                    {
                      key: "cor_preco" as const,
                      label: "Cor de Destaque dos Preços"
                    },
                    {
                      key: "cor_fundo_pagina" as const,
                      label: "Cor de Fundo da Vitrine"
                    },
                    {
                      key: "cor_rodape" as const,
                      label: "Cor de Fundo do Rodapé"
                    }
                  ].map((item) => (
                    <div
                      key={item.key}
                      className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200 flex items-center justify-between gap-3"
                    >
                      <div>
                        <label className="font-bold text-slate-800 block">{item.label}</label>
                        <input
                          type="text"
                          value={editingTheme[item.key]}
                          onChange={(e) =>
                            setEditingTheme({ ...editingTheme, [item.key]: e.target.value })
                          }
                          className="mt-1 w-28 px-2 py-1 bg-white border rounded font-mono uppercase text-[11px]"
                        />
                      </div>
                      <input
                        type="color"
                        value={editingTheme[item.key]}
                        onChange={(e) =>
                          setEditingTheme({ ...editingTheme, [item.key]: e.target.value })
                        }
                        className="w-11 h-11 rounded-xl cursor-pointer border-0 bg-transparent"
                      />
                    </div>
                  ))}
                </div>
              )}

              {/* TAB 3: IMAGEM DE FUNDO & LAYOUT */}
              {editorTab === "fundo_layout" && (
                <div className="space-y-4">
                  <div>
                    <label className="font-bold mb-1 flex items-center gap-1.5">
                      <ImageIcon className="w-4 h-4 text-blue-900" />
                      <span>URL da Imagem de Fundo da Loja (Opcional)</span>
                    </label>
                    <input
                      type="text"
                      value={editingTheme.imagem_fundo_url}
                      onChange={(e) =>
                        setEditingTheme({ ...editingTheme, imagem_fundo_url: e.target.value })
                      }
                      placeholder="Deixe em branco para fundo limpo sólido"
                      className="w-full px-3 py-2 bg-slate-50 border rounded-xl font-mono"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="font-bold mb-1.5 flex items-center gap-1.5">
                        <Layers className="w-4 h-4 text-blue-900" />
                        <span>Produtos por Linha no Desktop</span>
                      </label>
                      <div className="grid grid-cols-2 gap-2">
                        {[3, 4].map((cols) => (
                          <button
                            key={cols}
                            type="button"
                            onClick={() =>
                              setEditingTheme({
                                ...editingTheme,
                                colunas_vitrine: cols as 3 | 4
                              })
                            }
                            className={`py-2.5 rounded-xl border-2 font-bold ${
                              editingTheme.colunas_vitrine === cols
                                ? "border-blue-950 bg-blue-50 text-blue-950"
                                : "border-slate-200 text-slate-600"
                            }`}
                          >
                            {cols} Colunas
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="block font-bold mb-1.5">Estilo Visual dos Cards</label>
                      <select
                        value={editingTheme.estilo_cards}
                        onChange={(e) =>
                          setEditingTheme({
                            ...editingTheme,
                            estilo_cards: e.target.value as StoreThemeConfig["estilo_cards"]
                          })
                        }
                        className="w-full px-3 py-2.5 bg-slate-50 border rounded-xl font-bold"
                      >
                        <option value="arredondado">Arredondado Moderno (Padrão)</option>
                        <option value="clinico_retangular">Clínico Retangular Técnico</option>
                        <option value="elevado">Elevado com Sombra Destacada</option>
                      </select>
                    </div>
                  </div>

                  <div className="bg-slate-50 p-4 rounded-2xl border space-y-2.5">
                    <label className="flex items-center justify-between cursor-pointer">
                      <span className="font-bold text-slate-700">
                        Exibir Faixa Superior de Benefícios (PIX, Cielo, Eucatur, Garantia)
                      </span>
                      <input
                        type="checkbox"
                        checked={editingTheme.exibir_faixa_beneficios}
                        onChange={(e) =>
                          setEditingTheme({
                            ...editingTheme,
                            exibir_faixa_beneficios: e.target.checked
                          })
                        }
                      />
                    </label>
                  </div>
                </div>
              )}

              {/* TAB 4: OUTROS (FONTE, MARCA D'ÁGUA & CSS) */}
              {editorTab === "outros" && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block font-bold mb-1">Tipografia Principal</label>
                      <select
                        value={editingTheme.fonte_principal}
                        onChange={(e) =>
                          setEditingTheme({
                            ...editingTheme,
                            fonte_principal: e.target.value as StoreThemeConfig["fonte_principal"]
                          })
                        }
                        className="w-full px-3 py-2 bg-slate-50 border rounded-xl font-bold"
                      >
                        <option value="Inter">Inter (Padrão Hospitalar Limpo)</option>
                        <option value="Montserrat">Montserrat</option>
                        <option value="Roboto">Roboto</option>
                        <option value="System">System UI Nativa</option>
                      </select>
                    </div>

                    <div className="bg-slate-50 p-3 rounded-xl border space-y-2">
                      <label className="flex items-center justify-between font-bold cursor-pointer">
                        <span>Marca D&apos;água de Proteção nas Fotos</span>
                        <input
                          type="checkbox"
                          checked={editingTheme.marca_dagua_ativa}
                          onChange={(e) =>
                            setEditingTheme({
                              ...editingTheme,
                              marca_dagua_ativa: e.target.checked
                            })
                          }
                        />
                      </label>
                      <input
                        type="text"
                        value={editingTheme.marca_dagua_texto}
                        onChange={(e) =>
                          setEditingTheme({
                            ...editingTheme,
                            marca_dagua_texto: e.target.value
                          })
                        }
                        placeholder="Texto da marca d'água (ex: NORTEMEDICA)"
                        className="w-full px-2.5 py-1.5 bg-white border rounded-lg text-[11px] font-mono"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-bold mb-1">
                      CSS Personalizado do Tema (Avançado)
                    </label>
                    <textarea
                      rows={4}
                      value={editingTheme.css_personalizado}
                      onChange={(e) =>
                        setEditingTheme({ ...editingTheme, css_personalizado: e.target.value })
                      }
                      placeholder="/* Ex: .product-card { border-width: 2px; } */"
                      className="w-full px-3 py-2 bg-slate-900 text-emerald-300 border rounded-xl font-mono text-[11px]"
                    />
                  </div>
                </div>
              )}
            </div>

            <div className="px-6 py-4 bg-slate-50 border-t flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingTheme(null)}
                className="px-4 py-2.5 rounded-xl bg-white border font-bold text-slate-700"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black uppercase tracking-wider flex items-center gap-2 shadow"
              >
                <Save className="w-4 h-4" />
                <span>Salvar Configurações do Tema</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
