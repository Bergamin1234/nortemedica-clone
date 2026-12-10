"use client";

import React from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ChevronRight, FileCheck2, ShieldCheck } from "lucide-react";
import { useStoreData } from "@/context/CatalogOverridesContext";

export default function CustomStorePage() {
  const params = useParams<{ slug: string }>();
  const slug = params?.slug || "";
  const { customPages, storeSettings } = useStoreData();

  const page = customPages.find((p) => p.slug === slug && p.ativa);

  if (!page) {
    return (
      <main className="flex-1 max-w-2xl mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="text-2xl font-black text-blue-950">Página não encontrada</h1>
        <p className="text-xs text-slate-500">
          Esta página institucional não está disponível no momento.
        </p>
        <Link
          href="/"
          className="inline-block bg-blue-950 text-white font-bold px-6 py-3 rounded-xl text-xs"
        >
          Voltar para a Vitrine
        </Link>
      </main>
    );
  }

  return (
    <div className="flex-1 bg-slate-50">
      <div className="bg-slate-100 border-b border-slate-200 py-3 text-xs">
        <div className="max-w-4xl mx-auto px-4 flex items-center space-x-2 text-slate-500">
          <Link href="/" className="hover:text-blue-950 font-medium">
            Início
          </Link>
          <ChevronRight className="w-3 h-3 text-slate-400" />
          <span className="text-slate-800 font-bold">{page.titulo}</span>
        </div>
      </div>

      <main className="max-w-4xl mx-auto px-4 py-10">
        <article className="bg-white rounded-3xl border border-slate-200 p-6 md:p-10 shadow-xs space-y-6">
          <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
            <div className="w-11 h-11 rounded-2xl bg-blue-950 text-emerald-400 flex items-center justify-center shrink-0">
              <FileCheck2 className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl md:text-2xl font-black text-blue-950">{page.titulo}</h1>
              <span className="text-xs text-slate-400">
                {storeSettings.razao_social} • CNPJ {storeSettings.cnpj}
              </span>
            </div>
          </div>

          <div className="text-xs sm:text-sm text-slate-700 leading-relaxed whitespace-pre-line">
            {page.conteudo}
          </div>

          <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500">
            <span className="inline-flex items-center gap-1.5 text-emerald-700 font-bold">
              <ShieldCheck className="w-4 h-4" />
              Documento Institucional Oficial Norte Médica
            </span>
            <Link href="/contato" className="font-bold text-blue-950 hover:underline">
              Falar com nossa equipe →
            </Link>
          </div>
        </article>
      </main>
    </div>
  );
}
