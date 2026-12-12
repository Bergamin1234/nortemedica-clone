"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Eye,
  MapPin,
  MessageCircle,
  Save,
  Search,
  Truck,
  UserCheck,
  X
} from "lucide-react";
import { useStoreData } from "@/context/CatalogOverridesContext";
import { formatBRL } from "@/lib/constants";
import type { OrderRecord, OrderStatus } from "@/lib/types";
import type { AdminSection } from "./AdminTopNav";

const ORDER_STATUSES: OrderStatus[] = [
  "Aguardando pagamento",
  "Pago",
  "Aguardando envio",
  "Enviado",
  "Entregue",
  "Atrasado",
  "Cancelado"
];

const PAGE_SIZE = 30;

function getStatusBadgeStyle(status: string): string {
  switch (status) {
    case "Pago":
    case "Entregue":
      return "bg-emerald-50 text-emerald-700 border-emerald-200";
    case "Enviado":
      return "bg-blue-50 text-blue-800 border-blue-200";
    case "Aguardando envio":
      return "bg-amber-50 text-amber-800 border-amber-200";
    case "Atrasado":
    case "Cancelado":
      return "bg-red-50 text-red-700 border-red-200";
    default:
      return "bg-slate-100 text-slate-700 border-slate-200";
  }
}

