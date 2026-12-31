import { ProductForm } from "@/components/admin/product-form";
import { getCategories } from "@/lib/data/catalog";

export default async function NewProductPage() {
  const categories = await getCategories();

  return (
    <div className="space-y-6 max-w-5xl">
      <div>
        <p className="text-xs uppercase tracking-[0.2em] text-[#B45309] font-semibold">
          Catalog Management
        </p>
        <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#1C1917]">
          Add New Fabric
        </h1>
      </div>
      <ProductForm categories={categories} />
    </div>
  );
}
