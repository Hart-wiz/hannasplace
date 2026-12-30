import type { Metadata } from "next";
import { Clock, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { ContactForm } from "@/components/storefront/contact-form";
import { Button } from "@/components/ui/button";
import { getStoreSettings } from "@/lib/data/settings";
import { buildWhatsAppUrl } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Contact Us & Lagos Showroom",
  description:
    "Reach Hanna's Place via WhatsApp, phone, email, or visit our Victoria Island, Lagos textile showroom.",
};

export default async function ContactPage() {
  const settings = await getStoreSettings();
  const waUrl = buildWhatsAppUrl(
    settings.whatsapp_number,
    "Hello Hanna's Place! I would like to speak with a fabric specialist."
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <div className="max-w-2xl space-y-2">
        <p className="text-xs uppercase tracking-[0.22em] text-[#B45309] font-semibold">
          Get In Touch
        </p>
        <h1 className="font-serif text-4xl font-bold text-[#1C1917]">
          Contact Hanna&apos;s Place
        </h1>
        <p className="text-sm text-[#57534E]">
          Need fabric pairing advice, live video inspection of a bridal lace, or
          urgent same-day Lagos dispatch? We are one message away.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-5 space-y-5">
          <div className="rounded-2xl border border-[#E7E0D6] bg-white p-6 space-y-4 text-sm">
            <div className="flex items-start gap-3">
              <MapPin className="h-5 w-5 text-[#B45309] shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-[#1C1917]">Flagship Showroom</p>
                <p className="text-[#57534E]">{settings.showroom_address}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Phone className="h-5 w-5 text-[#B45309] shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-[#1C1917]">Phone &amp; Concierge</p>
                <p className="text-[#57534E]">{settings.support_phone}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Mail className="h-5 w-5 text-[#B45309] shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-[#1C1917]">Email</p>
                <p className="text-[#57534E]">{settings.contact_email}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Clock className="h-5 w-5 text-[#B45309] shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-[#1C1917]">Studio Hours</p>
                <p className="text-[#57534E]">Monday – Saturday: 9:00 AM – 6:30 PM WAT</p>
              </div>
            </div>
            <Button asChild variant="emerald" className="w-full mt-2">
              <a href={waUrl} target="_blank" rel="noopener noreferrer">
                <MessageCircle className="h-4 w-4" />
                Chat Instantly on WhatsApp
              </a>
            </Button>
          </div>
        </div>

        <div className="lg:col-span-7">
          <ContactForm />
        </div>
      </div>
    </div>
  );
}
