import { CartDrawer } from "@/components/storefront/cart-drawer";
import { StorefrontFooter } from "@/components/storefront/footer";
import { StorefrontHeader } from "@/components/storefront/header";
import { WhatsAppFloat } from "@/components/storefront/whatsapp-float";
import { getStoreSettings } from "@/lib/data/settings";
import { getCurrentUserAndProfile } from "@/lib/supabase/server";

export default async function StorefrontLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [settings, { user, profile }] = await Promise.all([
    getStoreSettings(),
    getCurrentUserAndProfile(),
  ]);

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F5]">
      <StorefrontHeader
        isAdmin={profile?.role === "admin"}
        isSignedIn={Boolean(user)}
      />
      <main className="flex-1">{children}</main>
      <StorefrontFooter settings={settings} />
      <CartDrawer freeShippingThreshold={settings.free_shipping_threshold} />
      <WhatsAppFloat whatsappNumber={settings.whatsapp_number} />
    </div>
  );
}
