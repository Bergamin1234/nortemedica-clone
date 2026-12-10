"use client";

import React from "react";
import Link from "next/link";
import { PackageOpen } from "lucide-react";
import { useStoreData } from "@/context/CatalogOverridesContext";
import { ProductDetailClient } from "./ProductDetailClient";

export function CustomProductSlugResolver({ slug }: { slug: string }) {
  const { getPublicProductBySlug, publicProducts } = useStoreData();
  const found = getPublicProductBySlug(slug);

  if (!found) {
    return (
      <main className="flex-1 max-w-xl mx-auto px-4 py-16 text-center space-y-4">
        <div className="w-16 h-16 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
          <PackageOpen className="w-8 h-8" />
        </div>
        <h1 className="text-2xl font-black text-blue-950">Produto não localizado</h1>
        <p className="text-xs text-slate-500">
          O equipamento solicitado pode ter sido desativado ou teve seu endereço alterado.
        </p>
        <Link
          href="/"
          className="inline-block bg-blue-950 text-white font-bold px-6 py-3 rounded-xl text-xs"
        >
          Voltar ao Catálogo Completo
        </Link>
      </main>
    );
  }

  const related = publicProducts
    .filter((p) => p.categoria_slug === found.categoria_slug && p.id !== found.id)
    .slice(0, 4);

  return <ProductDetailClient initialProduct={found} initialRelated={related} />;
}
