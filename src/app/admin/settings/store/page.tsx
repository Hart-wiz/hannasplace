import { StoreSettingsForm } from "@/components/admin/store-settings-form";
import { getStoreSettings } from "@/lib/data/settings";

export default async function AdminStoreSettingsPage() {
  const settings = await getStoreSettings();

  return (
    <div className="space-y-6 max-w-5xl">
      <div>
        <p className="text-xs uppercase tracking-[0.2em] text-[#B45309] font-semibold">
          Storefront Configuration
        </p>
        <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#1C1917]">
          Store Settings &amp; Shipping Zones
        </h1>
      </div>
      <StoreSettingsForm initialSettings={settings} />
    </div>
  );
}
