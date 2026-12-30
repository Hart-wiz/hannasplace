import { NextResponse } from "next/server";
import { z } from "zod";
import { validateCouponCode } from "@/lib/data/catalog";

const schema = z.object({
  code: z.string().min(1),
  subtotal: z.number().min(0),
});

export async function POST(request: Request) {
  try {
    const parsed = schema.safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json(
        { valid: false, discountAmount: 0, message: "Invalid promo code payload." },
        { status: 400 }
      );
    }
    const result = await validateCouponCode(parsed.data.code, parsed.data.subtotal);
    return NextResponse.json(result, { status: result.valid ? 200 : 400 });
  } catch {
    return NextResponse.json(
      { valid: false, discountAmount: 0, message: "Unable to validate coupon." },
      { status: 500 }
    );
  }
}
