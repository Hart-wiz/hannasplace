"use client";

import { useState } from "react";
import { Save } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Label } from "@/components/ui/input";
import type { ShippingZone } from "@/lib/constants";
import type { StoreSettings } from "@/lib/supabase/types";

export function StoreSettingsForm({
  initialSettings,
}: {
  initialSettings: StoreSettings;
}) {
  const [storeName, setStoreName] = useState(initialSettings.store_name);
  const [tagline, setTagline] = useState(initialSettings.tagline);
  const [contactEmail, setContactEmail] = useState(
    initialSettings.contact_email
  );
  const [supportPhone, setSupportPhone] = useState(
    initialSettings.support_phone
  );
  const [whatsappNumber, setWhatsappNumber] = useState(
    initialSettings.whatsapp_number
  );
  const [showroomAddress, setShowroomAddress] = useState(
    initialSettings.showroom_address
  );
  const [freeThreshold, setFreeThreshold] = useState(
    String(initialSettings.free_shipping_threshold)
  );
  const [zones, setZones] = useState<ShippingZone[]>(
    initialSettings.shipping_zones
  );
  const [instagram, setInstagram] = useState(
    initialSettings.social_links.instagram || ""
  );
  const [facebook, setFacebook] = useState(
    initialSettings.social_links.facebook || ""
  );
  const [pinterest, setPinterest] = useState(
    initialSettings.social_links.pinterest || ""
  );
  const [tiktok, setTiktok] = useState(
    initialSettings.social_links.tiktok || ""
  );
  const [saving, setSaving] = useState(false);

  function updateZone(idx: number, patch: Partial<ShippingZone>) {
    setZones((prev) =>
      prev.map((z, i) => (i === idx ? { ...z, ...patch } : z))
    );
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/admin/store-settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          store_name: storeName,
          tagline,
          contact_email: contactEmail,
          support_phone: supportPhone,
          whatsapp_number: whatsappNumber,
          showroom_address: showroomAddress,
          free_shipping_threshold: Number(freeThreshold) || 0,
          shipping_zones: zones,
          social_links: { instagram, facebook, pinterest, tiktok },
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        toast.error(data.error || "Unable to save settings.");
        return;
      }
      toast.success("Store settings updated and cache revalidated!");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <Card>
        <CardHeader className="p-4 sm:p-6">
          <CardTitle className="text-lg sm:text-xl">
            Brand Identity &amp; Contact
          </CardTitle>
        </CardHeader>
        <CardContent className="p-4 pt-0 sm:p-6 sm:pt-0 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label>Store Name</Label>
            <Input
              required
              value={storeName}
              onChange={(e) => setStoreName(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label>Tagline</Label>
            <Input
              required
              value={tagline}
              onChange={(e) => setTagline(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label>Contact Email</Label>
            <Input
              type="email"
              required
              value={contactEmail}
              onChange={(e) => setContactEmail(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label>Support Phone</Label>
            <Input
              required
              value={supportPhone}
              onChange={(e) => setSupportPhone(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label>WhatsApp Number (international digits, e.g. 23480...)</Label>
            <Input
              required
              value={whatsappNumber}
              onChange={(e) => setWhatsappNumber(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label>Free Shipping Threshold (₦)</Label>
            <Input
              type="number"
              min={0}
              value={freeThreshold}
              onChange={(e) => setFreeThreshold(e.target.value)}
            />
          </div>
          <div className="space-y-1.5 sm:col-span-2">
            <Label>Showroom Pickup Address</Label>
            <Input
              required
              value={showroomAddress}
              onChange={(e) => setShowroomAddress(e.target.value)}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="p-4 sm:p-6">
          <CardTitle className="text-lg sm:text-xl">
            Nigerian Shipping Zones &amp; Rates (₦)
          </CardTitle>
        </CardHeader>
        <CardContent className="p-4 pt-0 sm:p-6 sm:pt-0 space-y-3">
          {zones.map((z, idx) => (
            <div
              key={z.zone}
              className="grid grid-cols-2 sm:grid-cols-12 gap-3 rounded-lg border border-[#E7E0D6] p-3.5 items-center"
            >
              <div className="col-span-2 sm:col-span-5">
                <p className="font-semibold text-sm text-[#1C1917]">{z.zone}</p>
                <p className="text-[11px] text-[#57534E] line-clamp-2 sm:truncate">
                  {z.states.join(", ")}
                </p>
              </div>
              <div className="col-span-1 sm:col-span-3 space-y-1">
                <Label className="text-[11px]">Fee (₦)</Label>
                <Input
                  type="number"
                  value={z.fee}
                  onChange={(e) =>
                    updateZone(idx, { fee: Number(e.target.value) })
                  }
                />
              </div>
              <div className="col-span-1 sm:col-span-4 space-y-1">
                <Label className="text-[11px]">Estimated ETA</Label>
                <Input
                  value={z.eta}
                  onChange={(e) => updateZone(idx, { eta: e.target.value })}
                />
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="p-4 sm:p-6">
          <CardTitle className="text-lg sm:text-xl">Social Media Links</CardTitle>
        </CardHeader>
        <CardContent className="p-4 pt-0 sm:p-6 sm:pt-0 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label>Instagram URL</Label>
            <Input
              value={instagram}
              onChange={(e) => setInstagram(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label>Facebook URL</Label>
            <Input
              value={facebook}
              onChange={(e) => setFacebook(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label>Pinterest URL</Label>
            <Input
              value={pinterest}
              onChange={(e) => setPinterest(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label>TikTok URL</Label>
            <Input value={tiktok} onChange={(e) => setTiktok(e.target.value)} />
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button
          type="submit"
          variant="primary"
          size="lg"
          className="w-full sm:w-auto"
          disabled={saving}
        >
          <Save className="h-4 w-4" />
          {saving ? "Saving Settings..." : "Save Store Settings"}
        </Button>
      </div>
    </form>
  );
}
