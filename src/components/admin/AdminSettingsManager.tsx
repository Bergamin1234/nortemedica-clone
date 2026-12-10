"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Building2,
  Calculator,
  CheckCircle2,
  CreditCard,
  Download,
  ExternalLink,
  FileSpreadsheet,
  FileText,
  KeyRound,
  Plus,
  Save,
  Sliders,
  Store,
  Tag,
  Trash2,
  Truck,
  Upload,
  X
} from "lucide-react";
import { slugifyText, useStoreData } from "@/context/CatalogOverridesContext";
import { formatBRL } from "@/lib/constants";
import { calculateNationalShipping } from "@/lib/shipping/calculator";
import {
  exportFreightRulesToCsv,
  getSampleFreightCsvTemplate,
  parseFreightRulesFromCsv
} from "@/lib/shipping/csv-tables";
import type { CarrierConfig, CustomFreightRule, ShippingOption, StoreCustomPage } from "@/lib/types";

export type SettingsTab = "envio" | "pagamento" | "cupons" | "empresa";

export function AdminSettingsManager({
  initialTab = "envio",
  onNotify
}: {
  initialTab?: SettingsTab;
  onNotify: (msg: string) => void;
}) {
  const {
    shippingSettings,
    updateShippingSettings,
    storeSettings,
    updateStoreSettings,
    coupons,
    saveCoupon,
    deleteCoupon,
    wholesalePromotions,
    saveWholesalePromotion,
    deleteWholesalePromotion,
    customPages,
    saveCustomPage
  } = useStoreData();

  const [tab, setTab] = useState<SettingsTab>(initialTab);
  const [generalSubTab, setGeneralSubTab] = useState<
    "dados" | "funcoes_avancadas" | "aplicativos" | "paginas"
  >("dados");
  const csvFileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  const [editingCarrier, setEditingCarrier] = useState<CarrierConfig | null>(null);
  const [editingPage, setEditingPage] = useState<StoreCustomPage | null>(null);

  // Admin Freight Simulator Modal
  const [simOpen, setSimOpen] = useState(false);
  const [simCep, setSimCep] = useState("76804-131");
  const [simPeso, setSimPeso] = useState(4.5);
  const [simAlt, setSimAlt] = useState(25);
  const [simLarg, setSimLarg] = useState(30);
  const [simComp, setSimComp] = useState(35);
  const [simValor, setSimValor] = useState(1200);
  const [simOutput, setSimOutput] = useState<{
    uf: string;
    pesoReal: number;
    pesoCubado: number;
    pesoTaxavel: number;
    opcoes: ShippingOption[];
  } | null>(null);

  // New Custom Freight Rule
  const [newRuleTransp, setNewRuleTransp] = useState("");
  const [newRuleUf, setNewRuleUf] = useState("RO");
  const [newRuleCepIni, setNewRuleCepIni] = useState("76800000");
  const [newRuleCepFim, setNewRuleCepFim] = useState("76999999");
  const [newRulePesoMin, setNewRulePesoMin] = useState(0);
  const [newRulePesoMax, setNewRulePesoMax] = useState(500);
  const [newRuleFixo, setNewRuleFixo] = useState(80);
  const [newRuleKgExtra, setNewRuleKgExtra] = useState(0);
  const [newRuleAdVal, setNewRuleAdVal] = useState(0);
  const [newRulePrazo, setNewRulePrazo] = useState(2);

  // Coupon & Wholesale Promo Forms
  const [cupCodigo, setCupCodigo] = useState("");
  const [cupDesc, setCupDesc] = useState("");
  const [cupTipo, setCupTipo] = useState<"percentual" | "fixo">("percentual");
  const [cupValor, setCupValor] = useState(5);
  const [cupMin, setCupMin] = useState(200);

  const [promoNome, setPromoNome] = useState("");
  const [promoMod, setPromoMod] = useState<"grupo_atacado" | "valor_compra">("grupo_atacado");
  const [promoPct, setPromoPct] = useState(10);
  const [promoMin, setPromoMin] = useState(0);

  function toggleCarrier(carrierId: string) {
    const updated = shippingSettings.carriers.map((c) =>
      c.id === carrierId ? { ...c, ativo: !c.ativo } : c
    );
    updateShippingSettings({ ...shippingSettings, carriers: updated });
    const target = updated.find((c) => c.id === carrierId);
    if (target) {
      onNotify(`${target.nome}: ${target.ativo ? "ATIVADO" : "DESATIVADO"} no cálculo de frete.`);
    }
  }

  function handleSaveCarrierConfig(e: React.FormEvent) {
    e.preventDefault();
    if (!editingCarrier) return;
    const updated = shippingSettings.carriers.map((c) =>
      c.id === editingCarrier.id ? editingCarrier : c
    );
    updateShippingSettings({ ...shippingSettings, carriers: updated });
    onNotify(`Credenciais e opções de "${editingCarrier.nome}" salvas!`);
    setEditingCarrier(null);
  }

  function handleRunSimulation(e: React.FormEvent) {
    e.preventDefault();
    const clean = simCep.replace(/\D/g, "");
    if (clean.length !== 8) {
      onNotify("Digite um CEP de destino válido com 8 dígitos.");
      return;
    }
    const res = calculateNationalShipping({
      cepDestino: clean,
      subtotal: simValor,
      pesoKg: simPeso,
      alturaCm: simAlt,
      larguraCm: simLarg,
      comprimentoCm: simComp,
      settings: shippingSettings
    });
    setSimOutput({
      uf: res.uf_destino,
      pesoReal: res.peso_real_kg,
      pesoCubado: res.peso_cubado_kg,
      pesoTaxavel: res.peso_taxavel_kg,
      opcoes: res.opcoes
    });
  }

  function handleAddCustomRule(e: React.FormEvent) {
    e.preventDefault();
    if (!newRuleTransp.trim()) return;
    const rule: CustomFreightRule = {
      id: `rule_${Date.now()}`,
      transportadora: newRuleTransp.trim(),
      uf: newRuleUf.trim().toUpperCase() || "TODOS",
      cep_inicio: newRuleCepIni.replace(/\D/g, "").padStart(8, "0").slice(0, 8),
      cep_fim: newRuleCepFim.replace(/\D/g, "").padEnd(8, "9").slice(0, 8),
      peso_min_kg: newRulePesoMin,
      peso_max_kg: newRulePesoMax,
      valor_fixo: newRuleFixo,
      adicional_por_kg: newRuleKgExtra,
      ad_valorem_pct: newRuleAdVal,
      prazo_dias_uteis: newRulePrazo,
      fator_cubagem: 6000,
      ativo: true
    };
    updateShippingSettings({
      ...shippingSettings,
      custom_rules: [rule, ...shippingSettings.custom_rules]
    });
    setNewRuleTransp("");
    onNotify(`Forma de envio personalizada "${rule.transportadora}" adicionada!`);
  }

  function handleExportCsv() {
    const csv = exportFreightRulesToCsv(shippingSettings.custom_rules);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "tabela-frete-nortemedica.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  function handleDownloadTemplateCsv() {
    const csv = getSampleFreightCsvTemplate();
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "modelo-importacao-frete-nortemedica.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  function handleImportCsv(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== "string") return;
      const { rules, errors } = parseFreightRulesFromCsv(reader.result);
      if (rules.length > 0) {
        updateShippingSettings({
          ...shippingSettings,
          custom_rules: [...rules, ...shippingSettings.custom_rules]
        });
        onNotify(
          `${rules.length} faixa(s) de frete importada(s) da planilha CSV!${
            errors.length ? ` (${errors.length} aviso(s))` : ""
          }`
        );
      } else {
        onNotify(errors[0] || "Nenhuma linha válida encontrada no CSV.");
      }
    };
    reader.readAsText(file, "UTF-8");
    e.target.value = "";
  }

  const automaticCarriers = shippingSettings.carriers.filter((c) => c.grupo === "automatico");
  const integrableCarriers = shippingSettings.carriers.filter((c) => c.grupo !== "automatico");

  return (
    <div className="space-y-6">
      {/* Sub-navigation Tabs */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2 text-xs font-extrabold">
          <button
            type="button"
            onClick={() => setTab("envio")}
            className={`px-4 py-2.5 rounded-xl flex items-center gap-2 transition ${
              tab === "envio"
                ? "bg-blue-950 text-white"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200"
            }`}
          >
            <Truck className="w-4 h-4" />
            <span>Formas de Envio</span>
          </button>

          <button
            type="button"
            onClick={() => setTab("pagamento")}
            className={`px-4 py-2.5 rounded-xl flex items-center gap-2 transition ${
              tab === "pagamento"
                ? "bg-blue-950 text-white"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200"
            }`}
          >
            <CreditCard className="w-4 h-4" />
            <span>Formas de Pagamento</span>
          </button>

          <button
            type="button"
            onClick={() => setTab("cupons")}
            className={`px-4 py-2.5 rounded-xl flex items-center gap-2 transition ${
              tab === "cupons"
                ? "bg-blue-950 text-white"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200"
            }`}
          >
            <Tag className="w-4 h-4" />
            <span>Promoções, Atacado &amp; Cupons</span>
          </button>

          <button
            type="button"
            onClick={() => setTab("empresa")}
            className={`px-4 py-2.5 rounded-xl flex items-center gap-2 transition ${
              tab === "empresa"
                ? "bg-blue-950 text-white"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200"
            }`}
          >
            <Store className="w-4 h-4" />
            <span>Configurações Gerais, Apps &amp; Páginas</span>
          </button>
        </div>

        {tab === "envio" && (
          <button
            type="button"
            onClick={() => setSimOpen(true)}
            className="bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold px-4 py-2.5 rounded-xl text-xs flex items-center gap-2 shadow transition"
          >
            <Calculator className="w-4 h-4" />
            <span>Simular Cálculo do Frete</span>
          </button>
        )}
      </div>

      {/* TAB 1: SHIPPING & CARRIERS (Synced with LojaVirtual Official Values) */}
      {tab === "envio" && (
        <div className="space-y-6 text-xs">
          {/* Correios API Integration Status Card */}
          <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0" />
              <div>
                <strong className="text-emerald-950 text-sm block">
                  Aplicativo Correios API — Integrado com Sucesso
                </strong>
                <span className="text-emerald-800 text-[11px]">
                  Usuário Portal Meu Correios:{" "}
                  <strong>{shippingSettings.correios_usuario_portal || "06253085000104"}</strong> •
                  Cartão de Postagem:{" "}
                  <strong>{shippingSettings.correios_cartao_postagem || "0079840280"}</strong> •
                  Contratos: <strong>03220 (SEDEX)</strong> e <strong>03298 (PAC)</strong>
                </span>
              </div>
            </div>
            <label className="flex items-center gap-2 font-extrabold text-emerald-900">
              <span>Cálculo de Frete Ativo:</span>
              <input
                type="checkbox"
                checked={shippingSettings.calculo_frete_ativo !== false}
                onChange={(e) =>
                  updateShippingSettings({
                    ...shippingSettings,
                    calculo_frete_ativo: e.target.checked
                  })
                }
              />
            </label>
          </div>

          {/* Origin, Global Surcharges & Free Shipping Goal */}
          <section className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
            <h2 className="text-sm font-black text-blue-950 uppercase tracking-wider border-b pb-2.5">
              Configurações Globais de Envio (Origem: Porto Velho / RO)
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
              <div>
                <label className="block font-bold text-slate-700 mb-1">CEP de Origem</label>
                <input
                  type="text"
                  value={shippingSettings.cep_origem}
                  onChange={(e) =>
                    updateShippingSettings({ ...shippingSettings, cep_origem: e.target.value })
                  }
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl font-mono font-bold"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Acrescentar ao Frete (%)
                </label>
                <input
                  type="number"
                  step="0.1"
                  value={shippingSettings.acrescimo_frete_pct ?? 0}
                  onChange={(e) =>
                    updateShippingSettings({
                      ...shippingSettings,
                      acrescimo_frete_pct: parseFloat(e.target.value) || 0
                    })
                  }
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl font-bold"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Acrescentar ao Frete (R$)
                </label>
                <input
                  type="number"
                  step="0.5"
                  value={shippingSettings.acrescimo_frete_fixo ?? 0}
                  onChange={(e) =>
                    updateShippingSettings({
                      ...shippingSettings,
                      acrescimo_frete_fixo: parseFloat(e.target.value) || 0
                    })
                  }
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl font-bold"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Prazo Extra Expedição (Dias)
                </label>
                <input
                  type="number"
                  min={0}
                  value={shippingSettings.prazo_manuseio_dias}
                  onChange={(e) =>
                    updateShippingSettings({
                      ...shippingSettings,
                      prazo_manuseio_dias: parseInt(e.target.value) || 0
                    })
                  }
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl font-bold"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Meta Frete Grátis (R$)
                </label>
                <div className="flex gap-1.5">
                  <input
                    type="number"
                    min={0}
                    value={shippingSettings.frete_gratis_valor_minimo}
                    onChange={(e) =>
                      updateShippingSettings({
                        ...shippingSettings,
                        frete_gratis_valor_minimo: parseFloat(e.target.value) || 0
                      })
                    }
                    className="w-2/3 px-2.5 py-2 bg-slate-50 border border-slate-300 rounded-xl font-bold"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      updateShippingSettings({
                        ...shippingSettings,
                        frete_gratis_ativo: !shippingSettings.frete_gratis_ativo
                      })
                    }
                    className={`w-1/3 rounded-xl font-extrabold ${
                      shippingSettings.frete_gratis_ativo
                        ? "bg-emerald-600 text-white"
                        : "bg-slate-200 text-slate-600"
                    }`}
                  >
                    {shippingSettings.frete_gratis_ativo ? "ON" : "OFF"}
                  </button>
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  UFs Frete Grátis
                </label>
                <input
                  type="text"
                  value={shippingSettings.frete_gratis_ufs.join(",")}
                  onChange={(e) =>
                    updateShippingSettings({
                      ...shippingSettings,
                      frete_gratis_ufs: e.target.value
                        .toUpperCase()
                        .split(",")
                        .map((s) => s.trim())
                        .filter(Boolean)
                    })
                  }
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl font-mono uppercase"
                />
              </div>
            </div>
          </section>

          {/* Automatic Contract Carriers */}
          <section className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
            <h2 className="text-sm font-black text-blue-950 uppercase tracking-wider border-b pb-2.5">
              1. Formas de Envio Automáticas (Contrato Oficial Ativo)
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {automaticCarriers.map((c) => (
                <div
                  key={c.id}
                  className={`rounded-2xl border-2 p-4 flex flex-col justify-between space-y-3 ${
                    c.ativo
                      ? "border-emerald-500 bg-emerald-50/30"
                      : "border-slate-200 bg-slate-50 opacity-75"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <strong className="text-sm font-black text-blue-950">{c.nome}</strong>
                      <span
                        className={`text-[10px] font-black px-2.5 py-0.5 rounded-full uppercase ${
                          c.ativo ? "bg-emerald-600 text-white" : "bg-slate-200 text-slate-600"
                        }`}
                      >
                        {c.ativo ? "Recurso Ativo" : "Inativo"}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-600 mt-1.5 leading-relaxed">
                      {c.descricao}
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-slate-200/70">
                    <button
                      type="button"
                      onClick={() => setEditingCarrier(c)}
                      className="text-blue-950 hover:underline font-extrabold inline-flex items-center gap-1"
                    >
                      <KeyRound className="w-3.5 h-3.5" />
                      <span>Contrato / Opções</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => toggleCarrier(c.id)}
                      className={`px-3 py-1 rounded-lg font-bold ${
                        c.ativo
                          ? "bg-white border border-slate-300 text-slate-700 hover:bg-red-50 hover:text-red-700"
                          : "bg-emerald-600 text-white"
                      }`}
                    >
                      {c.ativo ? "Desativar" : "Ativar"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Additional Correios & Gateways */}
          <section className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
            <div>
              <h2 className="text-sm font-black text-blue-950 uppercase tracking-wider">
                2. Demais Modalidades e Transportadoras Integráveis
              </h2>
              <p className="text-[11px] text-slate-500">
                Todas liberadas sem bloqueio de plano (Melhor Envio, JadLog, Jamef, Kangu e
                modalidades extras Correios)
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {integrableCarriers.map((c) => (
                <div
                  key={c.id}
                  className={`rounded-2xl border p-4 flex flex-col justify-between space-y-3 ${
                    c.ativo ? "border-blue-900 bg-blue-50/30" : "border-slate-200 bg-white"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <strong className="text-slate-900 font-black">{c.nome}</strong>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          c.ativo ? "bg-emerald-100 text-emerald-800" : "bg-slate-100 text-slate-500"
                        }`}
                      >
                        {c.ativo ? "Ativo" : "Desativado"}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 mt-1">{c.descricao}</p>
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => setEditingCarrier(c)}
                      className="text-blue-900 hover:underline font-bold inline-flex items-center gap-1"
                    >
                      <KeyRound className="w-3.5 h-3.5" />
                      <span>Credenciais</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleCarrier(c.id)}
                      className={`px-3 py-1.5 rounded-xl font-extrabold ${
                        c.ativo
                          ? "bg-slate-200 text-slate-700 hover:bg-red-100"
                          : "bg-blue-950 hover:bg-emerald-600 text-white"
                      }`}
                    >
                      {c.ativo ? "Desativar" : "Ativar"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Custom Freight Rules (A RETIRAR, EUCATUR RO, EUCATUR ACRE + CSV) */}
          <section className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-3">
              <div>
                <h2 className="text-sm font-black text-blue-950 uppercase tracking-wider">
                  3. Formas de Envio Personalizadas (Eucatur RO, Eucatur Acre &amp; Tabelas CSV)
                </h2>
                <p className="text-[11px] text-slate-500">
                  Regras reais sincronizadas da LojaVirtual + suporte completo a planilhas CSV
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <input
                  ref={csvFileRef}
                  type="file"
                  accept=".csv,text/csv"
                  onChange={handleImportCsv}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => csvFileRef.current?.click()}
                  className="bg-blue-950 hover:bg-blue-900 text-white font-bold px-3.5 py-2 rounded-xl inline-flex items-center gap-1.5"
                >
                  <Upload className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Importar CSV</span>
                </button>
                <button
                  type="button"
                  onClick={handleExportCsv}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold px-3.5 py-2 rounded-xl inline-flex items-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Exportar CSV</span>
                </button>
                <button
                  type="button"
                  onClick={handleDownloadTemplateCsv}
                  className="bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 font-bold px-3 py-2 rounded-xl inline-flex items-center gap-1.5"
                >
                  <FileSpreadsheet className="w-3.5 h-3.5" />
                  <span>Modelo CSV</span>
                </button>
              </div>
            </div>

            <form
              onSubmit={handleAddCustomRule}
              className="bg-slate-50 p-4 rounded-2xl border border-slate-200 grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3"
            >
              <div className="col-span-2">
                <label className="block font-bold text-slate-700 mb-1">Nome da Forma de Envio *</label>
                <input
                  type="text"
                  required
                  value={newRuleTransp}
                  onChange={(e) => setNewRuleTransp(e.target.value)}
                  placeholder="Ex: EUCATUR CARGAS MANAUS"
                  className="w-full px-3 py-2 bg-white border rounded-xl"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">UF(s)</label>
                <input
                  type="text"
                  value={newRuleUf}
                  onChange={(e) => setNewRuleUf(e.target.value.toUpperCase())}
                  className="w-full px-3 py-2 bg-white border rounded-xl uppercase font-mono"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">CEP Inicial</label>
                <input
                  type="text"
                  value={newRuleCepIni}
                  onChange={(e) => setNewRuleCepIni(e.target.value)}
                  className="w-full px-3 py-2 bg-white border rounded-xl font-mono"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">CEP Final</label>
                <input
                  type="text"
                  value={newRuleCepFim}
                  onChange={(e) => setNewRuleCepFim(e.target.value)}
                  className="w-full px-3 py-2 bg-white border rounded-xl font-mono"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Peso Mín/Máx (kg)</label>
                <div className="flex gap-1">
                  <input
                    type="number"
                    value={newRulePesoMin}
                    onChange={(e) => setNewRulePesoMin(parseFloat(e.target.value) || 0)}
                    className="w-1/2 px-2 py-2 bg-white border rounded-xl"
                  />
                  <input
                    type="number"
                    value={newRulePesoMax}
                    onChange={(e) => setNewRulePesoMax(parseFloat(e.target.value) || 100)}
                    className="w-1/2 px-2 py-2 bg-white border rounded-xl"
                  />
                </div>
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Valor (R$)</label>
                <input
                  type="number"
                  step="0.01"
                  value={newRuleFixo}
                  onChange={(e) => setNewRuleFixo(parseFloat(e.target.value) || 0)}
                  className="w-full px-3 py-2 bg-white border rounded-xl font-bold"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Extra / kg (R$)</label>
                <input
                  type="number"
                  step="0.01"
                  value={newRuleKgExtra}
                  onChange={(e) => setNewRuleKgExtra(parseFloat(e.target.value) || 0)}
                  className="w-full px-3 py-2 bg-white border rounded-xl"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Ad Valorem (%)</label>
                <input
                  type="number"
                  step="0.05"
                  value={newRuleAdVal}
                  onChange={(e) => setNewRuleAdVal(parseFloat(e.target.value) || 0)}
                  className="w-full px-3 py-2 bg-white border rounded-xl"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Prazo (Dias)</label>
                <input
                  type="number"
                  min={1}
                  value={newRulePrazo}
                  onChange={(e) => setNewRulePrazo(parseInt(e.target.value) || 2)}
                  className="w-full px-3 py-2 bg-white border rounded-xl"
                />
              </div>
              <div className="col-span-2 flex items-end">
                <button
                  type="submit"
                  className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold py-2.5 px-4 rounded-xl flex items-center justify-center gap-1.5"
                >
                  <Plus className="w-4 h-4" />
                  <span>Adicionar Regra</span>
                </button>
              </div>
            </form>

            <div className="overflow-x-auto border rounded-2xl">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b text-[10px] font-extrabold uppercase text-slate-500">
                  <tr>
                    <th className="py-2.5 px-3">ID / Nome</th>
                    <th className="py-2.5 px-3">UF / CEP</th>
                    <th className="py-2.5 px-3">Peso</th>
                    <th className="py-2.5 px-3">Valor</th>
                    <th className="py-2.5 px-3">Prazo</th>
                    <th className="py-2.5 px-3 text-right">Status / Excluir</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {shippingSettings.custom_rules.map((r) => (
                    <tr key={r.id} className="hover:bg-slate-50">
                      <td className="py-2.5 px-3 font-bold text-slate-800">{r.transportadora}</td>
                      <td className="py-2.5 px-3 font-mono text-[11px]">
                        <strong>{r.uf}</strong> ({r.cep_inicio}–{r.cep_fim})
                      </td>
                      <td className="py-2.5 px-3">
                        {r.peso_min_kg}–{r.peso_max_kg} kg
                      </td>
                      <td className="py-2.5 px-3 font-bold">
                        {formatBRL(r.valor_fixo)}
                        {r.adicional_por_kg > 0 ? ` + ${formatBRL(r.adicional_por_kg)}/kg` : ""}
                      </td>
                      <td className="py-2.5 px-3">{r.prazo_dias_uteis} dia(s)</td>
                      <td className="py-2.5 px-3 text-right space-x-2">
                        <button
                          type="button"
                          onClick={() =>
                            updateShippingSettings({
                              ...shippingSettings,
                              custom_rules: shippingSettings.custom_rules.map((x) =>
                                x.id === r.id ? { ...x, ativo: !x.ativo } : x
                              )
                            })
                          }
                          className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            r.ativo ? "bg-emerald-100 text-emerald-800" : "bg-slate-200"
                          }`}
                        >
                          {r.ativo ? "Ativo" : "Off"}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            updateShippingSettings({
                              ...shippingSettings,
                              custom_rules: shippingSettings.custom_rules.filter(
                                (x) => x.id !== r.id
                              )
                            });
                            onNotify("Regra removida.");
                          }}
                          className="p-1 text-slate-400 hover:text-red-600"
                        >
                          <Trash2 className="w-4 h-4 inline" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {/* TAB 2: PAYMENT SETTINGS (Official PIX financeiro@nortemedica.com, Banco do Brasil & Cielo 12x Table) */}
      {tab === "pagamento" && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-6 text-xs">
          <h2 className="text-base font-black text-blue-950 border-b pb-3">
            Formas de Pagamento Oficiais (PIX, Depósito Banco do Brasil, Cielo 12x &amp; Boleto)
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* PIX Oficial */}
            <div className="bg-emerald-50/50 p-5 rounded-2xl border border-emerald-200 space-y-3">
              <div className="flex items-center justify-between">
                <strong className="text-sm font-black text-emerald-950">
                  1. PIX Oficial (QR Code Automático)
                </strong>
                <input
                  type="checkbox"
                  checked={storeSettings.pix_ativo}
                  onChange={(e) => updateStoreSettings({ pix_ativo: e.target.checked })}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold mb-1">Tipo da Chave</label>
                  <select
                    value={storeSettings.pix_tipo_chave}
                    onChange={(e) =>
                      updateStoreSettings({
                        pix_tipo_chave: e.target.value as typeof storeSettings.pix_tipo_chave
                      })
                    }
                    className="w-full px-3 py-2 bg-white border rounded-xl font-bold"
                  >
                    <option value="E-mail">E-mail</option>
                    <option value="CNPJ">CNPJ</option>
                    <option value="Telefone">Telefone</option>
                    <option value="Aleatória">Chave Aleatória</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold mb-1">Desconto no PIX (%)</label>
                  <input
                    type="number"
                    min={0}
                    max={50}
                    value={storeSettings.pix_desconto_padrao}
                    onChange={(e) =>
                      updateStoreSettings({ pix_desconto_padrao: parseFloat(e.target.value) || 0 })
                    }
                    className="w-full px-3 py-2 bg-white border rounded-xl font-black text-emerald-700"
                  />
                </div>
              </div>
              <div>
                <label className="block font-bold mb-1">Chave PIX Oficial</label>
                <input
                  type="text"
                  value={storeSettings.pix_chave}
                  onChange={(e) => updateStoreSettings({ pix_chave: e.target.value })}
                  className="w-full px-3 py-2 bg-white border rounded-xl font-mono font-bold"
                />
              </div>
              <div>
                <label className="block font-bold mb-1">Beneficiário</label>
                <input
                  type="text"
                  value={storeSettings.pix_beneficiario}
                  onChange={(e) => updateStoreSettings({ pix_beneficiario: e.target.value })}
                  className="w-full px-3 py-2 bg-white border rounded-xl"
                />
              </div>
            </div>

            {/* Depósito Bancário Banco do Brasil */}
            <div className="bg-amber-50/50 p-5 rounded-2xl border border-amber-200 space-y-3">
              <div className="flex items-center justify-between">
                <strong className="text-sm font-black text-amber-950 flex items-center gap-1.5">
                  <Building2 className="w-4 h-4" />
                  <span>2. Depósito / Transferência Bancária</span>
                </strong>
                <input
                  type="checkbox"
                  checked={storeSettings.deposito_ativo}
                  onChange={(e) => updateStoreSettings({ deposito_ativo: e.target.checked })}
                />
              </div>
              <div>
                <label className="block font-bold mb-1">Banco</label>
                <input
                  type="text"
                  value={storeSettings.deposito_banco}
                  onChange={(e) => updateStoreSettings({ deposito_banco: e.target.value })}
                  className="w-full px-3 py-2 bg-white border rounded-xl font-bold"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold mb-1">Agência</label>
                  <input
                    type="text"
                    value={storeSettings.deposito_agencia}
                    onChange={(e) => updateStoreSettings({ deposito_agencia: e.target.value })}
                    className="w-full px-3 py-2 bg-white border rounded-xl font-mono"
                  />
                </div>
                <div>
                  <label className="block font-bold mb-1">Conta Corrente / Op.</label>
                  <input
                    type="text"
                    value={storeSettings.deposito_conta}
                    onChange={(e) => updateStoreSettings({ deposito_conta: e.target.value })}
                    className="w-full px-3 py-2 bg-white border rounded-xl font-mono"
                  />
                </div>
              </div>
              <div>
                <label className="block font-bold mb-1">Titular &amp; CNPJ</label>
                <input
                  type="text"
                  value={storeSettings.deposito_titular}
                  onChange={(e) => updateStoreSettings({ deposito_titular: e.target.value })}
                  className="w-full px-3 py-2 bg-white border rounded-xl"
                />
              </div>
            </div>
          </div>

          {/* Cielo Credit Card & 12x Interest Table */}
          <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-2.5">
              <strong className="text-sm font-black text-blue-950">
                3. Cartão de Crédito — {storeSettings.cartao_gateway_nome}
              </strong>
              <input
                type="checkbox"
                checked={storeSettings.cartao_ativo}
                onChange={(e) => updateStoreSettings({ cartao_ativo: e.target.checked })}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block font-bold mb-1">Máximo de Parcelas</label>
                <input
                  type="number"
                  min={1}
                  max={12}
                  value={storeSettings.cartao_max_parcelas}
                  onChange={(e) =>
                    updateStoreSettings({ cartao_max_parcelas: parseInt(e.target.value) || 12 })
                  }
                  className="w-full px-3 py-2 bg-white border rounded-xl font-bold"
                />
              </div>
              <div>
                <label className="block font-bold mb-1">Parcelas Sem Juros (0,00%)</label>
                <input
                  type="number"
                  min={1}
                  max={12}
                  value={storeSettings.cartao_parcelas_sem_juros}
                  onChange={(e) =>
                    updateStoreSettings({
                      cartao_parcelas_sem_juros: parseInt(e.target.value) || 3
                    })
                  }
                  className="w-full px-3 py-2 bg-white border rounded-xl font-bold"
                />
              </div>
              <div>
                <label className="block font-bold mb-1">Parcela Mínima (R$)</label>
                <input
                  type="number"
                  step="1"
                  min={5}
                  value={storeSettings.cartao_parcela_minima}
                  onChange={(e) =>
                    updateStoreSettings({
                      cartao_parcela_minima: parseFloat(e.target.value) || 30
                    })
                  }
                  className="w-full px-3 py-2 bg-white border rounded-xl font-bold"
                />
              </div>
            </div>

            <div>
              <span className="font-bold text-slate-700 block mb-2">
                Tabela Oficial de Juros Cielo por Parcela (%):
              </span>
              <div className="grid grid-cols-3 sm:grid-cols-6 lg:grid-cols-12 gap-2">
                {Array.from({ length: 12 }, (_, idx) => idx + 1).map((n) => (
                  <div key={n} className="bg-white p-2 rounded-xl border text-center">
                    <span className="text-[10px] font-black text-blue-950 block">{n}x</span>
                    <input
                      type="number"
                      step="0.01"
                      value={storeSettings.cartao_tabela_juros?.[n] ?? 0}
                      onChange={(e) =>
                        updateStoreSettings({
                          cartao_tabela_juros: {
                            ...storeSettings.cartao_tabela_juros,
                            [n]: parseFloat(e.target.value) || 0
                          }
                        })
                      }
                      className="w-full text-center font-mono text-[11px] font-bold mt-1 border-b focus:outline-none"
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNotify("Formas de pagamento e tabela Cielo salvas com sucesso!")}
            className="bg-blue-950 hover:bg-emerald-600 text-white font-extrabold px-6 py-3 rounded-xl inline-flex items-center gap-2 transition"
          >
            <Save className="w-4 h-4" />
            <span>Salvar Formas de Pagamento</span>
          </button>
        </div>
      )}

      {/* TAB 3: PROMOTIONS (Atacado/Valor Compra + Cupons) */}
      {tab === "cupons" && (
        <div className="space-y-6 text-xs">
          {/* Wholesale & Cart Value Promotions (Synced from LojaVirtual) */}
          <section className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
            <div>
              <h2 className="text-sm font-black text-blue-950 uppercase tracking-wider">
                1. Promoções de Atacado &amp; Desconto por Valor de Compra
              </h2>
              <p className="text-[11px] text-slate-500">
                Regras sincronizadas do painel oficial (ex: 14729 Máscara e Presilha 15%, 3794
                Umidificador Ultra-Sônico 10%)
              </p>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!promoNome.trim()) return;
                saveWholesalePromotion({
                  id: `promo_${Date.now()}`,
                  codigo: String(Math.floor(1000 + Math.random() * 9000)),
                  nome_regra: promoNome.trim(),
                  modalidade: promoMod,
                  desconto_pct: promoPct,
                  valor_minimo: promoMin,
                  ativo: true
                });
                setPromoNome("");
                onNotify("Regra promocional adicionada!");
              }}
              className="bg-slate-50 p-4 rounded-2xl border grid grid-cols-1 sm:grid-cols-5 gap-3 items-end"
            >
              <div className="sm:col-span-2">
                <label className="block font-bold mb-1">Nome da Regra / Produto / Grupo *</label>
                <input
                  type="text"
                  required
                  value={promoNome}
                  onChange={(e) => setPromoNome(e.target.value)}
                  placeholder="Ex: Kit Autoclave + Seladora"
                  className="w-full px-3 py-2 bg-white border rounded-xl"
                />
              </div>
              <div>
                <label className="block font-bold mb-1">Modalidade</label>
                <select
                  value={promoMod}
                  onChange={(e) => setPromoMod(e.target.value as typeof promoMod)}
                  className="w-full px-3 py-2 bg-white border rounded-xl font-bold"
                >
                  <option value="grupo_atacado">Atacado por Grupo</option>
                  <option value="valor_compra">Por Valor da Compra</option>
                </select>
              </div>
              <div>
                <label className="block font-bold mb-1">Desconto (%) &amp; Mín.</label>
                <div className="flex gap-1">
                  <input
                    type="number"
                    value={promoPct}
                    onChange={(e) => setPromoPct(parseFloat(e.target.value) || 5)}
                    className="w-1/2 px-2 py-2 bg-white border rounded-xl font-bold"
                  />
                  <input
                    type="number"
                    value={promoMin}
                    onChange={(e) => setPromoMin(parseFloat(e.target.value) || 0)}
                    placeholder="R$"
                    className="w-1/2 px-2 py-2 bg-white border rounded-xl"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="bg-blue-950 text-white font-extrabold py-2.5 px-4 rounded-xl"
              >
                + Adicionar Regra
              </button>
            </form>

            <div className="divide-y border rounded-2xl overflow-hidden">
              {wholesalePromotions.map((pr) => (
                <div
                  key={pr.id}
                  className="p-3.5 flex flex-wrap items-center justify-between gap-2 hover:bg-slate-50"
                >
                  <div>
                    <span className="font-mono text-[10px] bg-slate-100 px-2 py-0.5 rounded mr-2">
                      #{pr.codigo}
                    </span>
                    <strong className="text-slate-800">{pr.nome_regra}</strong>
                    <span className="ml-2 text-emerald-700 font-black">{pr.desconto_pct}% OFF</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => saveWholesalePromotion({ ...pr, ativo: !pr.ativo })}
                      className={`px-2.5 py-1 rounded-lg font-bold ${
                        pr.ativo ? "bg-emerald-100 text-emerald-800" : "bg-slate-200"
                      }`}
                    >
                      {pr.ativo ? "Ativa" : "Pausada"}
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteWholesalePromotion(pr.id)}
                      className="text-slate-400 hover:text-red-600 p-1"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Coupons */}
          <section className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
            <h2 className="text-sm font-black text-blue-950 uppercase tracking-wider">
              2. Cupons de Desconto (Carrinho &amp; Checkout)
            </h2>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!cupCodigo.trim()) return;
                saveCoupon({
                  id: `cup_${Date.now()}`,
                  codigo: cupCodigo.trim().toUpperCase(),
                  descricao: cupDesc.trim() || `Cupom promocional ${cupCodigo.toUpperCase()}`,
                  tipo: cupTipo,
                  valor: cupValor,
                  valor_minimo_pedido: cupMin,
                  usos: 0,
                  ativo: true
                });
                setCupCodigo("");
                setCupDesc("");
                onNotify(`Cupom "${cupCodigo.toUpperCase()}" criado e ativo!`);
              }}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3"
            >
              <div>
                <label className="block font-bold mb-1">Código *</label>
                <input
                  type="text"
                  required
                  value={cupCodigo}
                  onChange={(e) => setCupCodigo(e.target.value.toUpperCase())}
                  placeholder="Ex: NORTE10"
                  className="w-full px-3 py-2 bg-slate-50 border rounded-xl font-mono font-bold uppercase"
                />
              </div>
              <div className="lg:col-span-2">
                <label className="block font-bold mb-1">Descrição</label>
                <input
                  type="text"
                  value={cupDesc}
                  onChange={(e) => setCupDesc(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border rounded-xl"
                />
              </div>
              <div>
                <label className="block font-bold mb-1">Tipo &amp; Valor</label>
                <div className="flex gap-1">
                  <select
                    value={cupTipo}
                    onChange={(e) => setCupTipo(e.target.value as "percentual" | "fixo")}
                    className="w-1/2 px-2 py-2 bg-slate-50 border rounded-xl font-bold"
                  >
                    <option value="percentual">%</option>
                    <option value="fixo">R$</option>
                  </select>
                  <input
                    type="number"
                    min={1}
                    value={cupValor}
                    onChange={(e) => setCupValor(parseFloat(e.target.value) || 5)}
                    className="w-1/2 px-2 py-2 bg-slate-50 border rounded-xl font-bold"
                  />
                </div>
              </div>
              <div>
                <label className="block font-bold mb-1">Mínimo (R$)</label>
                <input
                  type="number"
                  min={0}
                  value={cupMin}
                  onChange={(e) => setCupMin(parseFloat(e.target.value) || 0)}
                  className="w-full px-3 py-2 bg-slate-50 border rounded-xl"
                />
              </div>
              <div className="flex items-end">
                <button
                  type="submit"
                  className="w-full bg-emerald-600 text-white font-extrabold py-2.5 px-4 rounded-xl"
                >
                  + Criar Cupom
                </button>
              </div>
            </form>

            <div className="divide-y border rounded-2xl overflow-hidden">
              {coupons.map((c) => (
                <div key={c.id} className="p-3 flex items-center justify-between">
                  <div>
                    <strong className="font-mono text-blue-950 mr-2">{c.codigo}</strong>
                    <span className="text-slate-600">{c.descricao}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => saveCoupon({ ...c, ativo: !c.ativo })}
                      className={`px-2.5 py-1 rounded-lg font-bold ${
                        c.ativo ? "bg-emerald-100 text-emerald-800" : "bg-slate-200 text-slate-600"
                      }`}
                    >
                      {c.ativo ? "Ativo" : "Inativo"}
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteCoupon(c.id)}
                      className="text-slate-400 hover:text-red-600 p-1"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* TAB 4: GENERAL SETTINGS, ADVANCED FUNCTIONS, APPS & STORE PAGES */}
      {tab === "empresa" && (
        <div className="space-y-5 text-xs">
          {/* Inner Tabs matching LojaVirtual Configurações Gerais */}
          <div className="bg-white rounded-2xl border p-3 flex flex-wrap gap-2 font-extrabold">
            {[
              { id: "dados", label: "1. Dados Cadastrais, Negócio & SEO" },
              { id: "funcoes_avancadas", label: "2. Funções Avançadas & Scripts JS" },
              { id: "aplicativos", label: "3. Aplicativos & Integrações" },
              { id: "paginas", label: "4. Páginas Institucionais da Loja" }
            ].map((st) => (
              <button
                key={st.id}
                type="button"
                onClick={() => setGeneralSubTab(st.id as typeof generalSubTab)}
                className={`px-3.5 py-2 rounded-xl transition ${
                  generalSubTab === st.id
                    ? "bg-blue-950 text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {st.label}
              </button>
            ))}
          </div>

          {generalSubTab === "dados" && (
            <div className="bg-white rounded-2xl border p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-3">
                <div>
                  <h2 className="text-base font-black text-blue-950">
                    Dados Cadastrais, Estilo de Negócio &amp; SEO Nacional
                  </h2>
                  <p className="text-slate-500">
                    Representante: <strong>{storeSettings.representante_legal}</strong> • IE:{" "}
                    <strong>{storeSettings.inscricao_estadual}</strong>
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    updateStoreSettings({ em_manutencao: !storeSettings.em_manutencao })
                  }
                  className={`px-4 py-2 rounded-xl font-extrabold ${
                    storeSettings.em_manutencao
                      ? "bg-amber-500 text-white"
                      : "bg-emerald-100 text-emerald-800"
                  }`}
                >
                  {storeSettings.em_manutencao ? "⚠️ Em Manutenção" : "✓ Loja Ativa"}
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block font-bold mb-1">Estilo de Negócio da Loja</label>
                  <select
                    value={storeSettings.estilo_negocio}
                    onChange={(e) =>
                      updateStoreSettings({
                        estilo_negocio: e.target.value as typeof storeSettings.estilo_negocio
                      })
                    }
                    className="w-full px-3 py-2.5 bg-slate-50 border rounded-xl font-bold text-blue-950"
                  >
                    <option value="loja_padrao">Loja Virtual (Padrão com Preços)</option>
                    <option value="modo_orcamento">Modo Orçamento (Tudo Sob Consulta)</option>
                    <option value="modo_vitrine">Modo Vitrine (Catálogo sem Compra)</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold mb-1">Razão Social</label>
                  <input
                    type="text"
                    value={storeSettings.razao_social}
                    onChange={(e) => updateStoreSettings({ razao_social: e.target.value })}
                    className="w-full px-3 py-2.5 bg-slate-50 border rounded-xl font-bold"
                  />
                </div>
                <div>
                  <label className="block font-bold mb-1">CNPJ &amp; Inscrição Estadual</label>
                  <div className="flex gap-1.5">
                    <input
                      type="text"
                      value={storeSettings.cnpj}
                      onChange={(e) => updateStoreSettings({ cnpj: e.target.value })}
                      className="w-1/2 px-2.5 py-2.5 bg-slate-50 border rounded-xl font-mono"
                    />
                    <input
                      type="text"
                      value={storeSettings.inscricao_estadual}
                      onChange={(e) => updateStoreSettings({ inscricao_estadual: e.target.value })}
                      className="w-1/2 px-2.5 py-2.5 bg-slate-50 border rounded-xl font-mono"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-bold mb-1">Telefones Fixos</label>
                  <div className="flex gap-1.5">
                    <input
                      type="text"
                      value={storeSettings.telefone}
                      onChange={(e) => updateStoreSettings({ telefone: e.target.value })}
                      className="w-1/2 px-2.5 py-2.5 bg-slate-50 border rounded-xl"
                    />
                    <input
                      type="text"
                      value={storeSettings.telefone_secundario}
                      onChange={(e) =>
                        updateStoreSettings({ telefone_secundario: e.target.value })
                      }
                      className="w-1/2 px-2.5 py-2.5 bg-slate-50 border rounded-xl"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-bold mb-1">WhatsApp Comercial</label>
                  <input
                    type="text"
                    value={storeSettings.whatsapp}
                    onChange={(e) => updateStoreSettings({ whatsapp: e.target.value })}
                    className="w-full px-3 py-2.5 bg-slate-50 border rounded-xl font-mono"
                  />
                </div>

                <div>
                  <label className="block font-bold mb-1">E-mail Contato / Remetente</label>
                  <input
                    type="email"
                    value={storeSettings.email_remetente_endereco}
                    onChange={(e) =>
                      updateStoreSettings({ email_remetente_endereco: e.target.value })
                    }
                    className="w-full px-3 py-2.5 bg-slate-50 border rounded-xl"
                  />
                </div>

                <div>
                  <label className="block font-bold mb-1">Facebook Oficial</label>
                  <input
                    type="text"
                    value={storeSettings.facebook_url}
                    onChange={(e) => updateStoreSettings({ facebook_url: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border rounded-xl font-mono text-[11px]"
                  />
                </div>
                <div>
                  <label className="block font-bold mb-1">Instagram Oficial</label>
                  <input
                    type="text"
                    value={storeSettings.instagram_url}
                    onChange={(e) => updateStoreSettings({ instagram_url: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border rounded-xl font-mono text-[11px]"
                  />
                </div>
                <div>
                  <label className="block font-bold mb-1">Pinterest Oficial</label>
                  <input
                    type="text"
                    value={storeSettings.pinterest_url}
                    onChange={(e) => updateStoreSettings({ pinterest_url: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border rounded-xl font-mono text-[11px]"
                  />
                </div>

                <div className="md:col-span-3">
                  <label className="block font-bold mb-1">Descrição SEO da Loja</label>
                  <input
                    type="text"
                    value={storeSettings.descricao_seo}
                    onChange={(e) => updateStoreSettings({ descricao_seo: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border rounded-xl"
                  />
                </div>

                <div className="md:col-span-3">
                  <label className="block font-bold mb-1">
                    Palavras-Chave SEO (27 termos sincronizados da LojaVirtual)
                  </label>
                  <textarea
                    rows={2}
                    value={storeSettings.palavras_chave_seo}
                    onChange={(e) => updateStoreSettings({ palavras_chave_seo: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border rounded-xl"
                  />
                </div>
              </div>

              <button
                type="button"
                onClick={() => onNotify("Dados cadastrais e SEO salvos!")}
                className="bg-blue-950 text-white font-extrabold px-5 py-2.5 rounded-xl"
              >
                Salvar Configurações Gerais
              </button>
            </div>
          )}

          {generalSubTab === "funcoes_avancadas" && (
            <div className="bg-white rounded-2xl border p-6 space-y-5">
              <h2 className="text-base font-black text-blue-950 border-b pb-3 flex items-center gap-2">
                <Sliders className="w-4 h-4 text-emerald-600" />
                <span>Funções Avançadas &amp; Injeção de Scripts</span>
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {[
                  {
                    key: "vendas_pf_pj" as const,
                    label: "Habilitar vendas para PF e PJ (Hospitais)"
                  },
                  {
                    key: "compra_sem_cadastro" as const,
                    label: "Permitir compra rápida sem login prévio"
                  },
                  {
                    key: "preco_avista_destaque" as const,
                    label: "Preço à vista em destaque na vitrine/produto"
                  },
                  {
                    key: "mostrar_estoque_vitrine" as const,
                    label: "Exibir disponibilidade de estoque nos cards"
                  },
                  {
                    key: "ocultar_produtos_sem_estoque" as const,
                    label: "Ocultar automaticamente itens sem estoque"
                  },
                  {
                    key: "alerta_acabando_ativo" as const,
                    label: 'Gatilho "Está Acabando!" (Últimas Unidades)'
                  }
                ].map((fn) => (
                  <label
                    key={fn.key}
                    className="p-3.5 rounded-xl bg-slate-50 border flex items-center justify-between gap-2 cursor-pointer font-semibold"
                  >
                    <span>{fn.label}</span>
                    <input
                      type="checkbox"
                      checked={storeSettings[fn.key]}
                      onChange={(e) => updateStoreSettings({ [fn.key]: e.target.checked })}
                    />
                  </label>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold mb-1">
                    Prazo p/ Cancelamento Automático de Pedido Não Pago (Dias)
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={storeSettings.prazo_cancelamento_auto_dias}
                    onChange={(e) =>
                      updateStoreSettings({
                        prazo_cancelamento_auto_dias: parseInt(e.target.value) || 10
                      })
                    }
                    className="w-full px-3 py-2 bg-slate-50 border rounded-xl font-bold"
                  />
                </div>
                <div>
                  <label className="block font-bold mb-1">Valor Mínimo para Venda (R$)</label>
                  <input
                    type="number"
                    min={0}
                    value={storeSettings.valor_minimo_pedido}
                    onChange={(e) =>
                      updateStoreSettings({
                        valor_minimo_pedido: parseFloat(e.target.value) || 0
                      })
                    }
                    className="w-full px-3 py-2 bg-slate-50 border rounded-xl font-bold"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold mb-1">
                  Scripts Personalizados Antes de &lt;/body&gt; (Analytics / Datatraceo / Chat)
                </label>
                <textarea
                  rows={3}
                  value={storeSettings.script_body_custom}
                  onChange={(e) => updateStoreSettings({ script_body_custom: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-900 text-emerald-300 border rounded-xl font-mono text-[11px]"
                />
              </div>
            </div>
          )}

          {generalSubTab === "aplicativos" && (
            <div className="bg-white rounded-2xl border p-6 space-y-4">
              <h2 className="text-base font-black text-blue-950 border-b pb-3">
                Aplicativos Nativos Ativos na Loja
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl border bg-slate-50 space-y-2">
                  <div className="flex items-center justify-between">
                    <strong className="text-blue-950">Botão Flutuante do WhatsApp</strong>
                    <input
                      type="checkbox"
                      checked={storeSettings.whatsapp_flutuante_ativo}
                      onChange={(e) =>
                        updateStoreSettings({ whatsapp_flutuante_ativo: e.target.checked })
                      }
                    />
                  </div>
                  <input
                    type="text"
                    value={storeSettings.whatsapp_mensagem_padrao}
                    onChange={(e) =>
                      updateStoreSettings({ whatsapp_mensagem_padrao: e.target.value })
                    }
                    className="w-full px-3 py-2 bg-white border rounded-xl"
                  />
                </div>

                <div className="p-4 rounded-2xl border bg-slate-50 space-y-2">
                  <div className="flex items-center justify-between">
                    <strong className="text-blue-950">Meta para Frete Grátis (Barra no Carrinho)</strong>
                    <input
                      type="checkbox"
                      checked={shippingSettings.meta_frete_gratis_carrinho}
                      onChange={(e) =>
                        updateShippingSettings({
                          ...shippingSettings,
                          meta_frete_gratis_carrinho: e.target.checked
                        })
                      }
                    />
                  </div>
                  <p className="text-slate-500">
                    Exibe barra de progresso incentivando o comprador a atingir o frete grátis.
                  </p>
                </div>

                <div className="p-4 rounded-2xl border bg-slate-50 space-y-2">
                  <div className="flex items-center justify-between">
                    <strong className="text-blue-950">Pixel do Facebook / Meta</strong>
                    <input
                      type="checkbox"
                      checked={storeSettings.facebook_pixel_ativo}
                      onChange={(e) =>
                        updateStoreSettings({ facebook_pixel_ativo: e.target.checked })
                      }
                    />
                  </div>
                  <input
                    type="text"
                    value={storeSettings.facebook_pixel_id}
                    onChange={(e) => updateStoreSettings({ facebook_pixel_id: e.target.value })}
                    className="w-full px-3 py-2 bg-white border rounded-xl font-mono"
                  />
                </div>

                <div className="p-4 rounded-2xl border bg-slate-50 flex items-center justify-between">
                  <div>
                    <strong className="text-blue-950 block">Também Comprou — Venda Mais</strong>
                    <span className="text-slate-500">Recomendações cruzadas nas páginas de produto</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={storeSettings.tambem_comprou_ativo}
                    onChange={(e) =>
                      updateStoreSettings({ tambem_comprou_ativo: e.target.checked })
                    }
                  />
                </div>
              </div>
            </div>
          )}

          {generalSubTab === "paginas" && (
            <div className="bg-white rounded-2xl border p-6 space-y-4">
              <div className="flex items-center justify-between border-b pb-3">
                <div>
                  <h2 className="text-base font-black text-blue-950">
                    Páginas Institucionais da Loja (Política de Devolução, ANVISA, etc.)
                  </h2>
                  <p className="text-slate-500">
                    Páginas exibidas automaticamente no menu/rodapé da vitrine pública
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setEditingPage({
                      id: `pg_${Date.now()}`,
                      codigo: String(Math.floor(100000 + Math.random() * 900000)),
                      titulo: "NOVA PÁGINA INSTITUCIONAL",
                      slug: "nova-pagina",
                      conteudo: "",
                      ativa: true
                    })
                  }
                  className="bg-emerald-600 text-white font-extrabold px-4 py-2 rounded-xl flex items-center gap-1"
                >
                  <Plus className="w-4 h-4" />
                  <span>Nova Página</span>
                </button>
              </div>

              <div className="divide-y border rounded-2xl overflow-hidden">
                {customPages.map((pg) => (
                  <div
                    key={pg.id}
                    className="p-3.5 flex flex-wrap items-center justify-between gap-3 hover:bg-slate-50"
                  >
                    <div className="flex items-center gap-2.5">
                      <FileText className="w-4 h-4 text-blue-900" />
                      <div>
                        <strong className="text-slate-800">{pg.titulo}</strong>
                        <span className="block font-mono text-[11px] text-slate-400">
                          #{pg.codigo} • /pagina/{pg.slug}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Link
                        href={`/pagina/${pg.slug}`}
                        target="_blank"
                        className="text-blue-900 hover:underline font-bold inline-flex items-center gap-1"
                      >
                        <span>Abrir</span>
                        <ExternalLink className="w-3 h-3" />
                      </Link>
                      <button
                        type="button"
                        onClick={() => setEditingPage(pg)}
                        className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-blue-950 hover:text-white font-bold"
                      >
                        Editar Texto
                      </button>
                      <button
                        type="button"
                        onClick={() => saveCustomPage({ ...pg, ativa: !pg.ativa })}
                        className={`px-2.5 py-1 rounded-lg font-bold ${
                          pg.ativa ? "bg-emerald-100 text-emerald-800" : "bg-slate-200"
                        }`}
                      >
                        {pg.ativa ? "Ativa" : "Inativa"}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Page Content Editor Modal */}
      {editingPage && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/70 flex items-center justify-center p-4"
          onClick={() => setEditingPage(null)}
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              saveCustomPage({
                ...editingPage,
                slug: slugifyText(editingPage.slug || editingPage.titulo)
              });
              onNotify(`Página "${editingPage.titulo}" salva com sucesso!`);
              setEditingPage(null);
            }}
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl max-w-2xl w-full p-6 space-y-4 shadow-2xl text-xs"
          >
            <div className="flex items-center justify-between border-b pb-3">
              <h2 className="text-base font-black text-blue-950">Editar Página Institucional</h2>
              <button
                type="button"
                onClick={() => setEditingPage(null)}
                className="p-1.5 rounded-full bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-bold mb-1">Título da Página *</label>
                <input
                  type="text"
                  required
                  value={editingPage.titulo}
                  onChange={(e) => setEditingPage({ ...editingPage, titulo: e.target.value })}
                  className="w-full px-3 py-2 border rounded-xl font-bold"
                />
              </div>
              <div>
                <label className="block font-bold mb-1">Slug URL (/pagina/...)</label>
                <input
                  type="text"
                  value={editingPage.slug}
                  onChange={(e) => setEditingPage({ ...editingPage, slug: e.target.value })}
                  className="w-full px-3 py-2 border rounded-xl font-mono"
                />
              </div>
            </div>
            <div>
              <label className="block font-bold mb-1">Conteúdo Completo</label>
              <textarea
                rows={9}
                value={editingPage.conteudo}
                onChange={(e) => setEditingPage({ ...editingPage, conteudo: e.target.value })}
                className="w-full px-3.5 py-2.5 border rounded-xl leading-relaxed"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingPage(null)}
                className="px-4 py-2 rounded-xl bg-slate-100 font-bold"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-emerald-600 text-white font-extrabold"
              >
                Salvar Página
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Carrier Credentials & Correios Contract Modal */}
      {editingCarrier && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/70 flex items-center justify-center p-4"
          onClick={() => setEditingCarrier(null)}
        >
          <form
            onSubmit={handleSaveCarrierConfig}
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl max-w-lg w-full p-6 space-y-4 shadow-2xl text-xs"
          >
            <div className="flex items-center justify-between border-b pb-3">
              <div>
                <h2 className="text-base font-black text-blue-950">
                  Configurar {editingCarrier.nome}
                </h2>
                <span className="text-[11px] text-slate-500">
                  Contrato, cartão de postagem e serviços adicionais
                </span>
              </div>
              <button
                type="button"
                onClick={() => setEditingCarrier(null)}
                className="p-1.5 rounded-full bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {editingCarrier.id === "retirada_loja" ? (
              <div className="space-y-3">
                <div>
                  <label className="block font-bold mb-1">Endereço Oficial para Retirada</label>
                  <input
                    type="text"
                    value={editingCarrier.credenciais.endereco_retirada || ""}
                    onChange={(e) =>
                      setEditingCarrier({
                        ...editingCarrier,
                        credenciais: {
                          ...editingCarrier.credenciais,
                          endereco_retirada: e.target.value
                        }
                      })
                    }
                    className="w-full px-3 py-2 border rounded-xl"
                  />
                </div>
                <div>
                  <label className="block font-bold mb-1">Prazo / Horário de Retirada</label>
                  <input
                    type="text"
                    value={editingCarrier.credenciais.horario_retirada || ""}
                    onChange={(e) =>
                      setEditingCarrier({
                        ...editingCarrier,
                        credenciais: {
                          ...editingCarrier.credenciais,
                          horario_retirada: e.target.value
                        }
                      })
                    }
                    className="w-full px-3 py-2 border rounded-xl"
                  />
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold mb-1">Contrato / Serviço</label>
                    <input
                      type="text"
                      value={editingCarrier.credenciais.contrato || ""}
                      onChange={(e) =>
                        setEditingCarrier({
                          ...editingCarrier,
                          credenciais: { ...editingCarrier.credenciais, contrato: e.target.value }
                        })
                      }
                      className="w-full px-3 py-2 border rounded-xl font-mono font-bold"
                    />
                  </div>
                  <div>
                    <label className="block font-bold mb-1">Cartão Postagem / Filial</label>
                    <input
                      type="text"
                      value={
                        editingCarrier.credenciais.cartao_postagem ||
                        editingCarrier.credenciais.filial ||
                        ""
                      }
                      onChange={(e) =>
                        setEditingCarrier({
                          ...editingCarrier,
                          credenciais: {
                            ...editingCarrier.credenciais,
                            cartao_postagem: e.target.value,
                            filial: e.target.value
                          }
                        })
                      }
                      className="w-full px-3 py-2 border rounded-xl font-mono"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-bold mb-1">Token / Código de Acesso API</label>
                  <input
                    type="password"
                    value={editingCarrier.credenciais.token || ""}
                    onChange={(e) =>
                      setEditingCarrier({
                        ...editingCarrier,
                        credenciais: { ...editingCarrier.credenciais, token: e.target.value }
                      })
                    }
                    placeholder="Configurado ou via .env"
                    className="w-full px-3 py-2 border rounded-xl font-mono"
                  />
                </div>

                {editingCarrier.opcoes_correios && (
                  <div className="bg-slate-50 p-3 rounded-xl border grid grid-cols-2 gap-2">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(editingCarrier.opcoes_correios.entrega_em_maos)}
                        onChange={(e) =>
                          setEditingCarrier({
                            ...editingCarrier,
                            opcoes_correios: {
                              ...editingCarrier.opcoes_correios,
                              entrega_em_maos: e.target.checked
                            }
                          })
                        }
                      />
                      <span>Mão Própria</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(editingCarrier.opcoes_correios.declarar_valor)}
                        onChange={(e) =>
                          setEditingCarrier({
                            ...editingCarrier,
                            opcoes_correios: {
                              ...editingCarrier.opcoes_correios,
                              declarar_valor: e.target.checked
                            }
                          })
                        }
                      />
                      <span>Declarar Valor</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(editingCarrier.opcoes_correios.aviso_recebimento)}
                        onChange={(e) =>
                          setEditingCarrier({
                            ...editingCarrier,
                            opcoes_correios: {
                              ...editingCarrier.opcoes_correios,
                              aviso_recebimento: e.target.checked
                            }
                          })
                        }
                      />
                      <span>Aviso Recebimento (AR)</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(editingCarrier.opcoes_correios.exibir_nome_alternativo)}
                        onChange={(e) =>
                          setEditingCarrier({
                            ...editingCarrier,
                            opcoes_correios: {
                              ...editingCarrier.opcoes_correios,
                              exibir_nome_alternativo: e.target.checked
                            }
                          })
                        }
                      />
                      <span>Exibir Expresso/Normal</span>
                    </label>
                  </div>
                )}
              </div>
            )}

            <div className="flex justify-end gap-2 pt-3 border-t">
              <button
                type="button"
                onClick={() => setEditingCarrier(null)}
                className="px-4 py-2 rounded-xl bg-slate-100 font-bold"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-blue-950 text-white font-extrabold"
              >
                Salvar Configuração
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Freight Simulator Modal */}
      {simOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/75 flex items-center justify-center p-4"
          onClick={() => setSimOpen(false)}
        >
          <div
            className="bg-white rounded-3xl max-w-2xl w-full p-6 space-y-5 shadow-2xl text-xs"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
                  <Calculator className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-base font-black text-blue-950">
                    Simulador Administrativo de Frete (Correios, Eucatur &amp; CSV)
                  </h2>
                  <p className="text-[11px] text-slate-500">
                    Teste CEPs de Rondônia (76804-131), Acre (69900-070) ou qualquer estado do Brasil
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSimOpen(false)}
                className="p-1.5 rounded-full bg-slate-100 hover:bg-slate-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleRunSimulation} className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <div>
                <label className="block font-bold mb-1">CEP de Destino *</label>
                <input
                  type="text"
                  required
                  maxLength={9}
                  value={simCep}
                  onChange={(e) => {
                    let v = e.target.value.replace(/\D/g, "").slice(0, 8);
                    if (v.length > 5) v = `${v.slice(0, 5)}-${v.slice(5)}`;
                    setSimCep(v);
                  }}
                  className="w-full px-3 py-2 bg-slate-50 border rounded-xl font-mono font-bold"
                />
              </div>
              <div>
                <label className="block font-bold mb-1">Peso Real (kg)</label>
                <input
                  type="number"
                  step="0.1"
                  min={0.1}
                  value={simPeso}
                  onChange={(e) => setSimPeso(parseFloat(e.target.value) || 0.5)}
                  className="w-full px-3 py-2 bg-slate-50 border rounded-xl font-bold"
                />
              </div>
              <div>
                <label className="block font-bold mb-1">Valor da NF (R$)</label>
                <input
                  type="number"
                  step="10"
                  min={0}
                  value={simValor}
                  onChange={(e) => setSimValor(parseFloat(e.target.value) || 0)}
                  className="w-full px-3 py-2 bg-slate-50 border rounded-xl font-bold"
                />
              </div>
              <div>
                <label className="block font-bold mb-1">Altura (cm)</label>
                <input
                  type="number"
                  min={2}
                  value={simAlt}
                  onChange={(e) => setSimAlt(parseFloat(e.target.value) || 10)}
                  className="w-full px-3 py-2 bg-slate-50 border rounded-xl"
                />
              </div>
              <div>
                <label className="block font-bold mb-1">Largura (cm)</label>
                <input
                  type="number"
                  min={11}
                  value={simLarg}
                  onChange={(e) => setSimLarg(parseFloat(e.target.value) || 15)}
                  className="w-full px-3 py-2 bg-slate-50 border rounded-xl"
                />
              </div>
              <div>
                <label className="block font-bold mb-1">Comprimento (cm)</label>
                <input
                  type="number"
                  min={16}
                  value={simComp}
                  onChange={(e) => setSimComp(parseFloat(e.target.value) || 20)}
                  className="w-full px-3 py-2 bg-slate-50 border rounded-xl"
                />
              </div>
              <div className="col-span-2 sm:col-span-3">
                <button
                  type="submit"
                  className="w-full bg-blue-950 hover:bg-emerald-600 text-white font-extrabold py-3 rounded-xl transition"
                >
                  Calcular Cotações Ativas
                </button>
              </div>
            </form>

            {simOutput && (
              <div className="space-y-2.5 border-t pt-4">
                <div className="flex flex-wrap items-center justify-between text-[11px] bg-slate-50 px-3.5 py-2 rounded-xl border">
                  <span>
                    Origem: <strong>{shippingSettings.cep_origem}</strong> → Destino:{" "}
                    <strong>{simOutput.uf}</strong>
                  </span>
                  <span>
                    Real: <strong>{simOutput.pesoReal}kg</strong> • Cubado:{" "}
                    <strong>{simOutput.pesoCubado}kg</strong> • Taxável:{" "}
                    <strong>{simOutput.pesoTaxavel}kg</strong>
                  </span>
                </div>

                <div className="space-y-2 max-h-60 overflow-y-auto">
                  {simOutput.opcoes.map((op) => (
                    <div
                      key={op.id}
                      className="p-3 rounded-xl border border-slate-200 flex items-center justify-between"
                    >
                      <div>
                        <strong className="text-slate-900 block">{op.nome}</strong>
                        <span className="text-[11px] text-slate-500">
                          {op.prazo} {op.detalhe ? `• ${op.detalhe}` : ""}
                        </span>
                      </div>
                      <strong className="text-emerald-700 font-black text-sm">
                        {op.valor_formatado}
                      </strong>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
