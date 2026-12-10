"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckCircle2, Flame, Search, X } from "lucide-react";
import type { Product } from "@/lib/types";
import { formatBRL } from "@/lib/constants";
import { useStoreData } from "@/context/CatalogOverridesContext";

export function SearchBar({ mobile = false }: { mobile?: boolean }) {
  const { publicProducts, storeSettings, recordSearchTerm } = useStoreData();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Product[]>([]);
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setResults([]);
      setOpen(false);
      return;
    }

    const norm = trimmed
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");

    const matched = publicProducts
      .filter((p) => {
        const hay = `${p.nome} ${p.sku} ${p.marca_nome} ${p.categoria_nome} ${p.subcategoria || ""} ${p.descricao_curta}`
          .toLowerCase()
          .normalize("NFD")
          .replace(/[\u0300-\u036f]/g, "");
        return hay.includes(norm);
      })
      .slice(0, 8);

    setResults(matched);
    setOpen(true);
  }, [query, publicProducts]);

  useEffect(() => {
    function handleOutsideClick(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = query.trim();
    setOpen(false);
    if (trimmed) {
      recordSearchTerm(trimmed);
      router.push(`/?busca=${encodeURIComponent(trimmed)}`);
    } else {
      router.push("/");
    }
  }

  return (
    <div ref={containerRef} className={mobile ? "relative w-full" : "flex-1 max-w-2xl relative"}>
      <form onSubmit={handleSubmit} role="search" aria-label="Buscar equipamentos e insumos médicos">
        <div className="relative">
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => query.trim().length >= 2 && setOpen(true)}
            placeholder={
              mobile
                ? "Buscar por nome, código SKU ou marca..."
                : "O que sua clínica ou hospital precisa? Busque por nome, SKU, marca ou categoria..."
            }
            aria-label="Buscar produtos médicos"
            className={
              mobile
                ? "w-full pl-9 pr-8 py-2.5 bg-slate-50 border-2 border-blue-900/20 focus:border-blue-900 rounded-xl text-xs text-slate-800 focus:outline-none focus:bg-white"
                : "w-full pl-11 pr-28 py-3 bg-slate-50 hover:bg-white focus:bg-white border-2 border-blue-900/20 focus:border-blue-900 rounded-2xl text-xs md:text-sm text-slate-900 placeholder-slate-400 focus:outline-none transition shadow-xs"
            }
          />
          <div
            className={
              mobile
                ? "absolute left-3 top-3 text-blue-900 pointer-events-none"
                : "absolute left-4 top-3.5 text-blue-900 pointer-events-none"
            }
          >
            <Search className="w-4 h-4" aria-hidden="true" />
          </div>

          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setOpen(false);
              }}
              aria-label="Limpar busca"
              className={`absolute ${mobile ? "right-2.5 top-2.5" : "right-24 top-3"} text-slate-400 hover:text-slate-600 p-0.5`}
            >
              <X className="w-4 h-4" />
            </button>
          )}

          {!mobile && (
            <button
              type="submit"
              className="absolute right-1.5 top-1.5 bottom-1.5 bg-blue-950 hover:bg-emerald-600 text-white text-xs font-extrabold px-5 rounded-xl transition shadow-xs"
            >
              Buscar
            </button>
          )}
        </div>
      </form>

      {open && (
        <div className="absolute left-0 right-0 top-full mt-1.5 bg-white border border-slate-200 rounded-2xl shadow-2xl z-50 overflow-hidden max-h-[420px] overflow-y-auto">
          {results.length === 0 ? (
            <div className="p-5 text-xs text-slate-500 text-center">
              Nenhum item encontrado para &ldquo;<strong>{query}</strong>&rdquo;. Tente buscar pelo
              código SKU, marca ou nome do equipamento.
            </div>
          ) : (
            <>
              <div className="px-3.5 py-2.5 border-b bg-slate-50 text-[11px] font-bold text-slate-500 uppercase tracking-wider flex justify-between items-center">
                <span>Sugestões do Catálogo ({results.length})</span>
                <button
                  type="button"
                  onClick={handleSubmit}
                  className="text-blue-950 hover:text-emerald-700 hover:underline normal-case font-bold"
                >
                  Ver todos os resultados →
                </button>
              </div>
              {results.map((p) => {
                const isSobConsulta = Boolean(p.sob_consulta || p.preco_por <= 0);
                const descPix = isSobConsulta
                  ? 0
                  : (p.desconto_pix ?? storeSettings.pix_desconto_padrao);
                const finalPrice = p.preco_por * (1 - descPix / 100);
                const isLowStock =
                  storeSettings.alerta_acabando_ativo &&
                  p.estoque > 0 &&
                  (p.alerta_acabando || p.estoque <= (p.estoque_minimo ?? 5));

                return (
                  <Link
                    key={p.id}
                    href={`/produto/${p.slug}`}
                    onClick={() => setOpen(false)}
                    className="flex items-center gap-3 p-3 hover:bg-blue-50/50 transition border-b border-slate-100 last:border-0"
                  >
                    <img
                      src={p.imagem_url}
                      alt={p.nome}
                      className="w-12 h-12 object-contain rounded-xl border border-slate-200 bg-white p-1 shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 text-[10px]">
                        <span className="text-blue-950 font-extrabold uppercase">
                          {p.marca_nome || "NORTEMEDICA"}
                        </span>
                        <span className="text-slate-400 font-mono">SKU: {p.sku}</span>
                        {isLowStock ? (
                          <span className="text-amber-700 bg-amber-50 border border-amber-200 px-1.5 py-0.2 rounded font-bold inline-flex items-center gap-0.5">
                            <Flame className="w-2.5 h-2.5 text-amber-600" /> Está Acabando
                          </span>
                        ) : p.estoque > 0 ? (
                          <span className="text-emerald-700 font-semibold inline-flex items-center gap-0.5">
                            <CheckCircle2 className="w-2.5 h-2.5" /> Em estoque
                          </span>
                        ) : null}
                      </div>
                      <div className="text-xs font-bold text-slate-800 truncate mt-0.5">
                        {p.nome}
                      </div>
                      <div className="text-xs font-black text-emerald-600 mt-0.5">
                        {isSobConsulta ? (
                          <span className="text-blue-950">Preço sob consulta</span>
                        ) : (
                          <>
                            {formatBRL(finalPrice)}{" "}
                            <span className="text-[10px] font-medium text-slate-500">
                              {descPix > 0 ? `no Pix (${descPix}% OFF)` : "à vista"}
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                  </Link>
                );
              })}
            </>
          )}
        </div>
      )}
    </div>
  );
}
