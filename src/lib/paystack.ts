import crypto from "crypto";
import { decryptSecret } from "./encryption";
import { env } from "./env";
import { createAdminSupabaseClient } from "./supabase/admin";
import { nairaToKobo } from "./utils";

const PAYSTACK_BASE_URL = "https://api.paystack.co";

export interface ResolvedPaystackConfig {
  mode: "test" | "live";
  publicKey: string;
  secretKey: string;
  webhookUrl: string;
  isActive: boolean;
  source: "database" | "env";
}

/**
 * Loads the active Paystack configuration from PostgreSQL (decrypting the
 * AES-256-GCM secret key in memory on the server) with fallback to env vars.
 */
export async function getActivePaystackConfig(): Promise<ResolvedPaystackConfig> {
  const admin = createAdminSupabaseClient();

  if (admin) {
    const { data } = await admin
      .from("payment_gateway_settings")
      .select("*")
      .eq("provider", "paystack")
      .maybeSingle();

    if (data && data.encrypted_secret_key && data.public_key) {
      try {
        const decryptedSecret = decryptSecret(data.encrypted_secret_key);
        if (decryptedSecret) {
          return {
            mode: data.mode === "live" ? "live" : "test",
            publicKey: data.public_key,
            secretKey: decryptedSecret,
            webhookUrl: data.webhook_url || `${env.appUrl}/api/webhooks/paystack`,
            isActive: Boolean(data.is_active),
            source: "database",
          };
        }
      } catch (err) {
        console.error("[Paystack] Failed to decrypt stored secret key:", err);
      }
    }
  }

  return {
    mode: env.paystackSecretKey.startsWith("sk_live_") ? "live" : "test",
    publicKey: env.paystackPublicKey,
    secretKey: env.paystackSecretKey,
    webhookUrl: `${env.appUrl}/api/webhooks/paystack`,
    isActive: true,
    source: "env",
  };
}

export interface PaystackInitParams {
  email: string;
  amountNaira: number;
  reference: string;
  callbackUrl: string;
  metadata?: Record<string, unknown>;
}

export interface PaystackInitResponse {
  authorization_url: string;
  access_code: string;
  reference: string;
}

export async function initializePaystackTransaction(
  params: PaystackInitParams
): Promise<PaystackInitResponse> {
  const config = await getActivePaystackConfig();
  if (!config.secretKey) {
    throw new Error(
      "Paystack secret key is not configured. Configure it in Admin > Payment Settings."
    );
  }

  const res = await fetch(`${PAYSTACK_BASE_URL}/transaction/initialize`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${config.secretKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      email: params.email,
      amount: nairaToKobo(params.amountNaira),
      currency: "NGN",
      reference: params.reference,
      callback_url: params.callbackUrl,
      metadata: params.metadata ?? {},
    }),
    cache: "no-store",
  });

  const json = (await res.json()) as {
    status: boolean;
    message: string;
    data?: PaystackInitResponse;
  };

  if (!res.ok || !json.status || !json.data) {
    throw new Error(json.message || "Unable to initialize Paystack checkout");
  }

  return json.data;
}

export interface PaystackVerifyData {
  status: string;
  reference: string;
  amount: number; // in kobo
  currency: string;
  channel: string;
  paid_at: string | null;
  customer: { email: string };
  metadata?: Record<string, unknown>;
}

export async function verifyPaystackTransaction(
  reference: string
): Promise<PaystackVerifyData> {
  const config = await getActivePaystackConfig();
  if (!config.secretKey) {
    throw new Error("Paystack secret key is not configured.");
  }

  const res = await fetch(
    `${PAYSTACK_BASE_URL}/transaction/verify/${encodeURIComponent(reference)}`,
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${config.secretKey}`,
      },
      cache: "no-store",
    }
  );

  const json = (await res.json()) as {
    status: boolean;
    message: string;
    data?: PaystackVerifyData;
  };

  if (!res.ok || !json.status || !json.data) {
    throw new Error(json.message || "Unable to verify Paystack transaction");
  }

  return json.data;
}

/**
 * Verifies Paystack webhook payload authenticity using HMAC-SHA512
 * and constant-time digest comparison.
 */
export async function verifyPaystackWebhookSignature(
  rawBody: string,
  signatureHeader: string | null
): Promise<boolean> {
  if (!signatureHeader) return false;
  const config = await getActivePaystackConfig();
  if (!config.secretKey) return false;

  const expected = crypto
    .createHmac("sha512", config.secretKey)
    .update(rawBody)
    .digest("hex");

  const sigBuf = Buffer.from(signatureHeader, "utf8");
  const expBuf = Buffer.from(expected, "utf8");

  if (sigBuf.length !== expBuf.length) return false;
  return crypto.timingSafeEqual(sigBuf, expBuf);
}

/**
 * Tests Paystack API connectivity using a read-only balance/bank endpoint.
 */
export async function testPaystackConnection(overrideSecretKey?: string): Promise<{
  ok: boolean;
  mode: "test" | "live";
  message: string;
}> {
  const config = await getActivePaystackConfig();
  const key = overrideSecretKey || config.secretKey;
  const mode: "test" | "live" = key.startsWith("sk_live_") ? "live" : "test";

  if (!key) {
    return {
      ok: false,
      mode,
      message: "No Paystack secret key configured.",
    };
  }

  try {
    const res = await fetch(`${PAYSTACK_BASE_URL}/bank?country=nigeria&perPage=1`, {
      headers: {
        Authorization: `Bearer ${key}`,
      },
      cache: "no-store",
    });
    const json = (await res.json()) as { status?: boolean; message?: string };
    if (res.ok && json.status) {
      return {
        ok: true,
        mode,
        message: `Connected to Paystack (${mode.toUpperCase()} mode verified).`,
      };
    }
    return {
      ok: false,
      mode,
      message: json.message || "Paystack rejected the provided secret key.",
    };
  } catch (err) {
    return {
      ok: false,
      mode,
      message: err instanceof Error ? err.message : "Network error reaching Paystack.",
    };
  }
}
