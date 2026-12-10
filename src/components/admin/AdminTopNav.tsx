"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Bell,
  ChevronDown,
  ExternalLink,
  HelpCircle,
  LayoutDashboard,
  LogOut,
  Package,
  Palette,
  Search,
  Settings,
  ShoppingBag,
  Sparkles,
  UserCheck,
  Users,
  X
} from "lucide-react";
import { useStoreData } from "@/context/CatalogOverridesContext";
import { formatBRL } from "@/lib/constants";

export type AdminSection =
  | "dashboard"
  | "clientes"
  | "clientes_duvidas"
  | "clientes_afiliados"
  | "produtos"
  | "produtos_novo"
  | "produtos_estoque_baixo"
  | "produtos_categorias"
  | "produtos_gestao_estoque"
  | "pedidos"
  | "pedidos_manual"
  | "pedidos_aguardando"
  | "pedidos_atrasados"
  | "pedidos_abandonados"
  | "config_temas"
  | "config_envio"
  | "config_pagamento"
  | "config_cupons"
  | "config_empresa"
  | "config_emails"
  | "config_relatorios"
  | "config_buscas"
  | "config_auditoria"
  | "config_ferramentas";

interface AdminTopNavProps {
  activeSection: AdminSection;
  onNavigate: (section: AdminSection, payloadId?: string | number) => void;
  onOpenMarketing: () => void;
}

