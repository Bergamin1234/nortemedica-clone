"use client";

import React, { useState } from "react";
import { Check, Copy, Send, Sparkles, Tag, X, Zap } from "lucide-react";
import { useStoreData } from "@/context/CatalogOverridesContext";
import { formatBRL } from "@/lib/constants";

interface ChatMessage {
  id: string;
  role: "assistant" | "user";
  text: string;
}

export function MarketingAssistantPanel({
  open,
  onClose
}: {
  open: boolean;
  onClose: () => void;
}) {
  const { allAdminProducts, coupons, questions, saveCoupon, storeSettings, updateStoreSettings } =
    useStoreData();

  const lowStockItems = allAdminProducts.filter(
    (p) => p.ativo !== 0 && p.estoque > 0 && p.estoque <= (p.estoque_minimo ?? 5)
  );
  const sobConsultaItems = allAdminProducts.filter((p) => p.ativo !== 0 && p.sob_consulta);
  const pendingQuestions = questions.filter((q) => q.status === "pendente");

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "m-init",
      role: "assistant",
      text: `Olá, Gestor da Norte Médica! Analisei sua loja em tempo real:\n• ${allAdminProducts.length} produtos no catálogo\n• ${lowStockItems.length} itens com estoque reduzido (gatilho "Está Acabando")\n• ${pendingQuestions.length} dúvidas técnicas aguardando resposta (alta intenção de compra!)\n\nEscolha uma ação estratégica abaixo ou digite o que deseja promover hoje:`
    }
  ]);
  const [input, setInput] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [createdCouponFeedback, setCreatedCouponFeedback] = useState(false);

  if (!open) return null;

  function buildSmartReply(prompt: string): string {
    const p = prompt.toLowerCase();
    const topLow = lowStockItems
      .slice(0, 3)
      .map((i) => `${i.nome} (${i.estoque} un. - ${formatBRL(i.preco_por)})`)
      .join("; ");

    if (p.includes("estoque") || p.includes("acabando") || p.includes("urg")) {
      return `Estratégia de Giro Rápido ("Está Acabando"):\n\nItens críticos agora: ${topLow || "Configure estoque mínimo nos produtos desejados"}.\n\nTexto pronto p/ WhatsApp / Status Comercial:\n"🏥 ALERTA DE ESTOQUE NORTE MÉDICA: Últimas unidades a pronta entrega com envio imediato para todo o Brasil e desconto no PIX! Garanta reposição para sua clínica antes do reajuste de lote em www.nortemedica.com.br"`;
    }

    if (p.includes("hospital") || p.includes("consulta") || p.includes("b2b") || p.includes("pj")) {
      return `Estratégia B2B Hospitalar (${sobConsultaItems.length} equipamentos de alto ticket sob consulta):\n\n1. Responda primeiro às dúvidas na Linha do Tempo (ex.: Lavadora Ultrassônica e Berço Aquecido têm altíssima conversão quando atendidos em até 1h).\n2. Mensagem Comercial PJ:\n"Prezados gestores de compras e engenharia clínica, a Norte Médica está com condições especiais de faturamento PJ, certificação ANVISA e frete dedicado para equipamentos de UTI e CME em todo o Brasil. Solicite cotação formal!"`;
    }

    if (p.includes("cupom") || p.includes("desconto") || p.includes("promo")) {
      return `Sugestão de Campanha Nacional com Cupom:\n\n• Código sugerido: SAUDE7 (7% OFF acima de R$ 800,00)\n• Ideal para aumentar o ticket médio de insumos, guarnições de autoclave, resistências e acessórios cirúrgicos.\n• Você pode criar este cupom com 1 clique no botão verde abaixo!`;
    }

    return `Plano Recomendado para "${prompt}":\n\n1. Destaque o diferencial de Engenharia Clínica Própria + Envio Nacional (Correios SEDEX/PAC e Transportadoras Médicas).\n2. Ative 5% a 10% de desconto no PIX nos itens da categoria principal para acelerar caixa à vista.\n3. Use os cupons ativos (${coupons.filter((c) => c.ativo).map((c) => c.codigo).join(", ") || "HOSPITAL5"}) nas respostas de cotação por e-mail e WhatsApp.`;
  }

  function sendPrompt(text: string) {
    if (!text.trim()) return;
    const userMsg: ChatMessage = {
      id: `u_${Date.now()}`,
      role: "user",
      text: text.trim()
    };
    const replyMsg: ChatMessage = {
      id: `a_${Date.now() + 1}`,
      role: "assistant",
      text: buildSmartReply(text)
    };
    setMessages((prev) => [...prev, userMsg, replyMsg]);
    setInput("");
  }

  function handleQuickCreateCoupon() {
    saveCoupon({
      id: `cup_saude7`,
      codigo: "SAUDE7",
      descricao: "7% OFF em compras hospitalares acima de R$ 800 (Criado via Assistente)",
      tipo: "percentual",
      valor: 7,
      valor_minimo_pedido: 800,
      usos: 0,
      ativo: true
    });
    setCreatedCouponFeedback(true);
    setTimeout(() => setCreatedCouponFeedback(false), 4000);
  }

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/60 backdrop-blur-[1px]"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-white h-full shadow-2xl flex flex-col justify-between"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-blue-950 text-white p-4 flex items-center justify-between border-b-2 border-emerald-500">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-500 text-blue-950 flex items-center justify-center">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-black text-sm">Assistente de Marketing &amp; Vendas</h2>
              <p className="text-[11px] text-emerald-300">
                Inteligência comercial médico-hospitalar
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-blue-900 hover:bg-red-600 flex items-center justify-center transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Quick Strategic Chips & 1-Click Actions */}
        <div className="p-3 bg-slate-50 border-b border-slate-200 space-y-2">
          <div className="flex flex-wrap gap-1.5">
            {[
              "Campanha Estoque Acabando",
              "Abordagem Hospitais PJ",
              "Criar Estratégia de Cupom"
            ].map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => sendPrompt(chip)}
                className="text-[11px] font-bold bg-white hover:bg-blue-50 text-blue-950 border border-slate-200 px-2.5 py-1 rounded-lg transition"
              >
                {chip}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 pt-1">
            <button
              type="button"
              onClick={handleQuickCreateCoupon}
              className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold py-1.5 px-2.5 rounded-lg flex items-center justify-center gap-1 transition"
            >
              <Tag className="w-3 h-3" />
              <span>{createdCouponFeedback ? "Cupom SAUDE7 Ativado!" : "Ativar Cupom SAUDE7"}</span>
            </button>
            <button
              type="button"
              onClick={() =>
                updateStoreSettings({
                  alerta_acabando_ativo: !storeSettings.alerta_acabando_ativo
                })
              }
              className={`text-[11px] font-bold py-1.5 px-2.5 rounded-lg border flex items-center gap-1 ${
                storeSettings.alerta_acabando_ativo
                  ? "bg-amber-50 text-amber-800 border-amber-300"
                  : "bg-white text-slate-600 border-slate-200"
              }`}
            >
              <Zap className="w-3 h-3" />
              <span>
                Selo Acabando: {storeSettings.alerta_acabando_ativo ? "ON" : "OFF"}
              </span>
            </button>
          </div>
        </div>

        {/* Messages Feed */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3 text-xs">
          {messages.map((m) => (
            <div
              key={m.id}
              className={`rounded-2xl p-3.5 whitespace-pre-line leading-relaxed ${
                m.role === "assistant"
                  ? "bg-slate-100 text-slate-800 border border-slate-200"
                  : "bg-blue-950 text-white ml-8"
              }`}
            >
              <p>{m.text}</p>
              {m.role === "assistant" && (
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(m.text);
                    setCopiedId(m.id);
                    setTimeout(() => setCopiedId(null), 2000);
                  }}
                  className="mt-2 text-[10px] font-bold text-blue-900 hover:underline inline-flex items-center gap-1"
                >
                  {copiedId === m.id ? (
                    <>
                      <Check className="w-3 h-3 text-emerald-600" /> Copiado!
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3" /> Copiar texto
                    </>
                  )}
                </button>
              )}
            </div>
          ))}
        </div>

        {/* Input */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendPrompt(input);
          }}
          className="p-3 border-t border-slate-200 bg-white flex gap-2"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Peça uma ideia de campanha, texto ou promoção..."
            className="flex-1 px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-blue-900"
          />
          <button
            type="submit"
            className="bg-blue-950 hover:bg-emerald-600 text-white font-bold px-4 py-2.5 rounded-xl transition"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
