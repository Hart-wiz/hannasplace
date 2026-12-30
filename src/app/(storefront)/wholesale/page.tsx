import type { Metadata } from "next";
import { CheckCircle2, Layers, Sparkles, Truck } from "lucide-react";
import { WholesaleForm } from "@/components/storefront/wholesale-form";

export const metadata: Metadata = {
  title: "Wholesale & Aso-Ebi Bulk Inquiries",
  description:
    "Direct wholesale pricing and custom Aso-Ebi sourcing for fashion designers, tailors, wedding planners, and resellers across Nigeria.",
};

export default function WholesalePage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      <div className="max-w-3xl space-y-3">
        <p className="text-xs uppercase tracking-[0.22em] text-[#B45309] font-semibold">
          Hanna&apos;s Place Trade &amp; Aso-Ebi Desk
        </p>
        <h1 className="font-serif text-4xl sm:text-5xl font-bold text-[#1C1917]">
          Wholesale Fabrics &amp; Bespoke Aso-Ebi Coordination
        </h1>
        <p className="text-base text-[#57534E] leading-relaxed">
          Whether you are styling 200 wedding guests, sourcing Dutch Wax bales
          for your boutique, or commissioning custom-loomed Iseyin Aso-Oke, our
          trade desk guarantees colour-batch consistency and tiered wholesale
          margins.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-5 space-y-6">
          <div className="rounded-2xl border border-[#E7E0D6] bg-white p-6 space-y-4">
            <h2 className="font-serif text-xl font-bold text-[#1C1917]">
              Wholesale Discount Tiers
            </h2>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between p-3 rounded-lg bg-[#FAF8F5]">
                <span className="font-medium">18 – 48 Yards (3–8 Pieces)</span>
                <span className="font-bold text-[#0F766E]">Up to 10% OFF</span>
              </div>
              <div className="flex justify-between p-3 rounded-lg bg-[#FAF8F5]">
                <span className="font-medium">54 – 120 Yards (9–20 Pieces)</span>
                <span className="font-bold text-[#0F766E]">12% – 18% OFF</span>
              </div>
              <div className="flex justify-between p-3 rounded-lg bg-[#FAF8F5]">
                <span className="font-medium">120+ Yards / Custom Looms</span>
                <span className="font-bold text-[#B45309]">Bespoke Quote</span>
              </div>
            </div>
          </div>

          <div className="rounded-2xl bg-[#1C1917] text-[#FAF8F5] p-6 space-y-4">
            <h3 className="font-serif text-xl font-semibold text-[#F5D08A]">
              Why Event Planners &amp; Tailors Choose Us
            </h3>
            <ul className="space-y-3 text-sm text-[#D6CFC5]">
              {[
                { icon: Layers, text: "Guaranteed same dye-lot consistency across every bundle" },
                { icon: Sparkles, text: "Physical swatch courier delivery within Lagos & Abuja" },
                { icon: CheckCircle2, text: "Optional individual guest gift-bagging & labelling" },
                { icon: Truck, text: "Insured waybill dispatch to all 36 states & diaspora DHL" },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <li key={item.text} className="flex items-start gap-2.5">
                    <Icon className="h-4 w-4 text-[#C26D2E] shrink-0 mt-0.5" />
                    <span>{item.text}</span>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>

        <div className="lg:col-span-7">
          <WholesaleForm />
        </div>
      </div>
    </div>
  );
}
