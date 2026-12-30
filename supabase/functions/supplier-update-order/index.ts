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

const SUPPLIER_ALLOWED_TARGETS = new Set(["in_progress", "pending_review"]);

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

interface TelegramPhotoSize {
  file_id: string;
}

interface TelegramMessage {
  message_id: number;
  photo?: TelegramPhotoSize[];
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
      return json(401, { ok: false, error: "Thiếu phiên đăng nhập." });
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    const {
      data: { user },
      error: authErr,
    } = await supabaseAdmin.auth.getUser(token);

    if (authErr || !user) {
      return json(401, {
        ok: false,
        error: "Phiên đăng nhập hết hạn. Vui lòng đăng nhập lại.",
      });
    }

    // 1. Kiểm tra tài khoản nhà cung cấp đang hoạt động
    const { data: supplier, error: supErr } = await supabaseAdmin
      .from("suppliers")
      .select("id, name, is_active")
      .eq("user_id", user.id)
      .maybeSingle();

    if (supErr) {
      return json(500, {
        ok: false,
        error: `Lỗi kiểm tra nhà cung cấp: ${supErr.message}`,
      });
    }
    if (!supplier) {
      return json(403, {
        ok: false,
        error: `Tài khoản đang đăng nhập (${user.email ?? "unknown"}) không phải nhà cung cấp. Nếu bạn đang mở chung trình duyệt với Admin, hãy mở /ncc ở cửa sổ Ẩn danh (Incognito).`,
      });
    }
    if (!supplier.is_active) {
      return json(403, {
        ok: false,
        error: "Tài khoản nhà cung cấp đã bị khoá. Vui lòng liên hệ Dấu Trail.",
      });
    }

    // 2. Đọc dữ liệu multipart/form-data
    const form = await req.formData();
    const orderId = String(form.get("order_id") ?? "").trim();
    const action = String(form.get("action") ?? "status_update").trim();
    const targetStatus = String(form.get("target_status") ?? "").trim();
    const note = String(form.get("note") ?? "").trim();

    if (!orderId) {
      return json(400, { ok: false, error: "Thiếu mã đơn hàng (order_id)." });
    }

    const photos: File[] = [];
    for (const entry of form.getAll("photos")) {
      if (entry instanceof File && entry.size > 0) {
        if (!entry.type.startsWith("image/")) {
          return json(400, { ok: false, error: "Chỉ hỗ trợ tệp hình ảnh." });
        }
        if (entry.size > 10 * 1024 * 1024) {
          return json(400, {
            ok: false,
            error: "Mỗi ảnh tối đa 10 MB sau khi nén.",
          });
        }
        photos.push(entry);
      }
    }
    if (photos.length > 10) {
      return json(400, {
        ok: false,
        error: "Gửi tối đa 10 ảnh mỗi lần cập nhật.",
      });
    }

    // 3. Kiểm tra đơn thuộc đúng nhà cung cấp
    const { data: order, error: orderErr } = await supabaseAdmin
      .from("orders")
      .select("*")
      .eq("id", orderId)
      .maybeSingle();

    if (orderErr || !order || order.supplier_id !== supplier.id) {
      return json(403, {
        ok: false,
        error: "Đơn hàng không tồn tại hoặc không thuộc quyền xử lý của bạn.",
      });
    }

    // 4. Kiểm tra cài đặt require_photo và luật chuyển trạng thái
    const { data: settingsRow } = await supabaseAdmin
      .from("production_settings")
      .select("require_photo, telegram_chat_id")
      .eq("id", 1)
      .maybeSingle();
    const requirePhoto = settingsRow?.require_photo ?? true;

    let nextStatus = order.status as string;
    let nextConfirmedVersion = order.confirmed_version as number;
    let confirmedVersionLog: number | null = null;

    if (action === "status_update") {
      if (order.status === "completed") {
        return json(400, {
          ok: false,
          error: "Đơn đã hoàn thành, không thể chuyển trạng thái.",
        });
      }
      if (!SUPPLIER_ALLOWED_TARGETS.has(targetStatus)) {
        return json(403, {
          ok: false,
          error:
            "Nhà cung cấp chỉ được chuyển sang trạng thái Đang làm hoặc Chờ duyệt.",
        });
      }
      if (requirePhoto && photos.length === 0) {
        return json(400, {
          ok: false,
          error:
            "Quản trị viên đang bật bắt buộc ảnh tiến độ. Vui lòng đính kèm ít nhất 1 ảnh.",
        });
      }
      nextStatus = targetStatus;
    } else if (action === "confirm_requirements") {
      nextConfirmedVersion = order.requirements_version as number;
      confirmedVersionLog = order.requirements_version as number;
    } else if (action === "note_only") {
      if (!note && photos.length === 0) {
        return json(400, {
          ok: false,
          error: "Vui lòng nhập ghi chú hoặc đính kèm ảnh.",
        });
      }
    } else {
      return json(400, { ok: false, error: "Hành động không hợp lệ." });
    }

