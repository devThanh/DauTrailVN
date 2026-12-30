import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import {
  getAdminBasePath,
  isEmailAllowedAdmin,
  isSupabaseConfigured,
} from "@/lib/supabase/env";
import { SetupGuide } from "@/components/admin/SetupGuide";
import { AdminProductionBoard } from "@/components/production/AdminProductionBoard";
import type {
  ProductionOrder,
  ProductionSettings,
  Supplier,
} from "@/lib/production";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Theo dõi đơn sản xuất — Dấu Trail Admin",
  robots: { index: false, follow: false },
};

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ order?: string }>;
}) {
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

  const [{ order: initialOrderId }, ordersRes, suppliersRes, settingsRes] =
    await Promise.all([
      searchParams,
      supabase
        .from("orders")
        .select("*")
        .order("due_date", { ascending: true, nullsFirst: false })
        .order("created_at", { ascending: false }),
      supabase
        .from("suppliers")
        .select("*")
        .order("created_at", { ascending: false }),
      supabase
        .from("production_settings")
        .select("*")
        .eq("id", 1)
        .maybeSingle(),
    ]);

  const settings: ProductionSettings = (settingsRes.data as ProductionSettings) ?? {
    id: 1,
    require_photo: true,
    telegram_chat_id: "",
  };

  return (
    <AdminProductionBoard
      adminBasePath={adminBasePath}
      userEmail={user.email ?? ""}
      initialOrders={(ordersRes.data ?? []) as ProductionOrder[]}
      initialSuppliers={(suppliersRes.data ?? []) as Supplier[]}
      initialSettings={settings}
      initialOpenOrderId={initialOrderId ?? null}
    />
  );
}
