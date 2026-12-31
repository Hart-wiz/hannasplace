"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  useReactTable,
  type ColumnDef,
} from "@tanstack/react-table";
import { Eye, Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ORDER_STATUSES } from "@/lib/constants";
import type { OrderWithItems } from "@/lib/supabase/types";
import { formatDateTime, formatNaira } from "@/lib/utils";

function getStatusBadgeVariant(st: string) {
  if (st === "delivered" || st === "paid" || st === "shipped") return "emerald";
  if (st === "cancelled" || st === "refunded") return "destructive";
  return "warning";
}

export function OrdersTable({ orders }: { orders: OrderWithItems[] }) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const filtered = useMemo(() => {
    return orders.filter((o) => {
      if (statusFilter !== "all" && o.status !== statusFilter) return false;
      if (!search.trim()) return true;
      const q = search.trim().toLowerCase();
      return (
        o.order_number.toLowerCase().includes(q) ||
        o.customer_name.toLowerCase().includes(q) ||
        o.customer_email.toLowerCase().includes(q) ||
        (o.payment_reference ?? "").toLowerCase().includes(q)
      );
    });
  }, [orders, search, statusFilter]);

  const columns = useMemo<ColumnDef<OrderWithItems>[]>(
    () => [
      {
        accessorKey: "order_number",
        header: "Order #",
        cell: ({ row }) => (
          <div>
            <Link
              href={`/admin/orders/${row.original.id}`}
              className="font-semibold text-[#1E3A5F] hover:underline"
            >
              {row.original.order_number}
            </Link>
            <p className="text-[11px] text-[#8C857B]">
              {formatDateTime(row.original.created_at)}
            </p>
          </div>
        ),
      },
      {
        accessorKey: "customer_name",
        header: "Customer",
        cell: ({ row }) => (
          <div>
            <p className="font-medium text-[#1C1917]">
              {row.original.customer_name}
            </p>
            <p className="text-xs text-[#57534E]">
              {row.original.customer_email}
            </p>
          </div>
        ),
      },
      {
        accessorKey: "payment_reference",
        header: "Payment Ref",
        cell: ({ row }) => (
          <span className="font-mono text-xs text-[#57534E]">
            {row.original.payment_reference || "—"}
          </span>
        ),
      },
      {
        accessorKey: "status",
        header: "Status",
        cell: ({ row }) => (
          <Badge
            variant={getStatusBadgeVariant(row.original.status)}
            className="uppercase text-[10px]"
          >
            {row.original.status}
          </Badge>
        ),
      },
      {
        accessorKey: "total_amount",
        header: "Total",
        cell: ({ row }) => (
          <span className="font-bold text-[#1C1917]">
            {formatNaira(row.original.total_amount)}
          </span>
        ),
      },
      {
        id: "actions",
        header: "",
        cell: ({ row }) => (
          <div className="text-right">
            <Button asChild variant="outline" size="sm">
              <Link href={`/admin/orders/${row.original.id}`}>
                <Eye className="h-3.5 w-3.5" />
                Manage
              </Link>
            </Button>
          </div>
        ),
      },
    ],
    []
  );

  const table = useReactTable({
    data: filtered,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
  });

  const rows = table.getRowModel().rows;

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="h-4 w-4 text-[#8C857B] absolute left-3 top-1/2 -translate-y-1/2" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter by order #, email, Paystack ref..."
            className="pl-9"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="h-10 w-full sm:w-48 rounded-md border border-[#DFD6C9] bg-white px-3 text-sm"
        >
          <option value="all">All Statuses</option>
          {ORDER_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s.toUpperCase()}
            </option>
          ))}
        </select>
      </div>

      {/* Mobile Cards View */}
      <div className="space-y-3 md:hidden">
        {rows.length === 0 ? (
          <div className="rounded-xl border border-[#E7E0D6] bg-white p-8 text-center text-sm text-[#57534E]">
            No orders match your filters.
          </div>
        ) : (
          rows.map((row) => {
            const o = row.original;
            return (
              <div
                key={o.id}
                className="rounded-xl border border-[#E7E0D6] bg-white p-4 space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <Link
                      href={`/admin/orders/${o.id}`}
                      className="font-semibold text-sm text-[#1E3A5F] hover:underline"
                    >
                      {o.order_number}
                    </Link>
                    <p className="text-[11px] text-[#8C857B]">
                      {formatDateTime(o.created_at)}
                    </p>
                  </div>
                  <Badge
                    variant={getStatusBadgeVariant(o.status)}
                    className="uppercase text-[10px]"
                  >
                    {o.status}
                  </Badge>
                </div>

                <div className="text-xs space-y-1">
                  <p className="font-medium text-sm text-[#1C1917]">
                    {o.customer_name}
                  </p>
                  <p className="text-[#57534E] truncate">{o.customer_email}</p>
                  {o.payment_reference && (
                    <p className="font-mono text-[11px] text-[#8C857B] truncate">
                      Ref: {o.payment_reference}
                    </p>
                  )}
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-[#F3EDE4]">
                  <span className="font-bold text-base text-[#1C1917]">
                    {formatNaira(o.total_amount)}
                  </span>
                  <Button asChild variant="outline" size="sm">
                    <Link href={`/admin/orders/${o.id}`}>
                      <Eye className="h-3.5 w-3.5" />
                      Manage Order
                    </Link>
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
                    {flexRender(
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