    // 5. Gửi sang nhóm Telegram (nếu lỗi → dừng ngay, không ghi DB)
    const botToken = (Deno.env.get("TELEGRAM_BOT_TOKEN") ?? "").trim();
    const chatId = (
      settingsRow?.telegram_chat_id ||
      Deno.env.get("TELEGRAM_CHAT_ID") ||
      ""
    ).trim();
    const adminAppUrl = (Deno.env.get("ADMIN_APP_URL") ?? "")
      .trim()
      .replace(/\/+$/, "");
    const rawAdminPath = (Deno.env.get("ADMIN_PATH") ?? "/studio-dt-portal")
      .trim()
      .replace(/\/+$/, "");
    const adminPath = rawAdminPath.startsWith("/")
      ? rawAdminPath
      : `/${rawAdminPath}`;

    const captionLines: string[] = [
      `📦 <b>${escapeHtml(order.code)}</b> — ${escapeHtml(order.title)}`,
      `🏭 NCC: <b>${escapeHtml(supplier.name)}</b>`,
    ];

    if (action === "confirm_requirements") {
      captionLines.push(
        `✅ <b>Đã xác nhận yêu cầu phiên bản v${order.requirements_version}</b>`
      );
    } else if (action === "status_update") {
      captionLines.push(
        `🔄 Trạng thái: ${escapeHtml(
          STATUS_LABELS[order.status] ?? order.status
        )} → <b>${escapeHtml(STATUS_LABELS[nextStatus] ?? nextStatus)}</b>`
      );
    } else {
      captionLines.push(
        `💬 Cập nhật (${escapeHtml(STATUS_LABELS[order.status] ?? order.status)})`
      );
    }

    if (note) {
      captionLines.push(`📝 Ghi chú: ${escapeHtml(note)}`);
    }

    if (/^https?:\/\//i.test(adminAppUrl)) {
      const orderUrl = `${adminAppUrl}${adminPath}/orders?order=${encodeURIComponent(
        order.id
      )}`;
      captionLines.push(`🔗 <a href="${orderUrl}">Mở đơn trên Admin</a>`);
    }

    const caption = captionLines.join("\n").slice(0, 1020);
    const savedPhotos: Array<{
      telegram_file_id: string;
      telegram_message_id: number;
    }> = [];
    let latestMessageId: number | null =
      order.latest_telegram_message_id ?? null;
    let telegramWarning: string | null = null;

