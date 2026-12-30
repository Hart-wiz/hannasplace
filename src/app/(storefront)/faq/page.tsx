import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Frequently Asked Questions & Yardage Guide",
  description:
    "Learn how many yards to buy for Iro & Buba, Agbada, gowns, or Aso-Ebi, plus answers on authenticity, Paystack checkout, and delivery.",
};

const FAQS = [
  {
    q: "How many yards are in a Half Piece, Full Piece, and Bundle?",
    a: "A Half Piece is 3 yards (ideal for a blouse, shirt, or knee-length skirt). A Full Piece is the classic 6-yard African wrapper (standard for an Iro & Buba, floor-length gown, or senator kaftan + trousers). A Bundle is 12 yards (two full pieces) with automatic wholesale savings.",
  },
  {
    q: "Will multiple yards arrive as one continuous uncut piece?",
    a: "Yes! Whenever you select multiple yards or pieces of the same fabric, we cut continuously up to the standard bolt length (typically 6 or 12 yards) unless you note separate cuts at checkout.",
  },
  {
    q: "Are your Ankara, George, and Swiss Laces 100% authentic?",
    a: "Absolutely. Every textile at Hanna's Place is sourced directly from verified heritage mills and local artisan guilds in Iseyin and Abeokuta. We never sell counterfeit prints.",
  },
  {
    q: "How fast is delivery across Nigeria?",
    a: "Orders placed before 2:00 PM WAT ship the same business day. Lagos Metro deliveries arrive within 1–2 business days, South-West in 2–3 days, and Abuja, Port Harcourt, Kano, Enugu & all other states within 2–5 business days.",
  },
  {
    q: "Can I pay with Nigerian bank transfer, debit card, or USSD?",
    a: "Yes — our checkout is powered by Paystack, supporting Visa, Mastercard, Verve, instant Bank Transfer, USSD, and Apple Pay with server-side verification.",
  },
  {
    q: "Do you offer Aso-Ebi bulk discounts?",
    a: "Yes! Orders of 18 yards or more automatically unlock wholesale discounts in your cart, and larger wedding/reseller orders qualify for bespoke tiered pricing via our Wholesale Desk.",
  },
];

export default function FaqPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-10">
      <div className="space-y-2">
        <p className="text-xs uppercase tracking-[0.22em] text-[#B45309] font-semibold">
          Yardage Guide &amp; Help
        </p>
        <h1 className="font-serif text-4xl font-bold text-[#1C1917]">
          Frequently Asked Questions
        </h1>
      </div>

      <div className="space-y-4">
        {FAQS.map((item) => (
          <div
            key={item.q}
            className="rounded-xl border border-[#E7E0D6] bg-white p-6 space-y-2"
          >
            <h2 className="font-serif text-lg font-semibold text-[#1C1917]">
              {item.q}
            </h2>
            <p className="text-sm text-[#57534E] leading-relaxed">{item.a}</p>
          </div>
        ))}
      </div>

      <div className="rounded-xl bg-[#F3EDE4] p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <p className="font-serif text-lg font-semibold text-[#1C1917]">
            Still have a fabric question?
          </p>
          <p className="text-xs text-[#57534E]">
            Our textile stylists are happy to help you pick the right yardage.
          </p>
        </div>
        <Button asChild variant="primary">
          <Link href="/contact">Contact Concierge</Link>
        </Button>
      </div>
    </div>
  );
}
