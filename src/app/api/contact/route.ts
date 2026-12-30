import { NextResponse } from "next/server";
import { sendAdminInquiryEmail } from "@/lib/email";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { contactFormSchema } from "@/lib/validations";

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`contact:${ip}`, 6, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many messages sent. Please wait a minute." },
      { status: 429 }
    );
  }

  const parsed = contactFormSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please complete all required fields.", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const d = parsed.data;
  await sendAdminInquiryEmail(
    `Contact Message: ${d.subject}`,
    `<h2>New Contact Message</h2>
     <p><strong>From:</strong> ${d.name} (${d.email}${d.phone ? ` · ${d.phone}` : ""})</p>
     <p><strong>Subject:</strong> ${d.subject}</p>
     <p>${d.message}</p>`
  );

  return NextResponse.json({
    ok: true,
    message: "Message received! Our customer care team will reply shortly.",
  });
}
