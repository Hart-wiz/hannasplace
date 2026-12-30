"use client";

import { usePathname } from "next/navigation";
import { MessageCircle } from "lucide-react";
import { buildWhatsAppUrl } from "@/lib/utils";

interface WhatsAppFloatProps {
  whatsappNumber: string;
}

export function WhatsAppFloat({ whatsappNumber }: WhatsAppFloatProps) {
  const pathname = usePathname();
  const message = `Hello Hanna's Place! I'm browsing ${pathname === "/" ? "your fabric store" : pathname} and would love assistance with fabric selection or yardage.`;
  const href = buildWhatsAppUrl(whatsappNumber, message);

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with Hanna's Place on WhatsApp"
      className="fixed bottom-5 right-5 z-30 inline-flex items-center gap-2 rounded-full bg-[#0F766E] px-4 py-3 text-xs font-semibold text-white shadow-lg hover:bg-[#0D625C] hover:scale-105 transition-all no-print"
    >
      <MessageCircle className="h-4 w-4" />
      <span className="hidden sm:inline">Chat Fabric Concierge</span>
    </a>
  );
}
