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
    <div className="space-y-6 sm:space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-[#B45309] font-semibold">
            Executive Overview
          </p>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#1C1917]">
            Hanna&apos;s Place Dashboard
          </h1>
        </div>
        <div className="grid grid-cols-2 sm:flex gap-2 w-full sm:w-auto">
          <Button asChild variant="outline" size="sm" className="sm:h-10 sm:px-4">
            <Link href="/admin/settings/payment">Paystack Settings</Link>
          </Button>
          <Button asChild variant="primary" size="sm" className="sm:h-10 sm:px-4">
            <Link href="/admin/products/new">+ Add Fabric</Link>
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
        {kpis.map((k, idx) => {
          const Icon = k.icon;
          return (
            <Card
              key={k.label}
              className={idx === 4 ? "col-span-2 sm:col-span-1" : ""}
            >
              <CardContent className="p-4 sm:p-5 flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-[11px] sm:text-xs font-medium text-[#57534E] truncate">
                    {k.label}
                  </p>
                  <p className="font-serif text-lg sm:text-2xl font-bold text-[#1C1917] mt-1 truncate">
                    {k.value}
                  </p>
                </div>
                <div className={`p-1.5 sm:p-2 rounded-lg bg-[#FAF8F5] shrink-0 ${k.accent}`}>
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
          <CardHeader className="flex flex-row items-center justify-between gap-2 p-4 sm:p-6">
            <CardTitle className="text-lg sm:text-xl">Top-Selling Fabrics</CardTitle>
            <Link
              href="/admin/products"
              className="text-xs font-semibold text-[#B45309] hover:underline shrink-0"
            >
              Manage all
            </Link>
          </CardHeader>
          <CardContent className="p-4 pt-0 sm:p-6 sm:pt-0 space-y-3">
            {stats.topFabrics.map((f, idx) => (
              <div
                key={f.id}
                className="flex items-center justify-between gap-3 py-2 border-b border-[#F3EDE4] last:border-none"
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#1C1917] truncate">
                    {idx + 1}. {f.title}
                  </p>
                  <p className="text-xs text-[#57534E] truncate">
                    {f.fabricType} · {formatNaira(f.pricePerYard)}/yd
                  </p>
                </div>
                <Badge variant="secondary" className="shrink-0">
                  {f.salesCount} sold
                </Badge>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="lg:col-span-7">
          <CardHeader className="flex flex-row items-center justify-between gap-2 p-4 sm:p-6">
            <CardTitle className="text-lg sm:text-xl">Recent Orders</CardTitle>
            <Link
              href="/admin/orders"
              className="text-xs font-semibold text-[#B45309] hover:underline shrink-0"
            >
              View all orders
            </Link>
          </CardHeader>
          <CardContent className="p-4 pt-0 sm:p-6 sm:pt-0">
            {/* Mobile Cards */}
            <div className="space-y-3 md:hidden">
              {stats.recentOrders.map((o) => (
                <Link
                  key={o.id}
                  href={`/admin/orders/${o.id}`}
                  className="block rounded-lg border border-[#E7E0D6] p-3.5 hover:bg-[#FAF8F5] space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-sm text-[#1E3A5F]">
                      {o.order_number}
                    </span>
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
                  </div>
                  <div className="flex items-end justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-[#1C1917] truncate">
                        {o.customer_name}
                      </p>
                      <p className="text-xs text-[#8C857B]">
                        {formatDate(o.created_at)}
                      </p>
                    </div>
                    <span className="font-bold text-sm text-[#1C1917] shrink-0">
                      {formatNaira(o.total_amount)}
                    </span>
                  </div>
                </Link>
              ))}
            </div>

            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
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
                        <p className="text-xs text-[#57534E]">
                          {o.customer_email}
                        </p>
                      </td>
                      <td className="py-3">
                        <Badge
                          variant={
                            [
                              "paid",
                              "processing",
                              "shipped",
                              "delivered",
                            ].includes(o.status)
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
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
