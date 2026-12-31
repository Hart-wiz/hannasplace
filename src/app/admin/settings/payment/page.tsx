import { PaymentGatewayForm } from "@/components/admin/payment-gateway-form";
import {
  getGatewayAuditLogs,
  getSafePaymentGatewaySettings,
} from "@/lib/data/settings";

export default async function AdminPaymentSettingsPage() {
  const [settings, auditLogs] = await Promise.all([
    getSafePaymentGatewaySettings(),
    getGatewayAuditLogs(),
  ]);

  return (
    <div className="space-y-6 max-w-5xl">
      <div>
        <p className="text-xs uppercase tracking-[0.2em] text-[#B45309] font-semibold">
          Security &amp; Billing Infrastructure
        </p>
        <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#1C1917]">
          Payment Gateway Manager
        </h1>
      </div>
      <PaymentGatewayForm
        initialSettings={settings}
        initialAuditLogs={auditLogs}
      />
    </div>
  );
}
