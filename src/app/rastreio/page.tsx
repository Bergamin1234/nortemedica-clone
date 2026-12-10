"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  ChevronRight,
  Clock,
  ExternalLink,
  MapPin,
  PackageSearch,
  Search,
  Truck
} from "lucide-react";
import { useStoreData } from "@/context/CatalogOverridesContext";
import { formatBRL } from "@/lib/constants";
import type { OrderRecord } from "@/lib/types";

export default function RastreioPage() {
  const { orders } = useStoreData();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<OrderRecord[] | null>(null);

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    const q = query.trim().toLowerCase();
    if (!q) return;
    const cleanDoc = q.replace(/\D/g, "");
    const found = orders.filter((o) => {
      if (o.codigo_pedido.toLowerCase().includes(q)) return true;
      if (o.email.toLowerCase() === q) return true;
      if (cleanDoc.length >= 6 && o.documento.replace(/\D/g, "").includes(cleanDoc)) return true;
      if (o.codigo_rastreio && o.codigo_rastreio.toLowerCase().includes(q)) return true;
      return false;
    });
    setResults(found);
  }

  return (
    <div className="flex-1 bg-slate-50">
      <div className="bg-slate-100 border-b border-slate-200 py-3 text-xs">
        <div className="max-w-5xl mx-auto px-4 flex items-center space-x-2 text-slate-500">
          <Link href="/" className="hover:text-blue-950 font-medium">
            Início
          </Link>
          <ChevronRight className="w-3 h-3 text-slate-400" />
          <span className="text-slate-800 font-bold">Rastreio e Consulta de Pedidos</span>
        </div>
      </div>

      <main className="max-w-5xl mx-auto px-4 py-10 space-y-8">
        <div className="bg-white rounded-3xl border border-slate-200 p-6 md:p-8 shadow-xs">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-11 h-11 rounded-2xl bg-blue-950 text-emerald-400 flex items-center justify-center">
              <PackageSearch className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl md:text-2xl font-black text-blue-950">
                Rastrear Pedido / Minha Conta
              </h1>
              <p className="text-xs text-slate-500">
                Consulte o andamento, nota fiscal e código de rastreamento da sua entrega em todo o
                Brasil
              </p>
            </div>
          </div>

          <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3 mt-5">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
              <input
                type="text"
                required
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Digite o Código do Pedido (ex: NM-2026...), CPF/CNPJ ou E-mail..."
                className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-300 rounded-xl text-xs sm:text-sm font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-900"
              />
            </div>
            <button
              type="submit"
              className="bg-blue-950 hover:bg-blue-900 text-white font-extrabold px-6 py-3 rounded-xl text-xs uppercase tracking-wider transition shadow"
            >
              Consultar Pedido
            </button>
          </form>
        </div>

        {results !== null && (
          <div className="space-y-4">
            {results.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-xs text-slate-500">
                Nenhum pedido localizado para &ldquo;<strong>{query}</strong>&rdquo;. Confira o
                código recebido na confirmação ou fale com nosso suporte no WhatsApp.
              </div>
            ) : (
              results.map((order) => (
                <div
                  key={order.codigo_pedido}
                  className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                    <div>
                      <span className="text-[11px] text-slate-400 font-semibold block">
                        Pedido realizado em{" "}
                        {new Date(order.created_at).toLocaleDateString("pt-BR")}
                      </span>
                      <h2 className="text-lg font-black text-blue-950 font-mono">
                        #{order.codigo_pedido}
                      </h2>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-3 py-1 rounded-full text-xs font-extrabold bg-emerald-50 text-emerald-700 border border-emerald-200 inline-flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>{order.status_pedido}</span>
                      </span>
                      <span className="px-3 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-700">
                        {formatBRL(order.total)} ({order.metodo_pagamento})
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                    <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 space-y-1.5">
                      <span className="font-extrabold text-blue-950 flex items-center gap-1.5 mb-1">
                        <MapPin className="w-3.5 h-3.5 text-red-600" />
                        Endereço de Entrega
                      </span>
                      <p className="font-bold text-slate-800">{order.nome_cliente}</p>
                      <p className="text-slate-600">
                        {order.endereco}, {order.numero} {order.complemento} — {order.bairro}
                      </p>
                      <p className="text-slate-600">
                        {order.cidade}/{order.estado} • CEP {order.cep}
                      </p>
                    </div>

                    <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 space-y-1.5">
                      <span className="font-extrabold text-blue-950 flex items-center gap-1.5 mb-1">
                        <Truck className="w-3.5 h-3.5 text-emerald-600" />
                        Transporte &amp; Rastreamento
                      </span>
                      <p className="text-slate-700">
                        <strong>Modalidade:</strong> {order.frete_tipo}
                      </p>
                      {order.codigo_rastreio ? (
                        <div className="pt-1">
                          <span className="text-slate-500 block">Código de Rastreio:</span>
                          <div className="flex items-center gap-2 mt-0.5">
                            <span className="font-mono font-black text-blue-950 bg-white px-2.5 py-1 rounded border border-slate-200">
                              {order.codigo_rastreio}
                            </span>
                            <a
                              href={`https://rastreamento.correios.com.br/app/index.php`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-emerald-700 hover:underline font-bold inline-flex items-center gap-1"
                            >
                              <span>Rastrear Objeto</span>
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          </div>
                        </div>
                      ) : (
                        <p className="text-slate-500 flex items-center gap-1 pt-1">
                          <Clock className="w-3.5 h-3.5 text-amber-500" />
                          <span>Código de rastreio será exibido assim que despachado.</span>
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="pt-2">
                    <span className="text-[11px] font-bold text-slate-500 uppercase block mb-2">
                      Itens do Pedido
                    </span>
                    <div className="divide-y divide-slate-100 border rounded-xl overflow-hidden text-xs">
                      {order.itens.map((it, idx) => (
                        <div
                          key={idx}
                          className="p-3 bg-white flex items-center justify-between gap-3"
                        >
                          <span className="font-semibold text-slate-800">
                            {it.quantidade}x {it.nome_produto}
                          </span>
                          <strong className="text-slate-900">{formatBRL(it.subtotal)}</strong>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </main>
    </div>
  );
}
