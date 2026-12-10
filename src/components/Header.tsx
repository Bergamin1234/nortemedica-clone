"use client";

import React from "react";
import Link from "next/link";
import {
  ChevronDown,
  Headphones,
  Lock,
  Menu,
  MessageCircle,
  PackageSearch,
  Phone,
  ShieldCheck,
  Truck
} from "lucide-react";
import { useStoreData } from "@/context/CatalogOverridesContext";
import { SearchBar } from "./SearchBar";
import { CartButton } from "./CartButton";
import { CategoryIcon } from "./CategoryIcon";

export function Header() {
  const { categories, activeTheme, storeSettings } = useStoreData();
  const activeCategories = categories.filter((c) => c.ativa !== false);
  const topCategories = activeCategories.slice(0, 6);

  const logoHeightClass =
    activeTheme.logo_tamanho === "pequeno"
      ? "h-7 sm:h-9"
      : activeTheme.logo_tamanho === "grande"
        ? "h-11 sm:h-14"
        : "h-9 sm:h-11";

  return (
    <>
      {/* Top Strip Institucional */}
      <div
        style={{ backgroundColor: activeTheme.cor_primaria }}
        className="text-slate-200 text-[11px] py-1.5 border-b border-white/10"
      >
        <div className="max-w-7xl mx-auto px-4 flex flex-wrap justify-between items-center gap-2">
          <div className="flex items-center space-x-4">
            <span
              style={{ color: activeTheme.cor_secundaria }}
              className="flex items-center gap-1.5 font-semibold"
            >
              <Truck className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Enviamos para Todo o Brasil (Correios &amp; Transportadoras)</span>
            </span>
            <span className="hidden md:flex items-center gap-1.5 text-slate-200">
              <Phone className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
              <span>Televendas: {storeSettings.telefone}</span>
            </span>
          </div>

          <div className="flex items-center space-x-3.5">
            <a
              href={`https://wa.me/${storeSettings.whatsapp}`}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-white flex items-center gap-1 text-emerald-400 font-bold"
            >
              <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
              <span>WhatsApp Comercial</span>
            </a>
            <span className="text-white/25" aria-hidden="true">|</span>
            <Link href="/rastreio" className="hover:text-white transition font-medium">
              Rastrear Pedido
            </Link>
            <Link
              href="/pagina/registro-anvisa"
              className="hidden sm:inline hover:text-white transition"
            >
              Registro ANVISA
            </Link>
            <Link href="/contato" className="hidden md:inline hover:text-white transition">
              Licitações &amp; PJ
            </Link>
            <Link
              href="/admin"
              className="hover:text-emerald-300 transition font-semibold flex items-center gap-1 bg-white/10 px-2 py-0.5 rounded"
            >
              <Lock className="w-3 h-3" aria-hidden="true" />
              <span>Admin</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Main Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-40 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 py-3">
          <div className="flex items-center justify-between gap-3 md:gap-6">
            {/* Official Logo (Size controlled by activeTheme.logo_tamanho) */}
            <Link href="/" className="flex items-center group shrink-0">
              <img
                src={activeTheme.logo_url || "/images/logo.png"}
                alt={storeSettings.nome_loja}
                className={`${logoHeightClass} w-auto object-contain group-hover:opacity-95 transition`}
              />
            </Link>

            {/* Smart Search */}
            <div className="hidden sm:flex flex-1 max-w-2xl">
              <SearchBar />
            </div>

            {/* Right Actions */}
            <div className="flex items-center space-x-2 md:space-x-4 shrink-0">
              <Link
                href="/contato"
                className="hidden xl:flex items-center space-x-2 text-left group px-2.5 py-1.5 rounded-xl hover:bg-slate-50 transition"
              >
                <div className="w-8 h-8 rounded-full bg-emerald-50 text-emerald-700 flex items-center justify-center">
                  <Headphones className="w-4 h-4" aria-hidden="true" />
                </div>
                <div className="text-[11px]">
                  <span className="text-slate-400 block leading-tight">Central &amp; Cotações</span>
                  <strong className="text-slate-800 group-hover:text-blue-950">
                    Atendimento
                  </strong>
                </div>
              </Link>

              <Link
                href="/rastreio"
                className="hidden lg:flex items-center space-x-2 text-left group px-2.5 py-1.5 rounded-xl hover:bg-slate-50 transition"
              >
                <div className="w-8 h-8 rounded-full bg-blue-50 text-blue-950 flex items-center justify-center">
                  <PackageSearch className="w-4 h-4" aria-hidden="true" />
                </div>
                <div className="text-[11px]">
                  <span className="text-slate-400 block leading-tight">Meus Pedidos</span>
                  <strong className="text-slate-800 group-hover:text-blue-950">
                    Rastreio / Conta
                  </strong>
                </div>
              </Link>

              {storeSettings.estilo_negocio !== "modo_vitrine" && <CartButton />}
            </div>
          </div>

          <div className="mt-2.5 sm:hidden">
            <SearchBar mobile />
          </div>
        </div>

        {/* Category Navigation Bar */}
        <nav
          aria-label="Categorias médico-hospitalares"
          style={{ backgroundColor: activeTheme.cor_primaria }}
          className="text-white border-t border-white/10 brightness-95"
        >
          <div className="max-w-7xl mx-auto px-4 flex items-center justify-between">
            <div className="relative group py-2.5 pr-5 border-r border-white/10 shrink-0">
              <button
                type="button"
                style={{ color: activeTheme.cor_secundaria }}
                className="flex items-center space-x-2 font-extrabold text-xs uppercase tracking-wider hover:opacity-90"
              >
                <Menu className="w-4 h-4" aria-hidden="true" />
                <span>Todas as Categorias</span>
                <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
              </button>

              <div className="hidden group-hover:block absolute left-0 top-full w-80 bg-white text-slate-800 rounded-b-2xl shadow-2xl border border-slate-200 py-2 z-50 max-h-[72vh] overflow-y-auto">
                <Link
                  href="/"
                  className="flex items-center justify-between px-4 py-2.5 bg-slate-50 hover:bg-blue-50 text-xs font-extrabold text-blue-950 border-b border-slate-100"
                >
                  <span>Ver Todo o Catálogo Médico</span>
                  <span className="text-[10px] bg-blue-950 text-white px-2 py-0.5 rounded-full">
                    Todos
                  </span>
                </Link>
                {activeCategories.map((cat) => (
                  <Link
                    key={cat.id}
                    href={`/?categoria=${cat.slug}`}
                    className="flex items-center space-x-3 px-4 py-2.5 hover:bg-blue-50/60 transition border-b border-slate-50 last:border-0 text-xs font-semibold text-slate-700 hover:text-blue-950"
                  >
                    <CategoryIcon name={cat.icone} className="w-4 h-4 text-blue-900 shrink-0" />
                    <span>{cat.nome}</span>
                  </Link>
                ))}
              </div>
            </div>

            <div className="hidden md:flex items-center space-x-5 text-xs font-semibold overflow-x-auto py-2.5 px-4">
              {topCategories.map((cat) => (
                <Link
                  key={cat.id}
                  href={`/?categoria=${cat.slug}`}
                  className="text-slate-100 hover:text-emerald-300 whitespace-nowrap transition"
                >
                  {cat.nome}
                </Link>
              ))}
            </div>

            <div className="hidden xl:flex items-center space-x-2 text-[11px] text-slate-200 shrink-0">
              <ShieldCheck className="w-4 h-4 text-emerald-400" aria-hidden="true" />
              <span className="font-semibold">Produtos Certificados ANVISA &amp; NF-e</span>
            </div>
          </div>
        </nav>
      </header>
    </>
  );
}
