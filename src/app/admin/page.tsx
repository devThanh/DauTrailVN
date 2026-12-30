import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getContent } from "@/lib/content";
import {
  getAdminBasePath,
  isEmailAllowedAdmin,
  isSupabaseConfigured,
} from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";
import { SetupGuide } from "@/components/admin/SetupGuide";
import { AdminEditor } from "@/components/admin/AdminEditor";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin CMS — Dấu Trail",
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  if (!isSupabaseConfigured()) {
    return <SetupGuide />;
  }

  const adminBasePath = getAdminBasePath();
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user || !isEmailAllowedAdmin(user.email)) {
    redirect(`${adminBasePath}/login`);
  }

  const content = await getContent();

  return (
    <AdminEditor
      initialContent={content}
      userEmail={user.email ?? ""}
      adminBasePath={adminBasePath}
    />
  );
}
