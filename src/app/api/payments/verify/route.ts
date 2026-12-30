import { NextResponse } from "next/server";
import { z } from "zod";
import { finalizePaidOrder } from "@/lib/order-fulfillment";

const verifySchema = z.object({
  reference: z.string().min(4),
});

export async function POST(request: Request) {
  try {
    const parsed = verifySchema.safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Valid payment reference is required" },
        { status: 400 }
      );
    }

    const result = await finalizePaidOrder(parsed.data.reference);
    if (!result.success) {
      return NextResponse.json(result, { status: 400 });
    }
    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Payment verification failed",
      },
      { status: 500 }
    );
  }
}
