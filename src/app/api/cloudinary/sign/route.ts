import { NextResponse } from "next/server";
import { generateCloudinaryUploadSignature } from "@/lib/cloudinary";
import { requireAdminSession } from "@/lib/supabase/server";

export async function POST(request: Request) {
  const session = await requireAdminSession();
  if (!session.authorized) {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }

  try {
    const body = (await request.json().catch(() => ({}))) as { folder?: string };
    const signed = generateCloudinaryUploadSignature(body.folder);
    return NextResponse.json(signed);
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Failed to generate Cloudinary signature",
      },
      { status: 500 }
    );
  }
}
