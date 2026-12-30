import { NextResponse } from "next/server";
import { sendAdminInquiryEmail } from "@/lib/email";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { wholesaleInquirySchema } from "@/lib/validations";

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`wholesale:${ip}`, 8, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many submissions. Please try again shortly." },
      { status: 429 }
    );
  }

  const parsed = wholesaleInquirySchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please check your inquiry fields", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const d = parsed.data;
  const admin = createAdminSupabaseClient();
  if (admin) {
    await admin.from("wholesale_inquiries").insert({
      full_name: d.fullName,
      business_name: d.businessName || null,
      email: d.email,
      phone: d.phone,
      state: d.state,
      fabric_interest: d.fabricInterest,
      estimated_yards: d.estimatedYards,
      event_date: d.eventDate || null,
      notes: d.notes || null,
    });
  }

  await sendAdminInquiryEmail(
    `New Wholesale / Aso-Ebi Inquiry from ${d.fullName} (${d.estimatedYards} yds)`,
    `<h2>Wholesale Inquiry</h2>
     <p><strong>Name:</strong> ${d.fullName} (${d.businessName || "Individual / Event"})</p>
     <p><strong>Email:</strong> ${d.email} | <strong>Phone:</strong> ${d.phone}</p>
     <p><strong>State:</strong> ${d.state} | <strong>Est. Yards:</strong> ${d.estimatedYards}</p>
     <p><strong>Fabrics:</strong> ${d.fabricInterest}</p>
     <p><strong>Event Date:</strong> ${d.eventDate || "Flexible"}</p>
     <p><strong>Notes:</strong> ${d.notes || "—"}</p>`
  );

  return NextResponse.json({
    ok: true,
    message:
      "Thank you! Our wholesale concierge will send you tiered pricing and swatch options within 4 business hours.",
  });
}
