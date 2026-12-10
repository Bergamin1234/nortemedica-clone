"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { MessageCircle, Wrench } from "lucide-react";
import { CartDrawer } from "@/components/CartDrawer";
import { useStoreData } from "@/context/CatalogOverridesContext";

export function LayoutShell({
  header,
  footer,
  children
}: {
  header: React.ReactNode;
  footer: React.ReactNode;
  children: React.ReactNode;
}) {
  const pathname = usePathname() || "/";
  const isAdminRoute = pathname === "/admin" || pathname.startsWith("/admin/");
  const { storeSettings, recordPageVisit } = useStoreData();

  useEffect(() => {
    recordPageVisit(pathname);
  }, [pathname, recordPageVisit]);

  if (isAdminRoute) {
    return <div className="min-h-screen flex flex-col bg-slate-100">{children}</div>;
  }

  if (storeSettings.em_manutencao) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex flex-col items-center justify-center p-6 text-center">
        <div className="max-w-lg bg-blue-950/80 border border-blue-800 rounded-3xl p-8 shadow-2xl space-y-5">
          <img
            src="/images/logo-white.png"
            alt="Norte Médica"
            className="h-10 mx-auto object-contain"
          />
          <div className="w-14 h-14 rounded-2xl bg-amber-500/20 text-amber-400 flex items-center justify-center mx-auto">
            <Wrench className="w-7 h-7" />
          </div>
          <h1 className="text-2xl font-black">Loja em Manutenção Programada</h1>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            {storeSettings.mensagem_manutencao}
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <a
              href={`https://wa.me/${storeSettings.whatsapp}`}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-5 py-3 rounded-xl text-xs flex items-center gap-2"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Atendimento WhatsApp</span>
            </a>
            <Link
              href="/admin"
              className="bg-white/10 hover:bg-white/20 text-slate-200 font-semibold px-4 py-3 rounded-xl text-xs"
            >
              Acesso Gestor
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      {header}
      <CartDrawer />
      {children}
      {footer}
    </>
  );
}
