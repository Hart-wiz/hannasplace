import { OrdersTable } from "@/components/admin/orders-table";
import { getAdminOrders } from "@/lib/data/orders";

export default async function AdminOrdersPage() {
  const orders = await getAdminOrders();

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs uppercase tracking-[0.2em] text-[#B45309] font-semibold">
          Fulfillment &amp; Dispatch
        </p>
        <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#1C1917]">
          Orders Management
        </h1>
      </div>
      <OrdersTable orders={orders} />
    </div>
  );
}
