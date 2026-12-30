import { NextResponse } from "next/server";
import {
  getGatewayAuditLogs,
  getSafePaymentGatewaySettings,
} from "@/lib/data/settings";
import { encryptSecret, maskSecretKey } from "@/lib/encryption";
import { getClientIp } from "@/lib/rate-limit";
import {
  createAdminSupabaseClient,
  writeAuditLog,
} from "@/lib/supabase/admin";
import { requireAdminSession } from "@/lib/supabase/server";
import { paymentGatewayUpdateSchema } from "@/lib/validations";

export async function GET() {
  const session = await requireAdminSession();
  if (!session.authorized) {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }

  const [settings, auditLogs] = await Promise.all([
    getSafePaymentGatewaySettings(),
    getGatewayAuditLogs(),
  ]);

  return NextResponse.json({ settings, auditLogs });
}

export async function POST(request: Request) {
  const session = await requireAdminSession();
  if (!session.authorized) {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }

  const parsed = paymentGatewayUpdateSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid Paystack settings", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const data = parsed.data;

  // Validate mode matches key prefix to prevent accidental test/live mismatch
  if (data.mode === "live" && !data.public_key.startsWith("pk_live_")) {
    return NextResponse.json(
      { error: "Live mode requires a Paystack pk_live_ public key." },
      { status: 400 }
    );
  }
  if (data.mode === "test" && !data.public_key.startsWith("pk_test_")) {
    return NextResponse.json(
      { error: "Test mode requires a Paystack pk_test_ public key." },
      { status: 400 }
    );
  }
  if (data.secret_key) {
    if (data.mode === "live" && !data.secret_key.startsWith("sk_live_")) {
      return NextResponse.json(
        { error: "Live mode requires a Paystack sk_live_ secret key." },
        { status: 400 }
      );
    }
    if (data.mode === "test" && !data.secret_key.startsWith("sk_test_")) {
      return NextResponse.json(
        { error: "Test mode requires a Paystack sk_test_ secret key." },
        { status: 400 }
      );
    }
  }

  const admin = createAdminSupabaseClient();
  if (!admin) {
    return NextResponse.json(
      { error: "Supabase admin credentials are not configured." },
      { status: 503 }
    );
  }

  const { data: existing } = await admin
    .from("payment_gateway_settings")
    .select("*")
    .eq("provider", "paystack")
    .maybeSingle();

  let encryptedSecret = (existing?.encrypted_secret_key as string) || "";
  let secretRotated = false;
  if (data.secret_key) {
    try {
      encryptedSecret = encryptSecret(data.secret_key);
      secretRotated = true;
    } catch (err) {
      return NextResponse.json(
        {
          error:
            err instanceof Error
              ? err.message
              : "Encryption failed — verify ENCRYPTION_KEY env var.",
        },
        { status: 500 }
      );
    }
  }

  if (!encryptedSecret) {
    return NextResponse.json(
      { error: "Please provide a Paystack Secret Key for initial setup." },
      { status: 400 }
    );
  }

  const { error } = await admin.from("payment_gateway_settings").upsert(
    {
      provider: "paystack",
      mode: data.mode,
      public_key: data.public_key,
      encrypted_secret_key: encryptedSecret,
      webhook_url: data.webhook_url,
      is_active: data.is_active,
      updated_by: session.userId ?? null,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "provider" }
  );

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  await writeAuditLog({
    actorId: session.userId,
    actorEmail: session.email,
    action: secretRotated
      ? "payment_gateway.keys_rotated"
      : "payment_gateway.settings_updated",
    resourceType: "payment_gateway_settings",
    resourceId: "paystack",
    metadata: {
      provider: "paystack",
      mode: data.mode,
      isActive: data.is_active,
      publicKeyMasked: maskSecretKey(data.public_key),
      secretRotated,
    },
    ipAddress: getClientIp(request),
  });

  const safeSettings = await getSafePaymentGatewaySettings();
  const auditLogs = await getGatewayAuditLogs();

  return NextResponse.json({
    settings: safeSettings,
    auditLogs,
    message: `Paystack ${data.mode.toUpperCase()} configuration encrypted and saved.`,
  });
}
