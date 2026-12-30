import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const STATUS_LABELS: Record<string, string> = {
  new: "Đơn mới",
  in_progress: "Đang làm",
  pending_review: "Chờ duyệt",
  needs_revision: "Cần sửa",
  completed: "Hoàn thành",
};

function json(status: number, body: Record<string, unknown>) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }
  if (req.method !== "POST") {
    return json(405, { ok: false, error: "Method not allowed" });
  }

  try {
    const authHeader = req.headers.get("Authorization") ?? "";
    const token = authHeader.replace(/^Bearer\s+/i, "").trim();
    if (!token) {
      return json(401, { ok: false, error: "Thiếu phiên đăng nhập Admin." });
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

    const supabaseCaller = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: `Bearer ${token}` } },
      auth: { persistSession: false, autoRefreshToken: false },
    });

    const { data: isAdmin, error: adminErr } = await supabaseCaller.rpc(
      "is_dautrail_admin"
    );
    if (adminErr || !isAdmin) {
      return json(403, { ok: false, error: "Chỉ Admin mới được gửi thông báo." });
    }

    const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    const payload = await req.json();
    const orderId = String(payload?.order_id ?? "").trim();
    const eventType = String(payload?.event ?? "status_change").trim();
    const prevStatus = String(payload?.prev_status ?? "").trim();
    const note = String(payload?.note ?? "").trim();

    if (!orderId) {
      return json(400, { ok: false, error: "Thiếu order_id." });
    }

    const [{ data: order }, { data: settingsRow }] = await Promise.all([
      supabaseAdmin.from("orders").select("*").eq("id", orderId).maybeSingle(),
      supabaseAdmin
        .from("production_settings")
        .select("telegram_chat_id")
        .eq("id", 1)
        .maybeSingle(),
    ]);

    if (!order) {
      return json(404, { ok: false, error: "Không tìm thấy đơn hàng." });
    }

    const { data: supplier } = await supabaseAdmin
      .from("suppliers")
      .select("name")
      .eq("id", order.supplier_id)
      .maybeSingle();

    const botToken = (Deno.env.get("TELEGRAM_BOT_TOKEN") ?? "").trim();
    const chatId = (
      settingsRow?.telegram_chat_id ||
      Deno.env.get("TELEGRAM_CHAT_ID") ||
      ""
    ).trim();

    if (!botToken || !chatId) {
      return json(200, { ok: true, skipped: true });
    }

    const adminAppUrl = (Deno.env.get("ADMIN_APP_URL") ?? "")
      .trim()
      .replace(/\/+$/, "");
    const rawAdminPath = (Deno.env.get("ADMIN_PATH") ?? "/studio-dt-portal")
      .trim()
      .replace(/\/+$/, "");
    const adminPath = rawAdminPath.startsWith("/")
      ? rawAdminPath
      : `/${rawAdminPath}`;

    const icon =
      order.status === "needs_revision"
        ? "⚠️"
        : order.status === "completed"
          ? "✅"
          : eventType === "requirements_updated"
            ? "✏️"
            : "🔄";

    const lines: string[] = [
      `${icon} <b>${escapeHtml(order.code)}</b> — ${escapeHtml(order.title)}`,
      `🏭 NCC: <b>${escapeHtml(supplier?.name ?? "Không rõ")}</b>`,
    ];

    if (eventType === "requirements_updated") {
      lines.push(
        `📋 Admin cập nhật yêu cầu lên <b>phiên bản v${order.requirements_version}</b>`
      );
    } else if (eventType === "note_added") {
      lines.push(
        `💬 Admin thêm ghi chú (${escapeHtml(
          STATUS_LABELS[order.status] ?? order.status
        )})`
      );
    } else {
      const fromText = prevStatus
        ? `${escapeHtml(STATUS_LABELS[prevStatus] ?? prevStatus)} → `
        : "";
      lines.push(
        `🔄 Admin chuyển trạng thái: ${fromText}<b>${escapeHtml(
          STATUS_LABELS[order.status] ?? order.status
        )}</b>`
      );
    }

    if (note) {
      lines.push(`📝 Ghi chú: ${escapeHtml(note)}`);
    }

    if (/^https?:\/\//i.test(adminAppUrl)) {
      const orderUrl = `${adminAppUrl}${adminPath}/orders?order=${encodeURIComponent(
        order.id
      )}`;
      lines.push(`🔗 <a href="${orderUrl}">Mở đơn trên Admin</a>`);
    }

    const tgRes = await fetch(
      `https://api.telegram.org/bot${botToken}/sendMessage`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: chatId,
          text: lines.join("\n"),
          parse_mode: "HTML",
          disable_web_page_preview: true,
        }),
      }
    );
    const tgJson = await tgRes.json().catch(() => ({}));
    if (!tgRes.ok || !tgJson?.ok) {
      return json(502, {
        ok: false,
        error: tgJson?.description || `Telegram HTTP ${tgRes.status}`,
      });
    }

    return json(200, { ok: true, message_id: tgJson?.result?.message_id });
  } catch (err) {
    return json(500, {
      ok: false,
      error: err instanceof Error ? err.message : "Lỗi máy chủ.",
    });
  }
});
