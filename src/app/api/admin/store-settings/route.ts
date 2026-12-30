import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { CACHE_TAGS } from "@/lib/data/catalog";
import { getStoreSettings } from "@/lib/data/settings";
import { getClientIp } from "@/lib/rate-limit";
import {
  createAdminSupabaseClient,
  writeAuditLog,
} from "@/lib/supabase/admin";
import { requireAdminSession } from "@/lib/supabase/server";
import { storeSettingsSchema } from "@/lib/validations";

export async function GET() {
  const session = await requireAdminSession();
  if (!session.authorized) {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }
  const settings = await getStoreSettings();
  return NextResponse.json({ settings });
}

export async function PATCH(request: Request) {
  const session = await requireAdminSession();
  if (!session.authorized) {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }

  const parsed = storeSettingsSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid store settings", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const admin = createAdminSupabaseClient();
  if (!admin) {
    return NextResponse.json(
      { error: "Supabase admin credentials are not configured." },
      { status: 503 }
    );
  }

  const { data: existing } = await admin
    .from("store_settings")
    .select("id")
    .limit(1)
    .maybeSingle();

  const payload = {
    ...parsed.data,
    updated_at: new Date().toISOString(),
  };

  if (existing?.id) {
    const { error } = await admin
      .from("store_settings")
      .update(payload)
      .eq("id", existing.id);
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  } else {
    const { error } = await admin.from("store_settings").insert(payload);
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  }

  await writeAuditLog({
    actorId: session.userId,
    actorEmail: session.email,
    action: "store_settings.update",
    resourceType: "store_settings",
    ipAddress: getClientIp(request),
  });

  revalidateTag(CACHE_TAGS.settings, "max");
  return NextResponse.json({ saved: true });
}
