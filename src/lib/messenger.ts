export function messengerLink(baseUrl: string, ref?: string): string {
  const clean = (baseUrl || "https://m.me/100084940614676").trim();
  if (!ref) return clean;
  try {
    const url = new URL(clean);
    url.searchParams.set("ref", ref);
    return url.toString();
  } catch {
    const sep = clean.includes("?") ? "&" : "?";
    return `${clean}${sep}ref=${encodeURIComponent(ref)}`;
  }
}

export function zaloLink(phoneOrZalo: string): string {
  const trimmed = phoneOrZalo.trim();
  if (!trimmed) return "";
  if (trimmed.startsWith("http")) return trimmed;
  const digits = trimmed.replace(/\D/g, "");
  if (!digits) return "";
  return `https://zalo.me/${digits}`;
}

export function trackContact(ref: string) {
  if (typeof window === "undefined") return;
  const w = window as unknown as {
    fbq?: (action: string, event: string, params?: Record<string, string>) => void;
  };
  if (typeof w.fbq === "function") {
    w.fbq("track", "Contact", { content_name: ref });
  }
}
