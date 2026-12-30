"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Heart, LogOut, MapPin, Package, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/primitives";
import { NIGERIAN_STATES } from "@/lib/constants";
import { createClient } from "@/lib/supabase/client";
import type {
  OrderWithItems,
  ProductWithDetails,
  Profile,
} from "@/lib/supabase/types";
import { formatDate, formatNaira } from "@/lib/utils";

interface AccountClientProps {
  profile: Profile | null;
  orders: OrderWithItems[];
  wishlistProducts: ProductWithDetails[];
}

export function AccountClient({
  profile,
  orders,
  wishlistProducts,
}: AccountClientProps) {
  const router = useRouter();
  const [fullName, setFullName] = useState(profile?.full_name || "");
  const [phone, setPhone] = useState(profile?.phone || "");
  const [street, setStreet] = useState(profile?.default_address?.street || "");
  const [city, setCity] = useState(profile?.default_address?.city || "");
  const [lga, setLga] = useState(profile?.default_address?.lga || "");
  const [state, setState] = useState(profile?.default_address?.state || "Lagos");
  const [saving, setSaving] = useState(false);

  async function handleSaveAddress(e: React.FormEvent) {
    e.preventDefault();
    const supabase = createClient();
    if (!supabase || !profile) {
      toast.info("Sign in with Supabase Auth configured to save your address.");
      return;
    }
    setSaving(true);
    const { error } = await supabase
      .from("profiles")
      .update({
        full_name: fullName,
        phone,
        default_address: { street, city, lga, state },
        updated_at: new Date().toISOString(),
      })
      .eq("id", profile.id);
    setSaving(false);

    if (error) {
      toast.error(error.message);
    } else {
      toast.success("Delivery profile updated.");
      router.refresh();
    }
  }

  async function handleSignOut() {
    const supabase = createClient();
    if (supabase) {
      await supabase.auth.signOut();
    }
    toast.success("Signed out.");
    router.push("/");
    router.refresh();
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E7E0D6] pb-6">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-[#B45309] font-semibold">
            Client Atelier
          </p>
          <h1 className="font-serif text-3xl font-bold text-[#1C1917] mt-1">
            Welcome, {profile?.full_name || profile?.email || "Valued Client"}
          </h1>
        </div>
        <div className="flex gap-2">
          {profile?.role === "admin" && (
            <Button asChild variant="indigo">
              <Link href="/admin">
                <ShieldCheck className="h-4 w-4" />
                Admin Dashboard
              </Link>
            </Button>
          )}
          <Button variant="outline" onClick={handleSignOut}>
            <LogOut className="h-4 w-4" />
            Sign Out
          </Button>
        </div>
      </div>

      <Tabs defaultValue="orders">
        <TabsList>
          <TabsTrigger value="orders" className="gap-1.5">
            <Package className="h-3.5 w-3.5" />
            Orders ({orders.length})
          </TabsTrigger>
          <TabsTrigger value="addresses" className="gap-1.5">
            <MapPin className="h-3.5 w-3.5" />
            Delivery Address
          </TabsTrigger>
          <TabsTrigger value="wishlist" className="gap-1.5">
            <Heart className="h-3.5 w-3.5" />
            Wishlist ({wishlistProducts.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="orders" className="space-y-4">
          {orders.length === 0 ? (
            <div className="rounded-xl border border-[#E7E0D6] bg-white p-10 text-center space-y-3">
              <p className="font-serif text-lg font-semibold">No orders yet</p>
              <p className="text-sm text-[#57534E]">
                Once you purchase wrappers or yardage, you can track delivery
                milestones and print receipts here.
              </p>
              <Button asChild variant="primary">
                <Link href="/shop">Start Shopping</Link>
              </Button>
            </div>
          ) : (
            orders.map((order) => (
              <div
                key={order.id}
                className="rounded-xl border border-[#E7E0D6] bg-white p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2.5">
                    <span className="font-serif font-bold text-[#1C1917]">
                      {order.order_number}
                    </span>
                    <Badge
                      variant={
                        ["paid", "processing", "shipped", "delivered"].includes(
                          order.status
                        )
                          ? "emerald"
                          : "warning"
                      }
                      className="uppercase text-[10px]"
                    >
                      {order.status}
                    </Badge>
                  </div>
                  <p className="text-xs text-[#57534E]">
                    Placed {formatDate(order.created_at)} · {order.items.length}{" "}
                    item(s)
                    {order.tracking_number &&
                      ` · Waybill: ${order.tracking_number}`}
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  <span className="font-bold text-[#1C1917]">
                    {formatNaira(order.total_amount)}
                  </span>
                  <Button asChild variant="outline" size="sm">
                    <Link href={`/order/${order.id}`}>Track &amp; Invoice</Link>
                  </Button>
                </div>
              </div>
            ))
          )}
        </TabsContent>

        <TabsContent value="addresses">
          <form
            onSubmit={handleSaveAddress}
            className="rounded-xl border border-[#E7E0D6] bg-white p-6 max-w-2xl space-y-4"
          >
            <h2 className="font-serif text-xl font-semibold text-[#1C1917]">
              Saved Nigerian Delivery Address
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label>Full Name</Label>
                <Input
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label>Phone / WhatsApp</Label>
                <Input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label>State</Label>
                <select
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  className="flex h-10 w-full rounded-md border border-[#DFD6C9] bg-white px-3 text-sm"
                >
                  {NIGERIAN_STATES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1.5">
                <Label>LGA</Label>
                <Input value={lga} onChange={(e) => setLga(e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label>City</Label>
                <Input value={city} onChange={(e) => setCity(e.target.value)} />
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <Label>Street Address</Label>
                <Input
                  value={street}
                  onChange={(e) => setStreet(e.target.value)}
                />
              </div>
            </div>
            <Button type="submit" variant="primary" disabled={saving}>
              {saving ? "Saving..." : "Save Default Address"}
            </Button>
          </form>
        </TabsContent>

        <TabsContent value="wishlist">
          {wishlistProducts.length === 0 ? (
            <div className="rounded-xl border border-[#E7E0D6] bg-white p-10 text-center space-y-3">
              <p className="font-serif text-lg font-semibold">
                Your Wishlist is empty
              </p>
              <p className="text-sm text-[#57534E]">
                Tap the heart icon on any fabric page to curate your favourites.
              </p>
              <Button asChild variant="outline">
                <Link href="/shop">Browse Fabrics</Link>
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {wishlistProducts.map((p) => (
                <Link
                  key={p.id}
                  href={`/product/${p.slug}`}
                  className="flex gap-4 rounded-xl border border-[#E7E0D6] bg-white p-3 hover:border-[#B45309] transition-colors"
                >
                  <div className="relative h-24 w-20 rounded-lg overflow-hidden shrink-0">
                    <Image
                      src={p.images[0]?.url || "/images/fabrics/ankara-royal.svg"}
                      alt={p.title}
                      fill
                      className="object-cover"
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs text-[#B45309] font-medium">
                      {p.fabric_type}
                    </p>
                    <p className="font-serif font-semibold text-sm text-[#1C1917] line-clamp-2">
                      {p.title}
                    </p>
                    <p className="text-xs font-bold text-[#1C1917] mt-1">
                      From {formatNaira(p.variants[0]?.price_per_yard ?? 0)}/yd
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
