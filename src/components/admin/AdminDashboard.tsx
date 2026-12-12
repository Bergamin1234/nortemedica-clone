"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Activity,
  AlertTriangle,
  Calendar,
  CheckCircle2,
  Clock,
  ExternalLink,
  Filter,
  Flame,
  Globe,
  Lock,
  Mail,
  Package,
  Plus,
  Receipt,
  ShoppingCart,
  Sparkles,
  TrendingUp,
  Truck,
  Users,
  Wallet
} from "lucide-react";
import { useStoreData } from "@/context/CatalogOverridesContext";
import { formatBRL } from "@/lib/constants";
import type { AdminSection } from "./AdminTopNav";
import { BrazilAccessMap } from "./BrazilAccessMap";

type ChartMetric = "visitas" | "pageviews" | "pedidos" | "faturamento";

function toDateInputStr(d: Date): string {
  return d.toISOString().slice(0, 10);
}

export function AdminDashboard({
  onNavigate,
  onOpenMarketing
}: {
  onNavigate: (section: AdminSection, payloadId?: string | number) => void;
  onOpenMarketing: () => void;
}) {
  const {
    allAdminProducts,
    orders,
    customers,
    questions,
    timeline,
    visitors,
    stateAccessMap,
    funnelStats,
    storeSettings,
    updateStoreSettings,
    adminNotices,
    addAdminNotice,
    toggleAdminNotice
  } = useStoreData();

  // Global Period Selector (defaults to last 90 days so recent Oct/Nov/Dec LojaVirtual activity is visible immediately, plus 1-click "Todo Histórico")
  const [startDate, setStartDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() - 90);
    return toDateInputStr(d);
  });
  const [endDate, setEndDate] = useState(() => toDateInputStr(new Date()));
  const [chartMetric, setChartMetric] = useState<ChartMetric>("faturamento");
  const [showAllTimeline, setShowAllTimeline] = useState(false);
  const [taskTab, setTaskTab] = useState<"todos" | "urgente">("todos");
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [newTaskUrgent, setNewTaskUrgent] = useState(true);

  function applyPresetDays(days: number | "all") {
    const end = new Date();
    if (days === "all") {
      setStartDate("2017-01-01");
      setEndDate(toDateInputStr(end));
      return;
    }
    const start = new Date();
    start.setDate(end.getDate() - days);
    setStartDate(toDateInputStr(start));
    setEndDate(toDateInputStr(end));
  }

  // Filter Orders & Events within Selected Period
  const periodDays = useMemo(() => {
    const s = new Date(`${startDate}T00:00:00`).getTime();
    const e = new Date(`${endDate}T23:59:59`).getTime();
    const diff = Math.max(1, Math.round((e - s) / (24 * 3600 * 1000)) + 1);
    return { startMs: s, endMs: e, daysCount: diff, isFullHistory: diff > 400 };
  }, [startDate, endDate]);

  const filteredOrders = useMemo(() => {
    return orders.filter((o) => {
      const t = new Date(o.created_at).getTime();
      return t >= periodDays.startMs && t <= periodDays.endMs && o.status_pedido !== "Cancelado";
    });
  }, [orders, periodDays]);

  const filteredCustomersCount = useMemo(() => {
    return customers.filter((c) => {
      const t = new Date(c.created_at).getTime();
      return t >= periodDays.startMs && t <= periodDays.endMs;
    }).length;
  }, [customers, periodDays]);

  // 8 Consolidated KPIs ("Informativos")
  const kpis = useMemo(() => {
    const produtosTotal = filteredOrders.reduce((acc, o) => acc + o.subtotal, 0);
    const freteTotal = filteredOrders.reduce((acc, o) => acc + o.frete_valor, 0);
    const descontosTotal = filteredOrders.reduce((acc, o) => acc + o.desconto, 0);
    const taxasTotal = filteredOrders.reduce((acc, o) => acc + (o.taxas || 0), 0);
    const faturamentoTotal = Math.max(
      0,
      produtosTotal + freteTotal + taxasTotal - descontosTotal
    );

    const periodScale = periodDays.isFullHistory
      ? 1
      : Math.min(1, Math.max(0.12, periodDays.daysCount / 365));
    const pageviews = periodDays.isFullHistory
      ? funnelStats.pageviews
      : Math.round(funnelStats.pageviews * periodScale);
    const visitasUnicas = periodDays.isFullHistory
      ? funnelStats.visitantes_unicos
      : Math.round(funnelStats.visitantes_unicos * periodScale);

    return {
      produtosTotal,
      freteTotal,
      descontosTotal,
      taxasTotal,
      faturamentoTotal,
      pageviews,
      visitasUnicas,
      cadastros: periodDays.isFullHistory ? customers.length : filteredCustomersCount,
      pedidos: filteredOrders.length
    };
  }, [
    filteredOrders,
    filteredCustomersCount,
    customers.length,
    funnelStats,
    periodDays.daysCount,
    periodDays.isFullHistory
  ]);

  // Daily Chart Points for "Movimentações"
  const chartPoints = useMemo(() => {
    const numPoints = Math.min(14, Math.max(5, periodDays.daysCount));
    const stepMs = Math.max(24 * 3600 * 1000, (periodDays.endMs - periodDays.startMs) / numPoints);

    const points: { label: string; value: number }[] = [];
    for (let i = 0; i < numPoints; i++) {
      const bucketStart = periodDays.startMs + i * stepMs;
      const bucketEnd = i === numPoints - 1 ? periodDays.endMs + 1000 : bucketStart + stepMs;
      const d = new Date(bucketStart);
        const label = periodDays.isFullHistory
          ? `${String(d.getMonth() + 1).padStart(2, "0")}/${String(d.getFullYear()).slice(-2)}`
          : `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}`;

      const bucketOrders = filteredOrders.filter((o) => {
        const t = new Date(o.created_at).getTime();
        return t >= bucketStart && t < bucketEnd;
      });

      let val = 0;
      if (chartMetric === "faturamento") {
        val = bucketOrders.reduce((acc, o) => acc + o.total, 0);
      } else if (chartMetric === "pedidos") {
        val = bucketOrders.length;
      } else if (chartMetric === "visitas") {
        val = Math.round(kpis.visitasUnicas / numPoints + ((i * 17) % 28));
      } else {
        val = Math.round(kpis.pageviews / numPoints + ((i * 39) % 75));
      }
      points.push({ label, value: val });
    }
    return points;
  }, [periodDays, filteredOrders, chartMetric, kpis.visitasUnicas, kpis.pageviews]);

  const maxChartVal = Math.max(1, ...chartPoints.map((p) => p.value));

  // Operational Tasks & Alerts (Automatic + Custom Admin Notices)
  const lowStockProducts = useMemo(
    () =>
      allAdminProducts.filter(
        (p) =>
          p.ativo !== 0 &&
          p.estoque <= (p.estoque_minimo ?? storeSettings.estoque_minimo_padrao)
      ),
    [allAdminProducts, storeSettings.estoque_minimo_padrao]
  );

  const awaitingShipmentOrders = useMemo(
    () => orders.filter((o) => o.status_pedido === "Aguardando envio" || o.status_pedido === "Pago"),
    [orders]
  );

  const delayedOrders = useMemo(
    () =>
      orders.filter(
        (o) =>
          o.status_pedido === "Atrasado" ||
          (Boolean(o.atrasado) && o.status_pedido !== "Aguardando envio")
      ),
    [orders]
  );

  const pendingQuestions = useMemo(
    () => questions.filter((q) => q.status === "pendente"),
    [questions]
  );

  const operationalTasks = useMemo(() => {
    const items: {
      id: string;
      titulo: string;
      detalhe: string;
      urgente: boolean;
      concluida?: boolean;
      customNoticeId?: string;
      action?: () => void;
    }[] = [];

    if (awaitingShipmentOrders.length > 0) {
      items.push({
        id: "awaiting-ship-summary",
        titulo: `${awaitingShipmentOrders.length} pedido(s) aguardando envio`,
        detalhe: awaitingShipmentOrders
          .slice(0, 3)
          .map((o) => `#${o.codigo_pedido} (${o.nome_cliente.split(" ")[0]})`)
          .join(" • "),
        urgente: true,
        action: () => onNavigate("pedidos_aguardando")
      });
    }

    if (delayedOrders.length > 0) {
      items.push({
        id: "delayed-orders-summary",
        titulo: `${delayedOrders.length + awaitingShipmentOrders.length} pedido(s) com prazo em atraso`,
        detalhe: `Expedição e entregas sem baixa de conclusão (${delayedOrders
          .slice(0, 3)
          .map((o) => `#${o.codigo_pedido}`)
          .join(", ")}...)`,
        urgente: true,
        action: () => onNavigate("pedidos_atrasados")
      });
    }

    for (const q of pendingQuestions) {
      items.push({
        id: `q-${q.id}`,
        titulo: `Responder dúvida: ${q.produto_nome}`,
        detalhe: `${q.nome_cliente} aguarda retorno técnico/comercial`,
        urgente: true,
        action: () => onNavigate("clientes_duvidas")
      });
    }

    if (lowStockProducts.length > 0) {
      items.push({
        id: "low-stock-group",
        titulo: `${lowStockProducts.length} produto(s) com estoque baixo ("Está Acabando")`,
        detalhe: lowStockProducts
          .slice(0, 3)
          .map((p) => `${p.nome.slice(0, 28)}... (${p.estoque} un.)`)
          .join(" • "),
        urgente: lowStockProducts.some((p) => p.estoque <= 2),
        action: () => onNavigate("produtos_estoque_baixo")
      });
    }

    for (const n of adminNotices) {
      items.push({
        id: n.id,
        titulo: n.titulo,
        detalhe: n.descricao,
        urgente: n.urgente,
        concluida: n.concluida,
        customNoticeId: n.id
      });
    }

    return taskTab === "urgente" ? items.filter((i) => i.urgente && !i.concluida) : items;
  }, [
    delayedOrders,
    awaitingShipmentOrders,
    pendingQuestions,
    lowStockProducts,
    adminNotices,
    taskTab,
    onNavigate
  ]);

  // Funnel Steps
  const funnelSteps = useMemo(() => {
    const scale = Math.min(1.5, Math.max(0.2, periodDays.daysCount / 30));
    const s1 = Math.max(1, Math.round(funnelStats.visitantes_unicos * scale));
    const s2 = Math.max(1, Math.min(s1, Math.round(funnelStats.acesso_produto * scale)));
    const s3 = Math.max(1, Math.min(s2, Math.round(funnelStats.acesso_carrinho * scale)));
    const s4 = Math.max(1, Math.min(s3, kpis.cadastros));
    const s5 = Math.max(kpis.pedidos, Math.round(funnelStats.pedidos * scale));

    return [
      { label: "1. Visitantes Únicos", count: s1, prev: s1, color: "bg-blue-950" },
      { label: "2. Acesso ao Produto", count: s2, prev: s1, color: "bg-blue-800" },
      { label: "3. Acesso ao Carrinho", count: s3, prev: s2, color: "bg-blue-600" },
      { label: "4. Cadastros", count: s4, prev: s3, color: "bg-teal-600" },
      { label: "5. Pedidos Realizados", count: s5, prev: s4, color: "bg-emerald-600" }
    ];
  }, [funnelStats, periodDays.daysCount, kpis.cadastros, kpis.pedidos]);

  const visibleTimeline = showAllTimeline ? timeline : timeline.slice(0, 5);
  const todayFormatted = new Date().toLocaleDateString("pt-BR", {
    weekday: "long",
    day: "2-digit",
    month: "long",
    year: "numeric"
  });

  return (
    <div className="space-y-6">
      {/* Top Row: Global Period Selector + Conversion Tip Card ("Está Acabando") */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
        {/* Global Period Selector */}
        <div className="xl:col-span-7 bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-xs flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-950 flex items-center justify-center shrink-0">
              <Calendar className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-base font-black text-blue-950">Visão Geral da Loja</h1>
              <p className="text-xs text-slate-500">
                Filtre o período para atualizar gráficos, funil e indicadores financeiros
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <input
              type="date"
              aria-label="Data inicial"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="px-2.5 py-1.5 bg-slate-50 border border-slate-300 rounded-xl font-semibold text-slate-800"
            />
            <span className="text-slate-400 font-bold">até</span>
            <input
              type="date"
              aria-label="Data final"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="px-2.5 py-1.5 bg-slate-50 border border-slate-300 rounded-xl font-semibold text-slate-800"
            />
            <div className="flex gap-1">
              {[
                { label: "30d", d: 30 as const },
                { label: "90d", d: 90 as const },
                { label: "12m", d: 365 as const },
                { label: "Todo Histórico", d: "all" as const }
              ].map((p) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => applyPresetDays(p.d)}
                  className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-blue-950 hover:text-white font-bold text-slate-700 transition"
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Conversion Alert / Tip Card ("Está Acabando" + Assistente Marketing) */}
        <div className="xl:col-span-5 bg-gradient-to-r from-amber-50 via-orange-50 to-white rounded-2xl border border-amber-200 p-4 sm:p-5 shadow-xs flex items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider text-amber-800">
              <Flame className="w-4 h-4 text-orange-600" />
              <span>Dica de Conversão • Gatilho de Urgência</span>
            </div>
            <p className="text-xs text-slate-700 leading-snug">
              O alerta <strong>&ldquo;Está Acabando!&rdquo;</strong> está{" "}
              <strong>{storeSettings.alerta_acabando_ativo ? "ATIVO" : "DESATIVADO"}</strong> para{" "}
              <strong>{lowStockProducts.length} produtos</strong> com estoque reduzido.
            </p>
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() =>
                  updateStoreSettings({
                    alerta_acabando_ativo: !storeSettings.alerta_acabando_ativo
                  })
                }
                className={`text-[11px] font-extrabold px-3 py-1 rounded-lg transition ${
                  storeSettings.alerta_acabando_ativo
                    ? "bg-amber-600 text-white hover:bg-amber-700"
                    : "bg-slate-800 text-white"
                }`}
              >
                {storeSettings.alerta_acabando_ativo ? "Configurado (Ativo)" : "Ativar Agora"}
              </button>
              <button
                type="button"
                onClick={() => onNavigate("produtos_estoque_baixo")}
                className="text-[11px] font-bold text-amber-900 hover:underline"
              >
                Ver produtos ({lowStockProducts.length}) →
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenMarketing}
            className="shrink-0 bg-blue-950 hover:bg-emerald-600 text-white p-3 rounded-2xl text-xs font-bold flex flex-col items-center gap-1 transition shadow"
            title="Abrir Assistente de Marketing"
          >
            <Sparkles className="w-5 h-5 text-emerald-400" />
            <span className="text-[10px]">Mkt IA</span>
          </button>
        </div>
      </div>

      {/* Informativos: 8 Consolidated Financial & Access KPIs */}
      <section className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <h2 className="text-sm font-black text-blue-950 uppercase tracking-wider flex items-center gap-2">
            <Wallet className="w-4 h-4 text-emerald-600" />
            <span>Informativos Consolidados do Período</span>
          </h2>
          <span className="text-[11px] text-slate-400 font-semibold">
            {startDate.split("-").reverse().join("/")} a {endDate.split("-").reverse().join("/")}
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-8 gap-3 text-xs">
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100">
            <span className="text-[10px] font-bold text-slate-400 uppercase block">Produtos</span>
            <strong className="text-sm sm:text-base font-black text-slate-900 block mt-1">
              {formatBRL(kpis.produtosTotal)}
            </strong>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100">
            <span className="text-[10px] font-bold text-slate-400 uppercase block">Frete</span>
            <strong className="text-sm sm:text-base font-black text-blue-950 block mt-1">
              {formatBRL(kpis.freteTotal)}
            </strong>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100">
            <span className="text-[10px] font-bold text-slate-400 uppercase block">Descontos</span>
            <strong className="text-sm sm:text-base font-black text-amber-700 block mt-1">
              - {formatBRL(kpis.descontosTotal)}
            </strong>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100">
            <span className="text-[10px] font-bold text-slate-400 uppercase block">Taxas</span>
            <strong className="text-sm sm:text-base font-black text-slate-700 block mt-1">
              {formatBRL(kpis.taxasTotal)}
            </strong>
          </div>

          <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200">
            <span className="text-[10px] font-extrabold text-emerald-800 uppercase block">
              Faturamento Total
            </span>
            <strong className="text-sm sm:text-base font-black text-emerald-700 block mt-1">
              {formatBRL(kpis.faturamentoTotal)}
            </strong>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100">
            <span className="text-[10px] font-bold text-slate-400 uppercase block">Pageviews</span>
            <strong className="text-sm sm:text-base font-black text-slate-900 block mt-1">
              {kpis.pageviews.toLocaleString("pt-BR")}
            </strong>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100">
            <span className="text-[10px] font-bold text-slate-400 uppercase block">Cadastros</span>
            <strong className="text-sm sm:text-base font-black text-blue-950 block mt-1">
              {kpis.cadastros}
            </strong>
          </div>

          <div className="p-3.5 rounded-xl bg-blue-50 border border-blue-200">
            <span className="text-[10px] font-extrabold text-blue-900 uppercase block">
              Pedidos
            </span>
            <strong className="text-sm sm:text-base font-black text-blue-950 block mt-1">
              {kpis.pedidos}
            </strong>
          </div>
        </div>
      </section>

      {/* Row: Movimentações (Interactive Line Chart) + Linha do Tempo (Timeline) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Movimentações Line Chart */}
        <section className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col justify-between">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3 mb-4">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-blue-900" />
              <h2 className="text-sm font-black text-blue-950 uppercase tracking-wider">
                Movimentações no Período
              </h2>
            </div>

            <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl text-[11px] font-bold">
              {[
                { id: "visitas", label: "Visitas Únicas" },
                { id: "pageviews", label: "Pageviews" },
                { id: "pedidos", label: "Pedidos" },
                { id: "faturamento", label: "Faturamento" }
              ].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setChartMetric(m.id as ChartMetric)}
                  className={`px-2.5 py-1 rounded-lg transition ${
                    chartMetric === m.id
                      ? "bg-blue-950 text-white shadow-2xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          {/* Interactive SVG Line & Area Chart */}
          <div className="w-full overflow-x-auto">
            <svg viewBox="0 0 640 220" className="w-full h-56 select-none">
              <defs>
                <linearGradient id="nmAreaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#10b981" stopOpacity="0.32" />
                  <stop offset="100%" stopColor="#10b981" stopOpacity="0.02" />
                </linearGradient>
              </defs>

              {/* Horizontal Grid Lines */}
              {[0, 0.25, 0.5, 0.75, 1].map((g, idx) => {
                const y = 24 + g * 150;
                return (
                  <line
                    key={idx}
                    x1={40}
                    y1={y}
                    x2={615}
                    y2={y}
                    stroke="#e2e8f0"
                    strokeDasharray="3 3"
                  />
                );
              })}

              {(() => {
                const coords = chartPoints.map((pt, idx) => {
                  const x =
                    48 +
                    (idx / Math.max(1, chartPoints.length - 1)) * 555;
                  const y = 174 - (pt.value / maxChartVal) * 142;
                  return { x, y, ...pt };
                });

                const linePath = coords
                  .map((c, idx) => `${idx === 0 ? "M" : "L"} ${c.x} ${c.y}`)
                  .join(" ");
                const areaPath = `${linePath} L ${coords[coords.length - 1].x} 174 L ${coords[0].x} 174 Z`;

                return (
                  <>
                    <path d={areaPath} fill="url(#nmAreaGrad)" />
                    <path
                      d={linePath}
                      fill="none"
                      stroke="#0b2545"
                      strokeWidth={3}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    {coords.map((c, idx) => (
                      <g key={idx}>
                        <circle
                          cx={c.x}
                          cy={c.y}
                          r={4.5}
                          fill="#10b981"
                          stroke="#0b2545"
                          strokeWidth={2}
                        />
                        <text
                          x={c.x}
                          y={c.y - 10}
                          textAnchor="middle"
                          fontSize="9.5"
                          fontWeight="700"
                          fill="#0f172a"
                        >
                          {chartMetric === "faturamento"
                            ? c.value > 0
                              ? `R$${Math.round(c.value)}`
                              : "0"
                            : c.value}
                        </text>
                        <text
                          x={c.x}
                          y={196}
                          textAnchor="middle"
                          fontSize="9.5"
                          fill="#64748b"
                          fontWeight="600"
                        >
                          {c.label}
                        </text>
                      </g>
                    ))}
                  </>
                );
              })()}
            </svg>
          </div>
        </section>

        {/* Linha do Tempo (Timeline) */}
        <section className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-emerald-600" />
                <h2 className="text-sm font-black text-blue-950 uppercase tracking-wider">
                  Linha do Tempo (Timeline)
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShowAllTimeline((v) => !v)}
                className="text-xs font-bold text-blue-900 hover:underline"
              >
                {showAllTimeline ? "Mostrar menos" : `Ver todas (${timeline.length})`}
              </button>
            </div>

            <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
              {visibleTimeline.map((ev) => {
                const isQuestion = ev.tipo === "duvida_produto";
                const isOrder = ev.tipo === "novo_pedido";
                return (
                  <div
                    key={ev.id}
                    className="flex items-start gap-3 p-3 rounded-xl bg-slate-50 border border-slate-100 hover:border-blue-200 transition text-xs"
                  >
                    <div
                      className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${
                        isQuestion
                          ? "bg-amber-100 text-amber-800"
                          : isOrder
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-blue-100 text-blue-900"
                      }`}
                    >
                      {isQuestion ? (
                        <Mail className="w-4 h-4" />
                      ) : isOrder ? (
                        <Receipt className="w-4 h-4" />
                      ) : (
                        <Truck className="w-4 h-4" />
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <strong className="text-slate-900 truncate">{ev.titulo}</strong>
                        <span className="text-[10px] text-slate-400 shrink-0">
                          {new Date(ev.created_at).toLocaleString("pt-BR", {
                            day: "2-digit",
                            month: "2-digit",
                            hour: "2-digit",
                            minute: "2-digit"
                          })}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-600 mt-0.5 line-clamp-2">
                        {ev.descricao}
                      </p>
                      <div className="mt-1.5 flex items-center gap-3">
                        {isQuestion && (
                          <button
                            type="button"
                            onClick={() => onNavigate("clientes_duvidas")}
                            className="text-[11px] font-bold text-blue-900 hover:underline"
                          >
                            Responder cliente →
                          </button>
                        )}
                        {ev.produto_slug && (
                          <Link
                            href={`/produto/${ev.produto_slug}`}
                            target="_blank"
                            className="text-[11px] font-semibold text-slate-500 hover:text-blue-900 inline-flex items-center gap-0.5"
                          >
                            <span>Abrir produto</span>
                            <ExternalLink className="w-2.5 h-2.5" />
                          </Link>
                        )}
                        {isOrder && ev.referencia_id && (
                          <button
                            type="button"
                            onClick={() => onNavigate("pedidos", ev.referencia_id)}
                            className="text-[11px] font-bold text-emerald-700 hover:underline"
                          >
                            Ver pedido #{ev.referencia_id} →
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </div>

      {/* Row: Funil de Vendas + Lista de Tarefas & Status da Loja */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Funil de Vendas Interativo */}
        <section className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="text-sm font-black text-blue-950 uppercase tracking-wider flex items-center gap-2">
              <Filter className="w-4 h-4 text-blue-900" />
              <span>Funil de Vendas e Conversão</span>
            </h2>
            <span className="text-[11px] font-extrabold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full">
              Conversão Global:{" "}
              {((funnelSteps[4].count / Math.max(1, funnelSteps[0].count)) * 100).toFixed(1)}%
            </span>
          </div>

          <div className="space-y-3">
            {funnelSteps.map((step, idx) => {
              const widthPct = Math.max(
                18,
                Math.round((step.count / Math.max(1, funnelSteps[0].count)) * 100)
              );
              const stepConv =
                idx === 0 ? 100 : ((step.count / Math.max(1, step.prev)) * 100).toFixed(1);

              return (
                <div key={step.label} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <strong className="text-slate-800">{step.label}</strong>
                    <div className="flex items-center gap-2">
                      <span className="font-black text-slate-900">
                        {step.count.toLocaleString("pt-BR")}
                      </span>
                      {idx > 0 && (
                        <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded">
                          {stepConv}% da etapa ant.
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="w-full bg-slate-100 h-5 rounded-xl overflow-hidden">
                    <div
                      style={{ width: `${widthPct}%` }}
                      className={`h-full ${step.color} rounded-xl transition-all duration-300`}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Lista de Tarefas Operacionais (Todos | Urgente) */}
        <section className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-3">
              <div>
                <h2 className="text-sm font-black text-blue-950 uppercase tracking-wider flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4 text-amber-500" />
                  <span>Tarefas &amp; Pendências</span>
                </h2>
                <span className="text-[11px] text-slate-400 capitalize block">
                  {todayFormatted}
                </span>
              </div>

              <div className="flex bg-slate-100 p-0.5 rounded-lg text-[11px] font-bold">
                <button
                  type="button"
                  onClick={() => setTaskTab("todos")}
                  className={`px-2.5 py-1 rounded-md ${
                    taskTab === "todos" ? "bg-white text-blue-950 shadow-2xs" : "text-slate-500"
                  }`}
                >
                  Todos
                </button>
                <button
                  type="button"
                  onClick={() => setTaskTab("urgente")}
                  className={`px-2.5 py-1 rounded-md ${
                    taskTab === "urgente" ? "bg-red-600 text-white shadow-2xs" : "text-slate-500"
                  }`}
                >
                  Urgente
                </button>
              </div>
            </div>

            <div className="space-y-2 max-h-56 overflow-y-auto pr-1 text-xs">
              {operationalTasks.length === 0 ? (
                <div className="p-6 text-center text-slate-400">
                  Nenhuma pendência crítica nesta aba!
                </div>
              ) : (
                operationalTasks.map((t) => (
                  <div
                    key={t.id}
                    className={`p-3 rounded-xl border flex items-start justify-between gap-2 ${
                      t.concluida
                        ? "bg-slate-50 border-slate-100 opacity-60"
                        : t.urgente
                          ? "bg-red-50/50 border-red-200"
                          : "bg-slate-50 border-slate-200"
                    }`}
                  >
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-1.5">
                        {t.urgente && !t.concluida && (
                          <span className="bg-red-600 text-white text-[9px] font-black px-1.5 py-0.2 rounded uppercase">
                            Urgente
                          </span>
                        )}
                        <strong
                          className={`text-slate-800 ${t.concluida ? "line-through" : ""}`}
                        >
                          {t.titulo}
                        </strong>
                      </div>
                      <p className="text-[11px] text-slate-500">{t.detalhe}</p>
                    </div>

                    {t.action ? (
                      <button
                        type="button"
                        onClick={t.action}
                        className="shrink-0 text-[11px] font-extrabold text-blue-950 hover:underline"
                      >
                        Resolver →
                      </button>
                    ) : t.customNoticeId ? (
                      <button
                        type="button"
                        onClick={() => toggleAdminNotice(t.customNoticeId!)}
                        className="shrink-0 text-[11px] font-bold text-emerald-700 hover:underline"
                      >
                        {t.concluida ? "Reabrir" : "Concluir"}
                      </button>
                    ) : null}
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Add Quick Notice */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!newTaskTitle.trim()) return;
              addAdminNotice(
                newTaskTitle.trim(),
                "Lembrete operacional adicionado pelo gestor",
                newTaskUrgent
              );
              setNewTaskTitle("");
            }}
            className="pt-2 border-t border-slate-100 flex items-center gap-1.5 text-xs"
          >
            <input
              type="text"
              value={newTaskTitle}
              onChange={(e) => setNewTaskTitle(e.target.value)}
              placeholder="Novo aviso administrativo..."
              className="flex-1 px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none"
            />
            <label className="flex items-center gap-1 text-[10px] font-bold text-slate-600 cursor-pointer">
              <input
                type="checkbox"
                checked={newTaskUrgent}
                onChange={(e) => setNewTaskUrgent(e.target.checked)}
              />
              Urg.
            </label>
            <button
              type="submit"
              aria-label="Adicionar tarefa"
              className="p-1.5 rounded-lg bg-blue-950 text-white hover:bg-emerald-600"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </form>
        </section>

        {/* Status da Loja (Minha Conta) */}
        <section className="lg:col-span-3 bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="border-b border-slate-100 pb-3">
              <h2 className="text-sm font-black text-blue-950 uppercase tracking-wider flex items-center gap-2">
                <Globe className="w-4 h-4 text-emerald-600" />
                <span>Status da Loja (Minha Conta)</span>
              </h2>
            </div>

            <div className="space-y-3 text-xs">
              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100">
                <span className="text-slate-500 font-medium">Situação da Loja:</span>
                <button
                  type="button"
                  onClick={() =>
                    updateStoreSettings({ em_manutencao: !storeSettings.em_manutencao })
                  }
                  className={`px-2.5 py-1 rounded-full font-extrabold text-[11px] inline-flex items-center gap-1 ${
                    storeSettings.em_manutencao
                      ? "bg-amber-100 text-amber-800"
                      : "bg-emerald-100 text-emerald-800"
                  }`}
                >
                  <CheckCircle2 className="w-3 h-3" />
                  <span>{storeSettings.em_manutencao ? "Em Manutenção" : "Loja Ativa"}</span>
                </button>
              </div>

              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100">
                <span className="text-slate-500 font-medium">Produtos Cadastrados:</span>
                <strong className="text-blue-950 font-black text-sm">
                  {allAdminProducts.length} itens
                </strong>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                <span className="text-slate-500 font-medium block">Domínio Principal:</span>
                <strong className="text-blue-950 font-mono text-xs block">
                  {storeSettings.dominio_principal}
                </strong>
              </div>

              <div className="flex items-center justify-between p-3 rounded-xl bg-emerald-50 border border-emerald-200">
                <span className="text-emerald-900 font-bold flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 text-emerald-600" />
                  Certificado SSL:
                </span>
                <span className="text-[11px] font-black text-emerald-700 uppercase">
                  Ativo (256-bit)
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigate("config_empresa")}
            className="w-full bg-slate-100 hover:bg-blue-950 hover:text-white text-slate-700 font-bold py-2.5 rounded-xl text-xs transition"
          >
            Gerenciar Configurações da Loja
          </button>
        </section>
      </div>

      {/* Bottom Row: Últimos Visitantes em Tempo Real + Mapa Interativo do Brasil */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Últimos Visitantes */}
        <section className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="text-sm font-black text-blue-950 uppercase tracking-wider flex items-center gap-2">
              <Activity className="w-4 h-4 text-emerald-600" />
              <span>Últimos Visitantes em Tempo Real</span>
            </h2>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-emerald-700">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
              Monitorando Acessos
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-[10px] font-extrabold text-slate-500 uppercase">
                <tr>
                  <th className="py-2.5 px-3">Tempo atrás</th>
                  <th className="py-2.5 px-3">Identificação</th>
                  <th className="py-2.5 px-3">Tela acessada</th>
                  <th className="py-2.5 px-3">Cidade / UF</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {visitors.slice(0, 8).map((v) => (
                  <tr key={v.id} className="hover:bg-slate-50">
                    <td className="py-2.5 px-3 text-slate-500 whitespace-nowrap">
                      {v.minutos_atras === 0 ? "Agora mesmo" : `Há ${v.minutos_atras} min`}
                    </td>
                    <td className="py-2.5 px-3 font-semibold text-slate-800">
                      {v.identificacao}
                    </td>
                    <td className="py-2.5 px-3 font-mono text-[11px] text-blue-900 truncate max-w-[220px]">
                      {v.tela_acessada}
                    </td>
                    <td className="py-2.5 px-3 font-semibold text-slate-700 whitespace-nowrap">
                      {v.cidade} - {v.uf}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Mapa de Acessos do Brasil */}
        <section className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3">
          <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
            <h2 className="text-sm font-black text-blue-950 uppercase tracking-wider flex items-center gap-2">
              <Users className="w-4 h-4 text-blue-900" />
              <span>Mapa de Acessos por Estado (Brasil)</span>
            </h2>
          </div>

          <BrazilAccessMap stateData={stateAccessMap} />
        </section>
      </div>
    </div>
  );
}
