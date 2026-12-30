import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import {
  getAdminBasePath,
  isEmailAllowedAdmin,
  isSupabaseConfigured,
} from "@/lib/supabase/env";

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const adminBase = getAdminBasePath();

  // 1. Chặn hoàn toàn truy cập trực tiếp vào /admin hoặc /admin/* (trả 404 như không tồn tại)
  if (pathname === "/admin" || pathname.startsWith("/admin/")) {
    const notFoundUrl = request.nextUrl.clone();
    notFoundUrl.pathname = "/_not-found";
    const res = NextResponse.rewrite(notFoundUrl, { status: 404 });
    res.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
    return res;
  }

  // 2. Xử lý Cổng Nhà cung cấp (/ncc và /ncc/*)
  if (pathname === "/ncc" || pathname.startsWith("/ncc/")) {
    const isNccLogin =
      pathname === "/ncc/login" || pathname.startsWith("/ncc/login/");

    if (!isSupabaseConfigured()) {
      const res = NextResponse.next();
      res.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
      return res;
    }

    let nccRes = NextResponse.next({ request });
    nccRes.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
    nccRes.headers.set("Cache-Control", "no-store, max-age=0");

    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          getAll() {
            return request.cookies.getAll();
          },
          setAll(cookiesToSet) {
            cookiesToSet.forEach(({ name, value }) =>
              request.cookies.set(name, value)
            );
            nccRes = NextResponse.next({ request });
            nccRes.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
            nccRes.headers.set("Cache-Control", "no-store, max-age=0");
            cookiesToSet.forEach(({ name, value, options }) =>
              nccRes.cookies.set(name, value, options)
            );
          },
        },
      }
    );

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user && !isNccLogin) {
      const loginUrl = request.nextUrl.clone();
      loginUrl.pathname = "/ncc/login";
      const r = NextResponse.redirect(loginUrl);
      r.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
      return r;
    }

    return nccRes;
  }

  // 3. Chỉ xử lý các request đi qua đường dẫn quản trị bí mật (ADMIN_PATH)
  const isSecretAdmin =
    pathname === adminBase || pathname.startsWith(`${adminBase}/`);
  if (!isSecretAdmin) {
    return NextResponse.next();
  }

  const subPath = pathname.slice(adminBase.length); // "", "/login", "/orders", ...
  const internalPath = `/admin${subPath}`;
  const isLoginRoute = subPath === "/login" || subPath.startsWith("/login/");

  const rewriteUrl = request.nextUrl.clone();
  rewriteUrl.pathname = internalPath;

  if (!isSupabaseConfigured()) {
    const res = NextResponse.rewrite(rewriteUrl);
    res.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
    return res;
  }

  let supabaseResponse = NextResponse.rewrite(rewriteUrl);
  supabaseResponse.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
  supabaseResponse.headers.set("Cache-Control", "no-store, max-age=0");

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          );
          supabaseResponse = NextResponse.rewrite(rewriteUrl);
          supabaseResponse.headers.set(
            "X-Robots-Tag",
            "noindex, nofollow, noarchive"
          );
          supabaseResponse.headers.set("Cache-Control", "no-store, max-age=0");
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const isAllowed = Boolean(user && isEmailAllowedAdmin(user.email));

  if (!isAllowed && !isLoginRoute) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = `${adminBase}/login`;
    const redirectRes = NextResponse.redirect(loginUrl);
    redirectRes.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
    return redirectRes;
  }

  if (isAllowed && isLoginRoute) {
    const adminUrl = request.nextUrl.clone();
    adminUrl.pathname = adminBase;
    const redirectRes = NextResponse.redirect(adminUrl);
    redirectRes.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
    return redirectRes;
  }

  return supabaseResponse;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|images/).*)"],
};
