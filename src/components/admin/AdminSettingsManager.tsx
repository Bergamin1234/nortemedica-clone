"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  Calculator,
  CheckCircle2,
  CreditCard,
  Download,
  FileSpreadsheet,
  KeyRound,
  Plus,
  Save,
  Store,
  Tag,
  Trash2,
  Truck,
  Upload,
  X
} from "lucide-react";
import { useStoreData } from "@/context/CatalogOverridesContext";
import { formatBRL } from "@/lib/constants";
import { calculateNationalShipping } from "@/lib/shipping/calculator";
import {
  exportFreightRulesToCsv,
  getSampleFreightCsvTemplate,
  parseFreightRulesFromCsv
} from "@/lib/shipping/csv-tables";
import type { CarrierConfig, CustomFreightRule, ShippingOption } from "@/lib/types";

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
    deleteCoupon
  } = useStoreData();

  const [tab, setTab] = useState<SettingsTab>(initialTab);
  const csvFileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  // Carrier Credentials Modal
  const [editingCarrier, setEditingCarrier] = useState<CarrierConfig | null>(null);

  // Admin Freight Simulator Modal
  const [simOpen, setSimOpen] = useState(false);
  const [simCep, setSimCep] = useState("01310-100");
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

  // New Custom Freight Rule Form
  const [newRuleTransp, setNewRuleTransp] = useState("");
  const [newRuleUf, setNewRuleUf] = useState("TODOS");
  const [newRuleCepIni, setNewRuleCepIni] = useState("01000000");
  const [newRuleCepFim, setNewRuleCepFim] = useState("99999999");
  const [newRulePesoMin, setNewRulePesoMin] = useState(0);
  const [newRulePesoMax, setNewRulePesoMax] = useState(300);
  const [newRuleFixo, setNewRuleFixo] = useState(95);
  const [newRuleKgExtra, setNewRuleKgExtra] = useState(2.5);
  const [newRuleAdVal, setNewRuleAdVal] = useState(0.5);
  const [newRulePrazo, setNewRulePrazo] = useState(6);

  // New Coupon Form
  const [cupCodigo, setCupCodigo] = useState("");
  const [cupDesc, setCupDesc] = useState("");
  const [cupTipo, setCupTipo] = useState<"percentual" | "fixo">("percentual");
  const [cupValor, setCupValor] = useState(5);
  const [cupMin, setCupMin] = useState(200);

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
    onNotify(`Credenciais e regras de "${editingCarrier.nome}" salvas!`);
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
    onNotify(`Regra personalizada "${rule.transportadora}" adicionada!`);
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
            <span>Formas de Envio &amp; Transportadoras</span>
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
            <span>Meios de Pagamento</span>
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
            <span>Cupons &amp; Promoções</span>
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
            <span>Dados da Empresa &amp; Manutenção</span>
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

      {/* TAB 1: SHIPPING & CARRIERS */}
      {tab === "envio" && (
        <div className="space-y-6 text-xs">
          {/* Origin & Free Shipping Settings */}
          <section className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
            <h2 className="text-sm font-black text-blue-950 uppercase tracking-wider border-b pb-2.5">
              Configurações Gerais de Expedição e Frete Grátis
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  CEP de Origem (Expedição Norte Médica)
                </label>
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
                  Prazo Adicional de Manuseio (Dias Úteis)
                </label>
                <input
                  type="number"
                  min={0}
                  max={30}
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
                  Frete Grátis Acima de (R$)
                </label>
                <div className="flex gap-2">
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
                    className="flex-1 px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl font-bold"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      updateShippingSettings({
                        ...shippingSettings,
                        frete_gratis_ativo: !shippingSettings.frete_gratis_ativo
                      })
                    }
                    className={`px-3 py-2 rounded-xl font-extrabold ${
                      shippingSettings.frete_gratis_ativo
                        ? "bg-emerald-600 text-white"
                        : "bg-slate-200 text-slate-600"
                    }`}
                  >
                    {shippingSettings.frete_gratis_ativo ? "ATIVO" : "OFF"}
                  </button>
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  UFs com Frete Grátis (ex: RO,AC ou TODOS)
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

          {/* Group 1: Automatic Contract Carriers (Active by default) */}
          <section className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b pb-2.5">
              <div>
                <h2 className="text-sm font-black text-blue-950 uppercase tracking-wider">
                  1. Formas de Envio Automáticas (Contrato Atual Ativo)
                </h2>
                <p className="text-[11px] text-slate-500">
                  Correios SEDEX, Correios PAC e Retirada na Loja já habilitados por padrão
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {automaticCarriers.map((c) => (
                <div
                  key={c.id}
                  className={`rounded-2xl border-2 p-4 flex flex-col justify-between space-y-3 transition ${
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
                          c.ativo
                            ? "bg-emerald-600 text-white"
                            : "bg-slate-200 text-slate-600"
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
                      <span>Configurar / Regras</span>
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

          {/* Group 2: Additional Correios Modalities & Carrier Gateways */}
          <section className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
            <div>
              <h2 className="text-sm font-black text-blue-950 uppercase tracking-wider">
                2. Demais Transportadoras e Modalidades Integráveis
              </h2>
              <p className="text-[11px] text-slate-500">
                Ative modalidades extras dos Correios, JadLog, Melhor Envio, Jamef ou Kangu e insira
                suas credenciais/tokens de contrato
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {integrableCarriers.map((c) => (
                <div
                  key={c.id}
                  className={`rounded-2xl border p-4 flex flex-col justify-between space-y-3 transition ${
                    c.ativo
                      ? "border-blue-900 bg-blue-50/30 shadow-xs"
                      : "border-slate-200 bg-white"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <strong className="text-slate-900 font-black">{c.nome}</strong>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          c.ativo
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-slate-100 text-slate-500"
                        }`}
                      >
                        {c.ativo ? "Ativo" : "Desativado"}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">{c.descricao}</p>
                    <span className="inline-block text-[10px] text-slate-400 mt-1 font-mono">
                      Limite: até {c.peso_max_kg} kg
                    </span>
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
                      className={`px-3 py-1.5 rounded-xl font-extrabold transition ${
                        c.ativo
                          ? "bg-slate-200 text-slate-700 hover:bg-red-100 hover:text-red-700"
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

          {/* Group 3: Custom Freight Tables (Heavy Medical Equipment / Cubage + CSV Import/Export) */}
          <section className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-3">
              <div>
                <h2 className="text-sm font-black text-blue-950 uppercase tracking-wider">
                  3. Formas de Envio Personalizadas &amp; Tabelas de Frete (Grande Porte / Cubagem)
                </h2>
                <p className="text-[11px] text-slate-500">
                  Ideal para Autoclaves, Incubadoras, Berços Aquecidos e Mobiliário Hospitalar por
                  faixa de CEP, UF, peso e cubagem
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
                  <span>Baixar Modelo CSV</span>
                </button>
              </div>
            </div>

            {/* Add Custom Freight Rule Form */}
            <form
              onSubmit={handleAddCustomRule}
              className="bg-slate-50 p-4 rounded-2xl border border-slate-200 grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3"
            >
              <div className="col-span-2">
                <label className="block font-bold text-slate-700 mb-1">
                  Nome da Transportadora *
                </label>
                <input
                  type="text"
                  required
                  value={newRuleTransp}
                  onChange={(e) => setNewRuleTransp(e.target.value)}
                  placeholder="Ex: TransMédica Rodoviário"
                  className="w-full px-3 py-2 bg-white border rounded-xl"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">UF(s) ou TODOS</label>
                <input
                  type="text"
                  value={newRuleUf}
                  onChange={(e) => setNewRuleUf(e.target.value.toUpperCase())}
                  placeholder="SP,RJ,MG ou TODOS"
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
                <label className="block font-bold text-slate-700 mb-1">Peso Mín / Máx (kg)</label>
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
                <label className="block font-bold text-slate-700 mb-1">Valor Base (R$)</label>
                <input
                  type="number"
                  step="0.01"
                  value={newRuleFixo}
                  onChange={(e) => setNewRuleFixo(parseFloat(e.target.value) || 0)}
                  className="w-full px-3 py-2 bg-white border rounded-xl font-bold"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Adicional / kg (R$)</label>
                <input
                  type="number"
                  step="0.01"
                  value={newRuleKgExtra}
                  onChange={(e) => setNewRuleKgExtra(parseFloat(e.target.value) || 0)}
                  className="w-full px-3 py-2 bg-white border rounded-xl"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Ad Valorem (% NF)</label>
                <input
                  type="number"
                  step="0.05"
                  value={newRuleAdVal}
                  onChange={(e) => setNewRuleAdVal(parseFloat(e.target.value) || 0)}
                  className="w-full px-3 py-2 bg-white border rounded-xl"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Prazo (Dias Úteis)</label>
                <input
                  type="number"
                  min={1}
                  value={newRulePrazo}
                  onChange={(e) => setNewRulePrazo(parseInt(e.target.value) || 5)}
                  className="w-full px-3 py-2 bg-white border rounded-xl"
                />
              </div>
              <div className="col-span-2 flex items-end">
                <button
                  type="submit"
                  className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold py-2.5 px-4 rounded-xl flex items-center justify-center gap-1.5"
                >
                  <Plus className="w-4 h-4" />
                  <span>Adicionar Faixa de Frete</span>
                </button>
              </div>
            </form>

            {/* Rules Table */}
            <div className="overflow-x-auto border rounded-2xl">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b text-[10px] font-extrabold uppercase text-slate-500">
                  <tr>
                    <th className="py-2.5 px-3">Transportadora</th>
                    <th className="py-2.5 px-3">UF / Faixa CEP</th>
                    <th className="py-2.5 px-3">Faixa Peso</th>
                    <th className="py-2.5 px-3">Tarifa</th>
                    <th className="py-2.5 px-3">Prazo</th>
                    <th className="py-2.5 px-3 text-right">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {shippingSettings.custom_rules.map((r) => (
                    <tr key={r.id} className="hover:bg-slate-50">
                      <td className="py-2.5 px-3 font-bold text-slate-800">{r.transportadora}</td>
                      <td className="py-2.5 px-3 font-mono text-[11px]">
                        <strong>{r.uf}</strong> ({r.cep_inicio} a {r.cep_fim})
                      </td>
                      <td className="py-2.5 px-3">
                        {r.peso_min_kg} a {r.peso_max_kg} kg
                      </td>
                      <td className="py-2.5 px-3">
                        <strong>{formatBRL(r.valor_fixo)}</strong> + {formatBRL(r.adicional_por_kg)}
                        /kg ({r.ad_valorem_pct}% NF)
                      </td>
                      <td className="py-2.5 px-3 font-semibold">{r.prazo_dias_uteis} dias úteis</td>
                      <td className="py-2.5 px-3 text-right">
                        <button
                          type="button"
                          onClick={() => {
                            updateShippingSettings({
                              ...shippingSettings,
                              custom_rules: shippingSettings.custom_rules.filter(
                                (x) => x.id !== r.id
                              )
                            });
                            onNotify("Faixa de frete removida.");
                          }}
                          className="p-1.5 text-slate-400 hover:text-red-600"
                        >
                          <Trash2 className="w-4 h-4" />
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

      {/* TAB 2: PAYMENT SETTINGS */}
      {tab === "pagamento" && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-6 text-xs">
          <h2 className="text-base font-black text-blue-950 border-b pb-3">
            Meios de Pagamento, Parcelamento e Taxas
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {/* PIX */}
            <div className="bg-emerald-50/50 p-5 rounded-2xl border border-emerald-200 space-y-3">
              <div className="flex items-center justify-between">
                <strong className="text-sm font-black text-emerald-950">PIX à Vista</strong>
                <input
                  type="checkbox"
                  checked={storeSettings.pix_ativo}
                  onChange={(e) => updateStoreSettings({ pix_ativo: e.target.checked })}
                />
              </div>
              <div>
                <label className="block font-bold mb-1">Chave PIX Oficial (CNPJ/E-mail)</label>
                <input
                  type="text"
                  value={storeSettings.pix_chave}
                  onChange={(e) => updateStoreSettings({ pix_chave: e.target.value })}
                  className="w-full px-3 py-2 bg-white border rounded-xl font-mono"
                />
              </div>
              <div>
                <label className="block font-bold mb-1">Desconto Padrão no PIX (%)</label>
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

            {/* Credit Card */}
            <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 space-y-3">
              <div className="flex items-center justify-between">
                <strong className="text-sm font-black text-blue-950">Cartão de Crédito</strong>
                <input
                  type="checkbox"
                  checked={storeSettings.cartao_ativo}
                  onChange={(e) => updateStoreSettings({ cartao_ativo: e.target.checked })}
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-bold mb-1">Máx. Parcelas</label>
                  <input
                    type="number"
                    min={1}
                    max={24}
                    value={storeSettings.cartao_max_parcelas}
                    onChange={(e) =>
                      updateStoreSettings({ cartao_max_parcelas: parseInt(e.target.value) || 12 })
                    }
                    className="w-full px-3 py-2 bg-white border rounded-xl font-bold"
                  />
                </div>
                <div>
                  <label className="block font-bold mb-1">Parcelas S/ Juros</label>
                  <input
                    type="number"
                    min={1}
                    max={24}
                    value={storeSettings.cartao_parcelas_sem_juros}
                    onChange={(e) =>
                      updateStoreSettings({
                        cartao_parcelas_sem_juros: parseInt(e.target.value) || 1
                      })
                    }
                    className="w-full px-3 py-2 bg-white border rounded-xl font-bold"
                  />
                </div>
              </div>
              <div>
                <label className="block font-bold mb-1">Juros Mensal (% após limite s/ juros)</label>
                <input
                  type="number"
                  step="0.01"
                  value={storeSettings.cartao_taxa_juros_mensal}
                  onChange={(e) =>
                    updateStoreSettings({
                      cartao_taxa_juros_mensal: parseFloat(e.target.value) || 0
                    })
                  }
                  className="w-full px-3 py-2 bg-white border rounded-xl"
                />
              </div>
            </div>

            {/* Boleto PJ */}
            <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 space-y-3">
              <div className="flex items-center justify-between">
                <strong className="text-sm font-black text-blue-950">Boleto Bancário / PJ</strong>
                <input
                  type="checkbox"
                  checked={storeSettings.boleto_ativo}
                  onChange={(e) => updateStoreSettings({ boleto_ativo: e.target.checked })}
                />
              </div>
              <div>
                <label className="block font-bold mb-1">Prazo de Vencimento (Dias Corridos)</label>
                <input
                  type="number"
                  min={1}
                  max={60}
                  value={storeSettings.boleto_prazo_dias}
                  onChange={(e) =>
                    updateStoreSettings({ boleto_prazo_dias: parseInt(e.target.value) || 3 })
                  }
                  className="w-full px-3 py-2 bg-white border rounded-xl font-bold"
                />
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNotify("Configurações de pagamento salvas com sucesso!")}
            className="bg-blue-950 hover:bg-emerald-600 text-white font-extrabold px-6 py-3 rounded-xl inline-flex items-center gap-2 transition"
          >
            <Save className="w-4 h-4" />
            <span>Salvar Meios de Pagamento</span>
          </button>
        </div>
      )}

      {/* TAB 3: COUPONS & PROMOTIONS */}
      {tab === "cupons" && (
        <div className="space-y-5 text-xs">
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
              onNotify(`Cupom "${cupCodigo.toUpperCase()}" criado e ativo no Checkout!`);
            }}
            className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3"
          >
            <div>
              <label className="block font-bold mb-1">Código do Cupom *</label>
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
              <label className="block font-bold mb-1">Descrição Interna</label>
              <input
                type="text"
                value={cupDesc}
                onChange={(e) => setCupDesc(e.target.value)}
                placeholder="Campanha clínicas e hospitais"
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
              <label className="block font-bold mb-1">Pedido Mínimo (R$)</label>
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
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold py-2.5 px-4 rounded-xl flex items-center justify-center gap-1"
              >
                <Plus className="w-4 h-4" />
                <span>Criar Cupom</span>
              </button>
            </div>
          </form>

          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b text-[10px] font-extrabold uppercase text-slate-500">
                <tr>
                  <th className="py-3 px-4">Código</th>
                  <th className="py-3 px-4">Descrição</th>
                  <th className="py-3 px-4">Benefício</th>
                  <th className="py-3 px-4">Pedido Mínimo</th>
                  <th className="py-3 px-4">Usos</th>
                  <th className="py-3 px-4 text-right">Status / Ação</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {coupons.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50">
                    <td className="py-3 px-4 font-mono font-black text-blue-950">{c.codigo}</td>
                    <td className="py-3 px-4 text-slate-600">{c.descricao}</td>
                    <td className="py-3 px-4 font-extrabold text-emerald-700">
                      {c.tipo === "percentual" ? `${c.valor}% OFF` : `${formatBRL(c.valor)} OFF`}
                    </td>
                    <td className="py-3 px-4">{formatBRL(c.valor_minimo_pedido)}</td>
                    <td className="py-3 px-4 font-bold">{c.usos}x</td>
                    <td className="py-3 px-4 text-right space-x-2">
                      <button
                        type="button"
                        onClick={() => saveCoupon({ ...c, ativo: !c.ativo })}
                        className={`px-2.5 py-1 rounded-lg font-bold ${
                          c.ativo
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-slate-200 text-slate-600"
                        }`}
                      >
                        {c.ativo ? "Ativo" : "Pausado"}
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteCoupon(c.id)}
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
      )}

      {/* TAB 4: COMPANY DATA & MAINTENANCE MODE */}
      {tab === "empresa" && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-5 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-3">
            <div>
              <h2 className="text-base font-black text-blue-950">
                Dados Corporativos, Domínio &amp; Manutenção da Loja
              </h2>
              <p className="text-slate-500">
                Informações institucionais exibidas na loja, rodapé e comprovantes de pedido
              </p>
            </div>

            <button
              type="button"
              onClick={() =>
                updateStoreSettings({ em_manutencao: !storeSettings.em_manutencao })
              }
              className={`px-4 py-2 rounded-xl font-extrabold transition ${
                storeSettings.em_manutencao
                  ? "bg-amber-500 text-white"
                  : "bg-emerald-100 text-emerald-800"
              }`}
            >
              {storeSettings.em_manutencao
                ? "⚠️ Modo Manutenção ATIVO (Clique p/ Reabrir Loja)"
                : "✓ Loja Pública Ativa (Ativar Manutenção)"}
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block font-bold mb-1">Razão Social / Nome da Loja</label>
              <input
                type="text"
                value={storeSettings.nome_loja}
                onChange={(e) => updateStoreSettings({ nome_loja: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-50 border rounded-xl font-bold"
              />
            </div>
            <div>
              <label className="block font-bold mb-1">Domínio Oficial</label>
              <input
                type="text"
                value={storeSettings.dominio_principal}
                onChange={(e) => updateStoreSettings({ dominio_principal: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-50 border rounded-xl font-mono"
              />
            </div>
            <div>
              <label className="block font-bold mb-1">CNPJ</label>
              <input
                type="text"
                value={storeSettings.cnpj}
                onChange={(e) => updateStoreSettings({ cnpj: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-50 border rounded-xl font-mono"
              />
            </div>
            <div>
              <label className="block font-bold mb-1">WhatsApp Comercial (com DDI 55)</label>
              <input
                type="text"
                value={storeSettings.whatsapp}
                onChange={(e) => updateStoreSettings({ whatsapp: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-50 border rounded-xl font-mono"
              />
            </div>
            <div>
              <label className="block font-bold mb-1">Telefone Fixo / Televendas</label>
              <input
                type="text"
                value={storeSettings.telefone}
                onChange={(e) => updateStoreSettings({ telefone: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-50 border rounded-xl"
              />
            </div>
            <div>
              <label className="block font-bold mb-1">E-mail Comercial &amp; Licitações</label>
              <input
                type="email"
                value={storeSettings.email}
                onChange={(e) => updateStoreSettings({ email: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-50 border rounded-xl"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block font-bold mb-1">Endereço Físico / Sede</label>
              <input
                type="text"
                value={storeSettings.endereco}
                onChange={(e) => updateStoreSettings({ endereco: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-50 border rounded-xl"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block font-bold mb-1">
                Mensagem Exibida Durante Modo de Manutenção
              </label>
              <textarea
                rows={2}
                value={storeSettings.mensagem_manutencao}
                onChange={(e) => updateStoreSettings({ mensagem_manutencao: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-50 border rounded-xl"
              />
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNotify("Dados institucionais atualizados!")}
            className="bg-blue-950 hover:bg-emerald-600 text-white font-extrabold px-6 py-3 rounded-xl inline-flex items-center gap-2 transition"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>Salvar Preferências Gerais</span>
          </button>
        </div>
      )}

      {/* MODAL: Carrier Credentials & Contract Configuration */}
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
                  Credenciais de contrato, token de API e ajustes operacionais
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
                  <label className="block font-bold mb-1">Endereço para Retirada</label>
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
                  <label className="block font-bold mb-1">Horário e Instruções de Retirada</label>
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
                <div>
                  <label className="block font-bold mb-1">
                    Token / Chave de API (Opcional ou via Variável de Ambiente)
                  </label>
                  <input
                    type="password"
                    value={editingCarrier.credenciais.token || ""}
                    onChange={(e) =>
                      setEditingCarrier({
                        ...editingCarrier,
                        credenciais: { ...editingCarrier.credenciais, token: e.target.value }
                      })
                    }
                    placeholder="Cole o Bearer Token / API Key da transportadora"
                    className="w-full px-3 py-2 border rounded-xl font-mono"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold mb-1">Nº Contrato / Código</label>
                    <input
                      type="text"
                      value={editingCarrier.credenciais.contrato || ""}
                      onChange={(e) =>
                        setEditingCarrier({
                          ...editingCarrier,
                          credenciais: { ...editingCarrier.credenciais, contrato: e.target.value }
                        })
                      }
                      className="w-full px-3 py-2 border rounded-xl font-mono"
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

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold mb-1">Taxa Extra Fixa (R$)</label>
                    <input
                      type="number"
                      step="0.5"
                      value={editingCarrier.taxa_fixa_adicional}
                      onChange={(e) =>
                        setEditingCarrier({
                          ...editingCarrier,
                          taxa_fixa_adicional: parseFloat(e.target.value) || 0
                        })
                      }
                      className="w-full px-3 py-2 border rounded-xl"
                    />
                  </div>
                  <div>
                    <label className="block font-bold mb-1">Prazo Extra (Dias Úteis)</label>
                    <input
                      type="number"
                      min={0}
                      value={editingCarrier.prazo_adicional_dias}
                      onChange={(e) =>
                        setEditingCarrier({
                          ...editingCarrier,
                          prazo_adicional_dias: parseInt(e.target.value) || 0
                        })
                      }
                      className="w-full px-3 py-2 border rounded-xl"
                    />
                  </div>
                </div>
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

      {/* MODAL: Administrative Freight Simulator ("Simular cálculo do frete") */}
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
                    Simulador Administrativo de Frete Nacional
                  </h2>
                  <p className="text-[11px] text-slate-500">
                    Teste rapidamente prazos, tarifas e cubagem com as transportadoras ativas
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
                  Simular Cotação nas Transportadoras Ativas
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
