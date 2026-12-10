import type { Metadata } from "next";
import { getAllProducts, getProductBySlug, getRelatedProducts } from "@/lib/catalog";
import { ProductDetailClient } from "@/components/ProductDetailClient";
import { CustomProductSlugResolver } from "@/components/CustomProductSlugResolver";

interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return getAllProducts().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = getProductBySlug(slug);
  if (!product) return { title: "Equipamento Médico" };

  return {
    title: product.seo_titulo || product.nome,
    description: product.seo_descricao || product.descricao_curta,
    openGraph: {
      title: product.seo_titulo || product.nome,
      description: product.seo_descricao || product.descricao_curta,
      images: [product.imagem_url]
    }
  };
}

export default async function ProductDetailPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const product = getProductBySlug(slug);

  if (!product) {
    return <CustomProductSlugResolver slug={slug} />;
  }

  const related = getRelatedProducts(product, 4);

  return <ProductDetailClient initialProduct={product} initialRelated={related} />;
}
