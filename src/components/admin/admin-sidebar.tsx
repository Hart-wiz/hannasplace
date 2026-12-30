"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  CreditCard,
  ExternalLink,
  Package,
  Settings,
  ShoppingBag,
  Tag,
  Users,
} from "lucide-react";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { href: "/admin", label: "Analytics Overview", icon: BarChart3, exact: true },
  { href: "/admin/products", label: "Products & Inventory", icon: Package },
  { href: "/admin/orders", label: "Orders & Fulfillment", icon: ShoppingBag },
  { href: "/admin/customers", label: "Customers", icon: Users },
  { href: "/admin/coupons", label: "Coupons & Promos", icon: Tag },
  {
    href: "/admin/settings/payment",
    label: "Payment Gateway",
    icon: CreditCard,
  },
  { href: "/admin/settings/store", label: "Store Settings", icon: Settings },
];

export function AdminSidebar({ adminEmail }: { adminEmail?: string }) {
  const pathname = usePathname();

  return (
    <aside className="w-full lg:w-64 shrink-0 bg-[#1C1917] text-[#FAF8F5] flex flex-col border-r border-[#2E2925] no-print">
      <div className="p-6 border-b border-[#2E2925]">
        <Link href="/admin" className="block">
          <p className="font-serif text-xl font-bold text-[#FAF8F5]">
            Hanna&apos;s Place
          </p>
          <p className="text-[10px] uppercase tracking-[0.22em] text-[#F5D08A] mt-0.5">
            Admin Atelier
          </p>
        </Link>
      </div>

      <nav className="flex-1 p-4 space-y-1 overflow-x-auto lg:overflow-visible flex lg:flex-col gap-1">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = item.exact
            ? pathname === item.href
            : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium transition-colors whitespace-nowrap",
                active
                  ? "bg-[#B45309] text-white"
                  : "text-[#D6CFC5] hover:bg-[#2E2925] hover:text-white"
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-[#2E2925] space-y-3 hidden lg:block">
        {adminEmail && (
          <p className="text-[11px] text-[#A8A29E] truncate">
            Signed in as <span className="text-[#FAF8F5]">{adminEmail}</span>
          </p>
        )}
        <Link
          href="/"
          className="flex items-center justify-between rounded-lg bg-[#292524] px-3 py-2 text-xs font-medium text-[#F5D08A] hover:bg-[#3A3532]"
        >
          <span>View Live Storefront</span>
          <ExternalLink className="h-3.5 w-3.5" />
        </Link>
      </div>
    </aside>
  );
}