export function AdminOrdersManager({
  initialStatusFilter = "",
  focusOrderCode = null,
  onNavigate,
  onNotify
}: {
  initialStatusFilter?: string;
  focusOrderCode?: string | null;
  onNavigate?: (section: AdminSection, payloadId?: string | number) => void;
  onNotify: (msg: string) => void;
}) {
  const { orders, customers, updateOrder } = useStoreData();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState(initialStatusFilter);
  const [page, setPage] = useState(1);
  const [selectedOrder, setSelectedOrder] = useState<OrderRecord | null>(null);
  const [trackingDraft, setTrackingDraft] = useState("");
  const [statusDraft, setStatusDraft] = useState("");

  useEffect(() => {
    setStatusFilter(initialStatusFilter);
    setPage(1);
  }, [initialStatusFilter]);

  useEffect(() => {
    if (focusOrderCode) {
      const found = orders.find((o) => o.codigo_pedido === focusOrderCode);
      if (found) {
        setSelectedOrder(found);
        setTrackingDraft(found.codigo_rastreio || "");
        setStatusDraft(found.status_pedido);
      }
    }
  }, [focusOrderCode, orders]);

  const countForStatus = (st: OrderStatus) => {
    if (st === "Atrasado") {
      return orders.filter((o) => o.status_pedido === "Atrasado" || Boolean(o.atrasado)).length;
    }
    return orders.filter((o) => o.status_pedido === st).length;
  };

  const filteredOrders = useMemo(() => {
    return orders.filter((o) => {
      if (statusFilter === "Atrasado") {
        if (o.status_pedido !== "Atrasado" && !o.atrasado) return false;
      } else if (statusFilter && o.status_pedido !== statusFilter) {
        return false;
      }

      if (search.trim()) {
        const q = search.trim().toLowerCase();
        const match =
          o.codigo_pedido.toLowerCase().includes(q) ||
          (o.cliente_id && o.cliente_id.toLowerCase().includes(q)) ||
          o.nome_cliente.toLowerCase().includes(q) ||
          o.email.toLowerCase().includes(q) ||
          o.documento.toLowerCase().includes(q) ||
          o.cidade.toLowerCase().includes(q) ||
          o.estado.toLowerCase().includes(q) ||
          (o.gateway_pagamento && o.gateway_pagamento.toLowerCase().includes(q)) ||
          (o.codigo_rastreio && o.codigo_rastreio.toLowerCase().includes(q)) ||
          o.itens.some(
            (it) =>
              it.nome_produto.toLowerCase().includes(q) ||
              (it.sku && it.sku.toLowerCase().includes(q))
          );
        if (!match) return false;
      }
      return true;
    });
  }, [orders, statusFilter, search]);

  const totalPages = Math.max(1, Math.ceil(filteredOrders.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pagedOrders = useMemo(
    () => filteredOrders.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE),
    [filteredOrders, safePage]
  );

  // Find cross-referenced customer record for selectedOrder
  const linkedCustomer = useMemo(() => {
    if (!selectedOrder) return null;
    if (selectedOrder.cliente_id) {
      const byId = customers.find((c) => c.id === selectedOrder.cliente_id);
      if (byId) return byId;
    }
    if (selectedOrder.email) {
      const em = selectedOrder.email.toLowerCase();
      const byEmail = customers.find((c) => c.email.toLowerCase() === em);
      if (byEmail) return byEmail;
    }
    return null;
  }, [selectedOrder, customers]);

  function openDetail(o: OrderRecord) {
    setSelectedOrder(o);
    setTrackingDraft(o.codigo_rastreio || "");
    setStatusDraft(o.status_pedido);
  }

  function handleSaveOrderDetails(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedOrder) return;
    const nextStatus =
      trackingDraft.trim() && statusDraft === "Aguardando envio" ? "Enviado" : statusDraft;
    updateOrder(selectedOrder.codigo_pedido, {
      status_pedido: nextStatus,
      atrasado: nextStatus === "Entregue" || nextStatus === "Cancelado" ? false : selectedOrder.atrasado,
      codigo_rastreio: trackingDraft.trim() || undefined
    });
    onNotify(`Pedido #${selectedOrder.codigo_pedido} atualizado (${nextStatus})!`);
    setSelectedOrder(null);
  }

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-lg font-black text-blue-950">
            Gestão de Pedidos &amp; Expedição ({orders.length} pedidos reais sincronizados)
          </h1>
          <p className="text-xs text-slate-500">
            Histórico completo LojaVirtual cruzado com clientes PF/PJ, rastreios Correios/Eucatur e catálogo isolado
          </p>
        </div>

        {/* Status Quick Pills */}
        <div className="flex flex-wrap gap-1.5 text-xs">
          <button
            type="button"
            onClick={() => {
              setStatusFilter("");
              setPage(1);
            }}
            className={`px-3 py-1.5 rounded-xl font-bold border ${
              !statusFilter
                ? "bg-blue-950 text-white border-blue-950"
                : "bg-slate-50 text-slate-600 border-slate-200"
            }`}
          >
            Todos ({orders.length})
          </button>
          {ORDER_STATUSES.map((st) => {
            const count = countForStatus(st);
            if (count === 0 && st === "Pago") return null;
            return (
              <button
                key={st}
                type="button"
                onClick={() => {
                  setStatusFilter(st);
                  setPage(1);
                }}
                className={`px-3 py-1.5 rounded-xl font-bold border ${
                  statusFilter === st
                    ? "bg-blue-950 text-white border-blue-950"
                    : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
                }`}
              >
                {st} ({count})
              </button>
            );
          })}
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-4 bg-slate-50/70 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 flex-1 min-w-[260px]">
            <Search className="w-4 h-4 text-slate-400 shrink-0" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Buscar nos 264 pedidos por código (#7462843), cliente, CPF/CNPJ, produto, SKU, cidade, UF ou rastreio..."
              className="flex-1 bg-transparent focus:outline-none"
            />
            {search && (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setPage(1);
                }}
                className="text-slate-400"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <span className="text-[11px] font-bold text-slate-500">
            Exibindo {pagedOrders.length} de {filteredOrders.length} pedido(s)
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-[10px] font-extrabold uppercase text-slate-500">
              <tr>
                <th className="py-3 px-4">Pedido / Data</th>
                <th className="py-3 px-4">Cliente &amp; Destino</th>
                <th className="py-3 px-4">Itens &amp; Envio</th>
                <th className="py-3 px-4">Valores / Gateway</th>
                <th className="py-3 px-4">Status Operacional</th>
                <th className="py-3 px-4 text-right">Detalhes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {pagedOrders.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-slate-400">
                    Nenhum pedido encontrado com os filtros selecionados.
                  </td>
                </tr>
              ) : (
                pagedOrders.map((o) => (
                  <tr key={o.codigo_pedido} className="hover:bg-slate-50">
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-1.5">
                        <strong className="font-mono font-black text-blue-950">
                          #{o.codigo_pedido}
                        </strong>
                        {o.atrasado && (
                          <span
                            title="Prazo operacional em atraso"
                            className="inline-flex items-center px-1.5 py-0.5 rounded bg-red-50 text-red-700 text-[10px] font-extrabold border border-red-200"
                          >
                            <AlertTriangle className="w-2.5 h-2.5 mr-0.5" /> Atraso
                          </span>
                        )}
                      </div>
                      <span className="text-[11px] text-slate-400 block">
                        {new Date(o.created_at).toLocaleString("pt-BR", {
                          day: "2-digit",
                          month: "2-digit",
                          year: "numeric",
                          hour: "2-digit",
                          minute: "2-digit"
                        })}
                      </span>
                    </td>

                    <td className="py-3.5 px-4">
                      <strong className="text-slate-800 block">{o.nome_cliente}</strong>
                      <span className="text-[11px] text-slate-500">
                        {o.tipo_cliente}
                        {o.cliente_id ? ` (#${o.cliente_id})` : ""} •{" "}
                        {o.cidade ? `${o.cidade}/` : ""}
                        {o.estado}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 max-w-xs">
                      <span className="text-[11px] font-semibold text-slate-800 block truncate">
                        {o.itens[0]
                          ? `${o.itens[0].quantidade}x ${o.itens[0].nome_produto}${
                              o.itens.length > 1 ? ` (+${o.itens.length - 1})` : ""
                            }`
                          : o.frete_tipo}
                      </span>
                      <span className="text-[11px] text-slate-500 block">
                        {o.frete_tipo}
                        {o.codigo_rastreio ? (
                          <span className="font-mono text-emerald-700 font-bold ml-1.5">
                            📦 {o.codigo_rastreio}
                          </span>
                        ) : null}
                      </span>
                    </td>

                    <td className="py-3.5 px-4">
                      <strong className="text-emerald-600 font-black text-sm block">
                        {formatBRL(o.total)}
                      </strong>
                      <span className="text-[10px] text-slate-500">
                        {o.gateway_pagamento || o.metodo_pagamento} • Frete{" "}
                        {formatBRL(o.frete_valor)}
                      </span>
                    </td>

                    <td className="py-3.5 px-4">
                      <select
                        value={o.status_pedido}
                        onChange={(e) => {
                          updateOrder(o.codigo_pedido, { status_pedido: e.target.value });
                          onNotify(
                            `Status do pedido #${o.codigo_pedido} alterado para "${e.target.value}".`
                          );
                        }}
                        className={`border rounded-xl px-2.5 py-1.5 text-xs font-extrabold ${getStatusBadgeStyle(
                          o.status_pedido
                        )}`}
                      >
                        {ORDER_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                      {o.sub_status && (
                        <span className="block text-[10px] text-slate-400 mt-0.5 font-semibold">
                          {o.sub_status}
                        </span>
                      )}
                    </td>

                    <td className="py-3.5 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => openDetail(o)}
                        className="px-3 py-1.5 rounded-xl bg-blue-950 hover:bg-emerald-600 text-white font-bold inline-flex items-center gap-1.5 transition"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Gerenciar</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        {totalPages > 1 && (
          <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-xs">
            <span className="text-slate-500 font-semibold">
              Página {safePage} de {totalPages} ({filteredOrders.length} pedidos)
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="px-3 py-1.5 rounded-xl border bg-white disabled:opacity-40 font-bold inline-flex items-center gap-1"
              >
                <ChevronLeft className="w-3.5 h-3.5" /> Anterior
              </button>
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="px-3 py-1.5 rounded-xl border bg-white disabled:opacity-40 font-bold inline-flex items-center gap-1"
              >
                Próxima <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Order Detail & Tracking Modal */}
      {selectedOrder && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
          onClick={() => setSelectedOrder(null)}
        >
          <div
            className="bg-white rounded-3xl max-w-3xl w-full shadow-2xl border border-slate-200 overflow-hidden my-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-blue-950 text-white px-6 py-4 flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="font-black text-base font-mono">
                    Pedido #{selectedOrder.codigo_pedido}
                  </h2>
                  {selectedOrder.sub_status && (
                    <span className="bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 text-[10px] font-bold px-2 py-0.5 rounded-full">
                      {selectedOrder.sub_status}
                    </span>
                  )}
                </div>
                <span className="text-[11px] text-slate-300">
                  Realizado em {new Date(selectedOrder.created_at).toLocaleString("pt-BR")}
                  {selectedOrder.dispositivo_origem
                    ? ` • Dispositivo: ${selectedOrder.dispositivo_origem}`
                    : ""}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-red-600 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveOrderDetails} className="p-6 space-y-5 text-xs">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-1">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-extrabold text-blue-950 uppercase text-[10px]">
                      Dados do Cliente ({selectedOrder.tipo_cliente}
                      {selectedOrder.cliente_id ? ` • Cód. #${selectedOrder.cliente_id}` : ""})
                    </span>
                    {linkedCustomer && onNavigate && (
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedOrder(null);
                          onNavigate("clientes", linkedCustomer.id);
                        }}
                        className="text-[11px] font-extrabold text-blue-900 hover:underline inline-flex items-center gap-1"
                      >
                        <UserCheck className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Abrir Ficha ({linkedCustomer.total_pedidos} ped.)</span>
                      </button>
                    )}
                  </div>
                  <p className="font-bold text-slate-900">{selectedOrder.nome_cliente}</p>
                  <p>CPF/CNPJ: {selectedOrder.documento || "Não informado"}</p>
                  <p>E-mail: {selectedOrder.email}</p>
                  <p>Telefone: {selectedOrder.telefone || "Não informado"}</p>
                </div>

                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-1">
                  <span className="font-extrabold text-blue-950 uppercase text-[10px] flex items-center gap-1 mb-1">
                    <MapPin className="w-3 h-3 text-red-600" /> Endereço &amp; Frete Escolhido
                  </span>
                  <p className="font-semibold text-slate-800">
                    {selectedOrder.endereco
                      ? `${selectedOrder.endereco}, ${selectedOrder.numero} ${selectedOrder.complemento || ""}`
                      : "Endereço registrado no cadastro"}
                  </p>
                  <p>
                    {selectedOrder.bairro ? `${selectedOrder.bairro} — ` : ""}
                    {selectedOrder.cidade ? `${selectedOrder.cidade}/` : ""}
                    {selectedOrder.estado}
                  </p>
                  {selectedOrder.cep && <p className="font-mono">CEP: {selectedOrder.cep}</p>}
                  <p className="pt-1 font-bold text-blue-950">
                    Modalidade: {selectedOrder.frete_tipo} ({formatBRL(selectedOrder.frete_valor)})
                  </p>
                </div>
              </div>

              {/* Items Cross-Referenced to Isolated Catalog */}
              <div className="border border-slate-200 rounded-2xl overflow-hidden">
                <div className="bg-slate-50 px-4 py-2 font-extrabold text-[10px] uppercase text-slate-500 border-b flex items-center justify-between">
                  <span>Itens Adquiridos (Cruzados com Catálogo Isolado)</span>
                  <span>
                    Gateway: {selectedOrder.gateway_pagamento || selectedOrder.metodo_pagamento}
                  </span>
                </div>
                <div className="divide-y divide-slate-100">
                  {selectedOrder.itens.map((it, idx) => (
                    <div key={idx} className="px-4 py-2.5 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <strong>{it.quantidade}x</strong>{" "}
                        {it.produto_slug ? (
                          <Link
                            href={`/produto/${it.produto_slug}`}
                            target="_blank"
                            className="font-bold text-blue-950 hover:underline inline-flex items-center gap-1"
                          >
                            <span>{it.nome_produto}</span>
                            <ExternalLink className="w-3 h-3 text-emerald-600 shrink-0" />
                          </Link>
                        ) : (
                          <span className="font-semibold text-slate-800">{it.nome_produto}</span>
                        )}{" "}
                        {it.sku ? (
                          <span className="text-slate-400 font-mono">(SKU {it.sku})</span>
                        ) : null}
                      </div>
                      <strong className="shrink-0">{formatBRL(it.subtotal)}</strong>
                    </div>
                  ))}
                </div>
                <div className="bg-slate-50 px-4 py-3 border-t grid grid-cols-2 sm:grid-cols-5 gap-2 text-[11px]">
                  <div>
                    <span className="text-slate-400 block">Produtos</span>
                    <strong>{formatBRL(selectedOrder.subtotal)}</strong>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Frete</span>
                    <strong>{formatBRL(selectedOrder.frete_valor)}</strong>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Descontos</span>
                    <strong className="text-amber-700">- {formatBRL(selectedOrder.desconto)}</strong>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Taxas/Juros</span>
                    <strong>{formatBRL(selectedOrder.taxas || 0)}</strong>
                  </div>
                  <div>
                    <span className="text-slate-400 block">
                      Total ({selectedOrder.gateway_pagamento || selectedOrder.metodo_pagamento})
                    </span>
                    <strong className="text-emerald-600 font-black text-sm">
                      {formatBRL(selectedOrder.total)}
                    </strong>
                  </div>
                </div>
              </div>

              {/* Status & Tracking Code Controls */}
              <div className="bg-blue-50/60 p-4 rounded-2xl border border-blue-200 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-extrabold text-blue-950 mb-1">
                    Atualizar Status do Pedido
                  </label>
                  <select
                    value={statusDraft}
                    onChange={(e) => setStatusDraft(e.target.value)}
                    className="w-full px-3 py-2.5 bg-white border border-slate-300 rounded-xl font-bold"
                  >
                    {ORDER_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="font-extrabold text-blue-950 mb-1 flex items-center gap-1">
                    <Truck className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Código de Rastreio (Correios / Transp.)</span>
                  </label>
                  <input
                    type="text"
                    value={trackingDraft}
                    onChange={(e) => setTrackingDraft(e.target.value.toUpperCase())}
                    placeholder="Ex: QN882458891BR"
                    className="w-full px-3 py-2.5 bg-white border border-slate-300 rounded-xl font-mono font-bold uppercase"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                {selectedOrder.telefone ? (
                  <a
                    href={`https://wa.me/55${selectedOrder.telefone.replace(/\D/g, "")}?text=${encodeURIComponent(
                      `Olá ${selectedOrder.nome_cliente}! Seu pedido #${selectedOrder.codigo_pedido} na Norte Médica está com status: ${statusDraft}.${
                        trackingDraft ? ` Código de rastreio: ${trackingDraft}` : ""
                      }`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300 font-bold px-4 py-2.5 rounded-xl inline-flex items-center gap-1.5"
                  >
                    <MessageCircle className="w-4 h-4 text-emerald-600" />
                    <span>Avisar Cliente no WhatsApp</span>
                  </a>
                ) : (
                  <span />
                )}

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedOrder(null)}
                    className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 font-bold text-slate-700"
                  >
                    Fechar
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl bg-blue-950 hover:bg-emerald-600 text-white font-extrabold inline-flex items-center gap-1.5 transition"
                  >
                    <Save className="w-4 h-4" />
                    <span>Salvar Pedido &amp; Rastreio</span>
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
