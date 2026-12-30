import { NextResponse } from "next/server";
import { z } from "zod";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";

const schema = z.object({
  email: z.string().email("Please enter a valid email address"),
});

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`newsletter:${ip}`, 8, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Too many requests." }, { status: 429 });
  }

  const parsed = schema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please enter a valid email address." },
      { status: 400 }
    );
  }

  const admin = createAdminSupabaseClient();
  if (admin) {
    await admin
      .from("newsletter_subscribers")
      .upsert({ email: parsed.data.email.toLowerCase() }, { onConflict: "email" });
  }

  return NextResponse.json({
    ok: true,
    message: "Welcome to Hanna's Place! Watch your inbox for new fabric drops & exclusive previews.",
  });
}
