"use client";

import React, { useState } from "react";
import { CheckCircle2, X } from "lucide-react";
import { AdminTopNav, type AdminSection } from "@/components/admin/AdminTopNav";
import { AdminDashboard } from "@/components/admin/AdminDashboard";
import { AdminProductsManager } from "@/components/admin/AdminProductsManager";
import { AdminOrdersManager } from "@/components/admin/AdminOrdersManager";
import { AdminCustomersManager } from "@/components/admin/AdminCustomersManager";
import { AdminSettingsManager } from "@/components/admin/AdminSettingsManager";
import { MarketingAssistantPanel } from "@/components/admin/MarketingAssistantPanel";

export default function AdminPage() {
  const [section, setSection] = useState<AdminSection>("dashboard");
  const [focusId, setFocusId] = useState<string | number | null>(null);
  const [marketingOpen, setMarketingOpen] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  function notify(msg: string) {
    setFeedback(msg);
    setTimeout(() => {
      setFeedback((cur) => (cur === msg ? null : cur));
    }, 4500);
  }

  function handleNavigate(nextSection: AdminSection, payloadId?: string | number) {
    setSection(nextSection);
    setFocusId(payloadId ?? null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-100 text-slate-800">
      <AdminTopNav
        activeSection={section}
        onNavigate={handleNavigate}
        onOpenMarketing={() => setMarketingOpen(true)}
      />

      {/* Global Feedback Banner */}
      {feedback && (
        <div className="max-w-[1440px] w-full mx-auto px-4 pt-4">
          <div className="bg-emerald-600 text-white px-5 py-3 rounded-2xl shadow-lg flex items-center justify-between text-xs font-bold animate-fade-in">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{feedback}</span>
            </div>
            <button type="button" onClick={() => setFeedback(null)}>
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Main Content Container */}
      <main className="max-w-[1440px] w-full mx-auto px-4 py-6 flex-1">
        {section === "dashboard" && (
          <AdminDashboard
            onNavigate={handleNavigate}
            onOpenMarketing={() => setMarketingOpen(true)}
          />
        )}

        {(section === "produtos" ||
          section === "produtos_novo" ||
          section === "produtos_estoque_baixo") && (
          <AdminProductsManager
            initialLowStockOnly={section === "produtos_estoque_baixo"}
            openCreateImmediately={section === "produtos_novo"}
            focusProductId={typeof focusId === "number" ? focusId : null}
            onNotify={notify}
          />
        )}

        {(section === "pedidos" ||
          section === "pedidos_aguardando" ||
          section === "pedidos_atrasados") && (
          <AdminOrdersManager
            initialStatusFilter={
              section === "pedidos_aguardando"
                ? "Aguardando envio"
                : section === "pedidos_atrasados"
                  ? "Atrasado"
                  : ""
            }
            focusOrderCode={typeof focusId === "string" ? focusId : null}
            onNotify={notify}
          />
        )}

        {(section === "clientes" || section === "clientes_duvidas") && (
          <AdminCustomersManager
            initialTab={section === "clientes_duvidas" ? "duvidas" : "cadastro"}
            focusCustomerId={typeof focusId === "string" ? focusId : null}
            onNotify={notify}
          />
        )}

        {section.startsWith("config_") && (
          <AdminSettingsManager
            initialTab={
              section === "config_pagamento"
                ? "pagamento"
                : section === "config_cupons"
                  ? "cupons"
                  : section === "config_empresa"
                    ? "empresa"
                    : "envio"
            }
            onNotify={notify}
          />
        )}
      </main>

      <footer className="bg-white border-t border-slate-200 py-3 px-4 text-[11px] text-slate-400">
        <div className="max-w-[1440px] mx-auto flex flex-wrap items-center justify-between gap-2">
          <span>
            Painel Administrativo Norte Médica • www.nortemedica.com.br
          </span>
          <span className="text-emerald-700 font-semibold">
            Ambiente Seguro Autenticado • Compatível com Vercel
          </span>
        </div>
      </footer>

      <MarketingAssistantPanel
        open={marketingOpen}
        onClose={() => setMarketingOpen(false)}
      />
    </div>
  );
}
