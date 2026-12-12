"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  BarChart3,
  CheckCircle2,
  Download,
  ExternalLink,
  FileCode2,
  FolderTree,
  History,
  Mail,
  MessageCircle,
  PackageCheck,
  Plus,
  QrCode,
  Search,
  Send,
  ShoppingCart,
  Trash2,
  UserPlus,
  Wrench
} from "lucide-react";
import { useStoreData } from "@/context/CatalogOverridesContext";
import { formatBRL } from "@/lib/constants";
import type { OrderRecord } from "@/lib/types";

export type ExtraModuleView =
  | "categorias"
  | "gestao_estoque"
  | "pedido_manual"
  | "carrinho_abandonado"
  | "afiliados"
  | "emails_automaticos"
  | "relatorios"
  | "historico_buscas"
  | "controle_alteracoes"
  | "ferramentas_uteis";

export function AdminExtrasManager({
  view,
  onNotify,
  onGoToOrders
}: {
  view: ExtraModuleView;
  onNotify: (msg: string) => void;
  onGoToOrders?: () => void;
}) {
  const {
    allAdminProducts,
    saveProductOverride,
    categories,
    saveCategory,
    deleteCategory,
    orders,
    registerOrder,
    abandonedCarts,
    sendAbandonedCartRecovery,
    affiliates,
    saveAffiliate,
    deleteAffiliate,
    autoEmails,
    toggleAutoEmail,
    searchLogs,
    auditLogs,
    storeSettings
  } = useStoreData();

  // Categories form
  const [catNome, setCatNome] = useState("");
  const [catOrdem, setCatOrdem] = useState(categories.length + 1);

  // Stock filter
  const [stockQuery, setStockQuery] = useState("");

  // Manual Order Form
  const [moTipo, setMoTipo] = useState<"PF" | "PJ">("PJ");
  const [moNome, setMoNome] = useState("");
  const [moDoc, setMoDoc] = useState("");
  const [moEmail, setMoEmail] = useState("");
  const [moTel, setMoTel] = useState("");
  const [moCidade, setMoCidade] = useState("Porto Velho");
  const [moUf, setMoUf] = useState("RO");
  const [moCep, setMoCep] = useState("76804-131");
  const [moEnd, setMoEnd] = useState("");
  const [moProdId, setMoProdId] = useState<number>(allAdminProducts[0]?.id || 1);
  const [moQty, setMoQty] = useState(1);
  const [moFreteNome, setMoFreteNome] = useState("EUCATUR CARGAS E ENCOMENDAS (RO)");
  const [moFreteVal, setMoFreteVal] = useState(80);
  const [moPag, setMoPag] = useState<"PIX" | "DEPOSITO" | "CARTAO" | "BOLETO">("PIX");

  // Affiliate Form
  const [afNome, setAfNome] = useState("");
  const [afEmail, setAfEmail] = useState("");
  const [afTel, setAfTel] = useState("");
  const [afCod, setAfCod] = useState("");
  const [afPct, setAfPct] = useState(5);

  // Useful tools states
  const [toolWhatsNum, setToolWhatsNum] = useState("5569993668204");
  const [toolWhatsTxt, setToolWhatsTxt] = useState(
    "Olá! Gostaria de solicitar orçamento de equipamentos médicos na Norte Médica."
  );
  const [toolQrUrl, setToolQrUrl] = useState("https://www.nortemedica.com.br");

  function downloadGoogleShoppingXml() {
    const itemsXml = allAdminProducts
      .filter((p) => p.ativo !== 0 && !p.sob_consulta && p.preco_por > 0)
      .map(
        (p) => `    <item>
      <g:id>${p.sku}</g:id>
      <g:title><![CDATA[${p.nome}]]></g:title>
      <g:description><![CDATA[${p.descricao_curta}]]></g:description>
      <g:link>https://${storeSettings.dominio_principal}/produto/${p.slug}</g:link>
      <g:image_link>${p.imagem_url}</g:image_link>
      <g:brand><![CDATA[${p.marca_nome}]]></g:brand>
      <g:condition>new</g:condition>
      <g:availability>${p.estoque > 0 ? "in_stock" : "out_of_stock"}</g:availability>
      <g:price>${p.preco_por.toFixed(2)} BRL</g:price>
    </item>`
      )
      .join("\n");

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss xmlns:g="http://base.google.com/ns/1.0" version="2.0">
  <channel>
    <title>${storeSettings.nome_loja}</title>
    <link>https://${storeSettings.dominio_principal}</link>
    <description>${storeSettings.descricao_seo}</description>
${itemsXml}
  </channel>
</rss>`;

    const blob = new Blob([xml], { type: "application/xml;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "google-shopping-facebook-nortemedica.xml";
    a.click();
    URL.revokeObjectURL(url);
    onNotify("Feed XML (Google Shopping & Meta Catalog) exportado com sucesso!");
  }

  function downloadFinancialCsv() {
    const header = "codigo_pedido,data,cliente,uf,pagamento,status,produtos,frete,desconto,total";
    const rows = orders.map((o) =>
      [
        o.codigo_pedido,
        o.created_at.slice(0, 10),
        `"${o.nome_cliente.replace(/"/g, '""')}"`,
        o.estado,
        o.metodo_pagamento,
        o.status_pedido,
        o.subtotal.toFixed(2),
        o.frete_valor.toFixed(2),
        o.desconto.toFixed(2),
        o.total.toFixed(2)
      ].join(",")
    );
    const blob = new Blob([[header, ...rows].join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "relatorio-financeiro-pedidos-nortemedica.csv";
    a.click();
    URL.revokeObjectURL(url);
    onNotify("Relatório financeiro exportado em CSV!");
  }

  // 1. CATEGORIAS DE PRODUTO
  if (view === "categorias") {
    return (
      <div className="space-y-5 text-xs">
        <div className="bg-white rounded-2xl border p-5 shadow-xs flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <FolderTree className="w-6 h-6 text-blue-950" />
            <div>
              <h1 className="text-lg font-black text-blue-950">
                Categorias de Produto ({categories.length})
              </h1>
              <p className="text-slate-500">
                Gerencie os departamentos exibidos no menu superior e na barra lateral da vitrine
              </p>
            </div>
          </div>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!catNome.trim()) return;
            saveCategory({ nome: catNome.trim(), ordem: catOrdem });
            setCatNome("");
            setCatOrdem(categories.length + 2);
            onNotify(`Categoria "${catNome.trim()}" criada com sucesso!`);
          }}
          className="bg-white rounded-2xl border p-5 shadow-xs flex flex-col sm:flex-row gap-3 items-end"
        >
          <div className="flex-1 w-full">
            <label className="block font-bold mb-1">Nome da Nova Categoria Médica *</label>
            <input
              type="text"
              required
              value={catNome}
              onChange={(e) => setCatNome(e.target.value)}
              placeholder="Ex: Ultrassonografia & Imagem"
              className="w-full px-3.5 py-2.5 bg-slate-50 border rounded-xl font-bold"
            />
          </div>
          <div className="w-full sm:w-32">
            <label className="block font-bold mb-1">Ordem</label>
            <input
              type="number"
              value={catOrdem}
              onChange={(e) => setCatOrdem(parseInt(e.target.value) || 1)}
              className="w-full px-3 py-2.5 bg-slate-50 border rounded-xl font-bold"
            />
          </div>
          <button
            type="submit"
            className="bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold px-5 py-2.5 rounded-xl flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Adicionar Categoria</span>
          </button>
        </form>

        <div className="bg-white rounded-2xl border overflow-hidden shadow-xs">
          <table className="w-full text-left">
            <thead className="bg-slate-50 border-b text-[10px] font-extrabold uppercase text-slate-500">
              <tr>
                <th className="py-3 px-4">Ordem</th>
                <th className="py-3 px-4">Departamento Médico</th>
                <th className="py-3 px-4">Slug / URL</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Ação</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {categories.map((c) => (
                <tr key={c.id} className="hover:bg-slate-50">
                  <td className="py-3 px-4 font-mono font-bold">{c.ordem}</td>
                  <td className="py-3 px-4 font-bold text-slate-800">{c.nome}</td>
                  <td className="py-3 px-4 font-mono text-slate-400">/?categoria={c.slug}</td>
                  <td className="py-3 px-4">
                    <button
                      type="button"
                      onClick={() =>
                        saveCategory({ ...c, ativa: c.ativa === false ? true : false })
                      }
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${
                        c.ativa !== false
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-slate-200 text-slate-600"
                      }`}
                    >
                      {c.ativa !== false ? "Ativa" : "Oculta"}
                    </button>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <button
                      type="button"
                      onClick={() => {
                        deleteCategory(c.id);
                        onNotify(`Categoria "${c.nome}" removida.`);
                      }}
                      className="p-1.5 text-slate-400 hover:text-red-600"
                    >
                      <Trash2 className="w-4 h-4 inline" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  // 2. GESTÃO DE ESTOQUE EM LOTE + XML GOOGLE SHOPPING
  if (view === "gestao_estoque") {
    const items = allAdminProducts.filter(
      (p) =>
        !stockQuery.trim() ||
        p.nome.toLowerCase().includes(stockQuery.toLowerCase()) ||
        p.sku.toLowerCase().includes(stockQuery.toLowerCase())
    );

    return (
      <div className="space-y-5 text-xs">
        <div className="bg-white rounded-2xl border p-5 shadow-xs flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <PackageCheck className="w-6 h-6 text-emerald-600" />
            <div>
              <h1 className="text-lg font-black text-blue-950">
                Gestão Rápida de Estoque &amp; Exportação XML
              </h1>
              <p className="text-slate-500">
                Altere estoque atual, estoque crítico e preço diretamente na linha
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={downloadGoogleShoppingXml}
            className="bg-blue-950 hover:bg-emerald-600 text-white font-extrabold px-4 py-2.5 rounded-xl flex items-center gap-2 transition"
          >
            <FileCode2 className="w-4 h-4" />
            <span>Exportar XML (Google Shopping &amp; Meta)</span>
          </button>
        </div>

        <div className="bg-white rounded-2xl border overflow-hidden shadow-xs">
          <div className="p-4 bg-slate-50 border-b flex items-center gap-2">
            <Search className="w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={stockQuery}
              onChange={(e) => setStockQuery(e.target.value)}
              placeholder="Filtrar produto por nome ou código SKU..."
              className="flex-1 bg-transparent focus:outline-none"
            />
          </div>

          <div className="overflow-x-auto max-h-[600px] overflow-y-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-50 border-b text-[10px] font-extrabold uppercase text-slate-500 sticky top-0">
                <tr>
                  <th className="py-3 px-4">SKU</th>
                  <th className="py-3 px-4">Produto</th>
                  <th className="py-3 px-4">Preço Venda (R$)</th>
                  <th className="py-3 px-4">Estoque Crítico</th>
                  <th className="py-3 px-4">Estoque Atual</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {items.slice(0, 80).map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50">
                    <td className="py-2.5 px-4 font-mono text-slate-500">{p.sku}</td>
                    <td className="py-2.5 px-4 font-bold text-slate-800 max-w-md truncate">
                      {p.nome}
                    </td>
                    <td className="py-2.5 px-4">
                      <input
                        type="number"
                        step="0.01"
                        defaultValue={p.preco_por}
                        onBlur={(e) => {
                          const val = parseFloat(e.target.value) || 0;
                          if (val !== p.preco_por) {
                            saveProductOverride(p.id, {
                              preco_por: val,
                              sob_consulta: val <= 0
                            });
                            onNotify(`Preço de "${p.sku}" salvo: ${formatBRL(val)}`);
                          }
                        }}
                        className="w-28 px-2.5 py-1.5 border rounded-lg font-bold"
                      />
                    </td>
                    <td className="py-2.5 px-4">
                      <input
                        type="number"
                        min={0}
                        defaultValue={p.estoque_minimo ?? 5}
                        onBlur={(e) => {
                          const val = parseInt(e.target.value) || 0;
                          saveProductOverride(p.id, { estoque_minimo: val });
                        }}
                        className="w-20 px-2.5 py-1.5 border rounded-lg text-amber-800 font-bold"
                      />
                    </td>
                    <td className="py-2.5 px-4">
                      <input
                        type="number"
                        min={0}
                        defaultValue={p.estoque}
                        onBlur={(e) => {
                          const val = parseInt(e.target.value) || 0;
                          if (val !== p.estoque) {
                            saveProductOverride(p.id, { estoque: val });
                            onNotify(`Estoque de "${p.sku}" atualizado para ${val} un.`);
                          }
                        }}
                        className="w-20 px-2.5 py-1.5 border rounded-lg font-black text-blue-950"
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  // 3. ADICIONAR PEDIDO MANUAL (TELEVENDAS / LICITAÇÃO)
  if (view === "pedido_manual") {
    const chosenProd =
      allAdminProducts.find((p) => p.id === moProdId) || allAdminProducts[0];
    const unitPrice = chosenProd?.preco_por && chosenProd.preco_por > 0 ? chosenProd.preco_por : 350;
    const subtotalManual = unitPrice * moQty;
    const totalManual = subtotalManual + moFreteVal;

    return (
      <div className="max-w-3xl mx-auto bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-5 text-xs">
        <div className="border-b pb-3">
          <h1 className="text-lg font-black text-blue-950">
            Adicionar Pedido Manual (Televendas / Balcão / Empenho PJ)
          </h1>
          <p className="text-slate-500">
            Registre vendas fechadas por telefone ou WhatsApp diretamente no fluxo de expedição
          </p>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!moNome.trim() || !chosenProd) return;
            const stamp = new Date().toISOString().slice(0, 10).replace(/-/g, "");
            const code = `NM-${stamp}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
            const created: OrderRecord = {
              codigo_pedido: code,
              tipo_cliente: moTipo,
              nome_cliente: moNome.trim(),
              documento: moDoc.trim() || "Isento",
              email: moEmail.trim() || "televendas@nortemedica.com.br",
              telefone: moTel.trim() || "(69) 99366-8204",
              cep: moCep,
              endereco: moEnd || "Endereço Comercial",
              numero: "S/N",
              bairro: "Centro",
              cidade: moCidade,
              estado: moUf.toUpperCase(),
              subtotal: subtotalManual,
              frete_tipo: moFreteNome,
              frete_valor: moFreteVal,
              desconto: 0,
              taxas: 0,
              total: totalManual,
              metodo_pagamento: moPag,
              status_pagamento: "Pago",
              status_pedido: "Aguardando envio",
              origem_pedido: "manual_admin",
              created_at: new Date().toISOString(),
              dados_pagamento: {},
              itens: [
                {
                  produto_id: chosenProd.id,
                  sku: chosenProd.sku,
                  nome_produto: chosenProd.nome,
                  preco_unitario: unitPrice,
                  quantidade: moQty,
                  subtotal: subtotalManual
                }
              ]
            };
            registerOrder(created);
            onNotify(`Pedido Manual #${code} lançado com sucesso!`);
            if (onGoToOrders) onGoToOrders();
          }}
          className="space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-bold mb-1">Tipo de Cliente</label>
              <select
                value={moTipo}
                onChange={(e) => setMoTipo(e.target.value as "PF" | "PJ")}
                className="w-full px-3 py-2 bg-slate-50 border rounded-xl font-bold"
              >
                <option value="PJ">Pessoa Jurídica / Hospital (CNPJ)</option>
                <option value="PF">Pessoa Física (CPF)</option>
              </select>
            </div>
            <div>
              <label className="block font-bold mb-1">CPF / CNPJ *</label>
              <input
                type="text"
                required
                value={moDoc}
                onChange={(e) => setMoDoc(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border rounded-xl"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block font-bold mb-1">Nome / Razão Social *</label>
              <input
                type="text"
                required
                value={moNome}
                onChange={(e) => setMoNome(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border rounded-xl font-bold"
              />
            </div>
            <div>
              <label className="block font-bold mb-1">E-mail</label>
              <input
                type="email"
                value={moEmail}
                onChange={(e) => setMoEmail(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border rounded-xl"
              />
            </div>
            <div>
              <label className="block font-bold mb-1">Telefone / WhatsApp</label>
              <input
                type="text"
                value={moTel}
                onChange={(e) => setMoTel(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border rounded-xl"
              />
            </div>
            <div>
              <label className="block font-bold mb-1">Cidade &amp; UF</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={moCidade}
                  onChange={(e) => setMoCidade(e.target.value)}
                  className="w-3/4 px-3 py-2 bg-slate-50 border rounded-xl"
                />
                <input
                  type="text"
                  maxLength={2}
                  value={moUf}
                  onChange={(e) => setMoUf(e.target.value.toUpperCase())}
                  className="w-1/4 px-2 py-2 bg-slate-50 border rounded-xl uppercase text-center font-bold"
                />
              </div>
            </div>
            <div>
              <label className="block font-bold mb-1">CEP &amp; Endereço</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={moCep}
                  onChange={(e) => setMoCep(e.target.value)}
                  className="w-1/3 px-2.5 py-2 bg-slate-50 border rounded-xl font-mono"
                />
                <input
                  type="text"
                  value={moEnd}
                  onChange={(e) => setMoEnd(e.target.value)}
                  placeholder="Rua / Av."
                  className="w-2/3 px-3 py-2 bg-slate-50 border rounded-xl"
                />
              </div>
            </div>
          </div>

          <div className="bg-slate-50 p-4 rounded-2xl border space-y-3">
            <strong className="block text-blue-950 uppercase text-[11px]">
              Item &amp; Condições Comerciais
            </strong>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <div className="sm:col-span-3">
                <label className="block font-bold mb-1">Produto do Catálogo</label>
                <select
                  value={moProdId}
                  onChange={(e) => setMoProdId(Number(e.target.value))}
                  className="w-full px-3 py-2 bg-white border rounded-xl font-semibold"
                >
                  {allAdminProducts.map((p) => (
                    <option key={p.id} value={p.id}>
                      [{p.sku}] {p.nome.slice(0, 65)} —{" "}
                      {p.preco_por > 0 ? formatBRL(p.preco_por) : "Sob Consulta (R$ 350 base)"}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-bold mb-1">Quantidade</label>
                <input
                  type="number"
                  min={1}
                  value={moQty}
                  onChange={(e) => setMoQty(Math.max(1, parseInt(e.target.value) || 1))}
                  className="w-full px-3 py-2 bg-white border rounded-xl font-bold"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block font-bold mb-1">Modalidade de Envio</label>
                <input
                  type="text"
                  value={moFreteNome}
                  onChange={(e) => setMoFreteNome(e.target.value)}
                  className="w-full px-3 py-2 bg-white border rounded-xl"
                />
              </div>
              <div>
                <label className="block font-bold mb-1">Valor Frete (R$)</label>
                <input
                  type="number"
                  step="0.01"
                  value={moFreteVal}
                  onChange={(e) => setMoFreteVal(parseFloat(e.target.value) || 0)}
                  className="w-full px-3 py-2 bg-white border rounded-xl font-bold"
                />
              </div>
              <div>
                <label className="block font-bold mb-1">Pagamento</label>
                <select
                  value={moPag}
                  onChange={(e) => setMoPag(e.target.value as typeof moPag)}
                  className="w-full px-3 py-2 bg-white border rounded-xl font-bold"
                >
                  <option value="PIX">PIX Oficial</option>
                  <option value="DEPOSITO">Depósito BB</option>
                  <option value="CARTAO">Cartão Cielo</option>
                  <option value="BOLETO">Boleto PJ</option>
                </select>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between pt-2">
            <span className="text-sm font-black text-blue-950">
              Total do Pedido: <span className="text-emerald-600">{formatBRL(totalManual)}</span>
            </span>
            <button
              type="submit"
              className="bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold px-6 py-3 rounded-xl shadow"
            >
              Registrar Pedido Manual
            </button>
          </div>
        </form>
      </div>
    );
  }

  // 4. CARRINHO ABANDONADO
  if (view === "carrinho_abandonado") {
    return (
      <div className="space-y-5 text-xs">
        <div className="bg-white rounded-2xl border p-5 shadow-xs flex items-center justify-between">
          <div className="flex items-center gap-3">
            <ShoppingCart className="w-6 h-6 text-amber-600" />
            <div>
              <h1 className="text-lg font-black text-blue-950">
                Recuperação de Carrinho Abandonado ({abandonedCarts.length})
              </h1>
              <p className="text-slate-500">
                Disparo automático 24h após abandono + abordagem rápida via WhatsApp Comercial
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {abandonedCarts.map((c) => (
            <div
              key={c.id}
              className="bg-white rounded-2xl border p-5 shadow-xs space-y-3 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[11px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded">
                      #{c.id}
                    </span>
                    <strong className="text-sm font-black text-blue-950">{c.nome_cliente}</strong>
                  </div>
                  <strong className="text-emerald-600 text-sm font-black shrink-0">
                    {formatBRL(c.valor_total)}
                  </strong>
                </div>
                <div className="flex flex-wrap items-center gap-2 mt-1">
                  <span className="text-[11px] text-slate-400">
                    {c.cidade_uf} • {c.email} {c.telefone ? `• ${c.telefone}` : ""} •{" "}
                    {new Date(c.updated_at).toLocaleString("pt-BR")}
                  </span>
                  {c.carrinho_recuperado && (
                    <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                      Recuperado em Pedido ✓
                    </span>
                  )}
                </div>
                <div className="mt-2 bg-slate-50 p-3 rounded-xl border text-slate-700 flex items-center justify-between gap-2">
                  <span>
                    <strong>Item retido:</strong> {c.itens_resumo}
                  </span>
                  {c.produto_slug && (
                    <Link
                      href={`/produto/${c.produto_slug}`}
                      target="_blank"
                      className="text-blue-900 font-bold hover:underline shrink-0 inline-flex items-center gap-1"
                    >
                      <span>Ver Produto</span>
                      <ExternalLink className="w-3 h-3" />
                    </Link>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t">
                <button
                  type="button"
                  onClick={() => {
                    sendAbandonedCartRecovery(c.id);
                    onNotify(`E-mail automático de recuperação enviado para ${c.email}!`);
                  }}
                  className={`px-3.5 py-2 rounded-xl font-bold flex items-center gap-1.5 ${
                    c.email_recuperacao_enviado
                      ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                      : "bg-blue-950 text-white"
                  }`}
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>
                    {c.email_recuperacao_enviado
                      ? "E-mail 24h Enviado ✓"
                      : "Disparar E-mail Recuperação"}
                  </span>
                </button>

                <a
                  href={`https://wa.me/55${c.telefone.replace(/\D/g, "")}?text=${encodeURIComponent(
                    `Olá ${c.nome_cliente}! Vimos que você selecionou (${c.itens_resumo}) na Norte Médica. Posso ajudar com o frete ou condição especial de pagamento?`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-3.5 py-2 rounded-xl flex items-center gap-1.5"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>Recuperar no WhatsApp</span>
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // 5. AFILIADOS
  if (view === "afiliados") {
    return (
      <div className="space-y-5 text-xs">
        <div className="bg-white rounded-2xl border p-5 shadow-xs flex items-center gap-3">
          <UserPlus className="w-6 h-6 text-blue-950" />
          <div>
            <h1 className="text-lg font-black text-blue-950">
              Programa de Afiliados &amp; Representantes ({affiliates.length})
            </h1>
            <p className="text-slate-500">
              Cadastre representantes técnicos e parceiros com link comissionado
            </p>
          </div>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!afNome.trim() || !afCod.trim()) return;
            saveAffiliate({
              nome: afNome.trim(),
              email: afEmail.trim(),
              telefone: afTel.trim(),
              codigo_afiliado: afCod.trim().toUpperCase(),
              comissao_pct: afPct,
              cliques: 0,
              vendas_geradas: 0,
              ativo: true
            });
            setAfNome("");
            setAfCod("");
            onNotify("Afiliado cadastrado com sucesso!");
          }}
          className="bg-white rounded-2xl border p-5 shadow-xs grid grid-cols-1 sm:grid-cols-5 gap-3 items-end"
        >
          <div>
            <label className="block font-bold mb-1">Nome do Afiliado *</label>
            <input
              type="text"
              required
              value={afNome}
              onChange={(e) => setAfNome(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border rounded-xl"
            />
          </div>
          <div>
            <label className="block font-bold mb-1">E-mail</label>
            <input
              type="email"
              value={afEmail}
              onChange={(e) => setAfEmail(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border rounded-xl"
            />
          </div>
          <div>
            <label className="block font-bold mb-1">Código URL *</label>
            <input
              type="text"
              required
              value={afCod}
              onChange={(e) => setAfCod(e.target.value.toUpperCase())}
              placeholder="REP01"
              className="w-full px-3 py-2 bg-slate-50 border rounded-xl font-mono uppercase"
            />
          </div>
          <div>
            <label className="block font-bold mb-1">Comissão (%)</label>
            <input
              type="number"
              min={1}
              max={50}
              value={afPct}
              onChange={(e) => setAfPct(parseFloat(e.target.value) || 5)}
              className="w-full px-3 py-2 bg-slate-50 border rounded-xl font-bold"
            />
          </div>
          <button
            type="submit"
            className="bg-emerald-600 text-white font-extrabold py-2.5 px-4 rounded-xl"
          >
            + Cadastrar
          </button>
        </form>

        <div className="bg-white rounded-2xl border p-6 text-center text-slate-500">
          {affiliates.length === 0 ? (
            "Nenhum afiliado cadastrado no momento (0 registros, idêntico à conta atual)."
          ) : (
            <div className="space-y-2 text-left">
              {affiliates.map((a) => (
                <div key={a.id} className="p-3 border rounded-xl flex justify-between items-center">
                  <div>
                    <strong className="text-slate-800">{a.nome}</strong> ({a.comissao_pct}% comissão)
                    <span className="block font-mono text-[11px] text-blue-900">
                      Link: https://{storeSettings.dominio_principal}/?ref={a.codigo_afiliado}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteAffiliate(a.id)}
                    className="text-red-500 p-1"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  // 6. E-MAILS AUTOMÁTICOS
  if (view === "emails_automaticos") {
    return (
      <div className="space-y-5 text-xs">
        <div className="bg-white rounded-2xl border p-5 shadow-xs flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Mail className="w-6 h-6 text-blue-950" />
            <div>
              <h1 className="text-lg font-black text-blue-950">
                E-mails Automáticos Transacionais
              </h1>
              <p className="text-slate-500">
                Remetente validado: <strong>{storeSettings.email_remetente_nome}</strong> (
                {storeSettings.email_remetente_endereco})
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {autoEmails.map((em) => (
            <div
              key={em.codigo}
              className="bg-white rounded-2xl border p-4 shadow-xs flex items-start justify-between gap-3"
            >
              <div className="space-y-1">
                <span className="text-[10px] font-mono font-bold text-slate-400">
                  CÓDIGO #{em.codigo}
                </span>
                <strong className="block text-slate-900 text-sm">{em.titulo}</strong>
                <p className="text-[11px] text-slate-500">Gatilho: {em.gatilho}</p>
                <p className="text-[11px] font-mono text-blue-900 bg-slate-50 px-2 py-1 rounded">
                  Assunto: {em.assunto}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  toggleAutoEmail(em.codigo);
                  onNotify(`Template #${em.codigo} atualizado!`);
                }}
                className={`px-3 py-1.5 rounded-xl font-extrabold shrink-0 ${
                  em.ativo
                    ? "bg-emerald-100 text-emerald-800"
                    : "bg-slate-200 text-slate-600"
                }`}
              >
                {em.ativo ? "Ativo" : "Pausado"}
              </button>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // 7. RELATÓRIOS & EXPORTAÇÃO (Cruzamento Real 264 Pedidos ↔ Catálogo Isolado ↔ UFs & Pagamentos)
  if (view === "relatorios") {
    const validOrders = orders.filter((o) => o.status_pedido !== "Cancelado");
    const receitaBruta = validOrders.reduce((a, o) => a + o.total, 0);
    const freteTotal = validOrders.reduce((a, o) => a + o.frete_valor, 0);
    const ticketMedio = validOrders.length > 0 ? receitaBruta / validOrders.length : 0;

    // Top products sold across valid orders
    const prodAgg = new Map<
      string,
      { nome: string; sku?: string; slug?: string; qtd: number; receita: number }
    >();
    for (const o of validOrders) {
      for (const it of o.itens) {
        const key = it.sku || it.nome_produto;
        const cur = prodAgg.get(key) || {
          nome: it.nome_produto,
          sku: it.sku,
          slug: it.produto_slug,
          qtd: 0,
          receita: 0
        };
        cur.qtd += it.quantidade;
        cur.receita += it.subtotal;
        prodAgg.set(key, cur);
      }
    }
    const topSoldProducts = [...prodAgg.values()]
      .sort((a, b) => b.receita - a.receita)
      .slice(0, 12);

    // Breakdown by Gateway & UF
    const gatewayAgg = new Map<string, { pedidos: number; receita: number }>();
    const ufAgg = new Map<string, { pedidos: number; receita: number }>();
    for (const o of validOrders) {
      const gw = o.gateway_pagamento || o.metodo_pagamento;
      const gCur = gatewayAgg.get(gw) || { pedidos: 0, receita: 0 };
      gCur.pedidos += 1;
      gCur.receita += o.total;
      gatewayAgg.set(gw, gCur);

      const uf = o.estado || "RO";
      const uCur = ufAgg.get(uf) || { pedidos: 0, receita: 0 };
      uCur.pedidos += 1;
      uCur.receita += o.total;
      ufAgg.set(uf, uCur);
    }
    const topGateways = [...gatewayAgg.entries()].sort((a, b) => b[1].receita - a[1].receita);
    const topUfs = [...ufAgg.entries()].sort((a, b) => b[1].pedidos - a[1].pedidos).slice(0, 10);

    return (
      <div className="space-y-5 text-xs">
        <div className="bg-white rounded-2xl border p-5 shadow-xs flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <BarChart3 className="w-6 h-6 text-emerald-600" />
            <div>
              <h1 className="text-lg font-black text-blue-950">
                Relatórios Gerenciais, Financeiros e Cruzamento de Produtos
              </h1>
              <p className="text-slate-500">
                Consolidado real de {validOrders.length} pedidos aprovados ({orders.length} totais) cruzados com o catálogo isolado
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={downloadFinancialCsv}
            className="bg-blue-950 hover:bg-emerald-600 text-white font-extrabold px-4 py-2.5 rounded-xl flex items-center gap-2 transition"
          >
            <Download className="w-4 h-4" />
            <span>Exportar Relatório Financeiro (CSV)</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-2xl border">
            <span className="text-slate-400 font-bold uppercase text-[10px]">
              Receita Aprovada Consolidada
            </span>
            <strong className="text-2xl font-black text-emerald-600 block mt-1">
              {formatBRL(receitaBruta)}
            </strong>
          </div>
          <div className="bg-white p-5 rounded-2xl border">
            <span className="text-slate-400 font-bold uppercase text-[10px]">Ticket Médio</span>
            <strong className="text-2xl font-black text-blue-950 block mt-1">
              {formatBRL(ticketMedio)}
            </strong>
          </div>
          <div className="bg-white p-5 rounded-2xl border">
            <span className="text-slate-400 font-bold uppercase text-[10px]">
              Total Fretes Expedidos
            </span>
            <strong className="text-2xl font-black text-slate-800 block mt-1">
              {formatBRL(freteTotal)}
            </strong>
          </div>
          <div className="bg-white p-5 rounded-2xl border">
            <span className="text-slate-400 font-bold uppercase text-[10px]">
              Pedidos Válidos / Totais
            </span>
            <strong className="text-2xl font-black text-blue-900 block mt-1">
              {validOrders.length} <span className="text-sm text-slate-400">/ {orders.length}</span>
            </strong>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Top Sold Products Cross-Referenced */}
          <div className="lg:col-span-7 bg-white rounded-2xl border overflow-hidden shadow-xs">
            <div className="px-5 py-3.5 bg-slate-50 border-b font-black text-blue-950 uppercase text-[11px]">
              Top Equipamentos &amp; Itens Mais Vendidos (Cruzados com Catálogo)
            </div>
            <div className="divide-y">
              {topSoldProducts.map((p, idx) => (
                <div
                  key={`${p.sku || p.nome}-${idx}`}
                  className="px-5 py-3 flex items-center justify-between gap-3 hover:bg-slate-50"
                >
                  <div className="min-w-0">
                    <span className="font-mono text-[10px] text-slate-400 mr-2">#{idx + 1}</span>
                    {p.slug ? (
                      <Link
                        href={`/produto/${p.slug}`}
                        target="_blank"
                        className="font-bold text-blue-950 hover:underline inline-flex items-center gap-1"
                      >
                        <span className="truncate">{p.nome}</span>
                        <ExternalLink className="w-3 h-3 text-emerald-600 shrink-0" />
                      </Link>
                    ) : (
                      <strong className="text-slate-800">{p.nome}</strong>
                    )}
                    {p.sku && (
                      <span className="block text-[10px] font-mono text-slate-400">
                        SKU {p.sku} • {p.qtd} unidade(s) vendida(s)
                      </span>
                    )}
                  </div>
                  <strong className="text-emerald-600 font-black shrink-0">
                    {formatBRL(p.receita)}
                  </strong>
                </div>
              ))}
            </div>
          </div>

          {/* Gateways & UFs */}
          <div className="lg:col-span-5 space-y-5">
            <div className="bg-white rounded-2xl border overflow-hidden shadow-xs">
              <div className="px-5 py-3.5 bg-slate-50 border-b font-black text-blue-950 uppercase text-[11px]">
                Faturamento por Meio de Pagamento Real
              </div>
              <div className="divide-y">
                {topGateways.map(([gw, stats]) => (
                  <div key={gw} className="px-5 py-2.5 flex items-center justify-between">
                    <div>
                      <strong className="text-slate-800">{gw}</strong>
                      <span className="text-[11px] text-slate-400 ml-2">
                        ({stats.pedidos} pedidos)
                      </span>
                    </div>
                    <strong className="text-emerald-600">{formatBRL(stats.receita)}</strong>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-2xl border overflow-hidden shadow-xs">
              <div className="px-5 py-3.5 bg-slate-50 border-b font-black text-blue-950 uppercase text-[11px]">
                Top Estados Compradores (UF)
              </div>
              <div className="divide-y">
                {topUfs.map(([uf, stats]) => (
                  <div key={uf} className="px-5 py-2 flex items-center justify-between">
                    <span className="font-bold text-blue-950">
                      {uf}{" "}
                      <span className="text-slate-400 font-normal">({stats.pedidos} pedidos)</span>
                    </span>
                    <strong className="text-slate-800">{formatBRL(stats.receita)}</strong>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 8. HISTÓRICO DE BUSCAS
  if (view === "historico_buscas") {
    return (
      <div className="bg-white rounded-2xl border p-5 shadow-xs space-y-4 text-xs">
        <div className="border-b pb-3">
          <h1 className="text-lg font-black text-blue-950">
            Histórico de Termos Buscados na Loja
          </h1>
          <p className="text-slate-500">
            Descubra o que hospitais e clínicas mais pesquisam na barra de busca da Norte Médica
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
          {searchLogs.map((s) => (
            <div
              key={s.termo}
              className="p-3.5 rounded-xl bg-slate-50 border flex items-center justify-between"
            >
              <strong className="text-slate-800 uppercase">{s.termo}</strong>
              <span className="bg-blue-950 text-white font-black px-2.5 py-0.5 rounded-full text-[11px]">
                {s.buscas}x
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // 9. CONTROLE DE ALTERAÇÕES (AUDIT LOG)
  if (view === "controle_alteracoes") {
    return (
      <div className="bg-white rounded-2xl border p-5 shadow-xs space-y-4 text-xs">
        <div className="flex items-center gap-2.5 border-b pb-3">
          <History className="w-5 h-5 text-blue-950" />
          <div>
            <h1 className="text-lg font-black text-blue-950">
              Controle de Alterações (Auditoria do Painel)
            </h1>
            <p className="text-slate-500">
              Registro cronológico de todas as edições administrativas realizadas
            </p>
          </div>
        </div>

        <div className="divide-y max-h-[540px] overflow-y-auto">
          {auditLogs.map((l) => (
            <div key={l.id} className="py-3 flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="bg-blue-50 text-blue-950 font-black px-2 py-0.5 rounded mr-2">
                  {l.acao}
                </span>
                <span className="text-slate-700">{l.detalhe}</span>
              </div>
              <span className="text-[11px] text-slate-400 font-mono">
                {l.usuario} • {new Date(l.created_at).toLocaleString("pt-BR")}
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // 10. FERRAMENTAS ÚTEIS
  const generatedWhatsLink = `https://wa.me/${toolWhatsNum.replace(/\D/g, "")}?text=${encodeURIComponent(
    toolWhatsTxt
  )}`;
  const generatedQrImg = `https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(
    toolQrUrl
  )}`;

  return (
    <div className="space-y-5 text-xs">
      <div className="bg-white rounded-2xl border p-5 shadow-xs flex items-center gap-3">
        <Wrench className="w-6 h-6 text-emerald-600" />
        <div>
          <h1 className="text-lg font-black text-blue-950">Ferramentas Úteis para E-Commerce</h1>
          <p className="text-slate-500">
            Utilitários rápidos para campanhas, atendimento WhatsApp, QR Code e catálogos XML
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Gerador de Link de WhatsApp */}
        <div className="bg-white rounded-2xl border p-5 space-y-3">
          <h2 className="font-black text-sm text-blue-950 flex items-center gap-2">
            <MessageCircle className="w-4 h-4 text-emerald-600" />
            <span>Gerador de Link Direto para WhatsApp</span>
          </h2>
          <input
            type="text"
            value={toolWhatsNum}
            onChange={(e) => setToolWhatsNum(e.target.value)}
            placeholder="5569993668204"
            className="w-full px-3 py-2 bg-slate-50 border rounded-xl font-mono"
          />
          <textarea
            rows={2}
            value={toolWhatsTxt}
            onChange={(e) => setToolWhatsTxt(e.target.value)}
            className="w-full px-3 py-2 bg-slate-50 border rounded-xl"
          />
          <div className="flex gap-2">
            <input
              type="text"
              readOnly
              value={generatedWhatsLink}
              className="flex-1 px-3 py-2 bg-slate-100 border rounded-xl font-mono text-[11px]"
            />
            <button
              type="button"
              onClick={() => {
                navigator.clipboard.writeText(generatedWhatsLink);
                onNotify("Link de WhatsApp copiado!");
              }}
              className="bg-emerald-600 text-white font-bold px-4 py-2 rounded-xl"
            >
              Copiar
            </button>
          </div>
        </div>

        {/* Gerador de QR Code */}
        <div className="bg-white rounded-2xl border p-5 space-y-3">
          <h2 className="font-black text-sm text-blue-950 flex items-center gap-2">
            <QrCode className="w-4 h-4 text-blue-900" />
            <span>Gerador de QR Code para Catálogo / Produto</span>
          </h2>
          <input
            type="text"
            value={toolQrUrl}
            onChange={(e) => setToolQrUrl(e.target.value)}
            className="w-full px-3 py-2 bg-slate-50 border rounded-xl font-mono"
          />
          <div className="flex items-center gap-4">
            <img
              src={generatedQrImg}
              alt="QR Code Gerado"
              className="w-24 h-24 border rounded-xl p-1"
            />
            <p className="text-slate-500 leading-relaxed">
              Imprima em etiquetas de equipamentos, pastas de licitação ou cartões de visita da
              Engenharia Clínica Norte Médica.
            </p>
          </div>
        </div>
      </div>

      <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-emerald-950 font-semibold">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>Feed XML Automático para Google Shopping e Instagram/Facebook Shop</span>
        </div>
        <button
          type="button"
          onClick={downloadGoogleShoppingXml}
          className="bg-emerald-600 text-white font-bold px-4 py-2 rounded-xl"
        >
          Baixar XML Atualizado
        </button>
      </div>
    </div>
  );
}
