import { redirect } from "next/navigation";
import { AdminSidebar } from "@/components/admin/admin-sidebar";
import { isSupabaseConfigured } from "@/lib/env";
import { requireAdminSession } from "@/lib/supabase/server";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await requireAdminSession();

  if (isSupabaseConfigured() && !session.authorized) {
    redirect("/auth/login?redirect=/admin");
  }

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[#FAF8F5] overflow-x-clip">
      <AdminSidebar adminEmail={session.email || "Preview Mode"} />
      <div className="flex-1 min-w-0">
        {!isSupabaseConfigured() && (
          <div className="bg-amber-100 border-b border-amber-300 px-4 sm:px-6 py-2 text-xs text-amber-950 no-print">
            <strong>Local Preview Mode:</strong> Configure Supabase &amp;{" "}
            <code>ENCRYPTION_KEY</code> in <code>.env.local</code> to enforce
            live Admin RBAC and persist edits to PostgreSQL.
          </div>
        )}
        <main className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto">{children}</main>
      </div>
    </div>
  );
}
