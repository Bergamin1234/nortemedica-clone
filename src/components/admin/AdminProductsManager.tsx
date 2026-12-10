"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Check,
  Copy,
  Eye,
  EyeOff,
  Flame,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  X
} from "lucide-react";
import { getAllBrands, getAllCategories } from "@/lib/catalog";
import { formatBRL } from "@/lib/constants";
import { useStoreData } from "@/context/CatalogOverridesContext";
import type { Product } from "@/lib/types";
import { AdminProductModal } from "./AdminProductModal";

interface AdminProductsManagerProps {
  initialLowStockOnly?: boolean;
  openCreateImmediately?: boolean;
  focusProductId?: number | null;
  onNotify: (msg: string) => void;
}

export function AdminProductsManager({
  initialLowStockOnly = false,
  openCreateImmediately = false,
  focusProductId = null,
  onNotify
}: AdminProductsManagerProps) {
  const {
    allAdminProducts,
    overrides,
    duplicateProduct,
    toggleProductActive,
    deleteProduct,
    resetProductOverride,
    storeSettings
  } = useStoreData();

  const categories = getAllCategories();
  const brands = getAllBrands();

  const [search, setSearch] = useState("");
  const [filterCat, setFilterCat] = useState("");
  const [filterBrand, setFilterBrand] = useState("");
  const [filterStatus, setFilterStatus] = useState<"todos" | "ativos" | "inativos" | "sob_consulta">(
    "todos"
  );
  const [onlyLowStock, setOnlyLowStock] = useState(initialLowStockOnly);

  const [modalState, setModalState] = useState<{
    open: boolean;
    mode: "create" | "edit";
    product?: Product | null;
  }>({
    open: openCreateImmediately,
    mode: "create",
    product: null
  });

  useEffect(() => {
    setOnlyLowStock(initialLowStockOnly);
  }, [initialLowStockOnly]);

  useEffect(() => {
    if (openCreateImmediately) {
      setModalState({ open: true, mode: "create", product: null });
    }
  }, [openCreateImmediately]);

  useEffect(() => {
    if (focusProductId) {
      const target = allAdminProducts.find((p) => p.id === focusProductId);
      if (target) {
        setModalState({ open: true, mode: "edit", product: target });
      }
    }
  }, [focusProductId, allAdminProducts]);

  const filtered = useMemo(() => {
    return allAdminProducts.filter((p) => {
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        const match =
          p.nome.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q) ||
          p.marca_nome.toLowerCase().includes(q) ||
          p.categoria_nome.toLowerCase().includes(q);
        if (!match) return false;
      }
      if (filterCat && p.categoria_nome !== filterCat) return false;
      if (filterBrand && p.marca_nome !== filterBrand) return false;
      if (filterStatus === "ativos" && p.ativo === 0) return false;
      if (filterStatus === "inativos" && p.ativo !== 0) return false;
      if (filterStatus === "sob_consulta" && !p.sob_consulta) return false;
      if (onlyLowStock) {
        const min = p.estoque_minimo ?? storeSettings.estoque_minimo_padrao;
        if (!p.alerta_acabando && p.estoque > min) return false;
      }
      return true;
    });
  }, [
    allAdminProducts,
    search,
    filterCat,
    filterBrand,
    filterStatus,
    onlyLowStock,
    storeSettings.estoque_minimo_padrao
  ]);

  return (
    <div className="space-y-5">
      {/* Header Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-lg font-black text-blue-950">
            Gestão de Catálogo &amp; Estoque ({allAdminProducts.length} produtos)
          </h1>
          <p className="text-xs text-slate-500">
            Crie, edite, duplique, controle fotos, peso/dimensões de frete, SEO e alertas de estoque
          </p>
        </div>

        <button
          type="button"
          onClick={() => setModalState({ open: true, mode: "create", product: null })}
          className="bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold px-5 py-2.5 rounded-xl text-xs uppercase tracking-wider shadow flex items-center gap-2 transition"
        >
          <Plus className="w-4 h-4" />
          <span>Novo Produto</span>
        </button>
      </div>

      {/* Filters Toolbar */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-4 bg-slate-50/70 border-b border-slate-200 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 text-xs">
          <div className="lg:col-span-4 flex items-center gap-2 bg-white border border-slate-200 rounded-xl px-3 py-2">
            <Search className="w-4 h-4 text-slate-400 shrink-0" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar por nome, SKU ou fabricante..."
              className="flex-1 bg-transparent focus:outline-none"
            />
            {search && (
              <button type="button" onClick={() => setSearch("")} className="text-slate-400">
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <select
            value={filterCat}
            onChange={(e) => setFilterCat(e.target.value)}
            className="lg:col-span-3 bg-white border border-slate-200 rounded-xl px-3 py-2 font-semibold text-slate-700"
          >
            <option value="">Todas as Categorias</option>
            {categories.map((c) => (
              <option key={c.id} value={c.nome}>
                {c.nome}
              </option>
            ))}
          </select>

          <select
            value={filterBrand}
            onChange={(e) => setFilterBrand(e.target.value)}
            className="lg:col-span-2 bg-white border border-slate-200 rounded-xl px-3 py-2 font-semibold text-slate-700"
          >
            <option value="">Todas as Marcas</option>
            {brands.map((b) => (
              <option key={b.id} value={b.nome}>
                {b.nome}
              </option>
            ))}
          </select>

          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value as typeof filterStatus)}
            className="lg:col-span-2 bg-white border border-slate-200 rounded-xl px-3 py-2 font-semibold text-slate-700"
          >
            <option value="todos">Status: Todos</option>
            <option value="ativos">Ativos na Loja</option>
            <option value="inativos">Inativos / Ocultos</option>
            <option value="sob_consulta">Sob Consulta</option>
          </select>

          <button
            type="button"
            onClick={() => setOnlyLowStock((v) => !v)}
            className={`lg:col-span-1 rounded-xl px-2.5 py-2 font-extrabold border flex items-center justify-center gap-1 transition ${
              onlyLowStock
                ? "bg-amber-500 text-white border-amber-500"
                : "bg-white text-amber-800 border-amber-200 hover:bg-amber-50"
            }`}
            title="Filtrar itens com estoque baixo ou selo Está Acabando"
          >
            <Flame className="w-3.5 h-3.5 shrink-0" />
            <span>Baixo</span>
          </button>
        </div>

        {/* Table */}
        <div className="overflow-x-auto max-h-[650px] overflow-y-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-[10px] font-extrabold uppercase text-slate-500 sticky top-0 z-10">
              <tr>
                <th className="py-3 px-4">Foto</th>
                <th className="py-3 px-4">Equipamento / SKU</th>
                <th className="py-3 px-4">Marca &amp; Categoria</th>
                <th className="py-3 px-4">Estoque</th>
                <th className="py-3 px-4">Preço / Modo</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Ações Rápidas</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((p) => {
                const isLow =
                  p.alerta_acabando ||
                  p.estoque <= (p.estoque_minimo ?? storeSettings.estoque_minimo_padrao);
                const isModified = Boolean(overrides[p.id]);
                const descPix = p.sob_consulta
                  ? 0
                  : (p.desconto_pix ?? storeSettings.pix_desconto_padrao);
                const pixPrice = p.preco_por * (1 - descPix / 100);

                return (
                  <tr
                    key={p.id}
                    className={`hover:bg-slate-50 transition ${
                      p.ativo === 0 ? "opacity-55 bg-slate-50" : ""
                    }`}
                  >
                    <td className="py-3 px-4">
                      <img
                        src={p.imagem_url}
                        alt={p.nome}
                        className="w-12 h-12 object-contain rounded-xl border border-slate-200 p-1 bg-white"
                      />
                    </td>

                    <td className="py-3 px-4 max-w-sm">
                      <Link
                        href={`/produto/${p.slug}`}
                        target="_blank"
                        className="font-bold text-slate-800 hover:text-blue-950 line-clamp-1"
                      >
                        {p.nome}
                      </Link>
                      <div className="flex items-center gap-2 text-[11px] text-slate-400 mt-0.5 font-mono">
                        <span>SKU: {p.sku}</span>
                        <span>•</span>
                        <span>{p.peso_kg}kg</span>
                      </div>
                    </td>

                    <td className="py-3 px-4">
                      <span className="inline-block bg-blue-50 text-blue-950 font-extrabold px-2 py-0.5 rounded text-[10px] uppercase">
                        {p.marca_nome}
                      </span>
                      <span className="block text-[11px] text-slate-500 truncate max-w-[180px] mt-0.5">
                        {p.categoria_nome}
                      </span>
                    </td>

                    <td className="py-3 px-4">
                      <strong
                        className={`font-black ${
                          p.estoque === 0
                            ? "text-red-600"
                            : isLow
                              ? "text-amber-700"
                              : "text-slate-800"
                        }`}
                      >
                        {p.estoque} un.
                      </strong>
                      {isLow && p.estoque > 0 && (
                        <span className="block text-[10px] font-bold text-amber-700">
                          🔥 Está Acabando
                        </span>
                      )}
                    </td>

                    <td className="py-3 px-4">
                      {p.sob_consulta ? (
                        <span className="font-bold text-slate-700">Sob Consulta</span>
                      ) : (
                        <>
                          <strong className="text-emerald-600 font-black text-sm block">
                            {formatBRL(pixPrice)}
                          </strong>
                          <span className="text-[10px] text-slate-400">
                            Normal: {formatBRL(p.preco_por)}
                          </span>
                        </>
                      )}
                    </td>

                    <td className="py-3 px-4">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold inline-flex items-center gap-1 ${
                          p.ativo !== 0
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                            : "bg-slate-200 text-slate-600"
                        }`}
                      >
                        {p.ativo !== 0 ? (
                          <>
                            <Check className="w-3 h-3" /> Ativo
                          </>
                        ) : (
                          "Inativo"
                        )}
                      </span>
                    </td>

                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() =>
                            setModalState({ open: true, mode: "edit", product: p })
                          }
                          title="Editar produto"
                          className="px-3 py-1.5 rounded-lg bg-blue-950 hover:bg-emerald-600 text-white font-bold inline-flex items-center gap-1 transition"
                        >
                          <Pencil className="w-3 h-3" />
                          <span>Editar</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            const dup = duplicateProduct(p);
                            onNotify(`Produto duplicado como "${dup.nome}"!`);
                          }}
                          title="Duplicar produto"
                          className="p-1.5 rounded-lg bg-slate-100 hover:bg-blue-100 text-slate-700 transition"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            toggleProductActive(p.id);
                            onNotify(
                              p.ativo !== 0
                                ? `"${p.nome}" ocultado da vitrine.`
                                : `"${p.nome}" ativado na vitrine.`
                            );
                          }}
                          title={p.ativo !== 0 ? "Desativar na loja" : "Ativar na loja"}
                          className="p-1.5 rounded-lg bg-slate-100 hover:bg-amber-100 text-slate-700 transition"
                        >
                          {p.ativo !== 0 ? (
                            <EyeOff className="w-3.5 h-3.5" />
                          ) : (
                            <Eye className="w-3.5 h-3.5" />
                          )}
                        </button>

                        {isModified && !p.custom_created && (
                          <button
                            type="button"
                            onClick={() => {
                              resetProductOverride(p.id);
                              onNotify(`Dados originais de "${p.nome}" restaurados.`);
                            }}
                            title="Restaurar cadastro original"
                            className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => {
                            if (
                              window.confirm(
                                `Deseja realmente excluir "${p.nome}" do catálogo?`
                              )
                            ) {
                              deleteProduct(p.id);
                              onNotify(`Produto "${p.nome}" removido.`);
                            }
                          }}
                          title="Excluir produto"
                          className="p-1.5 rounded-lg bg-slate-100 hover:bg-red-100 text-slate-500 hover:text-red-600 transition"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {modalState.open && (
        <AdminProductModal
          mode={modalState.mode}
          product={modalState.product}
          onClose={() => setModalState({ open: false, mode: "edit", product: null })}
          onSaved={onNotify}
        />
      )}
    </div>
  );
}
