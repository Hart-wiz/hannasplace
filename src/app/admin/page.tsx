import Link from "next/link";
import {
  AlertTriangle,
  Banknote,
  ShoppingBag,
  TrendingUp,
  Users,
} from "lucide-react";
import { AnalyticsCharts } from "@/components/admin/analytics-charts";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getAdminAnalytics } from "@/lib/data/orders";
import { formatDate, formatNaira } from "@/lib/utils";

export default async function AdminDashboardPage() {
  const stats = await getAdminAnalytics();

  const kpis = [
    {
      label: "Total Revenue",
      value: formatNaira(stats.totalRevenue),
      icon: Banknote,
      accent: "text-[#B45309]",
    },
    {
      label: "Total Orders",
      value: stats.totalOrders.toLocaleString(),
      icon: ShoppingBag,
      accent: "text-[#1E3A5F]",
    },
    {
      label: "Avg. Order Value",
      value: formatNaira(stats.averageOrderValue),
      icon: TrendingUp,
      accent: "text-[#0F766E]",
    },
    {
      label: "Active Customers",
      value: stats.activeCustomers.toLocaleString(),
      icon: Users,
      accent: "text-[#1C1917]",
    },
    {
      label: "Low Stock Fabrics",
      value: stats.lowStockCount.toLocaleString(),
      icon: AlertTriangle,
      accent: stats.lowStockCount > 0 ? "text-[#B91C1C]" : "text-[#0F766E]",
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-[#B45309] font-semibold">
            Executive Overview
          </p>
          <h1 className="font-serif text-3xl font-bold text-[#1C1917]">
            Hanna&apos;s Place Dashboard
          </h1>
        </div>
        <div className="flex gap-2">
          <Button asChild variant="outline">
            <Link href="/admin/settings/payment">Paystack Settings</Link>
          </Button>
          <Button asChild variant="primary">
            <Link href="/admin/products/new">+ Add New Fabric</Link>
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {kpis.map((k) => {
          const Icon = k.icon;
          return (
            <Card key={k.label}>
              <CardContent className="p-5 flex items-start justify-between">
                <div>
                  <p className="text-xs font-medium text-[#57534E]">{k.label}</p>
                  <p className="font-serif text-2xl font-bold text-[#1C1917] mt-1">
                    {k.value}
                  </p>
                </div>
                <div className={`p-2 rounded-lg bg-[#FAF8F5] ${k.accent}`}>
                  <Icon className="h-4 w-4" />
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Interactive Recharts */}
      <AnalyticsCharts data={stats.trendData} />

      {/* Top Selling Fabrics + Recent Orders */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-5">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Top-Selling Fabrics</CardTitle>
            <Link
              href="/admin/products"
              className="text-xs font-semibold text-[#B45309] hover:underline"
            >
              Manage all
            </Link>
          </CardHeader>
          <CardContent className="space-y-3">
            {stats.topFabrics.map((f, idx) => (
              <div
                key={f.id}
                className="flex items-center justify-between gap-3 py-2 border-b border-[#F3EDE4] last:border-none"
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#1C1917] truncate">
                    {idx + 1}. {f.title}
                  </p>
                  <p className="text-xs text-[#57534E]">
                    {f.fabricType} · {formatNaira(f.pricePerYard)}/yd
                  </p>
                </div>
                <Badge variant="secondary">{f.salesCount} sold</Badge>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="lg:col-span-7">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Recent Orders</CardTitle>
            <Link
              href="/admin/orders"
              className="text-xs font-semibold text-[#B45309] hover:underline"
            >
              View all orders
            </Link>
          </CardHeader>
          <CardContent className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[#E7E0D6] text-left text-xs uppercase text-[#57534E]">
                  <th className="py-2">Order</th>
                  <th className="py-2">Customer</th>
                  <th className="py-2">Status</th>
                  <th className="py-2 text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F3EDE4]">
                {stats.recentOrders.map((o) => (
                  <tr key={o.id} className="hover:bg-[#FAF8F5]">
                    <td className="py-3 font-semibold">
                      <Link
                        href={`/admin/orders/${o.id}`}
                        className="text-[#1E3A5F] hover:underline"
                      >
                        {o.order_number}
                      </Link>
                      <p className="text-[11px] text-[#8C857B] font-normal">
                        {formatDate(o.created_at)}
                      </p>
                    </td>
                    <td className="py-3">
                      <p className="font-medium text-[#1C1917]">
                        {o.customer_name}
                      </p>
                      <p className="text-xs text-[#57534E]">{o.customer_email}</p>
                    </td>
                    <td className="py-3">
                      <Badge
                        variant={
                          ["paid", "processing", "shipped", "delivered"].includes(
                            o.status
                          )
                            ? "emerald"
                            : "warning"
                        }
                        className="uppercase text-[10px]"
                      >
                        {o.status}
                      </Badge>
                    </td>
                    <td className="py-3 text-right font-bold text-[#1C1917]">
                      {formatNaira(o.total_amount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
