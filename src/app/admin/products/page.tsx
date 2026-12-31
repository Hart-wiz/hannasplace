import { ProductsTable } from "@/components/admin/products-table";
import { getAdminProducts } from "@/lib/data/catalog";

export default async function AdminProductsPage() {
  const products = await getAdminProducts();

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs uppercase tracking-[0.2em] text-[#B45309] font-semibold">
          Catalog &amp; Yardage Stock
        </p>
        <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#1C1917]">
          Products &amp; Inventory
        </h1>
      </div>
      <ProductsTable products={products} />
    </div>
  );
}
