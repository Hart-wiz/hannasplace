"use client";

import { useState } from "react";
import {
  Activity,
  CheckCircle2,
  Copy,
  KeyRound,
  Lock,
  ShieldAlert,
  ShieldCheck,
  Wifi,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Label } from "@/components/ui/input";
import { Switch } from "@/components/ui/primitives";
import type {
  AuditLog,
  PaymentGatewaySettingsSafe,
} from "@/lib/supabase/types";
import { formatDateTime } from "@/lib/utils";

interface PaymentGatewayFormProps {
  initialSettings: PaymentGatewaySettingsSafe;
  initialAuditLogs: AuditLog[];
}

export function PaymentGatewayForm({
  initialSettings,
  initialAuditLogs,
}: PaymentGatewayFormProps) {
  const [settings, setSettings] = useState(initialSettings);
  const [auditLogs, setAuditLogs] = useState(initialAuditLogs);

  const [mode, setMode] = useState<"test" | "live">(initialSettings.mode);
  const [publicKey, setPublicKey] = useState(initialSettings.public_key);
  const [newSecretKey, setNewSecretKey] = useState("");
  const [webhookUrl, setWebhookUrl] = useState(initialSettings.webhook_url);
  const [isActive, setIsActive] = useState(initialSettings.is_active);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/admin/payment-gateway", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          provider: "paystack",
          mode,
          public_key: publicKey,
          secret_key: newSecretKey.trim() || undefined,
          webhook_url: webhookUrl,
          is_active: isActive,
        }),
      });
      const data = (await res.json()) as {
        settings?: PaymentGatewaySettingsSafe;
        auditLogs?: AuditLog[];
        message?: string;
        error?: string;
      };

      if (!res.ok) {
        toast.error(data.error || "Failed to save payment gateway settings.");
        return;
      }

      if (data.settings) setSettings(data.settings);
      if (data.auditLogs) setAuditLogs(data.auditLogs);
      setNewSecretKey("");
      toast.success(data.message || "Paystack configuration encrypted & saved.");
    } finally {
      setSaving(false);
    }
  }

  async function handleTestConnection() {
    setTesting(true);
    setTestResult(null);
    try {
      const res = await fetch("/api/admin/payment-gateway/test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          secretKey: newSecretKey.trim() || undefined,
        }),
      });
      const data = (await res.json()) as { ok: boolean; message: string };
      setTestResult(data);
      if (data.ok) toast.success(data.message);
      else toast.error(data.message);
    } finally {
      setTesting(false);
    }
  }

  function copyWebhook() {
    navigator.clipboard.writeText(webhookUrl);
    toast.success("Webhook URL copied to clipboard.");
  }

  return (
    <div className="space-y-6">
      {/* Status Banner */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <p className="text-xs text-[#57534E]">Active Mode</p>
              <p className="font-serif text-xl font-bold text-[#1C1917] uppercase mt-0.5">
                {settings.mode} Mode
              </p>
            </div>
            <Badge variant={settings.mode === "live" ? "emerald" : "warning"}>
              {settings.mode === "live" ? "PRODUCTION" : "SANDBOX"}
            </Badge>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <p className="text-xs text-[#57534E]">Stored Secret Key</p>
              <p className="font-mono text-sm font-semibold text-[#1C1917] mt-1">
                {settings.masked_secret_key || "Not configured"}
              </p>
            </div>
            <Lock className="h-5 w-5 text-[#0F766E]" />
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <p className="text-xs text-[#57534E]">Last Webhook Received</p>
              <p className="text-sm font-semibold text-[#1C1917] mt-1">
                {settings.last_webhook_at
                  ? formatDateTime(settings.last_webhook_at)
                  : "Awaiting first event"}
              </p>
            </div>
            <Activity className="h-5 w-5 text-[#1E3A5F]" />
          </CardContent>
        </Card>
      </div>

      {/* Main Dynamic Gateway Configuration Form */}
      <Card>
        <CardHeader className="p-4 sm:p-6">
          <CardTitle className="flex items-start sm:items-center gap-2 text-lg sm:text-xl">
            <KeyRound className="h-5 w-5 text-[#B45309] shrink-0 mt-0.5 sm:mt-0" />
            <span>Paystack Dynamic API Switcher (AES-256-GCM Encrypted)</span>
          </CardTitle>
          <p className="text-xs text-[#57534E]">
            Rotate Paystack keys or switch between Test and Live modes without
            redeploying. Secret keys are encrypted at rest with AES-256-GCM and
            never sent back to the browser.
          </p>
        </CardHeader>
        <CardContent className="p-4 pt-0 sm:p-6 sm:pt-0">
          <form onSubmit={handleSave} className="space-y-5">
            {/* Mode Switcher */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl border border-[#E7E0D6] bg-[#FAF8F5] p-4">
              <div>
                <p className="text-sm font-semibold text-[#1C1917]">
                  Environment Mode
                </p>
                <p className="text-xs text-[#57534E]">
                  Switch between Paystack Test (sandbox) and Live (real NGN
                  settlements).
                </p>
              </div>
              <div className="grid grid-cols-2 sm:inline-flex w-full sm:w-auto rounded-lg bg-[#EAE3D9] p-1">
                <button
                  type="button"
                  onClick={() => setMode("test")}
                  className={`px-4 py-2 sm:py-1.5 rounded-md text-xs font-semibold cursor-pointer transition-all ${
                    mode === "test"
                      ? "bg-white text-amber-900 shadow-sm"
                      : "text-[#57534E]"
                  }`}
                >
                  Test Mode
                </button>
                <button
                  type="button"
                  onClick={() => setMode("live")}
                  className={`px-4 py-2 sm:py-1.5 rounded-md text-xs font-semibold cursor-pointer transition-all ${
                    mode === "live"
                      ? "bg-[#0F766E] text-white shadow-sm"
                      : "text-[#57534E]"
                  }`}
                >
                  Live Mode
                </button>
              </div>
            </div>

            {mode === "live" && (
              <div className="rounded-lg border border-amber-300 bg-amber-50 p-3.5 text-xs text-amber-950 flex items-start gap-2.5">
                <ShieldAlert className="h-4 w-4 text-amber-700 shrink-0 mt-0.5" />
                <span>
                  <strong>Live Mode Active:</strong> Ensure you enter your{" "}
                  <code>pk_live_</code> and <code>sk_live_</code> keys from your
                  Paystack Dashboard and configure the Webhook URL below.
                </span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="pg-pk">Paystack Public Key</Label>
                <Input
                  id="pg-pk"
                  required
                  value={publicKey}
                  onChange={(e) => setPublicKey(e.target.value)}
                  placeholder={
                    mode === "live" ? "pk_live_xxxxxxxx..." : "pk_test_xxxxxxxx..."
                  }
                  className="font-mono text-xs"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="pg-sk">
                  Paystack Secret Key{" "}
                  {settings.has_secret_key && (
                    <span className="text-[#0F766E] font-normal">
                      (leave blank to keep {settings.masked_secret_key})
                    </span>
                  )}
                </Label>
                <Input
                  id="pg-sk"
                  type="password"
                  value={newSecretKey}
                  onChange={(e) => setNewSecretKey(e.target.value)}
                  placeholder={
                    mode === "live" ? "sk_live_xxxxxxxx..." : "sk_test_xxxxxxxx..."
                  }
                  className="font-mono text-xs"
                  autoComplete="new-password"
                />
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="pg-wh">
                  Webhook URL (paste into Paystack Dashboard → Settings → API
                  Keys &amp; Webhooks)
                </Label>
                <div className="flex flex-col sm:flex-row gap-2">
                  <Input
                    id="pg-wh"
                    value={webhookUrl}
                    onChange={(e) => setWebhookUrl(e.target.value)}
                    className="font-mono text-xs"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    className="w-full sm:w-auto shrink-0"
                    onClick={copyWebhook}
                  >
                    <Copy className="h-4 w-4" />
                    Copy URL
                  </Button>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between rounded-lg border border-[#E7E0D6] p-3.5">
              <div>
                <p className="text-sm font-medium text-[#1C1917]">
                  Enable Paystack at Checkout
                </p>
                <p className="text-xs text-[#57534E]">
                  Allow customers to pay via Card, Bank Transfer, and USSD
                </p>
              </div>
              <Switch checked={isActive} onCheckedChange={setIsActive} />
            </div>

            {testResult && (
              <div
                className={`rounded-lg p-3.5 text-xs flex items-center gap-2 ${
                  testResult.ok
                    ? "bg-emerald-50 border border-emerald-200 text-emerald-900"
                    : "bg-red-50 border border-red-200 text-red-900"
                }`}
              >
                {testResult.ok ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                ) : (
                  <ShieldAlert className="h-4 w-4 shrink-0" />
                )}
                <span>{testResult.message}</span>
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <Button
                type="submit"
                variant="primary"
                className="w-full sm:w-auto"
                disabled={saving}
              >
                <ShieldCheck className="h-4 w-4" />
                {saving
                  ? "Encrypting & Saving..."
                  : "Encrypt & Save Gateway Settings"}
              </Button>
              <Button
                type="button"
                variant="outline"
                className="w-full sm:w-auto"
                disabled={testing}
                onClick={handleTestConnection}
              >
                <Wifi className="h-4 w-4" />
                {testing ? "Testing..." : "Test Paystack Connection"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Immutable Audit Log */}
      <Card>
        <CardHeader className="p-4 sm:p-6">
          <CardTitle className="text-lg sm:text-xl">
            Gateway Security Audit Log
          </CardTitle>
          <p className="text-xs text-[#57534E]">
            Every key rotation and Test/Live mode change is recorded with admin
            identity and IP address.
          </p>
        </CardHeader>
        <CardContent className="p-0">
          {auditLogs.length === 0 ? (
            <p className="p-6 text-xs text-[#57534E]">
              No payment gateway updates recorded yet.
            </p>
          ) : (
            <>
              {/* Mobile Audit Cards */}
              <div className="divide-y divide-[#F3EDE4] md:hidden">
                {auditLogs.map((log) => (
                  <div key={log.id} className="p-4 space-y-2 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <Badge variant="indigo" className="text-[10px]">
                        {log.action}
                      </Badge>
                      <span className="text-[#8C857B]">
                        {formatDateTime(log.created_at)}
                      </span>
                    </div>
                    <p className="font-medium text-[#1C1917] break-all">
                      {log.actor_email || "Admin"}
                    </p>
                    <p className="font-mono text-[11px] text-[#57534E] bg-[#FAF8F5] rounded p-2 break-all">
                      {JSON.stringify(log.metadata)}
                    </p>
                  </div>
                ))}
              </div>

              {/* Desktop Audit Table */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-xs">
                  <thead className="bg-[#FAF8F5] border-y border-[#E7E0D6]">
                    <tr className="text-left uppercase text-[#57534E]">
                      <th className="px-5 py-3">Timestamp</th>
                      <th className="px-5 py-3">Admin</th>
                      <th className="px-5 py-3">Action</th>
                      <th className="px-5 py-3">Details</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F3EDE4]">
                    {auditLogs.map((log) => (
                      <tr key={log.id}>
                        <td className="px-5 py-3 text-[#57534E]">
                          {formatDateTime(log.created_at)}
                        </td>
                        <td className="px-5 py-3 font-medium text-[#1C1917]">
                          {log.actor_email || "Admin"}
                        </td>
                        <td className="px-5 py-3">
                          <Badge variant="indigo" className="text-[10px]">
                            {log.action}
                          </Badge>
                        </td>
                        <td className="px-5 py-3 font-mono text-[#57534E]">
                          {JSON.stringify(log.metadata)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
