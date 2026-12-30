import { unstable_cache } from "next/cache";
import { decryptSecret, maskSecretKey } from "@/lib/encryption";
import { env, isSupabaseAdminConfigured, isSupabaseConfigured } from "@/lib/env";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type {
  AuditLog,
  PaymentGatewaySettingsSafe,
  StoreSettings,
} from "@/lib/supabase/types";
import { CACHE_TAGS } from "./catalog";
import { DEMO_STORE_SETTINGS } from "./demo-data";

async function fetchStoreSettingsUncached(): Promise<StoreSettings> {
  if (!isSupabaseConfigured()) {
    return DEMO_STORE_SETTINGS;
  }

  const client =
    createAdminSupabaseClient() ?? (await createServerSupabaseClient());
  if (!client) return DEMO_STORE_SETTINGS;

  const { data } = await client
    .from("store_settings")
    .select("*")
    .limit(1)
    .maybeSingle();

  if (!data) return DEMO_STORE_SETTINGS;
  return data as unknown as StoreSettings;
}

export const getStoreSettings = unstable_cache(
  fetchStoreSettingsUncached,
  ["hannas-place-store-settings"],
  { revalidate: 300, tags: [CACHE_TAGS.settings] }
);

/**
 * Returns Paystack gateway settings with secret key strictly masked (NEVER raw).
 */
export async function getSafePaymentGatewaySettings(): Promise<PaymentGatewaySettingsSafe> {
  const defaultWebhook = `${env.appUrl}/api/webhooks/paystack`;

  if (isSupabaseAdminConfigured()) {
    const admin = createAdminSupabaseClient();
    if (admin) {
      const { data } = await admin
        .from("payment_gateway_settings")
        .select("*")
        .eq("provider", "paystack")
        .maybeSingle();

      if (data) {
        let masked = "";
        if (data.encrypted_secret_key) {
          try {
            masked = maskSecretKey(decryptSecret(data.encrypted_secret_key));
          } catch {
            masked = "sk_****(encrypted)";
          }
        }
        return {
          id: data.id as string,
          provider: data.provider as string,
          mode: data.mode === "live" ? "live" : "test",
          public_key: (data.public_key as string) || "",
          masked_secret_key: masked,
          has_secret_key: Boolean(data.encrypted_secret_key),
          webhook_url: (data.webhook_url as string) || defaultWebhook,
          last_webhook_at: (data.last_webhook_at as string | null) ?? null,
          is_active: Boolean(data.is_active),
          updated_at: (data.updated_at as string | null) ?? null,
        };
      }
    }
  }

  return {
    provider: "paystack",
    mode: env.paystackSecretKey.startsWith("sk_live_") ? "live" : "test",
    public_key: env.paystackPublicKey,
    masked_secret_key: env.paystackSecretKey
      ? maskSecretKey(env.paystackSecretKey)
      : "",
    has_secret_key: Boolean(env.paystackSecretKey),
    webhook_url: defaultWebhook,
    last_webhook_at: null,
    is_active: true,
    updated_at: null,
  };
}

export async function getGatewayAuditLogs(): Promise<AuditLog[]> {
  if (!isSupabaseAdminConfigured()) return [];
  const admin = createAdminSupabaseClient();
  if (!admin) return [];

  const { data } = await admin
    .from("audit_logs")
    .select("*")
    .eq("resource_type", "payment_gateway_settings")
    .order("created_at", { ascending: false })
    .limit(20);

  return (data as AuditLog[] | null) ?? [];
}
