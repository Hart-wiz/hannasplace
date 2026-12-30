import { NextResponse } from "next/server";
import { z } from "zod";
import { deleteCloudinaryAsset } from "@/lib/cloudinary";
import { requireAdminSession } from "@/lib/supabase/server";

const deleteSchema = z.object({
  publicId: z.string().min(1),
});

export async function POST(request: Request) {
  const session = await requireAdminSession();
  if (!session.authorized) {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }

  try {
    const parsed = deleteSchema.safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid publicId" }, { status: 400 });
    }
    const ok = await deleteCloudinaryAsset(parsed.data.publicId);
    return NextResponse.json({ deleted: ok });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Delete failed" },
      { status: 500 }
    );
  }
}
