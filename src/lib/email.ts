import { Resend } from "resend";
import { env } from "./env";
import { formatNaira, getUnitLabel } from "./utils";
import type { OrderWithItems } from "./supabase/types";

function getResendClient() {
  if (!env.resendApiKey || env.resendApiKey.includes("xxxx")) {
    return null;
  }
  return new Resend(env.resendApiKey);
}

export async function sendOrderConfirmationEmail(order: OrderWithItems) {
  const resend = getResendClient();
  if (!resend) return { skipped: true };

  const itemsHtml = order.items
    .map(
      (item) => `
      <tr>
        <td style="padding:10px 0;border-bottom:1px solid #e7e0d6;">
          <strong>${item.product_title}</strong><br/>
          <span style="color:#57534e;font-size:13px;">${item.variant_name} · ${getUnitLabel(item.selling_unit)} × ${item.quantity} (${item.total_yards} yds)</span>
        </td>
        <td style="padding:10px 0;border-bottom:1px solid #e7e0d6;text-align:right;font-weight:600;">
          ${formatNaira(item.line_total)}
        </td>
      </tr>`
    )
    .join("");

  const html = `
    <div style="font-family:Georgia,serif;background:#FAF8F5;padding:32px;color:#1C1917;">
      <div style="max-width:600px;margin:0 auto;background:#FFFFFF;border:1px solid #E7E0D6;border-radius:12px;padding:32px;">
        <p style="color:#B45309;font-family:sans-serif;font-size:12px;letter-spacing:2px;text-transform:uppercase;margin:0;">Hanna's Place</p>
        <h1 style="margin:8px 0 16px;font-size:26px;">Thank you for your order, ${order.customer_name}</h1>
        <p style="font-family:sans-serif;color:#57534E;line-height:1.6;">
          Your payment has been verified and our Lagos fabric studio is preparing your wrappers.
          Order Reference: <strong>${order.order_number}</strong>.
        </p>
        <table style="width:100%;border-collapse:collapse;font-family:sans-serif;margin:24px 0;">
          ${itemsHtml}
          <tr>
            <td style="padding:12px 0 4px;color:#57534E;">Shipping</td>
            <td style="padding:12px 0 4px;text-align:right;">${order.shipping_fee === 0 ? "Free" : formatNaira(order.shipping_fee)}</td>
          </tr>
          ${
            order.discount_amount > 0
              ? `<tr><td style="padding:4px 0;color:#0F766E;">Discount (${order.coupon_code || "Promo"})</td><td style="padding:4px 0;text-align:right;color:#0F766E;">-${formatNaira(order.discount_amount)}</td></tr>`
              : ""
          }
          <tr>
            <td style="padding:12px 0;font-weight:700;font-size:16px;border-top:2px solid #1C1917;">Total Paid</td>
            <td style="padding:12px 0;text-align:right;font-weight:700;font-size:16px;border-top:2px solid #1C1917;color:#B45309;">${formatNaira(order.total_amount)}</td>
          </tr>
        </table>
        <p style="font-family:sans-serif;font-size:13px;color:#57534E;">
          View your invoice anytime at <a href="${env.appUrl}/order/${order.id}" style="color:#B45309;">${env.appUrl}/order/${order.id}</a>.
        </p>
      </div>
    </div>
  `;

  try {
    await resend.emails.send({
      from: env.resendFromEmail,
      to: order.customer_email,
      subject: `Order Confirmed — ${order.order_number} | Hanna's Place`,
      html,
    });
    return { sent: true };
  } catch (err) {
    console.error("[Email] Failed to send order confirmation:", err);
    return { sent: false };
  }
}

export async function sendOrderStatusUpdateEmail(params: {
  orderNumber: string;
  orderId: string;
  customerEmail: string;
  customerName: string;
  status: string;
  trackingNumber?: string | null;
}) {
  const resend = getResendClient();
  if (!resend) return { skipped: true };

  try {
    await resend.emails.send({
      from: env.resendFromEmail,
      to: params.customerEmail,
      subject: `Order ${params.orderNumber} is now ${params.status.toUpperCase()} | Hanna's Place`,
      html: `
        <div style="font-family:sans-serif;background:#FAF8F5;padding:32px;color:#1C1917;">
          <div style="max-width:560px;margin:0 auto;background:#FFFFFF;border:1px solid #E7E0D6;border-radius:12px;padding:28px;">
            <p style="color:#B45309;font-size:12px;letter-spacing:2px;text-transform:uppercase;margin:0;">Hanna's Place Dispatch</p>
            <h2 style="font-family:Georgia,serif;margin:10px 0;">Hello ${params.customerName},</h2>
            <p style="color:#57534E;line-height:1.6;">
              Your order <strong>${params.orderNumber}</strong> status has been updated to
              <strong style="color:#0F766E;text-transform:uppercase;">${params.status}</strong>.
            </p>
            ${
              params.trackingNumber
                ? `<p style="background:#F3EDE4;padding:12px 16px;border-radius:8px;font-size:14px;">Tracking / Waybill Reference: <strong>${params.trackingNumber}</strong></p>`
                : ""
            }
            <p style="margin-top:20px;">
              <a href="${env.appUrl}/order/${params.orderId}" style="display:inline-block;background:#1C1917;color:#FAF8F5;padding:10px 20px;border-radius:6px;text-decoration:none;">Track Your Order</a>
            </p>
          </div>
        </div>
      `,
    });
    return { sent: true };
  } catch (err) {
    console.error("[Email] Failed to send status update:", err);
    return { sent: false };
  }
}

export async function sendLowStockAlertEmail(items: {
  productTitle: string;
  variantName: string;
  sku: string;
  stockYards: number;
  threshold: number;
}[]) {
  const resend = getResendClient();
  if (!resend || items.length === 0) return { skipped: true };

  const rows = items
    .map(
      (i) =>
        `<li><strong>${i.productTitle}</strong> (${i.variantName}, SKU: ${i.sku}) — <strong>${i.stockYards} yds</strong> remaining (threshold: ${i.threshold} yds)</li>`
    )
    .join("");

  try {
    await resend.emails.send({
      from: env.resendFromEmail,
      to: env.adminNotificationEmail,
      subject: `Low Stock Alert (${items.length} fabrics) | Hanna's Place`,
      html: `
        <div style="font-family:sans-serif;padding:24px;color:#1C1917;">
          <h2 style="color:#B45309;">Low Fabric Inventory Alert</h2>
          <p>The following textile variants have reached or fallen below their low-stock yardage threshold:</p>
          <ul>${rows}</ul>
          <p><a href="${env.appUrl}/admin/products">Manage Inventory in Admin Dashboard</a></p>
        </div>
      `,
    });
    return { sent: true };
  } catch (err) {
    console.error("[Email] Failed to send low-stock alert:", err);
    return { sent: false };
  }
}

export async function sendAdminInquiryEmail(subject: string, htmlBody: string) {
  const resend = getResendClient();
  if (!resend) return { skipped: true };

  try {
    await resend.emails.send({
      from: env.resendFromEmail,
      to: env.adminNotificationEmail,
      subject,
      html: htmlBody,
    });
    return { sent: true };
  } catch (err) {
    console.error("[Email] Failed to send inquiry email:", err);
    return { sent: false };
  }
}
