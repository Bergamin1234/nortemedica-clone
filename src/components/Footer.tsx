"use client";

import React from "react";
import Link from "next/link";
import {
  Building2,
  CreditCard,
  FileSignature,
  IdCard,
  Lock,
  Mail,
  MapPin,
  Phone,
  QrCode,
  Truck,
  Wrench
} from "lucide-react";
import { useStoreData } from "@/context/CatalogOverridesContext";

export function Footer() {
  const { categories, customPages, storeSettings, activeTheme } = useStoreData();
  const topCats = categories.filter((c) => c.ativa !== false).slice(0, 7);
  const activePages = customPages.filter((p) => p.ativa);

  return (
    <footer
      style={{
        backgroundColor: activeTheme.cor_rodape,
        borderTopColor: activeTheme.cor_secundaria
      }}
      className="text-slate-300 mt-16 border-t-4"
    >
      {/* Trust Strip */}
      <div className="border-b border-white/10 bg-black/15 py-8">
        <div className="max-w-7xl mx-auto px-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="flex items-center space-x-3.5">
            <div className="w-12 h-12 rounded-2xl bg-white/10 text-emerald-400 flex items-center justify-center shrink-0">
              <Truck className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <h3 className="font-bold text-white text-sm">Logística Nacional</h3>
              <p className="text-xs text-slate-300 mt-0.5">
                Correios (Contrato), Eucatur e Carga Médica para todo o Brasil.
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-3.5">
            <div className="w-12 h-12 rounded-2xl bg-white/10 text-yellow-400 flex items-center justify-center shrink-0">
              <FileSignature className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <h3 className="font-bold text-white text-sm">Faturamento PF e PJ</h3>
              <p className="text-xs text-slate-300 mt-0.5">
                Condições especiais para clínicas, hospitais e licitações.
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-3.5">
            <div className="w-12 h-12 rounded-2xl bg-white/10 text-emerald-400 flex items-center justify-center shrink-0">
              <Wrench className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <h3 className="font-bold text-white text-sm">Assistência Técnica</h3>
              <p className="text-xs text-slate-300 mt-0.5">
                Engenharia clínica autorizada com peças originais de fábrica.
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-3.5">
            <div className="w-12 h-12 rounded-2xl bg-white/10 text-emerald-300 flex items-center justify-center shrink-0">
              <Lock className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <h3 className="font-bold text-white text-sm">SSL 256-bit Ativo</h3>
              <p className="text-xs text-slate-300 mt-0.5">
                Compra protegida e conformidade sanitária ANVISA.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer Grid */}
      <div className="max-w-7xl mx-auto px-4 py-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 text-xs">
        <div className="space-y-4">
          <img
            src="/images/logo-white.png"
            alt={storeSettings.nome_loja}
            className="h-9 w-auto object-contain"
          />
          <p className="text-slate-300 leading-relaxed">{storeSettings.descricao_seo}</p>
          <div className="pt-1">
            <span className="block font-semibold text-white mb-0.5">Horário de Atendimento:</span>
            <span className="text-slate-300">{storeSettings.horario_atendimento}</span>
          </div>

          {/* Official Social Links */}
          <div className="flex flex-wrap gap-2 pt-1">
            {storeSettings.facebook_url && (
              <a
                href={storeSettings.facebook_url}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-white/10 hover:bg-white/20 text-white px-3 py-1.5 rounded-lg font-semibold transition"
              >
                Facebook
              </a>
            )}
            {storeSettings.instagram_url && (
              <a
                href={storeSettings.instagram_url}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-white/10 hover:bg-white/20 text-white px-3 py-1.5 rounded-lg font-semibold transition"
              >
                Instagram
              </a>
            )}
            {storeSettings.pinterest_url && (
              <a
                href={storeSettings.pinterest_url}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-white/10 hover:bg-white/20 text-white px-3 py-1.5 rounded-lg font-semibold transition"
              >
                Pinterest
              </a>
            )}
          </div>
        </div>

        <div>
          <h4 className="font-bold text-white text-sm uppercase tracking-wider mb-4 border-l-2 border-emerald-400 pl-2">
            Departamentos
          </h4>
          <ul className="space-y-2 text-slate-300">
            {topCats.map((cat) => (
              <li key={cat.id}>
                <Link href={`/?categoria=${cat.slug}`} className="hover:text-white transition">
                  {cat.nome}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="font-bold text-white text-sm uppercase tracking-wider mb-4 border-l-2 border-red-400 pl-2">
            Institucional &amp; Políticas
          </h4>
          <ul className="space-y-2 text-slate-300">
            <li>
              <Link href="/sobre" className="hover:text-white transition">
                Quem Somos &amp; Engenharia Clínica
              </Link>
            </li>
            {activePages
              .filter((p) => p.slug !== "quem-somos")
              .map((pg) => (
                <li key={pg.id}>
                  <Link href={`/pagina/${pg.slug}`} className="hover:text-white transition">
                    {pg.titulo}
                  </Link>
                </li>
              ))}
            <li>
              <Link href="/contato" className="hover:text-white transition">
                Licitações &amp; Fale Conosco
              </Link>
            </li>
            <li>
              <Link href="/rastreio" className="hover:text-white transition">
                Rastrear Pedido / Minha Conta
              </Link>
            </li>
            <li>
              <Link href="/admin" className="hover:text-emerald-300 font-semibold transition">
                Painel Administrativo
              </Link>
            </li>
          </ul>
        </div>

        <div className="space-y-2.5">
          <h4 className="font-bold text-white text-sm uppercase tracking-wider mb-4 border-l-2 border-emerald-400 pl-2">
            Atendimento &amp; Sede
          </h4>
          <p className="text-slate-300 flex items-start space-x-2">
            <MapPin className="w-4 h-4 text-red-400 mt-0.5 shrink-0" aria-hidden="true" />
            <span>{storeSettings.endereco}</span>
          </p>
          <p className="text-slate-300 flex items-center space-x-2">
            <Phone className="w-4 h-4 text-emerald-400 shrink-0" aria-hidden="true" />
            <span>
              {storeSettings.telefone}
              {storeSettings.telefone_secundario ? ` / ${storeSettings.telefone_secundario}` : ""}
            </span>
          </p>
          <p className="text-slate-300 flex items-center space-x-2">
            <Mail className="w-4 h-4 text-blue-300 shrink-0" aria-hidden="true" />
            <span>{storeSettings.email}</span>
          </p>
          <p className="text-slate-300 flex items-center space-x-2">
            <IdCard className="w-4 h-4 text-yellow-400 shrink-0" aria-hidden="true" />
            <span>
              CNPJ: {storeSettings.cnpj} • IE: {storeSettings.inscricao_estadual}
            </span>
          </p>

          <div className="pt-3 border-t border-white/10">
            <span className="block font-semibold text-white mb-2">Formas de Pagamento:</span>
            <div className="flex flex-wrap gap-1.5 text-[11px]">
              {storeSettings.pix_ativo && (
                <span className="bg-white/10 px-2.5 py-1 rounded text-emerald-300 font-bold flex items-center gap-1">
                  <QrCode className="w-3.5 h-3.5" aria-hidden="true" /> PIX
                </span>
              )}
              {storeSettings.cartao_ativo && (
                <span className="bg-white/10 px-2.5 py-1 rounded text-white flex items-center gap-1">
                  <CreditCard className="w-3.5 h-3.5" aria-hidden="true" /> Cielo até{" "}
                  {storeSettings.cartao_max_parcelas}x
                </span>
              )}
              {storeSettings.deposito_ativo && (
                <span className="bg-white/10 px-2.5 py-1 rounded text-yellow-300 flex items-center gap-1">
                  <Building2 className="w-3.5 h-3.5" aria-hidden="true" /> Banco do Brasil
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Copyright */}
      <div className="bg-black/25 border-t border-white/10 py-4 text-xs text-slate-300">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row justify-between items-center gap-2">
          <div>
            &copy; {new Date().getFullYear()} {storeSettings.razao_social}. Todos os direitos
            reservados.
          </div>
          <div className="text-[11px] text-emerald-300">
            {storeSettings.dominio_principal} • {activeTheme.codigo_tema} Ativo
          </div>
        </div>
      </div>
    </footer>
  );
}
