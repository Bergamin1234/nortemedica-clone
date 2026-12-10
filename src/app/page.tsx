import { getAllBrands, getAllCategories } from "@/lib/catalog";
import { CatalogExplorer } from "@/components/CatalogExplorer";

interface HomeProps {
  searchParams: Promise<{
    categoria?: string;
    marca?: string;
    busca?: string;
  }>;
}

export default async function HomePage({ searchParams }: HomeProps) {
  const params = await searchParams;
  const categories = getAllCategories();
  const brands = getAllBrands();

  return (
    <CatalogExplorer
      categories={categories}
      brands={brands}
      initialCatSlug={params.categoria || ""}
      initialMarcaSlug={params.marca || ""}
      initialBusca={params.busca || ""}
    />
  );
}
