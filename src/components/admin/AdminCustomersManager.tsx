"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Download,
  ExternalLink,
  Mail,
  MessageSquare,
  Plus,
  Search,
  Send,
  ShoppingBag,
  ShoppingCart,
  Users,
  X
} from "lucide-react";
import { useStoreData } from "@/context/CatalogOverridesContext";
import { formatBRL } from "@/lib/constants";
import type { CustomerRecord } from "@/lib/types";
import type { AdminSection } from "./AdminTopNav";

const PAGE_SIZE = 40;

export function AdminCustomersManager({
  initialTab = "cadastro",
  focusCustomerId = null,
  onNavigate,
  onNotify
}: {
  initialTab?: "cadastro" | "duvidas";
  focusCustomerId?: string | null;
  onNavigate?: (section: AdminSection, payloadId?: string | number) => void;
  onNotify: (msg: string) => void;
}) {
  const {
    customers,
    orders,
    abandonedCarts,
    questions,
    upsertCustomer,
    answerProductQuestion
  } = useStoreData();

  const [subTab, setSubTab] = useState<"cadastro" | "duvidas">(initialTab);
  const [search, setSearch] = useState("");
  const [segment, setSegment] = useState<"todos" | "com_pedidos" | "pj" | "pf">("todos");
  const [page, setPage] = useState(1);
  const [selectedCustomer, setSelectedCustomer] = useState<CustomerRecord | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});

  // New Customer Form
  const [tipo, setTipo] = useState<"PF" | "PJ">("PJ");
  const [nome, setNome] = useState("");
  const [documento, setDocumento] = useState("");
  const [email, setEmail] = useState("");
  const [telefone, setTelefone] = useState("");
  const [cep, setCep] = useState("");
  const [endereco, setEndereco] = useState("");
  const [numero, setNumero] = useState("");
  const [bairro, setBairro] = useState("");
  const [cidade, setCidade] = useState("");
  const [estado, setEstado] = useState("RO");

  useEffect(() => {
    setSubTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    if (focusCustomerId) {
      const found = customers.find((c) => c.id === focusCustomerId);
      if (found) setSelectedCustomer(found);
    }
  }, [focusCustomerId, customers]);

  const counts = useMemo(
    () => ({
      todos: customers.length,
      com_pedidos: customers.filter((c) => c.total_pedidos > 0).length,
      pj: customers.filter((c) => c.tipo === "PJ").length,
      pf: customers.filter((c) => c.tipo === "PF").length
    }),
    [customers]
  );

  const filteredCustomers = useMemo(() => {
    return customers.filter((c) => {
      if (segment === "com_pedidos" && c.total_pedidos <= 0) return false;
      if (segment === "pj" && c.tipo !== "PJ") return false;
      if (segment === "pf" && c.tipo !== "PF") return false;

      if (!search.trim()) return true;
      const q = search.trim().toLowerCase();
      return (
        c.id.toLowerCase().includes(q) ||
        c.nome.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.documento.toLowerCase().includes(q) ||
        c.telefone.toLowerCase().includes(q) ||
        c.cidade.toLowerCase().includes(q) ||
        c.estado.toLowerCase().includes(q)
      );
    });
  }, [customers, segment, search]);

  const totalPages = Math.max(1, Math.ceil(filteredCustomers.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pagedCustomers = useMemo(
    () => filteredCustomers.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE),
    [filteredCustomers, safePage]
  );

  // Exact cross-referenced orders, abandoned carts, and inquiries for selectedCustomer
  const selectedCustomerCrossData = useMemo(() => {
    if (!selectedCustomer) return { custOrders: [], custCarts: [], custQuestions: [] };
    const cleanDoc = selectedCustomer.documento.replace(/\D/g, "");
    const cleanEmail = selectedCustomer.email.trim().toLowerCase();
    const codeSet = new Set(selectedCustomer.pedidos_codigos || []);

    const custOrders = orders.filter((o) => {
      if (codeSet.has(o.codigo_pedido)) return true;
      if (o.cliente_id && o.cliente_id === selectedCustomer.id) return true;
      if (cleanEmail && o.email.trim().toLowerCase() === cleanEmail) return true;
      if (cleanDoc.length >= 11 && o.documento.replace(/\D/g, "") === cleanDoc) return true;
      return false;
    });

    const custCarts = abandonedCarts.filter(
      (ac) =>
        (ac.cliente_id && ac.cliente_id === selectedCustomer.id) ||
        (cleanEmail && ac.email.trim().toLowerCase() === cleanEmail)
    );

    const custQuestions = questions.filter(
      (q) =>
        (cleanEmail && q.email_cliente.trim().toLowerCase() === cleanEmail) ||
        q.nome_cliente.trim().toLowerCase() === selectedCustomer.nome.trim().toLowerCase()
    );

    return { custOrders, custCarts, custQuestions };
  }, [selectedCustomer, orders, abandonedCarts, questions]);

  function exportCustomersCsv() {
    const header = "codigo_lojavirtual,tipo,nome,cpf_cnpj,email,telefone,cidade,uf,cep,pedidos,total_gasto,cadastro";
    const rows = customers.map((c) =>
      [
        c.id,
        c.tipo,
        `"${c.nome.replace(/"/g, '""')}"`,
        c.documento,
        c.email,
        c.telefone,
        `"${c.cidade.replace(/"/g, '""')}"`,
        c.estado,
        c.cep,
        c.total_pedidos,
        c.total_gasto.toFixed(2),
        c.created_at.slice(0, 10)
      ].join(",")
    );
    const blob = new Blob([[header, ...rows].join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "clientes-nortemedica-lojavirtual.csv";
    a.click();
    URL.revokeObjectURL(url);
    onNotify(`Base completa (${customers.length} clientes) exportada em CSV!`);
  }

  function handleCreateCustomer(e: React.FormEvent) {
    e.preventDefault();
    if (!nome.trim() || !email.trim()) return;
    upsertCustomer({
      tipo,
      nome: nome.trim(),
      documento: documento.trim(),
      email: email.trim(),
      telefone: telefone.trim(),
      cep: cep.trim(),
      endereco: endereco.trim(),
      numero: numero.trim(),
      bairro: bairro.trim(),
      cidade: cidade.trim(),
      estado: estado.trim().toUpperCase(),
      total_pedidos: 0,
      total_gasto: 0
    });
    onNotify(`Cliente "${nome.trim()}" cadastrado com sucesso!`);
    setCreateOpen(false);
    setNome("");
    setDocumento("");
    setEmail("");
    setTelefone("");
  }

  return (
    <div className="space-y-5">
      {/* Header & Subtabs */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setSubTab("cadastro")}
            className={`px-4 py-2 rounded-xl text-xs font-extrabold flex items-center gap-2 transition ${
              subTab === "cadastro"
                ? "bg-blue-950 text-white"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200"
            }`}
          >
            <Users className="w-4 h-4" />
            <span>Clientes Sincronizados ({customers.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setSubTab("duvidas")}
            className={`px-4 py-2 rounded-xl text-xs font-extrabold flex items-center gap-2 transition ${
              subTab === "duvidas"
                ? "bg-blue-950 text-white"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200"
            }`}
          >
            <MessageSquare className="w-4 h-4" />
            <span>
              Dúvidas nos Produtos ({questions.filter((q) => q.status === "pendente").length}{" "}
              pendentes / {questions.length} total)
            </span>
          </button>
        </div>

        {subTab === "cadastro" && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={exportCustomersCsv}
              className="bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold px-3.5 py-2 rounded-xl text-xs flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Exportar CSV</span>
            </button>
            <button
              type="button"
              onClick={() => setCreateOpen(true)}
              className="bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold px-4 py-2 rounded-xl text-xs flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>Novo Cliente PF / PJ</span>
            </button>
          </div>
        )}
      </div>

      {subTab === "cadastro" ? (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          {/* Segment Filter Pills + Search */}
          <div className="p-4 bg-slate-50/70 border-b border-slate-200 space-y-3 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1.5">
                {[
                  { id: "todos", label: `Todos (${counts.todos})` },
                  { id: "com_pedidos", label: `Com Pedidos (${counts.com_pedidos})` },
                  { id: "pj", label: `Hospitais / Clínicas PJ (${counts.pj})` },
                  { id: "pf", label: `Pessoa Física PF (${counts.pf})` }
                ].map((seg) => (
                  <button
                    key={seg.id}
                    type="button"
                    onClick={() => {
                      setSegment(seg.id as typeof segment);
                      setPage(1);
                    }}
                    className={`px-3 py-1.5 rounded-xl font-bold border transition ${
                      segment === seg.id
                        ? "bg-blue-950 text-white border-blue-950"
                        : "bg-white text-slate-600 border-slate-200 hover:bg-slate-100"
                    }`}
                  >
                    {seg.label}
                  </button>
                ))}
              </div>
              <span className="text-[11px] font-bold text-slate-500">
                Exibindo {pagedCustomers.length} de {filteredCustomers.length} cliente(s)
              </span>
            </div>

            <div className="flex items-center gap-2 bg-white px-3.5 py-2 rounded-xl border border-slate-200">
              <Search className="w-4 h-4 text-slate-400 shrink-0" />
              <input
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Buscar nos 384 clientes por código (#7978399), razão social, nome, CPF/CNPJ, e-mail, telefone, cidade ou UF..."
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
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-[10px] font-extrabold uppercase text-slate-500">
                <tr>
                  <th className="py-3 px-4">Cód. / Cliente</th>
                  <th className="py-3 px-4">Documento</th>
                  <th className="py-3 px-4">Contato</th>
                  <th className="py-3 px-4">Localidade</th>
                  <th className="py-3 px-4">Pedidos Cruzados</th>
                  <th className="py-3 px-4 text-right">Ficha</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {pagedCustomers.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50">
                    <td className="py-3.5 px-4">
                      <strong className="text-slate-800 block">{c.nome}</strong>
                      <div className="flex items-center gap-1.5 mt-0.5">
                        <span className="font-mono text-[10px] text-slate-400">#{c.id}</span>
                        <span
                          className={`text-[10px] font-extrabold px-2 py-0.2 rounded ${
                            c.tipo === "PJ"
                              ? "bg-blue-50 text-blue-950"
                              : "bg-slate-100 text-slate-700"
                          }`}
                        >
                          {c.tipo === "PJ" ? "PJ / Hospitalar" : "Pessoa Física"}
                        </span>
                        <span className="text-[10px] text-slate-400">
                          Cad. {new Date(c.created_at).toLocaleDateString("pt-BR")}
                        </span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 font-mono text-slate-600">
                      {c.documento || <span className="text-slate-300">—</span>}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="block text-slate-700">{c.email}</span>
                      <span className="text-[11px] text-slate-400">{c.telefone || "—"}</span>
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-slate-700">
                      {c.cidade && c.estado
                        ? `${c.cidade} - ${c.estado}`
                        : c.estado || <span className="text-slate-300">—</span>}
                    </td>
                    <td className="py-3.5 px-4">
                      <strong className="text-emerald-600 font-black block">
                        {formatBRL(c.total_gasto)}
                      </strong>
                      <span className="text-[11px] text-slate-500 font-semibold">
                        {c.total_pedidos} pedido(s)
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedCustomer(c)}
                        className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-blue-950 hover:text-white font-bold transition"
                      >
                        Ver Cruzamento
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination Footer */}
          {totalPages > 1 && (
            <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-xs">
              <span className="text-slate-500 font-semibold">
                Página {safePage} de {totalPages} ({filteredCustomers.length} clientes)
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
      ) : (
        /* Product Inquiries List (Real LojaVirtual Timeline Inquiries Cross-Referenced to Isolated Catalog) */
        <div className="space-y-4">
          {questions.map((q) => (
            <div
              key={q.id}
              className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3 text-xs"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase ${
                        q.status === "respondida"
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-amber-100 text-amber-800"
                      }`}
                    >
                      {q.status === "respondida" ? "Respondida" : "Aguardando Resposta"}
                    </span>
                    {q.produto_slug ? (
                      <Link
                        href={`/produto/${q.produto_slug}`}
                        target="_blank"
                        className="font-black text-blue-950 hover:underline inline-flex items-center gap-1"
                      >
                        <span>{q.produto_nome}</span>
                        <ExternalLink className="w-3 h-3" />
                      </Link>
                    ) : (
                      <strong className="font-black text-blue-950">{q.produto_nome}</strong>
                    )}
                    {q.produto_sku && (
                      <span className="text-slate-400 font-mono">SKU {q.produto_sku}</span>
                    )}
                  </div>
                  <p className="text-[11px] text-slate-500 mt-1">
                    Enviada por <strong>{q.nome_cliente}</strong> ({q.email_cliente}
                    {q.telefone_cliente ? ` • ${q.telefone_cliente}` : ""}
                    {q.cidade_uf ? ` • ${q.cidade_uf}` : ""})
                  </p>
                </div>

                <span className="text-[11px] text-slate-400">
                  {new Date(q.created_at).toLocaleString("pt-BR")}
                </span>
              </div>

              <p className="text-slate-800 bg-slate-50 p-3.5 rounded-xl border border-slate-100 leading-relaxed">
                &ldquo;{q.pergunta}&rdquo;
              </p>

              {q.resposta ? (
                <div className="bg-emerald-50 border border-emerald-200 p-3.5 rounded-xl text-emerald-950 flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <div>
                    <strong className="block text-emerald-800">
                      Atendimento / Resposta registrada:
                    </strong>
                    <p className="mt-0.5">{q.resposta}</p>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col sm:flex-row gap-2 pt-1">
                  <input
                    type="text"
                    value={replyDrafts[q.id] || ""}
                    onChange={(e) =>
                      setReplyDrafts((prev) => ({ ...prev, [q.id]: e.target.value }))
                    }
                    placeholder="Escreva a resposta técnica/comercial (será exibida na página do produto)..."
                    className="flex-1 px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-900"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const txt = (replyDrafts[q.id] || "").trim();
                      if (!txt) return;
                      answerProductQuestion(q.id, txt);
                      onNotify(`Resposta publicada para ${q.nome_cliente}!`);
                    }}
                    className="bg-blue-950 hover:bg-emerald-600 text-white font-extrabold px-4 py-2.5 rounded-xl inline-flex items-center justify-center gap-1.5 transition"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Responder &amp; Publicar</span>
                  </button>
                  <a
                    href={`mailto:${q.email_cliente}?subject=${encodeURIComponent(
                      `Retorno Norte Médica - ${q.produto_nome}`
                    )}`}
                    className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold px-3.5 py-2.5 rounded-xl inline-flex items-center justify-center gap-1"
                  >
                    <Mail className="w-3.5 h-3.5" />
                    <span>E-mail</span>
                  </a>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Customer Cross-Referenced History Modal */}
      {selectedCustomer && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/70 flex items-center justify-center p-4 overflow-y-auto"
          onClick={() => setSelectedCustomer(null)}
        >
          <div
            className="bg-white rounded-3xl max-w-2xl w-full p-6 space-y-4 shadow-2xl text-xs my-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b pb-3">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-base font-black text-blue-950">{selectedCustomer.nome}</h2>
                  <span className="font-mono text-[11px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded">
                    Cód. #{selectedCustomer.id}
                  </span>
                </div>
                <span className="text-slate-500">
                  {selectedCustomer.tipo} • Doc: {selectedCustomer.documento || "Não informado"}
                  {selectedCustomer.inscricao_estadual
                    ? ` • IE: ${selectedCustomer.inscricao_estadual}`
                    : ""}{" "}
                  • Cadastro: {new Date(selectedCustomer.created_at).toLocaleDateString("pt-BR")}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setSelectedCustomer(null)}
                className="p-1.5 rounded-full bg-slate-100 hover:bg-slate-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-1">
              <p>
                <strong>Contato:</strong> {selectedCustomer.email}{" "}
                {selectedCustomer.telefone ? `• ${selectedCustomer.telefone}` : ""}
              </p>
              <p>
                <strong>Endereço de Entrega:</strong>{" "}
                {selectedCustomer.endereco
                  ? `${selectedCustomer.endereco}, ${selectedCustomer.numero || "S/N"} ${
                      selectedCustomer.complemento ? `(${selectedCustomer.complemento})` : ""
                    } — ${selectedCustomer.bairro ? `${selectedCustomer.bairro}, ` : ""}${
                      selectedCustomer.cidade
                    }/${selectedCustomer.estado} (CEP ${selectedCustomer.cep})`
                  : selectedCustomer.estado
                    ? `Estado: ${selectedCustomer.estado}`
                    : "Sem endereço preenchido"}
              </p>
              {selectedCustomer.observacoes && (
                <p className="text-slate-500">
                  <strong>Dados Adicionais:</strong> {selectedCustomer.observacoes}
                </p>
              )}
            </div>

            {/* Cross-Referenced Orders */}
            <div>
              <strong className="uppercase text-[10px] text-slate-500 flex items-center gap-1.5 mb-2">
                <ShoppingBag className="w-3.5 h-3.5 text-blue-900" />
                <span>
                  Pedidos Realizados Cruzados ({selectedCustomerCrossData.custOrders.length})
                </span>
              </strong>
              {selectedCustomerCrossData.custOrders.length === 0 ? (
                <div className="p-4 text-center text-slate-400 border rounded-2xl bg-slate-50/50">
                  Cliente cadastrado sem pedidos vinculados no histórico.
                </div>
              ) : (
                <div className="divide-y border rounded-2xl overflow-hidden max-h-60 overflow-y-auto">
                  {selectedCustomerCrossData.custOrders.map((o) => (
                    <div
                      key={o.codigo_pedido}
                      className="p-3 flex flex-wrap items-center justify-between gap-2 hover:bg-slate-50"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <strong className="font-mono text-blue-950">#{o.codigo_pedido}</strong>
                          <span className="text-slate-400">
                            {new Date(o.created_at).toLocaleDateString("pt-BR")}
                          </span>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                            {o.status_pedido}
                            {o.sub_status ? ` • ${o.sub_status}` : ""}
                          </span>
                        </div>
                        <span className="text-[11px] text-slate-500 block truncate mt-0.5">
                          {o.itens.map((i) => `${i.quantidade}x ${i.nome_produto}`).join(", ")}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <strong className="text-emerald-600">{formatBRL(o.total)}</strong>
                        {onNavigate && (
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedCustomer(null);
                              onNavigate("pedidos", o.codigo_pedido);
                            }}
                            className="px-2.5 py-1 rounded-lg bg-blue-950 text-white font-bold text-[11px] hover:bg-emerald-600 transition"
                          >
                            Abrir Pedido →
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Cross-Referenced Abandoned Carts (if any) */}
            {selectedCustomerCrossData.custCarts.length > 0 && (
              <div>
                <strong className="uppercase text-[10px] text-amber-700 flex items-center gap-1.5 mb-2">
                  <ShoppingCart className="w-3.5 h-3.5" />
                  <span>
                    Carrinhos Abandonados Cruzados ({selectedCustomerCrossData.custCarts.length})
                  </span>
                </strong>
                <div className="divide-y border border-amber-200 bg-amber-50/40 rounded-2xl overflow-hidden">
                  {selectedCustomerCrossData.custCarts.map((ac) => (
                    <div key={ac.id} className="p-3 flex items-center justify-between gap-2">
                      <div>
                        <strong className="font-mono text-amber-900">Carrinho #{ac.id}</strong>
                        <span className="block text-[11px] text-slate-600">{ac.itens_resumo}</span>
                      </div>
                      <strong className="text-emerald-700">{formatBRL(ac.valor_total)}</strong>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Create Customer Modal */}
      {createOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/70 flex items-center justify-center p-4"
          onClick={() => setCreateOpen(false)}
        >
          <form
            onSubmit={handleCreateCustomer}
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl max-w-xl w-full p-6 space-y-4 shadow-2xl text-xs"
          >
            <div className="flex items-center justify-between border-b pb-3">
              <h2 className="text-base font-black text-blue-950">Cadastrar Cliente</h2>
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                className="p-1.5 rounded-full bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="col-span-2 flex gap-2">
                <button
                  type="button"
                  onClick={() => setTipo("PJ")}
                  className={`flex-1 py-2 rounded-xl font-bold border ${
                    tipo === "PJ" ? "bg-blue-950 text-white" : "bg-slate-50"
                  }`}
                >
                  Clínica / Hospital (PJ)
                </button>
                <button
                  type="button"
                  onClick={() => setTipo("PF")}
                  className={`flex-1 py-2 rounded-xl font-bold border ${
                    tipo === "PF" ? "bg-blue-950 text-white" : "bg-slate-50"
                  }`}
                >
                  Profissional / PF
                </button>
              </div>
              <div className="col-span-2">
                <label className="block font-bold mb-1">Nome / Razão Social *</label>
                <input
                  type="text"
                  required
                  value={nome}
                  onChange={(e) => setNome(e.target.value)}
                  className="w-full px-3 py-2 border rounded-xl"
                />
              </div>
              <div>
                <label className="block font-bold mb-1">CPF / CNPJ *</label>
                <input
                  type="text"
                  required
                  value={documento}
                  onChange={(e) => setDocumento(e.target.value)}
                  className="w-full px-3 py-2 border rounded-xl"
                />
              </div>
              <div>
                <label className="block font-bold mb-1">Telefone / WhatsApp *</label>
                <input
                  type="text"
                  required
                  value={telefone}
                  onChange={(e) => setTelefone(e.target.value)}
                  className="w-full px-3 py-2 border rounded-xl"
                />
              </div>
              <div className="col-span-2">
                <label className="block font-bold mb-1">E-mail *</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3 py-2 border rounded-xl"
                />
              </div>
              <div>
                <label className="block font-bold mb-1">CEP</label>
                <input
                  type="text"
                  value={cep}
                  onChange={(e) => setCep(e.target.value)}
                  className="w-full px-3 py-2 border rounded-xl"
                />
              </div>
              <div>
                <label className="block font-bold mb-1">Endereço &amp; Número</label>
                <div className="flex gap-1.5">
                  <input
                    type="text"
                    value={endereco}
                    onChange={(e) => setEndereco(e.target.value)}
                    placeholder="Rua/Av"
                    className="w-2/3 px-2.5 py-2 border rounded-xl"
                  />
                  <input
                    type="text"
                    value={numero}
                    onChange={(e) => setNumero(e.target.value)}
                    placeholder="Nº"
                    className="w-1/3 px-2 py-2 border rounded-xl"
                  />
                </div>
              </div>
              <div>
                <label className="block font-bold mb-1">Bairro</label>
                <input
                  type="text"
                  value={bairro}
                  onChange={(e) => setBairro(e.target.value)}
                  className="w-full px-3 py-2 border rounded-xl"
                />
              </div>
              <div className="flex gap-1.5">
                <div className="w-2/3">
                  <label className="block font-bold mb-1">Cidade</label>
                  <input
                    type="text"
                    value={cidade}
                    onChange={(e) => setCidade(e.target.value)}
                    className="w-full px-2.5 py-2 border rounded-xl"
                  />
                </div>
                <div className="w-1/3">
                  <label className="block font-bold mb-1">UF</label>
                  <input
                    type="text"
                    maxLength={2}
                    value={estado}
                    onChange={(e) => setEstado(e.target.value.toUpperCase())}
                    className="w-full px-2 py-2 border rounded-xl uppercase"
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                className="px-4 py-2 rounded-xl bg-slate-100 font-bold"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-emerald-600 text-white font-extrabold"
              >
                Salvar Cliente
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
