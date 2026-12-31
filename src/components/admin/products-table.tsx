"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useRef, useState } from "react";
import {
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnDef,
  type SortingState,
} from "@tanstack/react-table";
import {
  ArrowUpDown,
  Download,
  Pencil,
  Plus,
  Search,
  Trash2,
  Upload,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { ProductWithDetails } from "@/lib/supabase/types";
import { formatNaira } from "@/lib/utils";

export function ProductsTable({
  products: initialProducts,
}: {
  products: ProductWithDetails[];
}) {
  const router = useRouter();
  const csvInputRef = useRef<HTMLInputElement>(null);
  const [products, setProducts] = useState(initialProducts);
  const [globalFilter, setGlobalFilter] = useState("");
  const [sorting, setSorting] = useState<SortingState>([]);
  const [importing, setImporting] = useState(false);

  async function handleDelete(id: string, title: string) {
    if (!confirm(`Delete "${title}" permanently?`)) return;
    const res = await fetch(`/api/admin/products/${id}`, { method: "DELETE" });
    if (!res.ok) {
      const data = (await res.json()) as { error?: string };
      toast.error(data.error || "Unable to delete product.");
      return;
    }
    setProducts((prev) => prev.filter((p) => p.id !== id));
    toast.success("Fabric deleted.");
    router.refresh();
  }

  async function handleCsvImport(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setImporting(true);
    try {
      const text = await file.text();
      const res = await fetch("/api/admin/products/csv", {
        method: "POST",
        headers: { "Content-Type": "text/csv" },
        body: text,
      });
      const data = (await res.json()) as { imported?: number; error?: string };
      if (!res.ok) {
        toast.error(data.error || "CSV import failed.");
        return;
      }
      toast.success(`Imported/updated ${data.imported ?? 0} fabric SKU(s).`);
      router.refresh();
    } finally {
      setImporting(false);
      e.target.value = "";
    }
  }

  const columns = useMemo<ColumnDef<ProductWithDetails>[]>(
    () => [
      {
        accessorKey: "title",
        header: ({ column }) => (
          <button
            type="button"
            className="inline-flex items-center gap-1 font-semibold cursor-pointer"
            onClick={() =>
              column.toggleSorting(column.getIsSorted() === "asc")
            }
          >
            Fabric
            <ArrowUpDown className="h-3.5 w-3.5" />
          </button>
        ),
        cell: ({ row }) => {
          const p = row.original;
          return (
            <div className="flex items-center gap-3">
              <div className="relative h-12 w-10 rounded overflow-hidden shrink-0 bg-[#F3EDE4]">
                <Image
                  src={p.images[0]?.url || "/images/fabrics/ankara-royal.svg"}
                  alt={p.title}
                  fill
                  className="object-cover"
                  sizes="40px"
                />
              </div>
              <div className="min-w-0">
                <p className="font-semibold text-[#1C1917] truncate max-w-[240px]">
                  {p.title}
                </p>
                <p className="text-xs text-[#57534E]">
                  {p.fabric_type} · {p.variants.length} variant(s)
                </p>
              </div>
            </div>
          );
        },
      },
      {
        id: "price",
        header: "Price / Yard",
        accessorFn: (row) => row.variants[0]?.price_per_yard ?? 0,
        cell: ({ row }) => {
          const v = row.original.variants[0];
          return (
            <div>
              <p className="font-semibold text-[#1C1917]">
                {formatNaira(v?.price_per_yard ?? 0)}
              </p>
              <p className="text-[11px] text-[#57534E]">
                6-yd:{" "}
                {formatNaira(
                  v?.price_full_piece ?? (v?.price_per_yard ?? 0) * 6
                )}
              </p>
            </div>
          );
        },
      },
      {
        id: "stock",
        header: ({ column }) => (
          <button
            type="button"
            className="inline-flex items-center gap-1 font-semibold cursor-pointer"
            onClick={() =>
              column.toggleSorting(column.getIsSorted() === "asc")
            }
          >
            Stock (Yards)
            <ArrowUpDown className="h-3.5 w-3.5" />
          </button>
        ),
        accessorFn: (row) =>
          row.variants.reduce((s, v) => s + v.stock_yards, 0),
        cell: ({ row }) => {
          const total = row.original.variants.reduce(
            (s, v) => s + v.stock_yards,
            0
          );
          const low = row.original.variants.some(
            (v) => v.stock_yards <= v.low_stock_threshold
          );
          return (
            <div className="flex items-center gap-2">
              <span className="font-semibold">{total} yds</span>
              {low && (
                <Badge variant="warning" className="text-[10px]">
                  Low Stock
                </Badge>
              )}
            </div>
          );
        },
      },
      {
        accessorKey: "is_active",
        header: "Status",
        cell: ({ row }) => (
          <Badge variant={row.original.is_active ? "emerald" : "secondary"}>
            {row.original.is_active ? "Active" : "Draft"}
          </Badge>
        ),
      },
      {
        id: "actions",
        header: () => <span className="sr-only">Actions</span>,
        cell: ({ row }) => (
          <div className="flex justify-end gap-1">
            <Button asChild variant="ghost" size="icon" className="h-8 w-8">
              <Link
                href={`/admin/products/${row.original.id}/edit`}
                aria-label="Edit fabric"
              >
                <Pencil className="h-4 w-4" />
              </Link>
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-[#B91C1C]"
              onClick={() =>
                handleDelete(row.original.id, row.original.title)
              }
              aria-label="Delete fabric"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        ),
      },
    ],
    []
  );

  const table = useReactTable({
    data: products,
    columns,
    state: { globalFilter, sorting },
    onGlobalFilterChange: setGlobalFilter,
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
  });

  const rows = table.getRowModel().rows;

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative w-full sm:w-72">
          <Search className="h-4 w-4 text-[#8C857B] absolute left-3 top-1/2 -translate-y-1/2" />
          <Input
            value={globalFilter}
            onChange={(e) => setGlobalFilter(e.target.value)}
            placeholder="Search fabrics, types..."
            className="pl-9"
          />
        </div>

        <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2">
          <input
            ref={csvInputRef}
            type="file"
            accept=".csv,text/csv"
            className="hidden"
            onChange={handleCsvImport}
          />
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={importing}
            onClick={() => csvInputRef.current?.click()}
          >
            <Upload className="h-3.5 w-3.5" />
            {importing ? "Importing..." : "Import CSV"}
          </Button>
          <Button asChild variant="outline" size="sm">
            <a href="/api/admin/products/csv" download>
              <Download className="h-3.5 w-3.5" />
              Export CSV
            </a>
          </Button>
          <Button
            asChild
            variant="primary"
            size="sm"
            className="col-span-2 sm:col-span-1"
          >
            <Link href="/admin/products/new">
              <Plus className="h-3.5 w-3.5" />
              Add Fabric
            </Link>
          </Button>
        </div>
      </div>

      {/* Mobile Cards View */}
      <div className="space-y-3 md:hidden">
        {rows.length === 0 ? (
          <div className="rounded-xl border border-[#E7E0D6] bg-white p-8 text-center text-sm text-[#57534E]">
            No fabrics match your search.
          </div>
        ) : (
          rows.map((row) => {
            const p = row.original;
            const v = p.variants[0];
            const totalStock = p.variants.reduce(
              (s, item) => s + item.stock_yards,
              0
            );
            const lowStock = p.variants.some(
              (item) => item.stock_yards <= item.low_stock_threshold
            );

            return (
              <div
                key={p.id}
                className="rounded-xl border border-[#E7E0D6] bg-white p-4 space-y-3"
              >
                <div className="flex items-start gap-3">
                  <div className="relative h-16 w-14 rounded-lg overflow-hidden shrink-0 bg-[#F3EDE4]">
                    <Image
                      src={p.images[0]?.url || "/images/fabrics/ankara-royal.svg"}
                      alt={p.title}
                      fill
                      className="object-cover"
                      sizes="56px"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-semibold text-sm text-[#1C1917] line-clamp-2">
                        {p.title}
                      </p>
                      <Badge
                        variant={p.is_active ? "emerald" : "secondary"}
                        className="shrink-0 text-[10px]"
                      >
                        {p.is_active ? "Active" : "Draft"}
                      </Badge>
                    </div>
                    <p className="text-xs text-[#57534E] mt-0.5">
                      {p.fabric_type} · {p.variants.length} colourway(s)
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 rounded-lg bg-[#FAF8F5] p-2.5 text-xs">
                  <div>
                    <p className="text-[#8C857B]">Price / Yard</p>
                    <p className="font-bold text-[#1C1917]">
                      {formatNaira(v?.price_per_yard ?? 0)}
                    </p>
                    <p className="text-[11px] text-[#57534E]">
                      6-yd:{" "}
                      {formatNaira(
                        v?.price_full_piece ?? (v?.price_per_yard ?? 0) * 6
                      )}
                    </p>
                  </div>
                  <div>
                    <p className="text-[#8C857B]">Inventory</p>
                    <div className="flex flex-wrap items-center gap-1.5 mt-0.5">
                      <span className="font-bold text-[#1C1917]">
                        {totalStock} yds
                      </span>
                      {lowStock && (
                        <Badge variant="warning" className="text-[10px]">
                          Low
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex gap-2">
                  <Button asChild variant="outline" size="sm" className="flex-1">
                    <Link href={`/admin/products/${p.id}/edit`}>
                      <Pencil className="h-3.5 w-3.5" />
                      Edit Fabric
                    </Link>
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="text-[#B91C1C] border-red-200 hover:bg-red-50"
                    onClick={() => handleDelete(p.id, p.title)}
                    aria-label="Delete fabric"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Desktop TanStack Table */}
      <div className="hidden md:block rounded-xl border border-[#E7E0D6] bg-white overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-[#FAF8F5] border-b border-[#E7E0D6]">
            {table.getHeaderGroups().map((hg) => (
              <tr key={hg.id}>
                {hg.headers.map((header) => (
                  <th
                    key={header.id}
                    className="px-4 py-3 text-left text-xs uppercase tracking-wider text-[#57534E]"
                  >
                    {header.isPlaceholder
                      ? null
                      : flexRender(
                          header.column.columnDef.header,
                          header.getContext()
                        )}
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody className="divide-y divide-[#F3EDE4]">
            {rows.map((row) => (
              <tr key={row.id} className="hover:bg-[#FAF8F5]/60">
                {row.getVisibleCells().map((cell) => (
                  <td key={cell.id} className="px-4 py-3.5">
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
