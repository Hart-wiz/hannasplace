import { createClient } from "@supabase/supabase-js";
import { env, isSupabaseAdminConfigured } from "@/lib/env";

/**
 * Service-role Supabase client for trusted server-only operations
 * (Paystack webhooks, stock decrement, encrypted payment settings, audit logs).
 * NEVER import this module into Client Components.
 */
export function createAdminSupabaseClient() {
  if (!isSupabaseAdminConfigured()) {
    return null;
  }

  return createClient(env.supabaseUrl, env.supabaseSecretKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}

export async function writeAuditLog(params: {
  actorId?: string | null;
  actorEmail?: string | null;
  action: string;
  resourceType: string;
  resourceId?: string | null;
  metadata?: Record<string, unknown>;
  ipAddress?: string | null;
}) {
  const admin = createAdminSupabaseClient();
  if (!admin) return;

  await admin.from("audit_logs").insert({
    actor_id: params.actorId ?? null,
    actor_email: params.actorEmail ?? "system",
    action: params.action,
    resource_type: params.resourceType,
    resource_id: params.resourceId ?? null,
    metadata: params.metadata ?? {},
    ip_address: params.ipAddress ?? null,
  });
}
