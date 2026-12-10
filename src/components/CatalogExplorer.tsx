"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowUpDown,
  ChevronRight,
  CreditCard,
  Filter,
  Flame,
  Headphones,
  PackageOpen,
  QrCode,
  Search,
  SlidersHorizontal,
  Tag,
  Truck,
  Wrench,
  X
} from "lucide-react";
import type { Brand, Category } from "@/lib/types";
import { useStoreData } from "@/context/CatalogOverridesContext";
import { ProductCard } from "./ProductCard";
import { CategoryIcon } from "./CategoryIcon";

interface CatalogExplorerProps {
  categories: Category[];
  brands: Brand[];
  initialCatSlug: string;
  initialMarcaSlug: string;
  initialBusca: string;
}

type SortOption = "relevancia" | "menor_preco" | "maior_preco" | "ofertas" | "acabando";

export function CatalogExplorer({
  categories,
  brands,
  initialCatSlug,
  initialMarcaSlug,
  initialBusca
}: CatalogExplorerProps) {
  const { publicProducts, storeSettings } = useStoreData();
  const [sortBy, setSortBy] = useState<SortOption>("relevancia");
  const [onlyAvailablePrice, setOnlyAvailablePrice] = useState(false);
  const [onlyUrgentStock, setOnlyUrgentStock] = useState(false);
  const [brandSearch, setBrandSearch] = useState("");
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const activeCategory = useMemo(
    () => categories.find((c) => c.slug === initialCatSlug),
    [categories, initialCatSlug]
  );

  const activeBrand = useMemo(
    () => brands.find((b) => b.slug === initialMarcaSlug),
    [brands, initialMarcaSlug]
  );

  const filteredProducts = useMemo(() => {
    let list = [...publicProducts];

    if (initialCatSlug) {
      list = list.filter((p) => p.categoria_slug === initialCatSlug);
    }

    if (initialMarcaSlug) {
      list = list.filter((p) => p.marca_slug === initialMarcaSlug);
    }

    if (initialBusca.trim()) {
      const q = initialBusca
        .trim()
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "");
      list = list.filter((p) => {
        const hay = `${p.nome} ${p.sku} ${p.marca_nome} ${p.categoria_nome} ${p.subcategoria || ""} ${p.descricao_curta}`
          .toLowerCase()
          .normalize("NFD")
          .replace(/[\u0300-\u036f]/g, "");
        return hay.includes(q);
      });
    }

    if (onlyAvailablePrice) {
      list = list.filter((p) => !p.sob_consulta && p.preco_por > 0);
    }

    if (onlyUrgentStock) {
      list = list.filter(
        (p) =>
          p.estoque > 0 &&
          (p.alerta_acabando ||
            p.estoque <= (p.estoque_minimo ?? storeSettings.estoque_minimo_padrao))
      );
    }

    // Sorting
    if (sortBy === "menor_preco") {
      list.sort((a, b) => {
        const aSob = Boolean(a.sob_consulta || a.preco_por <= 0);
        const bSob = Boolean(b.sob_consulta || b.preco_por <= 0);
        if (aSob !== bSob) return aSob ? 1 : -1;
        return a.preco_por - b.preco_por;
      });
    } else if (sortBy === "maior_preco") {
      list.sort((a, b) => {
        const aSob = Boolean(a.sob_consulta || a.preco_por <= 0);
        const bSob = Boolean(b.sob_consulta || b.preco_por <= 0);
        if (aSob !== bSob) return aSob ? 1 : -1;
        return b.preco_por - a.preco_por;
      });
    } else if (sortBy === "ofertas") {
      list.sort((a, b) => (b.oferta || 0) - (a.oferta || 0));
    } else if (sortBy === "acabando") {
      list.sort((a, b) => {
        const aLow = a.alerta_acabando ? 1 : 0;
        const bLow = b.alerta_acabando ? 1 : 0;
        if (aLow !== bLow) return bLow - aLow;
        return a.estoque - b.estoque;
      });
    } else {
      // Relevância comercial: itens com preço direto e destaques primeiro
      list.sort((a, b) => {
        const aPriced = !a.sob_consulta && a.preco_por > 0 ? 1 : 0;
        const bPriced = !b.sob_consulta && b.preco_por > 0 ? 1 : 0;
        if (aPriced !== bPriced) return bPriced - aPriced;
        return (b.destaque || 0) - (a.destaque || 0);
      });
    }

    return list;
  }, [
    publicProducts,
    initialCatSlug,
    initialMarcaSlug,
    initialBusca,
    onlyAvailablePrice,
    onlyUrgentStock,
    sortBy,
    storeSettings.estoque_minimo_padrao
  ]);

  const visibleBrands = useMemo(() => {
    if (!brandSearch.trim()) return brands;
    const q = brandSearch.trim().toLowerCase();
    return brands.filter((b) => b.nome.toLowerCase().includes(q));
  }, [brands, brandSearch]);

  const hasUrlFilters = Boolean(initialCatSlug || initialMarcaSlug || initialBusca);
  const hasAnyFilter = hasUrlFilters || onlyAvailablePrice || onlyUrgentStock;

  return (
    <div className="flex-1 bg-slate-50">
      {/* Faixa Comercial Compacta (Inspiração Hospicenter — Sem Banner Gigante) */}
      <div className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 py-2.5 grid grid-cols-2 lg:grid-cols-4 gap-2 text-[11px]">
          <div className="flex items-center gap-2 text-slate-700">
            <QrCode className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>
              <strong>PIX com Desconto</strong> • Aprovação Imediata
            </span>
          </div>
          <div className="flex items-center gap-2 text-slate-700">
            <CreditCard className="w-4 h-4 text-blue-900 shrink-0" />
            <span>
              <strong>Até {storeSettings.cartao_max_parcelas}x no Cartão</strong> ou Boleto PJ
            </span>
          </div>
          <div className="flex items-center gap-2 text-slate-700">
            <Truck className="w-4 h-4 text-red-600 shrink-0" />
            <span>
              <strong>Entrega Nacional</strong> • Correios &amp; Carga Médica
            </span>
          </div>
          <div className="flex items-center gap-2 text-slate-700">
            <Wrench className="w-4 h-4 text-amber-500 shrink-0" />
            <span>
              <strong>Engenharia Clínica</strong> &amp; Garantia Oficial
            </span>
          </div>
        </div>
      </div>

      {/* Pílulas Rápidas de Categorias Médicas Acima da Dobra */}
      <div className="bg-slate-100/80 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center gap-2 overflow-x-auto no-scrollbar">
          <Link
            href="/"
            className={`shrink-0 px-3.5 py-1.5 rounded-full text-xs font-bold border transition ${
              !initialCatSlug
                ? "bg-blue-950 text-white border-blue-950 shadow-xs"
                : "bg-white text-slate-700 border-slate-200 hover:border-blue-900"
            }`}
          >
            Todos ({publicProducts.length})
          </Link>
          {categories.map((cat) => {
            const active = initialCatSlug === cat.slug;
            return (
              <Link
                key={cat.id}
                href={`/?categoria=${cat.slug}`}
                className={`shrink-0 px-3.5 py-1.5 rounded-full text-xs font-semibold border transition inline-flex items-center gap-1.5 ${
                  active
                    ? "bg-blue-950 text-white border-blue-950 shadow-xs"
                    : "bg-white text-slate-700 border-slate-200 hover:border-blue-900 hover:text-blue-950"
                }`}
              >
                <CategoryIcon
                  name={cat.icone}
                  className={`w-3.5 h-3.5 ${active ? "text-emerald-400" : "text-blue-900"}`}
                />
                <span>{cat.nome}</span>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Catálogo Principal Direto no Topo */}
      <main id="catalogo-produtos" className="max-w-7xl mx-auto px-4 py-6">
        {/* Cabeçalho do Catálogo & Barra de Ordenação */}
        <div className="bg-white px-4 py-3.5 md:px-5 rounded-2xl border border-slate-200 shadow-xs mb-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-3">
          <div>
            <div className="flex items-center space-x-1.5 text-[11px] text-slate-400 mb-0.5">
              <Link href="/" className="hover:text-blue-950 font-medium">
                Catálogo Médico
              </Link>
              <ChevronRight className="w-3 h-3" aria-hidden="true" />
              <span className="text-slate-700 font-bold">
                {activeCategory
                  ? activeCategory.nome
                  : initialBusca
                    ? `Busca: "${initialBusca}"`
                    : activeBrand
                      ? `Fabricante: ${activeBrand.nome}`
                      : "Todos os Equipamentos e Suprimentos"}
              </span>
            </div>

            <div className="flex flex-wrap items-baseline gap-2.5">
              <h1 className="text-lg md:text-xl font-black text-blue-950">
                {activeCategory
                  ? activeCategory.nome
                  : initialBusca
                    ? `Resultados para "${initialBusca}"`
                    : activeBrand
                      ? `Linha ${activeBrand.nome}`
                      : "Catálogo de Equipamentos & Suprimentos Médicos"}
              </h1>
              <span className="text-xs text-slate-500">
                (<strong>{filteredProducts.length}</strong> itens disponíveis)
              </span>
            </div>
          </div>

          {/* Controles Rápidos de Filtro & Ordenação */}
          <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
            <button
              type="button"
              onClick={() => setMobileFiltersOpen((v) => !v)}
              className="lg:hidden bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs px-3 py-2 rounded-xl inline-flex items-center gap-1.5"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Filtros</span>
            </button>

            <button
              type="button"
              onClick={() => setOnlyAvailablePrice((v) => !v)}
              className={`px-3 py-2 rounded-xl text-xs font-bold border transition ${
                onlyAvailablePrice
                  ? "bg-emerald-600 text-white border-emerald-600"
                  : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
              }`}
            >
              Compra Direta Online
            </button>

            {storeSettings.alerta_acabando_ativo && (
              <button
                type="button"
                onClick={() => setOnlyUrgentStock((v) => !v)}
                className={`px-3 py-2 rounded-xl text-xs font-bold border transition inline-flex items-center gap-1 ${
                  onlyUrgentStock
                    ? "bg-amber-500 text-white border-amber-500"
                    : "bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100"
                }`}
              >
                <Flame className="w-3.5 h-3.5" />
                <span>Últimas Unidades</span>
              </button>
            )}

            <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 ml-auto md:ml-0">
              <ArrowUpDown className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <select
                aria-label="Ordenar catálogo"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="bg-transparent text-xs font-bold text-slate-700 focus:outline-none"
              >
                <option value="relevancia">Ordenar: Destaques</option>
                <option value="menor_preco">Menor Preço</option>
                <option value="maior_preco">Maior Preço</option>
                <option value="ofertas">Em Oferta</option>
                <option value="acabando">Últimas Unidades</option>
              </select>
            </div>

            {hasAnyFilter && (
              <Link
                href="/"
                onClick={() => {
                  setOnlyAvailablePrice(false);
                  setOnlyUrgentStock(false);
                }}
                className="text-xs font-bold text-red-600 hover:text-red-700 flex items-center gap-1 bg-red-50 px-3 py-2 rounded-xl border border-red-200"
              >
                <X className="w-3.5 h-3.5" />
                <span>Limpar</span>
              </Link>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Sidebar Limpa de Categorias e Fabricantes */}
          <aside
            className={`lg:col-span-3 space-y-5 ${
              mobileFiltersOpen ? "block" : "hidden lg:block"
            }`}
          >
            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
              <h2 className="font-extrabold text-xs text-blue-950 uppercase tracking-wider mb-3 pb-2 border-b border-slate-100 flex items-center gap-1.5">
                <Filter className="w-3.5 h-3.5 text-emerald-600" />
                <span>Departamentos Médicos</span>
              </h2>
              <ul className="space-y-1 text-xs">
                <li>
                  <Link
                    href="/"
                    className={`flex items-center justify-between py-1.5 px-2.5 rounded-lg font-semibold transition ${
                      !initialCatSlug
                        ? "bg-blue-950 text-white"
                        : "text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    <span>Todos os Produtos</span>
                    <ChevronRight className="w-3 h-3 opacity-60" />
                  </Link>
                </li>
                {categories.map((cat) => (
                  <li key={cat.id}>
                    <Link
                      href={`/?categoria=${cat.slug}${
                        initialMarcaSlug ? `&marca=${initialMarcaSlug}` : ""
                      }`}
                      className={`flex items-center justify-between py-1.5 px-2.5 rounded-lg font-medium transition ${
                        initialCatSlug === cat.slug
                          ? "bg-blue-950 text-white font-bold"
                          : "text-slate-600 hover:bg-slate-50"
                      }`}
                    >
                      <span className="truncate">{cat.nome}</span>
                      <ChevronRight className="w-3 h-3 opacity-60 shrink-0" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
              <h2 className="font-extrabold text-xs text-blue-950 uppercase tracking-wider mb-2.5 pb-2 border-b border-slate-100 flex items-center justify-between">
                <span>Fabricantes ({brands.length})</span>
                <Tag className="w-3.5 h-3.5 text-slate-400" />
              </h2>

              <div className="relative mb-2.5">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
                <input
                  type="text"
                  value={brandSearch}
                  onChange={(e) => setBrandSearch(e.target.value)}
                  placeholder="Filtrar marca..."
                  className="w-full pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:outline-none focus:border-blue-900"
                />
              </div>

              <ul className="space-y-1 text-xs max-h-72 overflow-y-auto pr-1">
                {visibleBrands.map((m) => (
                  <li key={m.id}>
                    <Link
                      href={`/?marca=${m.slug}${
                        initialCatSlug ? `&categoria=${initialCatSlug}` : ""
                      }`}
                      className={`flex items-center justify-between py-1.5 px-2.5 rounded-lg font-medium transition ${
                        initialMarcaSlug === m.slug
                          ? "bg-blue-950 text-white font-bold"
                          : "text-slate-600 hover:bg-slate-50"
                      }`}
                    >
                      <span className="truncate">{m.nome}</span>
                      <ChevronRight className="w-3 h-3 opacity-60 shrink-0" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-blue-950 text-white p-5 rounded-2xl shadow-xs text-xs space-y-2.5">
              <div className="w-9 h-9 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                <Headphones className="w-4 h-4" />
              </div>
              <h3 className="font-bold text-sm">Compras Hospitalares &amp; Licitações</h3>
              <p className="text-slate-300 leading-relaxed text-[11px]">
                Atendemos hospitais, clínicas e órgãos públicos em todo o Brasil com orçamento
                formal e faturamento PJ.
              </p>
              <a
                href={`https://wa.me/${storeSettings.whatsapp}`}
                target="_blank"
                rel="noopener noreferrer"
                className="block bg-emerald-500 hover:bg-emerald-600 text-blue-950 font-extrabold py-2.5 px-3 rounded-xl text-center transition"
              >
                Solicitar Orçamento PJ
              </a>
            </div>
          </aside>

          {/* Grade Principal de Produtos */}
          <div className="lg:col-span-9">
            {filteredProducts.length === 0 ? (
              <div className="bg-white p-12 rounded-2xl border border-slate-200 text-center space-y-4">
                <div className="w-16 h-16 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
                  <PackageOpen className="w-8 h-8" />
                </div>
                <h2 className="text-lg font-bold text-slate-800">
                  Nenhum equipamento encontrado com estes filtros
                </h2>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  Limpe os filtros aplicados ou busque por outro nome, código SKU ou fabricante.
                </p>
                <Link
                  href="/"
                  onClick={() => {
                    setOnlyAvailablePrice(false);
                    setOnlyUrgentStock(false);
                  }}
                  className="inline-block bg-blue-950 text-white text-xs font-bold px-5 py-2.5 rounded-xl"
                >
                  Exibir Catálogo Completo
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                {filteredProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
