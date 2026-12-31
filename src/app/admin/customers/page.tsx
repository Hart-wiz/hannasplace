import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { getAdminOrders } from "@/lib/data/orders";
import { formatDate, formatNaira } from "@/lib/utils";

export default async function AdminCustomersPage() {
  const orders = await getAdminOrders();

  const customerMap = new Map<
    string,
    {
      name: string;
      email: string;
      phone: string;
      ordersCount: number;
      lifetimeSpend: number;
      lastOrderAt: string;
    }
  >();

  for (const o of orders) {
    const key = o.customer_email.toLowerCase();
    const existing = customerMap.get(key);
    const spend = ["paid", "processing", "shipped", "delivered"].includes(
      o.status
    )
      ? o.total_amount
      : 0;

    if (existing) {
      existing.ordersCount += 1;
      existing.lifetimeSpend += spend;
      if (o.created_at > existing.lastOrderAt) {
        existing.lastOrderAt = o.created_at;
      }
    } else {
      customerMap.set(key, {
        name: o.customer_name,
        email: o.customer_email,
        phone: o.customer_phone,
        ordersCount: 1,
        lifetimeSpend: spend,
        lastOrderAt: o.created_at,
      });
    }
  }

  const customers = Array.from(customerMap.values()).sort(
    (a, b) => b.lifetimeSpend - a.lifetimeSpend
  );

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs uppercase tracking-[0.2em] text-[#B45309] font-semibold">
          Clientele Directory
        </p>
        <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#1C1917]">
          Customers ({customers.length})
        </h1>
      </div>

      {/* Mobile Cards */}
      <div className="space-y-3 md:hidden">
        {customers.map((c) => (
          <div
            key={c.email}
            className="rounded-xl border border-[#E7E0D6] bg-white p-4 space-y-2.5"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="font-semibold text-sm text-[#1C1917] truncate">
                  {c.name}
                </p>
                <p className="text-xs text-[#57534E] truncate">{c.email}</p>
                <p className="text-xs text-[#8C857B] mt-0.5">{c.phone}</p>
              </div>
              <Badge variant="secondary" className="shrink-0">
                {c.ordersCount} order(s)
              </Badge>
            </div>
            <div className="flex items-center justify-between pt-2 border-t border-[#F3EDE4] text-xs">
              <span className="text-[#8C857B]">
                Last: {formatDate(c.lastOrderAt)}
              </span>
              <span className="font-bold text-sm text-[#B45309]">
                {formatNaira(c.lifetimeSpend)}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Desktop Table */}
      <Card className="hidden md:block">
        <CardContent className="p-0 overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-[#FAF8F5] border-b border-[#E7E0D6]">
              <tr className="text-left text-xs uppercase tracking-wider text-[#57534E]">
                <th className="px-5 py-3">Customer</th>
                <th className="px-5 py-3">Phone</th>
                <th className="px-5 py-3">Orders</th>
                <th className="px-5 py-3">Lifetime Spend</th>
                <th className="px-5 py-3">Last Activity</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F3EDE4]">
              {customers.map((c) => (
                <tr key={c.email} className="hover:bg-[#FAF8F5]/60">
                  <td className="px-5 py-3.5">
                    <p className="font-semibold text-[#1C1917]">{c.name}</p>
                    <p className="text-xs text-[#57534E]">{c.email}</p>
                  </td>
                  <td className="px-5 py-3.5 text-[#57534E]">{c.phone}</td>
                  <td className="px-5 py-3.5">
                    <Badge variant="secondary">{c.ordersCount} order(s)</Badge>
                  </td>
                  <td className="px-5 py-3.5 font-bold text-[#B45309]">
                    {formatNaira(c.lifetimeSpend)}
                  </td>
                  <td className="px-5 py-3.5 text-xs text-[#57534E]">
                    {formatDate(c.lastOrderAt)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
