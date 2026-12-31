"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  BarChart3,
  CreditCard,
  ExternalLink,
  Menu,
  Package,
  Settings,
  ShoppingBag,
  Tag,
  Users,
} from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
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
  const [drawerOpen, setDrawerOpen] = useState(false);

  const activeItem =
    NAV_ITEMS.find((item) =>
      item.exact ? pathname === item.href : pathname.startsWith(item.href)
    ) ?? NAV_ITEMS[0]!;

  const renderNavLinks = (onNavigate?: () => void) =>
    NAV_ITEMS.map((item) => {
      const Icon = item.icon;
      const active = item.exact
        ? pathname === item.href
        : pathname.startsWith(item.href);

      return (
        <Link
          key={item.href}
          href={item.href}
          onClick={onNavigate}
          className={cn(
            "flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium transition-colors",
            active
              ? "bg-[#B45309] text-white"
              : "text-[#D6CFC5] hover:bg-[#2E2925] hover:text-white"
          )}
        >
          <Icon className="h-4 w-4 shrink-0" />
          <span>{item.label}</span>
        </Link>
      );
    });

  return (
    <>
      {/* Sticky Mobile / Tablet Top Header Bar */}
      <header className="lg:hidden sticky top-0 z-30 w-full bg-[#1C1917] text-[#FAF8F5] border-b border-[#2E2925] px-4 h-14 flex items-center justify-between gap-3 no-print">
        <div className="flex items-center gap-3 min-w-0">
          <Sheet open={drawerOpen} onOpenChange={setDrawerOpen}>
            <SheetTrigger asChild>
              <button
                type="button"
                className="inline-flex items-center justify-center h-9 w-9 rounded-lg bg-[#292524] text-[#FAF8F5] hover:bg-[#3A3532] cursor-pointer shrink-0"
                aria-label="Open admin navigation menu"
              >
                <Menu className="h-5 w-5" />
              </button>
            </SheetTrigger>
            <SheetContent
              side="left"
              className="w-[280px] sm:max-w-[300px] p-0 bg-[#1C1917] text-[#FAF8F5] border-[#2E2925] [&>button]:text-[#D6CFC5] [&>button]:hover:bg-[#2E2925] [&>button]:hover:text-white"
            >
              <SheetHeader className="p-6 pb-4 border-b border-[#2E2925]">
                <SheetTitle className="font-serif text-xl font-bold text-[#FAF8F5]">
                  Hanna&apos;s Place
                </SheetTitle>
                <SheetDescription className="text-[10px] uppercase tracking-[0.22em] text-[#F5D08A]">
                  Admin Atelier
                </SheetDescription>
              </SheetHeader>

              <nav className="flex-1 overflow-y-auto p-4 space-y-1">
                {renderNavLinks(() => setDrawerOpen(false))}
              </nav>

              <div className="p-4 border-t border-[#2E2925] space-y-3">
                {adminEmail && (
                  <p className="text-[11px] text-[#A8A29E] truncate">
                    Signed in as{" "}
                    <span className="text-[#FAF8F5]">{adminEmail}</span>
                  </p>
                )}
                <Link
                  href="/"
                  onClick={() => setDrawerOpen(false)}
                  className="flex items-center justify-between rounded-lg bg-[#292524] px-3 py-2.5 text-xs font-medium text-[#F5D08A] hover:bg-[#3A3532]"
                >
                  <span>View Live Storefront</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </Link>
              </div>
            </SheetContent>
          </Sheet>

          <div className="min-w-0">
            <Link
              href="/admin"
              className="font-serif text-base font-bold text-[#FAF8F5] leading-tight block truncate"
            >
              Hanna&apos;s Place
            </Link>
            <p className="text-[10px] uppercase tracking-[0.16em] text-[#F5D08A] truncate">
              {activeItem.label}
            </p>
          </div>
        </div>

        <Link
          href="/"
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#292524] px-2.5 py-1.5 text-xs font-medium text-[#F5D08A] hover:bg-[#3A3532] shrink-0"
        >
          <span>Store</span>
          <ExternalLink className="h-3.5 w-3.5" />
        </Link>
      </header>

      {/* Desktop Sticky Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:sticky lg:top-0 lg:h-screen shrink-0 bg-[#1C1917] text-[#FAF8F5] flex-col border-r border-[#2E2925] no-print">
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

        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {renderNavLinks()}
        </nav>

        <div className="p-4 border-t border-[#2E2925] space-y-3">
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
    </>
  );
}