export function AdminTopNav({
  activeSection,
  onNavigate,
  onOpenMarketing
}: AdminTopNavProps) {
  const router = useRouter();
  const {
    allAdminProducts,
    orders,
    customers,
    activeTheme,
    timeline,
    markAllTimelineRead
  } = useStoreData();

  const [globalQuery, setGlobalQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);

  const unreadCount = useMemo(
    () => timeline.filter((t) => !t.lido).length,
    [timeline]
  );

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const globalResults = useMemo(() => {
    const q = globalQuery.trim().toLowerCase();
    if (q.length < 2) return null;

    const matchedProducts = allAdminProducts
      .filter(
        (p) =>
          p.nome.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q) ||
          p.marca_nome.toLowerCase().includes(q)
      )
      .slice(0, 4);

    const matchedOrders = orders
      .filter(
        (o) =>
          o.codigo_pedido.toLowerCase().includes(q) ||
          o.nome_cliente.toLowerCase().includes(q) ||
          (o.codigo_rastreio && o.codigo_rastreio.toLowerCase().includes(q))
      )
      .slice(0, 3);

    const matchedCustomers = customers
      .filter(
        (c) =>
          c.nome.toLowerCase().includes(q) ||
          c.email.toLowerCase().includes(q) ||
          c.documento.includes(q)
      )
      .slice(0, 3);

    return { matchedProducts, matchedOrders, matchedCustomers };
  }, [globalQuery, allAdminProducts, orders, customers]);

  async function handleLogout() {
    try {
      await fetch("/api/admin/auth/logout", { method: "POST" });
    } catch {
      // ignore
    }
    router.replace("/admin/login");
    router.refresh();
  }

  const isGroupActive = (prefix: string) => activeSection.startsWith(prefix);

  return (
    <>
      <header className="bg-blue-950 text-white sticky top-0 z-40 shadow-md border-b border-blue-900">
        {/* Upper Global Bar */}
        <div className="max-w-[1440px] mx-auto px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 border-b border-blue-900/80">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate("dashboard")}
              className="flex items-center gap-2.5 text-left group"
            >
              <img
                src="/images/logo-white.png"
                alt="Norte Médica"
                className="h-7 sm:h-8 w-auto object-contain"
              />
              <span className="bg-emerald-500 text-blue-950 text-[10px] font-black px-2 py-0.5 rounded uppercase tracking-wider">
                Admin
              </span>
            </button>
          </div>

          {/* Global Search Input */}
          <div ref={searchRef} className="relative flex-1 max-w-md mx-2">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-2.5 pointer-events-none" />
              <input
                type="search"
                value={globalQuery}
                onChange={(e) => {
                  setGlobalQuery(e.target.value);
                  setSearchOpen(true);
                }}
                onFocus={() => globalQuery.trim().length >= 2 && setSearchOpen(true)}
                placeholder="O que você procura? (Produto, SKU, Pedido, Cliente...)"
                className="w-full pl-9 pr-8 py-2 bg-blue-900/70 hover:bg-blue-900 focus:bg-white text-white focus:text-slate-900 placeholder-slate-400 rounded-xl text-xs border border-blue-800 focus:border-emerald-400 focus:outline-none transition"
              />
              {globalQuery && (
                <button
                  type="button"
                  onClick={() => {
                    setGlobalQuery("");
                    setSearchOpen(false);
                  }}
                  className="absolute right-2.5 top-2 text-slate-400 hover:text-slate-600"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {searchOpen && globalResults && (
              <div className="absolute left-0 right-0 top-full mt-1.5 bg-white text-slate-800 rounded-2xl shadow-2xl border border-slate-200 overflow-hidden z-50 text-xs max-h-96 overflow-y-auto">
                {globalResults.matchedProducts.length === 0 &&
                globalResults.matchedOrders.length === 0 &&
                globalResults.matchedCustomers.length === 0 ? (
                  <div className="p-4 text-center text-slate-500">
                    Nenhum registro encontrado para &ldquo;{globalQuery}&rdquo;.
                  </div>
                ) : (
                  <>
                    {globalResults.matchedProducts.length > 0 && (
                      <div>
                        <div className="px-3 py-1.5 bg-slate-50 font-extrabold text-[10px] text-slate-500 uppercase">
                          Produtos ({globalResults.matchedProducts.length})
                        </div>
                        {globalResults.matchedProducts.map((p) => (
                          <button
                            key={p.id}
                            type="button"
                            onClick={() => {
                              setSearchOpen(false);
                              onNavigate("produtos", p.id);
                            }}
                            className="w-full text-left px-3.5 py-2.5 hover:bg-blue-50 flex items-center justify-between gap-2 border-b border-slate-100"
                          >
                            <span className="truncate font-semibold">{p.nome}</span>
                            <span className="font-mono text-[10px] text-slate-400 shrink-0">
                              SKU {p.sku}
                            </span>
                          </button>
                        ))}
                      </div>
                    )}

                    {globalResults.matchedOrders.length > 0 && (
                      <div>
                        <div className="px-3 py-1.5 bg-slate-50 font-extrabold text-[10px] text-slate-500 uppercase">
                          Pedidos ({globalResults.matchedOrders.length})
                        </div>
                        {globalResults.matchedOrders.map((o) => (
                          <button
                            key={o.codigo_pedido}
                            type="button"
                            onClick={() => {
                              setSearchOpen(false);
                              onNavigate("pedidos", o.codigo_pedido);
                            }}
                            className="w-full text-left px-3.5 py-2.5 hover:bg-blue-50 flex items-center justify-between gap-2 border-b border-slate-100"
                          >
                            <span className="font-mono font-bold text-blue-950">
                              #{o.codigo_pedido} • {o.nome_cliente}
                            </span>
                            <span className="font-bold text-emerald-600 shrink-0">
                              {formatBRL(o.total)}
                            </span>
                          </button>
                        ))}
                      </div>
                    )}

                    {globalResults.matchedCustomers.length > 0 && (
                      <div>
                        <div className="px-3 py-1.5 bg-slate-50 font-extrabold text-[10px] text-slate-500 uppercase">
                          Clientes ({globalResults.matchedCustomers.length})
                        </div>
                        {globalResults.matchedCustomers.map((c) => (
                          <button
                            key={c.id}
                            type="button"
                            onClick={() => {
                              setSearchOpen(false);
                              onNavigate("clientes", c.id);
                            }}
                            className="w-full text-left px-3.5 py-2.5 hover:bg-blue-50 flex items-center justify-between gap-2 border-b border-slate-100"
                          >
                            <span className="font-semibold">{c.nome}</span>
                            <span className="text-[11px] text-slate-400">
                              {c.cidade}/{c.estado}
                            </span>
                          </button>
                        ))}
                      </div>
                    )}
                  </>
                )}
              </div>
            )}
          </div>

          {/* Right Quick Shortcuts */}
          <div className="flex items-center gap-2 text-xs">
            <button
              type="button"
              onClick={() => onNavigate("config_temas")}
              className="hidden xl:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-900 hover:bg-blue-800 text-emerald-300 font-bold transition"
              title="Gerenciar Temas e Aparência da Loja"
            >
              <Palette className="w-3.5 h-3.5" />
              <span>{activeTheme.codigo_tema}</span>
            </button>

            <button
              type="button"
              onClick={onOpenMarketing}
              className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-400 text-blue-950 font-extrabold hover:opacity-95 transition shadow-xs"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Gustavo Mkt</span>
            </button>

            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-900 hover:bg-blue-800 text-slate-100 font-semibold transition"
              title="Abrir vitrine pública em nova aba"
            >
              <ExternalLink className="w-3.5 h-3.5 text-emerald-400" />
              <span className="hidden sm:inline">Abrir Loja</span>
            </Link>

            <div ref={notifRef} className="relative">
              <button
                type="button"
                onClick={() => {
                  setNotifOpen((v) => !v);
                  if (!notifOpen && unreadCount > 0) markAllTimelineRead();
                }}
                aria-label="Central de notificações"
                className="relative p-2 rounded-xl bg-blue-900 hover:bg-blue-800 transition"
              >
                <Bell className="w-4 h-4 text-slate-200" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-600 text-white text-[10px] font-black w-4 h-4 rounded-full flex items-center justify-center">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 top-full mt-2 w-80 bg-white text-slate-800 rounded-2xl shadow-2xl border border-slate-200 overflow-hidden z-50">
                  <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                    <strong className="text-xs text-blue-950">Central de Notificações</strong>
                    <span className="text-[10px] text-emerald-700 font-bold">Tempo Real</span>
                  </div>
                  <div className="max-h-72 overflow-y-auto divide-y divide-slate-100 text-xs">
                    {timeline.slice(0, 6).map((ev) => (
                      <div key={ev.id} className="p-3 hover:bg-slate-50">
                        <strong className="block text-slate-800 text-[11px]">{ev.titulo}</strong>
                        <p className="text-[11px] text-slate-500 line-clamp-2 mt-0.5">
                          {ev.descricao}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => setHelpOpen(true)}
              aria-label="Central de Ajuda"
              title="Ajuda do Painel"
              className="p-2 rounded-xl bg-blue-900 hover:bg-blue-800 transition"
            >
              <HelpCircle className="w-4 h-4 text-slate-200" />
            </button>

            {/* Minha Conta Dropdown */}
            <div className="relative group hidden lg:block">
              <button
                type="button"
                onClick={() => onNavigate("config_empresa")}
                className="flex items-center gap-1.5 pl-2 border-l border-blue-800 text-[11px] text-slate-200 hover:text-white py-1"
              >
                <UserCheck className="w-3.5 h-3.5 text-emerald-400" />
                <span className="font-bold">Minha Conta</span>
                <ChevronDown className="w-3 h-3 opacity-70" />
              </button>
              <div className="hidden group-hover:block absolute right-0 top-full w-56 bg-white text-slate-800 rounded-xl shadow-2xl border border-slate-200 py-1.5 z-50 text-xs">
                <button
                  type="button"
                  onClick={() => onNavigate("config_empresa")}
                  className="w-full text-left px-4 py-2 hover:bg-slate-50 font-semibold"
                >
                  Dados Cadastrais (CNPJ / IE)
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate("config_auditoria")}
                  className="w-full text-left px-4 py-2 hover:bg-slate-50 font-semibold"
                >
                  Controle de Alterações
                </button>
              </div>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold transition"
              title="Encerrar sessão administrativa"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Sair</span>
            </button>
          </div>
        </div>

        {/* Lower Navigation Bar: Complete Official LojaVirtual Menu & Submenu Tree */}
        <nav
          aria-label="Menu principal administrativo"
          className="max-w-[1440px] mx-auto px-4 flex items-center gap-1 overflow-x-auto sm:overflow-visible text-xs font-bold"
        >
          <button
            type="button"
            onClick={() => onNavigate("dashboard")}
            className={`px-3.5 py-2.5 border-b-2 flex items-center gap-1.5 whitespace-nowrap transition ${
              activeSection === "dashboard"
                ? "border-emerald-400 text-emerald-400 bg-blue-900/40"
                : "border-transparent text-slate-200 hover:text-white hover:bg-blue-900/30"
            }`}
          >
            <LayoutDashboard className="w-3.5 h-3.5" />
            <span>Visão Geral</span>
          </button>

          {/* Menu: Clientes */}
          <div className="relative group">
            <button
              type="button"
              onClick={() => onNavigate("clientes")}
              className={`px-3.5 py-2.5 border-b-2 flex items-center gap-1.5 whitespace-nowrap transition ${
                isGroupActive("clientes")
                  ? "border-emerald-400 text-emerald-400 bg-blue-900/40"
                  : "border-transparent text-slate-200 hover:text-white hover:bg-blue-900/30"
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              <span>Clientes</span>
              <ChevronDown className="w-3 h-3 opacity-70" />
            </button>
            <div className="hidden group-hover:block absolute left-0 top-full w-60 bg-white text-slate-800 rounded-b-xl shadow-xl border border-slate-200 py-1.5 z-50">
              <button
                type="button"
                onClick={() => onNavigate("clientes")}
                className="w-full text-left px-4 py-2 hover:bg-slate-50 font-semibold"
              >
                Listar / Adicionar Clientes (PF &amp; PJ)
              </button>
              <button
                type="button"
                onClick={() => onNavigate("clientes_duvidas")}
                className="w-full text-left px-4 py-2 hover:bg-slate-50 font-semibold"
              >
                Dúvidas Técnicas nos Produtos
              </button>
              <button
                type="button"
                onClick={() => onNavigate("clientes_afiliados")}
                className="w-full text-left px-4 py-2 hover:bg-slate-50 font-semibold"
              >
                Afiliados &amp; Representantes
              </button>
            </div>
          </div>

          {/* Menu: Produtos */}
          <div className="relative group">
            <button
              type="button"
              onClick={() => onNavigate("produtos")}
              className={`px-3.5 py-2.5 border-b-2 flex items-center gap-1.5 whitespace-nowrap transition ${
                isGroupActive("produtos")
                  ? "border-emerald-400 text-emerald-400 bg-blue-900/40"
                  : "border-transparent text-slate-200 hover:text-white hover:bg-blue-900/30"
              }`}
            >
              <Package className="w-3.5 h-3.5" />
              <span>Produtos ({allAdminProducts.length})</span>
              <ChevronDown className="w-3 h-3 opacity-70" />
            </button>
            <div className="hidden group-hover:block absolute left-0 top-full w-64 bg-white text-slate-800 rounded-b-xl shadow-xl border border-slate-200 py-1.5 z-50">
              <button
                type="button"
                onClick={() => onNavigate("produtos_novo")}
                className="w-full text-left px-4 py-2 hover:bg-emerald-50 text-emerald-700 font-bold"
              >
                + Adicionar Novo Produto
              </button>
              <button
                type="button"
                onClick={() => onNavigate("produtos")}
                className="w-full text-left px-4 py-2 hover:bg-slate-50 font-semibold"
              >
                Listar Todos os Produtos
              </button>
              <button
                type="button"
                onClick={() => onNavigate("produtos_categorias")}
                className="w-full text-left px-4 py-2 hover:bg-slate-50 font-semibold"
              >
                Categorias de Produto
              </button>
              <button
                type="button"
                onClick={() => onNavigate("produtos_gestao_estoque")}
                className="w-full text-left px-4 py-2 hover:bg-slate-50 font-semibold"
              >
                Gestão de Estoque &amp; XML Marketplaces
              </button>
              <button
                type="button"
                onClick={() => onNavigate("produtos_estoque_baixo")}
                className="w-full text-left px-4 py-2 hover:bg-amber-50 text-amber-800 font-semibold"
              >
                Estoque Baixo / &ldquo;Está Acabando&rdquo;
              </button>
            </div>
          </div>

          {/* Menu: Pedidos */}
          <div className="relative group">
            <button
              type="button"
              onClick={() => onNavigate("pedidos")}
              className={`px-3.5 py-2.5 border-b-2 flex items-center gap-1.5 whitespace-nowrap transition ${
                isGroupActive("pedidos")
                  ? "border-emerald-400 text-emerald-400 bg-blue-900/40"
                  : "border-transparent text-slate-200 hover:text-white hover:bg-blue-900/30"
              }`}
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>Pedidos ({orders.length})</span>
              <ChevronDown className="w-3 h-3 opacity-70" />
            </button>
            <div className="hidden group-hover:block absolute left-0 top-full w-60 bg-white text-slate-800 rounded-b-xl shadow-xl border border-slate-200 py-1.5 z-50">
              <button
                type="button"
                onClick={() => onNavigate("pedidos_manual")}
                className="w-full text-left px-4 py-2 hover:bg-emerald-50 text-emerald-700 font-bold"
              >
                + Adicionar Pedido Manual
              </button>
              <button
                type="button"
                onClick={() => onNavigate("pedidos")}
                className="w-full text-left px-4 py-2 hover:bg-slate-50 font-semibold"
              >
                Listar Todos os Pedidos
              </button>
              <button
                type="button"
                onClick={() => onNavigate("pedidos_aguardando")}
                className="w-full text-left px-4 py-2 hover:bg-slate-50 font-semibold"
              >
                Aguardando Envio
              </button>
              <button
                type="button"
                onClick={() => onNavigate("pedidos_atrasados")}
                className="w-full text-left px-4 py-2 hover:bg-red-50 text-red-700 font-semibold"
              >
                Pedidos Atrasados
              </button>
              <button
                type="button"
                onClick={() => onNavigate("pedidos_abandonados")}
                className="w-full text-left px-4 py-2 hover:bg-amber-50 text-amber-800 font-semibold"
              >
                Carrinho Abandonado (24h)
              </button>
            </div>
          </div>

          {/* Dedicated Shortcut: Temas / Aparência */}
          <button
            type="button"
            onClick={() => onNavigate("config_temas")}
            className={`px-3.5 py-2.5 border-b-2 flex items-center gap-1.5 whitespace-nowrap transition ${
              activeSection === "config_temas"
                ? "border-emerald-400 text-emerald-400 bg-blue-900/40"
                : "border-transparent text-slate-200 hover:text-white hover:bg-blue-900/30"
            }`}
          >
            <Palette className="w-3.5 h-3.5" />
            <span>Temas &amp; Aparência</span>
          </button>

          {/* Menu: Configurações (All 12 LojaVirtual items!) */}
          <div className="relative group">
            <button
              type="button"
              onClick={() => onNavigate("config_envio")}
              className={`px-3.5 py-2.5 border-b-2 flex items-center gap-1.5 whitespace-nowrap transition ${
                isGroupActive("config_") && activeSection !== "config_temas"
                  ? "border-emerald-400 text-emerald-400 bg-blue-900/40"
                  : "border-transparent text-slate-200 hover:text-white hover:bg-blue-900/30"
              }`}
            >
              <Settings className="w-3.5 h-3.5" />
              <span>Configurações</span>
              <ChevronDown className="w-3 h-3 opacity-70" />
            </button>
            <div className="hidden group-hover:block absolute right-0 sm:left-0 top-full w-68 bg-white text-slate-800 rounded-b-xl shadow-xl border border-slate-200 py-1.5 z-50">
              <button
                type="button"
                onClick={() => onNavigate("config_temas")}
                className="w-full text-left px-4 py-2 hover:bg-blue-50 text-blue-950 font-bold"
              >
                Aparência da Loja (Temas)
              </button>
              <button
                type="button"
                onClick={() => onNavigate("config_empresa")}
                className="w-full text-left px-4 py-2 hover:bg-slate-50 font-semibold"
              >
                Configurações Gerais, Apps &amp; Páginas
              </button>
              <button
                type="button"
                onClick={() => onNavigate("config_envio")}
                className="w-full text-left px-4 py-2 hover:bg-slate-50 font-semibold"
              >
                Formas de Envio (Correios &amp; Eucatur)
              </button>
              <button
                type="button"
                onClick={() => onNavigate("config_pagamento")}
                className="w-full text-left px-4 py-2 hover:bg-slate-50 font-semibold"
              >
                Formas de Pagamento (PIX, BB &amp; Cielo)
              </button>
              <button
                type="button"
                onClick={() => onNavigate("config_cupons")}
                className="w-full text-left px-4 py-2 hover:bg-slate-50 font-semibold"
              >
                Promoções, Atacado &amp; Cupons
              </button>
              <button
                type="button"
                onClick={() => onNavigate("config_emails")}
                className="w-full text-left px-4 py-2 hover:bg-slate-50 font-semibold"
              >
                E-mails Automáticos
              </button>
              <button
                type="button"
                onClick={() => onNavigate("config_relatorios")}
                className="w-full text-left px-4 py-2 hover:bg-slate-50 font-semibold"
              >
                Relatórios Financeiros &amp; Produtos
              </button>
              <button
                type="button"
                onClick={() => onNavigate("config_buscas")}
                className="w-full text-left px-4 py-2 hover:bg-slate-50 font-semibold"
              >
                Histórico de Buscas
              </button>
              <button
                type="button"
                onClick={() => onNavigate("config_auditoria")}
                className="w-full text-left px-4 py-2 hover:bg-slate-50 font-semibold"
              >
                Controle de Alterações (Logs)
              </button>
              <button
                type="button"
                onClick={() => onNavigate("config_ferramentas")}
                className="w-full text-left px-4 py-2 hover:bg-slate-50 font-semibold"
              >
                Ferramentas Úteis
              </button>
            </div>
          </div>
        </nav>
      </header>

      {/* Help Modal */}
      {helpOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/70 flex items-center justify-center p-4"
          onClick={() => setHelpOpen(false)}
        >
          <div
            className="bg-white rounded-3xl max-w-lg w-full p-6 space-y-4 shadow-2xl text-xs"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b pb-3">
              <h2 className="text-base font-black text-blue-950">
                Central de Ajuda Norte Médica
              </h2>
              <button
                type="button"
                onClick={() => setHelpOpen(false)}
                className="p-1.5 rounded-full bg-slate-100 hover:bg-slate-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <ul className="space-y-2.5 text-slate-700 leading-relaxed">
              <li>
                <strong>• Temas &amp; Aparência:</strong> Alterne entre o <em>TEMA 13</em> e os
                demais temas salvos, ajuste tamanho de logo, cores, 3 ou 4 colunas, estilo dos cards
                e marca d&apos;água em tempo real.
              </li>
              <li>
                <strong>• Frete Oficial Sincronizado:</strong> Contratos Correios{" "}
                <code>03220</code> (SEDEX), <code>03298</code> (PAC), Cartão{" "}
                <code>0079840280</code> e regras <em>Eucatur RO/AC</em> já configurados.
              </li>
              <li>
                <strong>• Pagamentos Oficiais:</strong> PIX (<code>financeiro@nortemedica.com</code>
                ), Depósito Banco do Brasil (<code>Ag 0102-3 / CC 112802-7</code>) e Tabela Cielo
                até 12x já prontos.
              </li>
            </ul>
          </div>
        </div>
      )}
    </>
  );
}
