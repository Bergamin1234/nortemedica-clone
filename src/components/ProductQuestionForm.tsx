"use client";

import React, { useState } from "react";
import { CheckCircle2, HelpCircle, MessageSquarePlus, Send } from "lucide-react";
import type { Product } from "@/lib/types";
import { useStoreData } from "@/context/CatalogOverridesContext";

export function ProductQuestionForm({ product }: { product: Product }) {
  const { questions, submitProductQuestion } = useStoreData();
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [telefone, setTelefone] = useState("");
  const [cidadeUf, setCidadeUf] = useState("");
  const [pergunta, setPergunta] = useState("");
  const [sentSuccess, setSentSuccess] = useState(false);

  const productQuestions = questions.filter((q) => q.produto_id === product.id);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!nome.trim() || !email.trim() || !pergunta.trim()) return;

    submitProductQuestion({
      produto_id: product.id,
      produto_nome: product.nome,
      produto_slug: product.slug,
      produto_sku: product.sku,
      nome_cliente: nome.trim(),
      email_cliente: email.trim(),
      telefone_cliente: telefone.trim(),
      cidade_uf: cidadeUf.trim(),
      pergunta: pergunta.trim()
    });

    setPergunta("");
    setSentSuccess(true);
    setTimeout(() => setSentSuccess(false), 6000);
  }

  return (
    <section className="mt-10 bg-white rounded-3xl border border-slate-200 p-6 md:p-8 shadow-xs space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-950 flex items-center justify-center">
            <HelpCircle className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg md:text-xl font-black text-blue-950">
              Dúvidas Técnicas sobre este Equipamento
            </h2>
            <p className="text-xs text-slate-500">
              Pergunte sobre compatibilidade clínica, voltagem, registro ANVISA ou faturamento
              hospitalar
            </p>
          </div>
        </div>
      </div>

      {/* Existing Q&A for this medical product */}
      {productQuestions.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-xs font-extrabold text-slate-500 uppercase tracking-wider">
            Perguntas recentes sobre {product.nome} ({productQuestions.length})
          </h3>
          {productQuestions.map((q) => (
            <div
              key={q.id}
              className="bg-slate-50 rounded-2xl border border-slate-200 p-4 text-xs space-y-2"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <strong className="text-slate-800">{q.nome_cliente}</strong>
                <span className="text-[11px] text-slate-400">
                  {q.cidade_uf ? `${q.cidade_uf} • ` : ""}
                  {new Date(q.created_at).toLocaleDateString("pt-BR")}
                </span>
              </div>
              <p className="text-slate-700 leading-relaxed">&ldquo;{q.pergunta}&rdquo;</p>
              {q.resposta ? (
                <div className="bg-emerald-50 border border-emerald-200 text-emerald-950 p-3 rounded-xl mt-2">
                  <span className="font-extrabold text-emerald-800 block mb-0.5">
                    Resposta Equipe Engenharia / Comercial Norte Médica:
                  </span>
                  <p>{q.resposta}</p>
                </div>
              ) : (
                <span className="inline-block text-[11px] text-amber-700 font-semibold">
                  • Recebida pela central técnica — resposta em breve por e-mail
                </span>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Submit Question Form (Integrated with Admin Timeline) */}
      <form onSubmit={handleSubmit} className="bg-slate-50/70 rounded-2xl border border-slate-200 p-5 space-y-4">
        <div className="flex items-center gap-2 text-xs font-extrabold text-blue-950 uppercase tracking-wider">
          <MessageSquarePlus className="w-4 h-4 text-emerald-600" />
          <span>Enviar uma dúvida para nossa equipe</span>
        </div>

        {sentSuccess && (
          <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-3 rounded-xl text-xs font-semibold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>
              Sua dúvida sobre <strong>{product.nome}</strong> foi registrada na central da Norte
              Médica! Nossa equipe responderá rapidamente no seu e-mail/WhatsApp.
            </span>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          <div>
            <label className="block font-bold text-slate-700 mb-1">
              Seu Nome / Clínica ou Hospital *
            </label>
            <input
              type="text"
              required
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              placeholder="Ex: Dr. Lucas / Clínica Vida"
              className="w-full px-3 py-2.5 bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-900"
            />
          </div>
          <div>
            <label className="block font-bold text-slate-700 mb-1">E-mail para Retorno *</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="contato@hospital.com.br"
              className="w-full px-3 py-2.5 bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-900"
            />
          </div>
          <div>
            <label className="block font-bold text-slate-700 mb-1">WhatsApp / Telefone</label>
            <input
              type="text"
              value={telefone}
              onChange={(e) => setTelefone(e.target.value)}
              placeholder="(00) 90000-0000"
              className="w-full px-3 py-2.5 bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-900"
            />
          </div>
          <div>
            <label className="block font-bold text-slate-700 mb-1">Cidade / UF</label>
            <input
              type="text"
              value={cidadeUf}
              onChange={(e) => setCidadeUf(e.target.value)}
              placeholder="Ex: Curitiba - PR"
              className="w-full px-3 py-2.5 bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-900"
            />
          </div>
        </div>

        <div className="text-xs">
          <label className="block font-bold text-slate-700 mb-1">Sua Dúvida ou Solicitação *</label>
          <textarea
            rows={3}
            required
            value={pergunta}
            onChange={(e) => setPergunta(e.target.value)}
            placeholder="Descreva sua dúvida técnica sobre especificações, acessórios inclusos, voltagem ou condições de entrega..."
            className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-900"
          />
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            className="bg-blue-950 hover:bg-emerald-600 text-white font-extrabold px-5 py-2.5 rounded-xl text-xs transition flex items-center gap-2 shadow-xs"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Enviar Dúvida Técnica</span>
          </button>
        </div>
      </form>
    </section>
  );
}
