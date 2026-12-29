export function isSupabaseConfigured(): boolean {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  return Boolean(url && anonKey && !url.includes("your-project-ref"));
}

export function getAdminEmails(): string[] {
  const raw = process.env.ADMIN_EMAILS ?? "";
  return raw
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
}

export function isEmailAllowedAdmin(email: string | undefined | null): boolean {
  if (!email) return false;
  const list = getAdminEmails();
  // Fail-closed: nếu chưa cấu hình ADMIN_EMAILS thì không cho phép ai ghi/vào admin
  if (list.length === 0) return false;
  return list.includes(email.toLowerCase());
}

/**
 * Đường dẫn bí mật để vào trang quản trị (chỉ đọc ở server, không lộ ra bundle JS công khai).
 * Ví dụ: ADMIN_PATH=/studio-dt-portal
 */
export function getAdminBasePath(): string {
  const raw = (process.env.ADMIN_PATH || "/studio-dt-portal").trim();
  const withSlash = raw.startsWith("/") ? raw : `/${raw}`;
  const cleaned = withSlash.replace(/\/+$/, "");
  // Không cho phép đặt trùng /admin để tránh bị dò tự động
  if (!cleaned || cleaned === "/" || cleaned === "/admin") {
    return "/studio-dt-portal";
  }
  return cleaned;
}
