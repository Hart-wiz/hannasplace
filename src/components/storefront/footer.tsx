import Link from "next/link";
import { MapPin, Mail, Phone } from "lucide-react";
import type { StoreSettings } from "@/lib/supabase/types";
import { NewsletterForm } from "./newsletter-form";

interface StorefrontFooterProps {
  settings: StoreSettings;
}

export function StorefrontFooter({ settings }: StorefrontFooterProps) {
  return (
    <footer className="bg-[#1C1917] text-[#E7E0D6] border-t border-[#2E2925] no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
        {/* Brand column */}
        <div className="space-y-4">
          <div>
            <p className="font-serif text-2xl font-bold text-[#FAF8F5]">
              {settings.store_name}
            </p>
            <p className="text-[11px] uppercase tracking-[0.22em] text-[#C26D2E] mt-1">
              Luxury African Textiles &amp; Wrappers
            </p>
          </div>
          <p className="text-sm text-[#A8A29E] leading-relaxed">
            Curating authentic Dutch Wax Ankara, hand-loomed Iseyin Aso-Oke,
            Intorica George, Swiss Voile, French Bridal Lace, and artisan
            Abeokuta Adire for discerning wearers and designers across Nigeria
            and the diaspora.
          </p>
          <div className="space-y-2 text-xs text-[#D6CFC5]">
            <p className="flex items-start gap-2">
              <MapPin className="h-4 w-4 text-[#C26D2E] shrink-0 mt-0.5" />
              <span>{settings.showroom_address}</span>
            </p>
            <p className="flex items-center gap-2">
              <Phone className="h-4 w-4 text-[#C26D2E] shrink-0" />
              <span>{settings.support_phone}</span>
            </p>
            <p className="flex items-center gap-2">
              <Mail className="h-4 w-4 text-[#C26D2E] shrink-0" />
              <span>{settings.contact_email}</span>
            </p>
          </div>
        </div>

        {/* Collections */}
        <div>
          <h4 className="font-serif text-base font-semibold text-[#FAF8F5] mb-4">
            Fabric Collections
          </h4>
          <ul className="space-y-2.5 text-sm text-[#A8A29E]">
            {[
              { href: "/shop?category=ankara", label: "Ankara & Wax Prints" },
              { href: "/shop?category=aso-oke", label: "Hand-Loomed Aso-Oke" },
              { href: "/shop?category=george", label: "Intorica George Wrappers" },
              { href: "/shop?category=lace", label: "French & Swiss Lace" },
              { href: "/shop?category=adire", label: "Abeokuta Artisan Adire" },
              { href: "/shop?category=bridal-fabrics", label: "Bridal Couture Fabrics" },
            ].map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="hover:text-[#F5D08A] transition-colors"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Customer Care */}
        <div>
          <h4 className="font-serif text-base font-semibold text-[#FAF8F5] mb-4">
            Atelier &amp; Care
          </h4>
          <ul className="space-y-2.5 text-sm text-[#A8A29E]">
            {[
              { href: "/wholesale", label: "Wholesale & Aso-Ebi Bulk" },
              { href: "/shipping-returns", label: "Shipping & Returns Policy" },
              { href: "/faq", label: "Yardage Guide & FAQ" },
              { href: "/about", label: "About Hanna's Place" },
              { href: "/contact", label: "Contact & Showroom Visits" },
              { href: "/account", label: "Track Orders & Wishlist" },
            ].map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="hover:text-[#F5D08A] transition-colors"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Newsletter */}
        <div className="space-y-4">
          <h4 className="font-serif text-base font-semibold text-[#FAF8F5]">
            Private Fabric Drops
          </h4>
          <p className="text-sm text-[#A8A29E]">
            Join our atelier list for early access to limited Dutch Wax releases,
            bridal laces, and seasonal Aso-Ebi offers.
          </p>
          <NewsletterForm dark />
        </div>
      </div>

      <div className="border-t border-[#2E2925] py-6 px-4 text-center text-xs text-[#78716C]">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <p>
            © {new Date().getFullYear()} {settings.store_name}. All rights reserved.
          </p>
          <p>Secured by Paystack · Authentic Fabrics Guaranteed</p>
        </div>
      </div>
    </footer>
  );
}
