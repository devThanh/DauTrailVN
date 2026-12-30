import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function json(status: number, body: Record<string, unknown>) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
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

    // Kiểm tra quyền Admin thông qua hàm SQL public.is_dautrail_admin()
    const supabaseCaller = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: `Bearer ${token}` } },
      auth: { persistSession: false, autoRefreshToken: false },
    });

    const { data: isAdmin, error: adminErr } = await supabaseCaller.rpc(
      "is_dautrail_admin"
    );
    if (adminErr || !isAdmin) {
      return json(403, {
        ok: false,
        error: "Chỉ tài khoản Quản trị viên mới được thực hiện thao tác này.",
      });
    }

    const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    const payload = await req.json();
    const action = String(payload?.action ?? "");

    if (action === "create") {
      const email = String(payload.email ?? "").trim().toLowerCase();
      const password = String(payload.password ?? "");
      const name = String(payload.name ?? "").trim();
      const contact = String(payload.contact ?? "").trim();

      if (!email || !name || password.length < 6) {
        return json(400, {
          ok: false,
          error: "Cần nhập tên nhà cung cấp, email hợp lệ và mật khẩu ≥ 6 ký tự.",
        });
      }

      const { data: createdUser, error: userErr } =
        await supabaseAdmin.auth.admin.createUser({
          email,
          password,
          email_confirm: true,
          user_metadata: { role: "supplier", name },
        });

      if (userErr || !createdUser.user) {
        return json(400, {
          ok: false,
          error: `Không tạo được tài khoản: ${userErr?.message ?? "Lỗi không rõ"}`,
        });
      }

      const { data: supplier, error: supErr } = await supabaseAdmin
        .from("suppliers")
        .insert({
          user_id: createdUser.user.id,
          name,
          contact,
          email,
          is_active: true,
        })
        .select("*")
        .single();

      if (supErr) {
        await supabaseAdmin.auth.admin.deleteUser(createdUser.user.id);
        return json(500, {
          ok: false,
          error: `Lỗi lưu nhà cung cấp: ${supErr.message}`,
        });
      }

      return json(200, { ok: true, supplier });
    }

    if (action === "toggle_active") {
      const supplierId = String(payload.supplier_id ?? "");
      const isActive = Boolean(payload.is_active);
      if (!supplierId) {
        return json(400, { ok: false, error: "Thiếu supplier_id." });
      }

      const { data: sup, error: supErr } = await supabaseAdmin
        .from("suppliers")
        .update({ is_active: isActive })
        .eq("id", supplierId)
        .select("*")
        .single();

      if (supErr || !sup) {
        return json(404, {
          ok: false,
          error: "Không tìm thấy nhà cung cấp.",
        });
      }

      // Khoá hoặc mở khoá luôn ở Supabase Auth để chặn đăng nhập tức thì
      const { error: banErr } = await supabaseAdmin.auth.admin.updateUserById(
        sup.user_id,
        {
          ban_duration: isActive ? "none" : "876000h",
        }
      );

      if (banErr) {
        return json(500, {
          ok: false,
          error: `Đã đổi trạng thái DB nhưng lỗi cập nhật Auth: ${banErr.message}`,
        });
      }

      return json(200, { ok: true, supplier: sup });
    }

    if (action === "update") {
      const supplierId = String(payload.supplier_id ?? "");
      const name = String(payload.name ?? "").trim();
      const contact = String(payload.contact ?? "").trim();
      if (!supplierId || !name) {
        return json(400, { ok: false, error: "Thiếu thông tin cần cập nhật." });
      }
      const { data: sup, error: updErr } = await supabaseAdmin
        .from("suppliers")
        .update({ name, contact })
        .eq("id", supplierId)
        .select("*")
        .single();

      if (updErr) {
        return json(500, { ok: false, error: updErr.message });
      }
      return json(200, { ok: true, supplier: sup });
    }

    if (action === "reset_password") {
      const supplierId = String(payload.supplier_id ?? "");
      const password = String(payload.password ?? "");
      if (!supplierId || password.length < 6) {
        return json(400, {
          ok: false,
          error: "Mật khẩu mới cần tối thiểu 6 ký tự.",
        });
      }
      const { data: sup } = await supabaseAdmin
        .from("suppliers")
        .select("user_id")
        .eq("id", supplierId)
        .single();
      if (!sup) {
        return json(404, { ok: false, error: "Không tìm thấy nhà cung cấp." });
      }
      const { error: pwErr } = await supabaseAdmin.auth.admin.updateUserById(
        sup.user_id,
        { password }
      );
      if (pwErr) {
        return json(500, { ok: false, error: pwErr.message });
      }
      return json(200, { ok: true });
    }

    return json(400, { ok: false, error: "Hành động không hợp lệ." });
  } catch (err) {
    return json(500, {
      ok: false,
      error: err instanceof Error ? err.message : "Lỗi máy chủ không xác định.",
    });
  }
});
