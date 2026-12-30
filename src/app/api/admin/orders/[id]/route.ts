import { NextResponse } from "next/server";
import { sendOrderStatusUpdateEmail } from "@/lib/email";
import { getClientIp } from "@/lib/rate-limit";
import {
  createAdminSupabaseClient,
  writeAuditLog,
} from "@/lib/supabase/admin";
import { requireAdminSession } from "@/lib/supabase/server";
import { orderStatusUpdateSchema } from "@/lib/validations";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await requireAdminSession();
  if (!session.authorized) {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }

  const { id } = await context.params;
  const parsed = orderStatusUpdateSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid order status update", details: parsed.error.flatten() },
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

  const { data: order, error } = await admin
    .from("orders")
    .update({
      status: parsed.data.status,
      tracking_number: parsed.data.tracking_number ?? null,
      notes: parsed.data.notes ?? undefined,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id)
    .select("*")
    .single();

  if (error || !order) {
    return NextResponse.json(
      { error: error?.message || "Order not found" },
      { status: 404 }
    );
  }

  await writeAuditLog({
    actorId: session.userId,
    actorEmail: session.email,
    action: "order.status_update",
    resourceType: "orders",
    resourceId: id,
    metadata: {
      orderNumber: order.order_number,
      status: parsed.data.status,
      trackingNumber: parsed.data.tracking_number,
    },
    ipAddress: getClientIp(request),
  });

  if (parsed.data.notifyCustomer) {
    await sendOrderStatusUpdateEmail({
      orderId: order.id as string,
      orderNumber: order.order_number as string,
      customerEmail: order.customer_email as string,
      customerName: order.customer_name as string,
      status: parsed.data.status,
      trackingNumber: parsed.data.tracking_number,
    });
  }

  return NextResponse.json({ order });
}
