import { NextResponse } from "next/server";
import { testPaystackConnection } from "@/lib/paystack";
import { requireAdminSession } from "@/lib/supabase/server";

export async function POST(request: Request) {
  const session = await requireAdminSession();
  if (!session.authorized) {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }

  const body = (await request.json().catch(() => ({}))) as {
    secretKey?: string;
  };

  const result = await testPaystackConnection(body.secretKey);
  return NextResponse.json(result, { status: result.ok ? 200 : 400 });
}
