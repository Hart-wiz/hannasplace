import type { Metadata } from "next";
import { getStoreSettings } from "@/lib/data/settings";
import { formatNaira } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Shipping & Returns Policy",
  description:
    "Nationwide Nigerian delivery timelines, Lagos showroom pickup, and fabric return guidelines at Hanna's Place.",
};

export default async function ShippingReturnsPage() {
  const settings = await getStoreSettings();

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-10">
      <div className="space-y-2">
        <p className="text-xs uppercase tracking-[0.22em] text-[#B45309] font-semibold">
          Delivery &amp; Returns
        </p>
        <h1 className="font-serif text-4xl font-bold text-[#1C1917]">
          Shipping &amp; Returns Policy
        </h1>
        <p className="text-sm text-[#57534E]">
          Orders over{" "}
          <strong>{formatNaira(settings.free_shipping_threshold)}</strong> enjoy
          complimentary insured delivery anywhere in Nigeria.
        </p>
      </div>

      <section className="rounded-2xl border border-[#E7E0D6] bg-white p-6 space-y-4">
        <h2 className="font-serif text-2xl font-bold text-[#1C1917]">
          Nigerian Delivery Zones &amp; Rates
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[#E7E0D6] text-left text-xs uppercase text-[#57534E]">
                <th className="py-3">Zone</th>
                <th className="py-3">States Covered</th>
                <th className="py-3">Estimated ETA</th>
                <th className="py-3 text-right">Standard Fee</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F3EDE4]">
              {settings.shipping_zones.map((z) => (
                <tr key={z.zone}>
                  <td className="py-3 font-semibold text-[#1C1917]">{z.zone}</td>
                  <td className="py-3 text-xs text-[#57534E]">
                    {z.states.join(", ")}
                  </td>
                  <td className="py-3 text-[#57534E]">{z.eta}</td>
                  <td className="py-3 text-right font-semibold text-[#B45309]">
                    {formatNaira(z.fee)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="rounded-2xl border border-[#E7E0D6] bg-white p-6 space-y-3 text-sm text-[#57534E] leading-relaxed">
        <h2 className="font-serif text-2xl font-bold text-[#1C1917]">
          Returns &amp; Exchanges on Cut Fabrics
        </h2>
        <p>
          Because textile orders are hand-cut specifically to your selected
          yardage, uncut Full Pieces (6 yards) and Bundles (12 yards) in
          original unwashed, unaltered condition may be exchanged or returned
          within <strong>7 days</strong> of delivery.
        </p>
        <p>
          Custom shorter cuts (1–5 yards) are final sale unless an item arrives
          with a manufacturing flaw or incorrect colourway — in which case we
          cover 100% of return courier costs and send an immediate replacement.
        </p>
      </section>
    </div>
  );
}
