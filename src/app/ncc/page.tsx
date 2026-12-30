import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import type { ProductionOrder, Supplier } from "@/lib/production";
import { SupplierPortal } from "@/components/production/SupplierPortal";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Cổng Nhà cung cấp — Dấu Trail",
  robots: { index: false, follow: false },
};

export default async function SupplierPage() {
  if (!isSupabaseConfigured()) {
    redirect("/");
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/ncc/login");
  }

  const { data: supplier } = await supabase
    .from("suppliers")
    .select("*")
    .eq("user_id", user.id)
    .eq("is_active", true)
    .maybeSingle();

  if (!supplier) {
    redirect("/ncc/login");
  }

  const [{ data: orders }, { data: settings }] = await Promise.all([
    supabase
      .from("orders")
      .select("*")
      .order("due_date", { ascending: true, nullsFirst: false })
      .order("created_at", { ascending: false }),
    supabase
      .from("production_settings")
      .select("require_photo")
      .eq("id", 1)
      .maybeSingle(),
  ]);

  return (
    <SupplierPortal
      supplier={supplier as Supplier}
      initialOrders={(orders ?? []) as ProductionOrder[]}
      requirePhoto={settings?.require_photo ?? true}
    />
  );
}