    if (photos.length > 0) {
      if (!botToken || !chatId) {
        return json(503, {
          ok: false,
          error:
            "Chưa cấu hình Telegram Bot (TELEGRAM_BOT_TOKEN / TELEGRAM_CHAT_ID). Ảnh chưa gửi được nên cập nhật chưa hoàn tất — vui lòng báo quản trị viên.",
        });
      }

      if (photos.length === 1) {
        const tgForm = new FormData();
        tgForm.append("chat_id", chatId);
        tgForm.append("photo", photos[0], photos[0].name || "progress.jpg");
        tgForm.append("caption", caption);
        tgForm.append("parse_mode", "HTML");

        const tgRes = await fetch(
          `https://api.telegram.org/bot${botToken}/sendPhoto`,
          { method: "POST", body: tgForm }
        );
        const tgJson = await tgRes.json().catch(() => ({}));
        if (!tgRes.ok || !tgJson?.ok) {
          return json(502, {
            ok: false,
            error: `Gửi ảnh sang Telegram thất bại (${
              tgJson?.description || tgRes.status
            } | chat_id=${chatId}). Vui lòng kiểm tra TELEGRAM_CHAT_ID rồi bấm thử gửi lại.`,
          });
        }
        const msg = tgJson.result as TelegramMessage;
        const bestPhoto = msg.photo?.[msg.photo.length - 1];
        if (bestPhoto?.file_id && msg.message_id) {
          savedPhotos.push({
            telegram_file_id: bestPhoto.file_id,
            telegram_message_id: msg.message_id,
          });
          latestMessageId = msg.message_id;
        }
      } else {
        const tgForm = new FormData();
        tgForm.append("chat_id", chatId);
        const media = photos.map((file, idx) => {
          const field = `file${idx}`;
          tgForm.append(field, file, file.name || `progress_${idx}.jpg`);
          return {
            type: "photo",
            media: `attach://${field}`,
            ...(idx === 0 ? { caption, parse_mode: "HTML" } : {}),
          };
        });
        tgForm.append("media", JSON.stringify(media));

        const tgRes = await fetch(
          `https://api.telegram.org/bot${botToken}/sendMediaGroup`,
          { method: "POST", body: tgForm }
        );
        const tgJson = await tgRes.json().catch(() => ({}));
        if (!tgRes.ok || !tgJson?.ok) {
          return json(502, {
            ok: false,
            error: `Gửi nhóm ảnh sang Telegram thất bại (${
              tgJson?.description || tgRes.status
            }). Vui lòng bấm thử gửi lại.`,
          });
        }
        const msgs = (tgJson.result ?? []) as TelegramMessage[];
        for (const msg of msgs) {
          const bestPhoto = msg.photo?.[msg.photo.length - 1];
          if (bestPhoto?.file_id && msg.message_id) {
            savedPhotos.push({
              telegram_file_id: bestPhoto.file_id,
              telegram_message_id: msg.message_id,
            });
            latestMessageId = msg.message_id;
          }
        }
      }
    } else if (botToken && chatId) {
      const tgRes = await fetch(
        `https://api.telegram.org/bot${botToken}/sendMessage`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            chat_id: chatId,
            text: caption,
            parse_mode: "HTML",
            disable_web_page_preview: true,
          }),
        }
      );
      const tgJson = await tgRes.json().catch(() => ({}));
      if (!tgRes.ok || !tgJson?.ok) {
        return json(502, {
          ok: false,
          error: `Gửi thông báo Telegram thất bại (${
            tgJson?.description || tgRes.status
          }). Vui lòng thử lại.`,
        });
      }
    } else {
      telegramWarning = "Chưa cấu hình Telegram Bot nên chưa gửi thông báo nhóm.";
    }

    // 6. Ghi lịch sử cập nhật, mã ảnh và cập nhật đơn
    const finalNote =
      note ||
      (action === "confirm_requirements"
        ? `Đã xác nhận yêu cầu mới (v${order.requirements_version})`
        : "");

    const { data: updateRow, error: updErr } = await supabaseAdmin
      .from("order_updates")
      .insert({
        order_id: order.id,
        status: nextStatus,
        note: finalNote,
        sender_role: "supplier",
        sender_id: user.id,
        sender_name: supplier.name,
        confirmed_version: confirmedVersionLog,
      })
      .select("*")
      .single();

    if (updErr || !updateRow) {
      return json(500, {
        ok: false,
        error: `Lỗi ghi lịch sử cập nhật: ${updErr?.message}`,
      });
    }

    if (savedPhotos.length > 0) {
      await supabaseAdmin.from("update_photos").insert(
        savedPhotos.map((p) => ({
          update_id: updateRow.id,
          order_id: order.id,
          telegram_file_id: p.telegram_file_id,
          telegram_message_id: p.telegram_message_id,
        }))
      );
    }

    const { data: updatedOrder, error: ordUpdErr } = await supabaseAdmin
      .from("orders")
      .update({
        status: nextStatus,
        confirmed_version: nextConfirmedVersion,
        latest_telegram_message_id: latestMessageId,
        photo_count: (order.photo_count ?? 0) + savedPhotos.length,
        note_count: (order.note_count ?? 0) + (finalNote ? 1 : 0),
      })
      .eq("id", order.id)
      .select("*")
      .single();

    if (ordUpdErr) {
      return json(500, {
        ok: false,
        error: `Lỗi cập nhật trạng thái đơn: ${ordUpdErr.message}`,
      });
    }

    return json(200, {
      ok: true,
      order: updatedOrder,
      update: updateRow,
      photos_count: savedPhotos.length,
      telegram_warning: telegramWarning,
    });
  } catch (err) {
    return json(500, {
      ok: false,
      error: err instanceof Error ? err.message : "Lỗi máy chủ không xác định.",
    });
  }
});
