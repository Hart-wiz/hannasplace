import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  Layers,
  ShieldCheck,
  Sparkles,
  Star,
  Truck,
} from "lucide-react";
import { NewsletterForm } from "@/components/storefront/newsletter-form";
import { ProductCard } from "@/components/storefront/product-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { OCCASIONS } from "@/lib/constants";
import { getAllProducts, getCategories } from "@/lib/data/catalog";

const TESTIMONIALS = [
  {
    name: "Mrs. Oluwakemi Adeola",
    location: "Victoria Island, Lagos",
    quote:
      "Hanna's Place supplied 45 bundles of burnished gold Aso-Oke for my daughter's engagement. Every single strip arrived colour-matched and heirloom quality.",
  },
  {
    name: "Chiamaka Nwosu",
    location: "Maitama, Abuja",
    quote:
      "Finally an online Nigerian fabric house where the weave zoom matches reality. My Intorica George wrapper arrived in 48 hours packaged like couture.",
  },
  {
    name: "Amina Danjuma",
    location: "GRA, Port Harcourt",
    quote:
      "Being able to buy 3 yards, 6 yards, or 12-yard wholesale bundles with transparent Naira pricing makes sourcing for my fashion atelier effortless.",
  },
];

export default async function HomePage() {
  const [categories, products] = await Promise.all([
    getCategories(),
    getAllProducts(),
  ]);

  const featured = products.filter((p) => p.is_featured).slice(0, 4);
  const trending = [...products]
    .sort((a, b) => b.sales_count - a.sales_count)
    .slice(0, 4);

  return (
    <div className="space-y-20 pb-20">
      {/* 1. Editorial Hero Banner */}
      <section className="relative overflow-hidden bg-[#1C1917] text-[#FAF8F5]">
        <div className="absolute inset-0 bg-textile-weave opacity-30 pointer-events-none" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center relative">
          <div className="lg:col-span-7 space-y-6">
            <Badge variant="primary" className="px-3.5 py-1 text-xs">
              <Sparkles className="h-3.5 w-3.5 mr-1.5" />
              2026 Heritage &amp; Owambe Collection
            </Badge>

            <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-bold leading-[1.08] text-[#FAF8F5]">
              Woven Heritage,{" "}
              <span className="text-[#F5D08A] italic font-normal">
                Tailored for Majesty.
              </span>
            </h1>

            <p className="text-base sm:text-lg text-[#D6CFC5] max-w-xl leading-relaxed">
              Discover authentic Dutch Wax Ankara, hand-loomed Iseyin Aso-Oke,
              royal Intorica George, French Bridal Lace, and artisan Abeokuta
              Adire — cut precisely by the yard, half-piece, full 6-yard wrapper,
              or wholesale bundle.
            </p>

            <div className="flex flex-wrap gap-3 pt-2">
              <Button asChild variant="primary" size="lg">
                <Link href="/shop">
                  Shop All Fabrics
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button
                asChild
                variant="outline"
                size="lg"
                className="bg-transparent border-[#57534E] text-[#FAF8F5] hover:bg-[#2E2925] hover:text-white"
              >
                <Link href="/wholesale">Aso-Ebi &amp; Wholesale Pricing</Link>
              </Button>
            </div>

            <div className="grid grid-cols-3 gap-6 pt-6 border-t border-[#2E2925] max-w-md text-xs">
              <div>
                <p className="font-serif text-2xl font-bold text-[#F5D08A]">
                  100%
                </p>
                <p className="text-[#A8A29E] mt-0.5">Authentic Textiles</p>
              </div>
              <div>
                <p className="font-serif text-2xl font-bold text-[#F5D08A]">
                  36+FCT
                </p>
                <p className="text-[#A8A29E] mt-0.5">States Delivered</p>
              </div>
              <div>
                <p className="font-serif text-2xl font-bold text-[#F5D08A]">
                  1–12yd
                </p>
                <p className="text-[#A8A29E] mt-0.5">Flexible Cuts</p>
              </div>
            </div>
          </div>

          {/* Editorial Fabric Collage */}
          <div className="lg:col-span-5 grid grid-cols-2 gap-4">
            <Link
              href="/product/royal-terracotta-super-wax-ankara"
              className="relative aspect-[3/4] rounded-2xl overflow-hidden border border-[#44403C] group"
            >
              <Image
                src="/images/fabrics/ankara-royal.svg"
                alt="Royal Terracotta Super Wax Ankara"
                fill
                priority
                className="object-cover transition-transform duration-700 group-hover:scale-110"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-4">
                <p className="text-[11px] uppercase tracking-wider text-[#F5D08A]">
                  Super Wax
                </p>
                <p className="font-serif text-sm font-semibold">
                  Royal Terracotta Ankara
                </p>
              </div>
            </Link>

            <div className="space-y-4 pt-6">
              <Link
                href="/product/isehin-gold-metallic-aso-oke"
                className="relative block aspect-square rounded-2xl overflow-hidden border border-[#44403C] group"
              >
                <Image
                  src="/images/fabrics/aso-oke-gold.svg"
                  alt="Iseyin Gold Metallic Aso-Oke"
                  fill
                  className="object-cover transition-transform duration-700 group-hover:scale-110"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-3">
                  <p className="font-serif text-xs font-semibold">
                    Iseyin Gold Aso-Oke
                  </p>
                </div>
              </Link>
              <Link
                href="/product/imperial-indigo-intorica-george"
                className="relative block aspect-[4/3] rounded-2xl overflow-hidden border border-[#44403C] group"
              >
                <Image
                  src="/images/fabrics/george-indigo.svg"
                  alt="Imperial Indigo George"
                  fill
                  className="object-cover transition-transform duration-700 group-hover:scale-110"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-3">
                  <p className="font-serif text-xs font-semibold">
                    Intorica George Wrapper
                  </p>
                </div>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Trust Bar */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-10 relative z-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 rounded-2xl border border-[#E7E0D6] bg-white p-6 shadow-md">
          {[
            {
              icon: Truck,
              title: "Fast Nationwide Delivery",
              desc: "1–2 days in Lagos; 2–5 days across Nigeria",
            },
            {
              icon: Award,
              title: "100% Authentic Fabrics",
              desc: "Verified Dutch Wax, Iseyin looms & Swiss voiles",
            },
            {
              icon: ShieldCheck,
              title: "Secure Paystack Checkout",
              desc: "Cards, Bank Transfer & USSD verified instantly",
            },
            {
              icon: Layers,
              title: "Wholesale & Aso-Ebi Tiers",
              desc: "Automatic bundle savings for tailors & events",
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="flex items-start gap-3.5">
                <div className="h-10 w-10 rounded-lg bg-[#FAF8F5] border border-[#E7E0D6] flex items-center justify-center text-[#B45309] shrink-0">
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-[#1C1917]">
                    {item.title}
                  </p>
                  <p className="text-xs text-[#57534E] mt-0.5">{item.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. Category Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.22em] text-[#B45309] font-semibold">
              Explore By Weave
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#1C1917] mt-1">
              Curated Fabric Categories
            </h2>
          </div>
          <Link
            href="/shop"
            className="text-sm font-semibold text-[#B45309] hover:underline inline-flex items-center gap-1"
          >
            Browse All Categories <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/shop?category=${cat.slug}`}
              className="group relative aspect-[4/3] rounded-2xl overflow-hidden border border-[#E7E0D6] bg-[#1C1917]"
            >
              <Image
                src={cat.image_url || "/images/fabrics/ankara-royal.svg"}
                alt={cat.name}
                fill
                sizes="(max-width: 640px) 50vw, 25vw"
                className="object-cover opacity-90 transition-transform duration-700 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#1C1917]/90 via-[#1C1917]/30 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-4 text-[#FAF8F5]">
                <h3 className="font-serif text-lg font-semibold leading-tight">
                  {cat.name}
                </h3>
                <p className="text-[11px] text-[#E7E0D6]/85 mt-1 line-clamp-1">
                  {cat.description}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 4. Trending Now */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.22em] text-[#B45309] font-semibold">
              Most Coveted Wrappers
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#1C1917] mt-1">
              Trending Now
            </h2>
          </div>
          <Link
            href="/shop"
            className="text-sm font-semibold text-[#B45309] hover:underline inline-flex items-center gap-1"
          >
            View Full Catalog <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {trending.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* 5. Shop by Occasion */}
      <section className="bg-[#F3EDE4]/70 border-y border-[#E7E0D6] py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="text-center max-w-2xl mx-auto">
            <p className="text-xs uppercase tracking-[0.22em] text-[#B45309] font-semibold">
              Dressed for Every Milestone
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#1C1917] mt-1">
              Shop by Occasion
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {OCCASIONS.map((occ) => (
              <Link
                key={occ.slug}
                href={`/shop?occasion=${encodeURIComponent(occ.tag)}`}
                className="group rounded-2xl border border-[#E7E0D6] bg-white p-6 flex flex-col justify-between space-y-5 hover:border-[#B45309] hover:shadow-md transition-all"
              >
                <div className="space-y-3">
                  <span
                    className="inline-block h-2 w-12 rounded-full"
                    style={{ backgroundColor: occ.accent }}
                  />
                  <h3 className="font-serif text-xl font-bold text-[#1C1917] group-hover:text-[#B45309] transition-colors">
                    {occ.title}
                  </h3>
                  <p className="text-sm text-[#57534E] leading-relaxed">
                    {occ.subtitle}
                  </p>
                </div>
                <span className="text-xs font-semibold uppercase tracking-wider text-[#1E3A5F] inline-flex items-center gap-1">
                  Explore Fabrics <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 6. New Arrivals */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.22em] text-[#0F766E] font-semibold">
              Fresh Off The Loom
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#1C1917] mt-1">
              Featured New Arrivals
            </h2>
          </div>
          <Button asChild variant="outline">
            <Link href="/shop">Explore All Arrivals</Link>
          </Button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {featured.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* 7. Customer Testimonials & Newsletter */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="text-center max-w-2xl mx-auto">
          <p className="text-xs uppercase tracking-[0.22em] text-[#B45309] font-semibold">
            Trusted Across Nigeria &amp; Beyond
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#1C1917] mt-1">
            Words From Our Clients
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {TESTIMONIALS.map((t) => (
            <div
              key={t.name}
              className="rounded-2xl border border-[#E7E0D6] bg-white p-6 space-y-4"
            >
              <div className="flex gap-1">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className="h-4 w-4 fill-[#B45309] text-[#B45309]"
                  />
                ))}
              </div>
              <p className="text-sm text-[#1C1917] leading-relaxed italic">
                &ldquo;{t.quote}&rdquo;
              </p>
              <div className="pt-2 border-t border-[#F3EDE4]">
                <p className="font-serif font-semibold text-sm text-[#1C1917]">
                  {t.name}
                </p>
                <p className="text-xs text-[#57534E]">{t.location}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Editorial Newsletter CTA */}
        <div className="rounded-2xl bg-[#1E3A5F] text-[#FAF8F5] p-8 sm:p-12 flex flex-col lg:flex-row items-center justify-between gap-8">
          <div className="space-y-2 max-w-xl">
            <p className="text-xs uppercase tracking-[0.22em] text-[#F5D08A] font-semibold">
              First Dibs on Limited Bolts
            </p>
            <h3 className="font-serif text-2xl sm:text-3xl font-bold">
              Never Miss a Rare Wax Print or Bridal Lace Drop
            </h3>
            <p className="text-sm text-[#CBD8EA]">
              Subscribe for early access to small-batch Abeokuta Adire, festive
              George releases, and Aso-Ebi group discounts.
            </p>
          </div>
          <div className="w-full lg:w-96">
            <NewsletterForm dark />
          </div>
        </div>
      </section>
    </div>
  );
}
