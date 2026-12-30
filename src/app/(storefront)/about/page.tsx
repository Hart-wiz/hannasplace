import type { Metadata } from "next";
import Link from "next/link";
import { Award, HeartHandshake, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "About Hanna's Place",
  description:
    "Our heritage, direct artisan partnerships in Iseyin & Abeokuta, and commitment to authentic luxury African fabrics.",
};

export default function AboutPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-14">
      <section className="space-y-5">
        <p className="text-xs uppercase tracking-[0.22em] text-[#B45309] font-semibold">
          Our Heritage
        </p>
        <h1 className="font-serif text-4xl sm:text-5xl font-bold text-[#1C1917] leading-tight">
          Celebrating the Craftsmanship of African Textiles — One Yard at a Time.
        </h1>
        <p className="text-base text-[#57534E] leading-relaxed">
          Founded in Lagos, <strong>Hanna&apos;s Place</strong> was created to
          bridge the gap between traditional West African textile markets and
          modern luxury retail. For decades, buying authentic wrappers online
          meant guessing fabric weight, questioning authenticity, or struggling
          to purchase exact yardages. We built Hanna&apos;s Place to change that
          forever.
        </p>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          {
            icon: Award,
            title: "Verified Provenance",
            body: "Every bolt of Dutch Wax, Swiss Voile, Intorica George, and French Bridal Lace is inspected by our textile curators for weave density and colourfastness.",
          },
          {
            icon: HeartHandshake,
            title: "Artisan Guild Partnerships",
            body: "We partner directly with hand-loom weavers in Iseyin, Oyo State and Adire Eleko women's collectives in Abeokuta, paying fair atelier rates.",
          },
          {
            icon: Sparkles,
            title: "Precision Cutting & Care",
            body: "Whether you order 1 yard for an accent or 120 yards for a royal Owambe, every piece is hand-measured, steamed, and sealed in protective tissue.",
          },
        ].map((pillar) => {
          const Icon = pillar.icon;
          return (
            <div
              key={pillar.title}
              className="rounded-2xl border border-[#E7E0D6] bg-white p-6 space-y-3"
            >
              <div className="h-10 w-10 rounded-lg bg-[#FAF8F5] border border-[#E7E0D6] flex items-center justify-center text-[#B45309]">
                <Icon className="h-5 w-5" />
              </div>
              <h2 className="font-serif text-xl font-bold text-[#1C1917]">
                {pillar.title}
              </h2>
              <p className="text-sm text-[#57534E] leading-relaxed">
                {pillar.body}
              </p>
            </div>
          );
        })}
      </section>

      <section className="rounded-2xl bg-[#1C1917] text-[#FAF8F5] p-8 sm:p-10 flex flex-col sm:flex-row items-center justify-between gap-6">
        <div className="space-y-2">
          <h2 className="font-serif text-2xl font-bold">
            Experience the Hanna&apos;s Place Standard
          </h2>
          <p className="text-sm text-[#D6CFC5]">
            Explore our latest Ankara, Aso-Oke, George, and Bridal Lace
            collections today.
          </p>
        </div>
        <Button asChild variant="primary" size="lg">
          <Link href="/shop">Explore Fabrics</Link>
        </Button>
      </section>
    </div>
  );
}
