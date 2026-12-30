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
                6-yd: {formatNaira(v?.price_full_piece ?? (v?.price_per_yard ?? 0) * 6)}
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

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full sm:w-72">
          <Search className="h-4 w-4 text-[#8C857B] absolute left-3 top-1/2 -translate-y-1/2" />
          <Input
            value={globalFilter}
            onChange={(e) => setGlobalFilter(e.target.value)}
            placeholder="Search fabrics, types..."
            className="pl-9"
          />
        </div>

        <div className="flex flex-wrap gap-2">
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
          <Button asChild variant="primary" size="sm">
            <Link href="/admin/products/new">
              <Plus className="h-3.5 w-3.5" />
              Add Fabric
            </Link>
          </Button>
        </div>
      </div>

      <div className="rounded-xl border border-[#E7E0D6] bg-white overflow-x-auto">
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
            {table.getRowModel().rows.map((row) => (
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
