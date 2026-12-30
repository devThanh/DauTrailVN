"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  ExternalLink,
  Factory,
  FolderKanban,
  HelpCircle,
  Image as ImageIcon,
  LayoutTemplate,
  ListOrdered,
  Loader2,
  LogOut,
  Megaphone,
  MessageSquareQuote,
  Package,
  Plus,
  Save,
  Settings,
  Sparkles,
  Tag,
  Trash2,
  XCircle,
} from "lucide-react";
import { saveContent, signOutAction } from "@/app/admin/actions";
import { toSlug, type ProductStatus, type SiteContent } from "@/lib/schema";
import {
  ListItemControls,
  SectionCard,
  TextArea,
  TextField,
  ToggleField,
} from "./fields";
import { ImageUploader } from "./ImageUploader";

type TabId =
  | "settings"
  | "hero"
  | "marquee"
  | "categories"
  | "products"
  | "gallery"
  | "testimonials"
  | "process"
  | "faq"
  | "finalCta";

const TABS: Array<{ id: TabId; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: "settings", label: "Logo, Cài đặt & SEO", icon: Settings },
  { id: "hero", label: "Hero & HUD 3D", icon: LayoutTemplate },
  { id: "marquee", label: "Dải tên giải", icon: Tag },
  { id: "categories", label: "Danh mục", icon: FolderKanban },
  { id: "products", label: "Sản phẩm", icon: Package },
  { id: "gallery", label: "Thư viện ảnh", icon: ImageIcon },
  { id: "testimonials", label: "Feedback", icon: MessageSquareQuote },
  { id: "process", label: "Quy trình", icon: ListOrdered },
  { id: "faq", label: "FAQ", icon: HelpCircle },
  { id: "finalCta", label: "CTA cuối", icon: Megaphone },
];

function uid(prefix: string) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

function moveItem<T>(arr: T[], from: number, to: number): T[] {
  if (to < 0 || to >= arr.length) return arr;
  const copy = [...arr];
  const [item] = copy.splice(from, 1);
  copy.splice(to, 0, item);
  return copy;
}

export function AdminEditor({
  initialContent,
  userEmail,
  adminBasePath = "/studio-dt-portal",
}: {
  initialContent: SiteContent;
  userEmail: string;
  adminBasePath?: string;
}) {
  const [content, setContent] = useState<SiteContent>(initialContent);
  const [tab, setTab] = useState<TabId>("settings");
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ type: "ok" | "err"; msg: string } | null>(null);
  const [marqueeInput, setMarqueeInput] = useState("");
  const [productCatFilter, setProductCatFilter] = useState("all");

  useEffect(() => {
    const handler = (e: BeforeUnloadEvent) => {
      if (!dirty) return;
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [dirty]);

  const showToast = (type: "ok" | "err", msg: string) => {
    setToast({ type, msg });
    window.setTimeout(() => setToast(null), 4000);
  };

  const update = (updater: (prev: SiteContent) => SiteContent) => {
    setContent((prev) => updater(prev));
    setDirty(true);
  };

  const handleSave = async () => {
    setSaving(true);
    const res = await saveContent(content);
    setSaving(false);
    if (res.ok) {
      setDirty(false);
      showToast("ok", "Đã lưu thay đổi & cập nhật landing page!");
    } else {
      showToast("err", res.error || "Lưu thất bại.");
    }
  };

  const filteredProducts =
    productCatFilter === "all"
      ? content.products
      : content.products.filter((p) => p.categoryId === productCatFilter);

  return (
    <div className="min-h-screen bg-[#0E121D] text-[#E6E8F0]">
      {/* Sticky Top Bar */}
      <header className="sticky top-0 z-30 border-b border-[#2B334A] bg-[#0E121D]/92 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <span className="font-display text-lg uppercase tracking-wide text-[#E6E8F0]">
              {content.settings.brandName}
            </span>
            <div className="hidden items-center gap-1 rounded-full border border-[#2B334A] bg-[#131826] p-1 sm:flex">
              <span className="rounded-full bg-[#E07A5F] px-3 py-1 text-[11px] font-semibold text-[#120A08]">
                Landing CMS
              </span>
              <Link
                href={`${adminBasePath}/orders`}
                className="inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-semibold text-[#A5ACC4] transition hover:text-[#E6E8F0]"
              >
                <Factory className="h-3 w-3" />
                <span>Đơn sản xuất</span>
              </Link>
            </div>
            {dirty && (
              <span className="rounded-full bg-[#D8B49A]/15 px-2.5 py-0.5 text-[11px] font-semibold text-[#D8B49A]">
                Chưa lưu
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <span className="hidden text-xs text-[#A5ACC4] lg:inline">{userEmail}</span>
            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#2B334A] bg-[#131826] px-3.5 py-2 text-xs font-semibold text-[#E6E8F0] transition hover:border-[#E07A5F]/50"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Xem trang</span>
            </Link>
            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className="btn-volt inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold disabled:opacity-60 sm:px-5"
            >
              {saving ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Save className="h-3.5 w-3.5" />
              )}
              <span>{saving ? "Đang lưu..." : "Lưu thay đổi"}</span>
            </button>
            <form action={signOutAction}>
              <button
                type="submit"
                aria-label="Đăng xuất"
                title="Đăng xuất"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#2B334A] bg-[#131826] text-[#A5ACC4] transition hover:border-red-500/40 hover:text-red-400"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </form>
          </div>
        </div>
      </header>

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 rounded-2xl border border-[#2B334A] bg-[#131826] px-4 py-3 text-sm font-medium shadow-2xl">
          {toast.type === "ok" ? (
            <CheckCircle2 className="h-5 w-5 text-[#E07A5F]" />
          ) : (
            <XCircle className="h-5 w-5 text-red-400" />
          )}
          <span>{toast.msg}</span>
        </div>
      )}

      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-4 py-6 sm:px-6 lg:grid-cols-12">
        {/* Sidebar Navigation */}
        <aside className="lg:col-span-3">
          <nav className="flex gap-1.5 overflow-x-auto pb-2 no-scrollbar lg:sticky lg:top-22 lg:flex-col lg:overflow-visible">
            {TABS.map(({ id, label, icon: Icon }) => {
              const active = tab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setTab(id)}
                  className={`flex shrink-0 items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-left text-sm font-medium transition ${
                    active
                      ? "border-[#E07A5F]/50 bg-[#E07A5F]/10 text-[#E07A5F]"
                      : "border-transparent bg-transparent text-[#A5ACC4] hover:bg-[#131826] hover:text-[#E6E8F0]"
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{label}</span>
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Main Editor Area */}
        <main className="space-y-6 pb-20 lg:col-span-9">
          {tab === "settings" && (
            <>
              <SectionCard
                title="Logo & Nhận diện thương hiệu"
                description="Tải lên logo trang web (hỗ trợ cả logo vuông hoặc logo ngang nền trong PNG/WebP), chỉnh kích thước và xem trước trực tiếp."
              >
                {/* Live Header Preview */}
                <div className="mb-5 rounded-2xl border border-[#2B334A] bg-[#0E121D] p-4">
                  <div className="mb-2 text-[10px] font-semibold uppercase tracking-widest text-[#A5ACC4]">
                    Xem trước thanh menu
                  </div>
                  <div className="flex items-center justify-between rounded-xl border border-[#2B334A] bg-[#131826]/80 px-4 py-3">
                    <div className="flex items-center gap-2.5">
                      {content.settings.logoUrl ? (
                        <img
                          src={content.settings.logoUrl}
                          alt={content.settings.brandName}
                          style={{ height: `${content.settings.logoHeight || 36}px` }}
                          className="w-auto max-w-[180px] object-contain"
                        />
                      ) : (
                        <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#E07A5F]/40 bg-[#0E121D] text-xs font-bold text-[#E07A5F]">
                          LOGO
                        </span>
                      )}
                      {(!content.settings.logoUrl ||
                        content.settings.showBrandNameWithLogo !== false) && (
                        <span className="font-display text-xl uppercase tracking-wide text-[#E6E8F0]">
                          {content.settings.brandName}
                        </span>
                      )}
                    </div>
                    <span className="rounded-full bg-[#E07A5F] px-3 py-1 text-[11px] font-bold text-[#0E121D]">
                      Nhắn Messenger
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <TextField
                    label="Tên thương hiệu"
                    value={content.settings.brandName}
                    onChange={(v) =>
                      update((p) => ({ ...p, settings: { ...p.settings, brandName: v } }))
                    }
                  />
                  <div>
                    <span className="mb-1.5 flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-[#A5ACC4]">
                      <span>Chiều cao logo</span>
                      <span className="tabular-nums text-[#E07A5F]">
                        {content.settings.logoHeight || 36}px
                      </span>
                    </span>
                    <input
                      type="range"
                      min={24}
                      max={64}
                      step={2}
                      value={content.settings.logoHeight || 36}
                      onChange={(e) =>
                        update((p) => ({
                          ...p,
                          settings: { ...p.settings, logoHeight: Number(e.target.value) },
                        }))
                      }
                      className="mt-2 w-full accent-[#E07A5F]"
                    />
                  </div>
                </div>

                <div className="mt-4">
                  <ToggleField
                    label="Hiển thị chữ tên thương hiệu bên cạnh logo (tắt nếu logo đã có sẵn chữ)"
                    checked={content.settings.showBrandNameWithLogo !== false}
                    onChange={(checked) =>
                      update((p) => ({
                        ...p,
                        settings: { ...p.settings, showBrandNameWithLogo: checked },
                      }))
                    }
                  />
                </div>

                <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-2">
                  <ImageUploader
                    label="Logo chính (Header & Footer)"
                    section="brand"
                    value={content.settings.logoUrl ? [content.settings.logoUrl] : []}
                    onChange={(urls) =>
                      update((p) => ({
                        ...p,
                        settings: { ...p.settings, logoUrl: urls[0] ?? "" },
                      }))
                    }
                  />
                  <ImageUploader
                    label="Favicon (icon nhỏ trên tab trình duyệt)"
                    section="brand"
                    value={content.settings.faviconUrl ? [content.settings.faviconUrl] : []}
                    onChange={(urls) =>
                      update((p) => ({
                        ...p,
                        settings: { ...p.settings, faviconUrl: urls[0] ?? "" },
                      }))
                    }
                  />
                </div>
              </SectionCard>

              <SectionCard
                title="Liên hệ & Messenger"
                description="Mọi nút kêu gọi nhắn tin trên landing page sẽ sử dụng Link Messenger bên dưới."
              >
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <TextField
                    label="Link Messenger (quan trọng)"
                    type="url"
                    value={content.settings.messengerUrl}
                    onChange={(v) =>
                      update((p) => ({ ...p, settings: { ...p.settings, messengerUrl: v } }))
                    }
                    placeholder="https://m.me/100084940614676"
                    hint="Hệ thống tự gắn ?ref=<vị-trí> để theo dõi khách bấm từ nút nào."
                  />
                  <TextField
                    label="Link Fanpage Facebook"
                    type="url"
                    value={content.settings.facebookUrl}
                    onChange={(v) =>
                      update((p) => ({ ...p, settings: { ...p.settings, facebookUrl: v } }))
                    }
                  />
                  <TextField
                    label="Số điện thoại"
                    type="tel"
                    value={content.settings.phone}
                    onChange={(v) => update((p) => ({ ...p, settings: { ...p.settings, phone: v } }))}
                    placeholder="09xx xxx xxx"
                  />
                  <TextField
                    label="Số Zalo hoặc Link Zalo"
                    value={content.settings.zalo}
                    onChange={(v) => update((p) => ({ ...p, settings: { ...p.settings, zalo: v } }))}
                    placeholder="09xxxxxxxx"
                  />
                  <TextField
                    label="Meta Pixel ID (tuỳ chọn)"
                    value={content.settings.fbPixelId}
                    onChange={(v) =>
                      update((p) => ({ ...p, settings: { ...p.settings, fbPixelId: v } }))
                    }
                    placeholder="123456789012345"
                    hint="Nếu điền, mỗi lần bấm CTA Messenger sẽ bắn event Contact."
                  />
                  <TextField
                    label="Địa chỉ / Khu vực giao hàng"
                    value={content.settings.address}
                    onChange={(v) =>
                      update((p) => ({ ...p, settings: { ...p.settings, address: v } }))
                    }
                  />
                </div>
              </SectionCard>

              <SectionCard
                title="SEO & Ảnh chia sẻ Facebook"
                description="Hiển thị khi gửi link landing page qua Messenger / Facebook / Google."
              >
                <div className="space-y-4">
                  <TextField
                    label="Tiêu đề trang (Title)"
                    value={content.settings.seo.title}
                    onChange={(v) =>
                      update((p) => ({
                        ...p,
                        settings: { ...p.settings, seo: { ...p.settings.seo, title: v } },
                      }))
                    }
                  />
                  <TextArea
                    label="Mô tả (Description)"
                    value={content.settings.seo.description}
                    onChange={(v) =>
                      update((p) => ({
                        ...p,
                        settings: { ...p.settings, seo: { ...p.settings.seo, description: v } },
                      }))
                    }
                  />
                  <ImageUploader
                    label="Ảnh OG Thumbnail (1200×630 khuyến nghị)"
                    section="seo"
                    value={content.settings.seo.ogImage ? [content.settings.seo.ogImage] : []}
                    onChange={(urls) =>
                      update((p) => ({
                        ...p,
                        settings: {
                          ...p.settings,
                          seo: { ...p.settings.seo, ogImage: urls[0] ?? "" },
                        },
                      }))
                    }
                  />
                </div>
              </SectionCard>
            </>
          )}

          {tab === "hero" && (
            <SectionCard
              title="Nội dung Hero & Chỉ số 3D HUD"
              description="Phần đầu trang hiển thị ngay cạnh mô hình địa hình 3D Three.js."
            >
              <div className="space-y-4">
                <TextField
                  label="Nhãn nhỏ phía trên (Eyebrow)"
                  value={content.hero.eyebrow}
                  onChange={(v) => update((p) => ({ ...p, hero: { ...p.hero, eyebrow: v } }))}
                />
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <TextField
                    label="Tiêu đề chính"
                    value={content.hero.title}
                    onChange={(v) => update((p) => ({ ...p, hero: { ...p.hero, title: v } }))}
                  />
                  <TextField
                    label="Dòng nhấn màu xanh neon"
                    value={content.hero.highlight}
                    onChange={(v) => update((p) => ({ ...p, hero: { ...p.hero, highlight: v } }))}
                  />
                </div>
                <TextArea
                  label="Mô tả ngắn"
                  value={content.hero.subtitle}
                  onChange={(v) => update((p) => ({ ...p, hero: { ...p.hero, subtitle: v } }))}
                />
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <TextField
                    label="Chữ nút Messenger chính"
                    value={content.hero.ctaLabel}
                    onChange={(v) => update((p) => ({ ...p, hero: { ...p.hero, ctaLabel: v } }))}
                  />
                  <TextField
                    label="Chữ nút phụ (cuộn xuống sản phẩm)"
                    value={content.hero.secondaryCtaLabel}
                    onChange={(v) =>
                      update((p) => ({ ...p, hero: { ...p.hero, secondaryCtaLabel: v } }))
                    }
                  />
                </div>
                <TextField
                  label="Tên cung đường trên HUD 3D"
                  value={content.hero.routeName}
                  onChange={(v) => update((p) => ({ ...p, hero: { ...p.hero, routeName: v } }))}
                />

                <div className="border-t border-[#2B334A] pt-4">
                  <div className="mb-3 flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase tracking-wider text-[#A5ACC4]">
                      3 chỉ số HUD (tối đa 3 hiển thị đẹp nhất)
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        update((p) => ({
                          ...p,
                          hero: {
                            ...p.hero,
                            stats: [...p.hero.stats, { label: "Mới", value: "0 m" }],
                          },
                        }))
                      }
                      className="inline-flex items-center gap-1 rounded-full border border-[#2B334A] bg-[#0E121D] px-3 py-1 text-xs font-semibold text-[#E07A5F]"
                    >
                      <Plus className="h-3.5 w-3.5" /> Thêm chỉ số
                    </button>
                  </div>
                  <div className="space-y-2.5">
                    {content.hero.stats.map((st, idx) => (
                      <div
                        key={idx}
                        className="flex flex-wrap items-end gap-2.5 rounded-xl border border-[#2B334A] bg-[#0E121D] p-3"
                      >
                        <div className="min-w-[140px] flex-1">
                          <TextField
                            label="Nhãn"
                            value={st.label}
                            onChange={(v) =>
                              update((p) => {
                                const stats = [...p.hero.stats];
                                stats[idx] = { ...stats[idx], label: v };
                                return { ...p, hero: { ...p.hero, stats } };
                              })
                            }
                          />
                        </div>
                        <div className="min-w-[140px] flex-1">
                          <TextField
                            label="Giá trị"
                            value={st.value}
                            onChange={(v) =>
                              update((p) => {
                                const stats = [...p.hero.stats];
                                stats[idx] = { ...stats[idx], value: v };
                                return { ...p, hero: { ...p.hero, stats } };
                              })
                            }
                          />
                        </div>
                        <ListItemControls
                          index={idx}
                          total={content.hero.stats.length}
                          onMoveUp={() =>
                            update((p) => ({
                              ...p,
                              hero: { ...p.hero, stats: moveItem(p.hero.stats, idx, idx - 1) },
                            }))
                          }
                          onMoveDown={() =>
                            update((p) => ({
                              ...p,
                              hero: { ...p.hero, stats: moveItem(p.hero.stats, idx, idx + 1) },
                            }))
                          }
                          onDelete={() =>
                            update((p) => ({
                              ...p,
                              hero: {
                                ...p.hero,
                                stats: p.hero.stats.filter((_, i) => i !== idx),
                              },
                            }))
                          }
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </SectionCard>
          )}

          {tab === "marquee" && (
            <SectionCard
              title="Dải chữ chạy tên các giải trail"
              description="Tăng độ uy tín với danh sách các giải bạn đã/nhận dựng mô hình."
            >
              <div className="flex gap-2">
                <input
                  type="text"
                  value={marqueeInput}
                  onChange={(e) => setMarqueeInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && marqueeInput.trim()) {
                      e.preventDefault();
                      update((p) => ({ ...p, marquee: [...p.marquee, marqueeInput.trim()] }));
                      setMarqueeInput("");
                    }
                  }}
                  placeholder="Nhập tên giải (vd: Mù Cang Chải Ultra)..."
                  className="flex-1 rounded-xl border border-[#2B334A] bg-[#0E121D] px-3.5 py-2.5 text-sm text-[#E6E8F0] outline-none focus:border-[#E07A5F]/70"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!marqueeInput.trim()) return;
                    update((p) => ({ ...p, marquee: [...p.marquee, marqueeInput.trim()] }));
                    setMarqueeInput("");
                  }}
                  className="btn-volt rounded-xl px-4 py-2 text-sm font-bold"
                >
                  Thêm
                </button>
              </div>
              <div className="mt-4 space-y-2">
                {content.marquee.map((name, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between gap-3 rounded-xl border border-[#2B334A] bg-[#0E121D] px-3.5 py-2"
                  >
                    <input
                      type="text"
                      value={name}
                      onChange={(e) =>
                        update((p) => {
                          const marquee = [...p.marquee];
                          marquee[idx] = e.target.value;
                          return { ...p, marquee };
                        })
                      }
                      className="flex-1 bg-transparent text-sm text-[#E6E8F0] outline-none"
                    />
                    <ListItemControls
                      index={idx}
                      total={content.marquee.length}
                      onMoveUp={() =>
                        update((p) => ({ ...p, marquee: moveItem(p.marquee, idx, idx - 1) }))
                      }
                      onMoveDown={() =>
                        update((p) => ({ ...p, marquee: moveItem(p.marquee, idx, idx + 1) }))
                      }
                      onDelete={() =>
                        update((p) => ({
                          ...p,
                          marquee: p.marquee.filter((_, i) => i !== idx),
                        }))
                      }
                    />
                  </div>
                ))}
              </div>
            </SectionCard>
          )}

          {tab === "categories" && (
            <SectionCard
              title="Danh mục & Mẫu thông số"
              description="Thêm bất kỳ dòng sản phẩm mới nào sau này (vd: Áo chạy trail, Cúp pha lê, Phụ kiện...) kèm bộ thông số mặc định riêng."
              action={
                <button
                  type="button"
                  onClick={() =>
                    update((p) => {
                      const id = uid("cat");
                      return {
                        ...p,
                        categories: [
                          ...p.categories,
                          {
                            id,
                            slug: id,
                            name: "Danh mục mới",
                            description: "",
                            specTemplates: ["Kích thước", "Chất liệu"],
                            isActive: true,
                          },
                        ],
                      };
                    })
                  }
                  className="btn-volt inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold"
                >
                  <Plus className="h-4 w-4" /> Thêm danh mục
                </button>
              }
            >
              <div className="space-y-4">
                {content.categories.map((cat, idx) => (
                  <div
                    key={cat.id}
                    className="rounded-2xl border border-[#2B334A] bg-[#0E121D] p-4"
                  >
                    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-3">
                        <span className="text-xs font-mono text-[#A5ACC4]">ID: {cat.id}</span>
                        <ToggleField
                          label={cat.isActive ? "Đang hiện" : "Đang ẩn"}
                          checked={cat.isActive}
                          onChange={(checked) =>
                            update((p) => {
                              const categories = [...p.categories];
                              categories[idx] = { ...categories[idx], isActive: checked };
                              return { ...p, categories };
                            })
                          }
                        />
                      </div>
                      <ListItemControls
                        index={idx}
                        total={content.categories.length}
                        onMoveUp={() =>
                          update((p) => ({
                            ...p,
                            categories: moveItem(p.categories, idx, idx - 1),
                          }))
                        }
                        onMoveDown={() =>
                          update((p) => ({
                            ...p,
                            categories: moveItem(p.categories, idx, idx + 1),
                          }))
                        }
                        onDelete={() =>
                          update((p) => ({
                            ...p,
                            categories: p.categories.filter((_, i) => i !== idx),
                          }))
                        }
                      />
                    </div>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <TextField
                        label="Tên danh mục"
                        value={cat.name}
                        onChange={(v) =>
                          update((p) => {
                            const categories = [...p.categories];
                            categories[idx] = {
                              ...categories[idx],
                              name: v,
                              slug: categories[idx].slug || toSlug(v),
                            };
                            return { ...p, categories };
                          })
                        }
                      />
                      <TextField
                        label="Slug (đường dẫn)"
                        value={cat.slug}
                        onChange={(v) =>
                          update((p) => {
                            const categories = [...p.categories];
                            categories[idx] = { ...categories[idx], slug: toSlug(v) };
                            return { ...p, categories };
                          })
                        }
                        placeholder="mo-hinh-route-3d"
                      />
                      <TextField
                        label="Mô tả ngắn"
                        value={cat.description}
                        onChange={(v) =>
                          update((p) => {
                            const categories = [...p.categories];
                            categories[idx] = { ...categories[idx], description: v };
                            return { ...p, categories };
                          })
                        }
                      />
                      <TextField
                        label="Mẫu thông số mặc định (cách nhau dấu phẩy)"
                        value={cat.specTemplates.join(", ")}
                        onChange={(v) =>
                          update((p) => {
                            const categories = [...p.categories];
                            categories[idx] = {
                              ...categories[idx],
                              specTemplates: v
                                .split(",")
                                .map((s) => s.trim())
                                .filter(Boolean),
                            };
                            return { ...p, categories };
                          })
                        }
                        placeholder="Kích thước, Chất liệu, Màu sắc"
                        hint="Dùng để điền nhanh thông số khi thêm sản phẩm thuộc danh mục này."
                      />
                    </div>
                  </div>
                ))}
              </div>
            </SectionCard>
          )}

          {tab === "products" && (
            <SectionCard
              title={`Quản lý sản phẩm (${content.products.length})`}
              description="Hỗ trợ đa loại sản phẩm: thông số kỹ thuật động, nhiều phiên bản/size, trạng thái hiển thị và trang chi tiết riêng /san-pham/<slug>."
              action={
                <button
                  type="button"
                  onClick={() => {
                    const targetCatId =
                      productCatFilter === "all"
                        ? (content.categories[0]?.id ?? "route-3d")
                        : productCatFilter;
                    const cat = content.categories.find((c) => c.id === targetCatId);
                    const id = uid("sp");
                    update((p) => ({
                      ...p,
                      products: [
                        {
                          id,
                          slug: id,
                          categoryId: targetCatId,
                          name: "Sản phẩm mới",
                          description: "Mô tả ngắn về chất liệu, kích thước và tuỳ chọn cá nhân hoá.",
                          priceText: "Inbox báo giá",
                          badge: "",
                          images: [],
                          specs: (cat?.specTemplates ?? []).map((label) => ({
                            label,
                            value: "",
                          })),
                          variants: [],
                          ctaLabel: "",
                          status: "active",
                          featured: false,
                          customFields: {},
                        },
                        ...p.products,
                      ],
                    }));
                  }}
                  className="btn-volt inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold"
                >
                  <Plus className="h-4 w-4" /> Thêm sản phẩm
                </button>
              }
            >
              <div className="mb-4 flex gap-2 overflow-x-auto pb-1 no-scrollbar">
                <button
                  type="button"
                  onClick={() => setProductCatFilter("all")}
                  className={`shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-semibold ${
                    productCatFilter === "all"
                      ? "border-[#E07A5F] bg-[#E07A5F] text-[#0E121D]"
                      : "border-[#2B334A] bg-[#0E121D] text-[#A5ACC4]"
                  }`}
                >
                  Tất cả
                </button>
                {content.categories.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setProductCatFilter(c.id)}
                    className={`shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-semibold ${
                      productCatFilter === c.id
                        ? "border-[#E07A5F] bg-[#E07A5F] text-[#0E121D]"
                        : "border-[#2B334A] bg-[#0E121D] text-[#A5ACC4]"
                    }`}
                  >
                    {c.name}
                  </button>
                ))}
              </div>

              <div className="space-y-5">
                {filteredProducts.map((prod) => {
                  const realIdx = content.products.findIndex((x) => x.id === prod.id);
                  const prodCat = content.categories.find((c) => c.id === prod.categoryId);
                  return (
                    <div
                      key={prod.id}
                      className="rounded-2xl border border-[#2B334A] bg-[#0E121D] p-4 sm:p-5"
                    >
                      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-[#2B334A] pb-3">
                        <div className="flex flex-wrap items-center gap-2.5">
                          <span className="text-sm font-bold text-[#E6E8F0]">{prod.name}</span>
                          <span className="rounded bg-[#131826] px-2 py-0.5 text-[11px] font-mono text-[#A5ACC4]">
                            /san-pham/{prod.slug || prod.id}
                          </span>
                        </div>
                        <ListItemControls
                          index={realIdx}
                          total={content.products.length}
                          onMoveUp={() =>
                            update((p) => ({
                              ...p,
                              products: moveItem(p.products, realIdx, realIdx - 1),
                            }))
                          }
                          onMoveDown={() =>
                            update((p) => ({
                              ...p,
                              products: moveItem(p.products, realIdx, realIdx + 1),
                            }))
                          }
                          onDelete={() =>
                            update((p) => ({
                              ...p,
                              products: p.products.filter((x) => x.id !== prod.id),
                            }))
                          }
                          deleteConfirmLabel={`Xoá sản phẩm "${prod.name}"?`}
                        />
                      </div>

                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <TextField
                          label="Tên sản phẩm"
                          value={prod.name}
                          onChange={(v) =>
                            update((p) => {
                              const products = [...p.products];
                              products[realIdx] = { ...products[realIdx], name: v };
                              return { ...p, products };
                            })
                          }
                        />
                        <TextField
                          label="Slug URL (/san-pham/<slug>)"
                          value={prod.slug}
                          onChange={(v) =>
                            update((p) => {
                              const products = [...p.products];
                              products[realIdx] = { ...products[realIdx], slug: toSlug(v) };
                              return { ...p, products };
                            })
                          }
                          placeholder="sa-ban-de-oc-cho"
                        />
                        <label className="block">
                          <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#A5ACC4]">
                            Danh mục
                          </span>
                          <select
                            value={prod.categoryId}
                            onChange={(e) =>
                              update((p) => {
                                const products = [...p.products];
                                products[realIdx] = {
                                  ...products[realIdx],
                                  categoryId: e.target.value,
                                };
                                return { ...p, products };
                              })
                            }
                            className="w-full rounded-xl border border-[#2B334A] bg-[#0E121D] px-3.5 py-2.5 text-sm text-[#E6E8F0] outline-none focus:border-[#E07A5F]/70"
                          >
                            {content.categories.map((c) => (
                              <option key={c.id} value={c.id}>
                                {c.name}
                              </option>
                            ))}
                          </select>
                        </label>
                        <label className="block">
                          <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#A5ACC4]">
                            Trạng thái
                          </span>
                          <select
                            value={prod.status}
                            onChange={(e) =>
                              update((p) => {
                                const products = [...p.products];
                                products[realIdx] = {
                                  ...products[realIdx],
                                  status: e.target.value as ProductStatus,
                                };
                                return { ...p, products };
                              })
                            }
                            className="w-full rounded-xl border border-[#2B334A] bg-[#0E121D] px-3.5 py-2.5 text-sm text-[#E6E8F0] outline-none focus:border-[#E07A5F]/70"
                          >
                            <option value="active">Đang bán (hiển thị)</option>
                            <option value="draft">Bản nháp (ẩn khỏi web)</option>
                            <option value="out_of_stock">Tạm hết hàng</option>
                          </select>
                        </label>
                        <TextField
                          label="Giá hiển thị"
                          value={prod.priceText}
                          onChange={(v) =>
                            update((p) => {
                              const products = [...p.products];
                              products[realIdx] = { ...products[realIdx], priceText: v };
                              return { ...p, products };
                            })
                          }
                          placeholder="Inbox báo giá / Từ 850k"
                        />
                        <TextField
                          label="Nhãn nổi bật (tuỳ chọn)"
                          value={prod.badge}
                          onChange={(v) =>
                            update((p) => {
                              const products = [...p.products];
                              products[realIdx] = { ...products[realIdx], badge: v };
                              return { ...p, products };
                            })
                          }
                          placeholder="Bán chạy / Mới / Custom CLB"
                        />
                      </div>

                      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <TextField
                          label="Chữ nút Messenger riêng (tuỳ chọn)"
                          value={prod.ctaLabel}
                          onChange={(v) =>
                            update((p) => {
                              const products = [...p.products];
                              products[realIdx] = { ...products[realIdx], ctaLabel: v };
                              return { ...p, products };
                            })
                          }
                          placeholder="Mặc định: Nhắn tư vấn"
                        />
                        <div className="flex items-end pb-1">
                          <ToggleField
                            label="Đánh dấu nổi bật (Featured)"
                            checked={prod.featured}
                            onChange={(checked) =>
                              update((p) => {
                                const products = [...p.products];
                                products[realIdx] = { ...products[realIdx], featured: checked };
                                return { ...p, products };
                              })
                            }
                          />
                        </div>
                      </div>

                      <div className="mt-4">
                        <TextArea
                          label="Mô tả ngắn"
                          rows={2}
                          value={prod.description}
                          onChange={(v) =>
                            update((p) => {
                              const products = [...p.products];
                              products[realIdx] = { ...products[realIdx], description: v };
                              return { ...p, products };
                            })
                          }
                        />
                      </div>

                      {/* Dynamic Specs Editor */}
                      <div className="mt-5 rounded-xl border border-[#2B334A] bg-[#131826] p-4">
                        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                          <span className="text-xs font-semibold uppercase tracking-wider text-[#A5ACC4]">
                            Thông số kỹ thuật ({prod.specs.length})
                          </span>
                          <div className="flex gap-2">
                            {prodCat && prodCat.specTemplates.length > 0 && (
                              <button
                                type="button"
                                onClick={() =>
                                  update((p) => {
                                    const products = [...p.products];
                                    const existingLabels = new Set(
                                      products[realIdx].specs.map((s) => s.label)
                                    );
                                    const added = prodCat.specTemplates
                                      .filter((l) => !existingLabels.has(l))
                                      .map((label) => ({ label, value: "" }));
                                    products[realIdx] = {
                                      ...products[realIdx],
                                      specs: [...products[realIdx].specs, ...added],
                                    };
                                    return { ...p, products };
                                  })
                                }
                                className="inline-flex items-center gap-1 rounded-full border border-[#2B334A] bg-[#0E121D] px-3 py-1 text-[11px] font-semibold text-[#E6E8F0] hover:border-[#E07A5F]/50"
                              >
                                <Sparkles className="h-3 w-3 text-[#E07A5F]" />
                                Điền theo danh mục
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() =>
                                update((p) => {
                                  const products = [...p.products];
                                  products[realIdx] = {
                                    ...products[realIdx],
                                    specs: [
                                      ...products[realIdx].specs,
                                      { label: "Thuộc tính", value: "" },
                                    ],
                                  };
                                  return { ...p, products };
                                })
                              }
                              className="inline-flex items-center gap-1 rounded-full border border-[#2B334A] bg-[#0E121D] px-3 py-1 text-[11px] font-semibold text-[#E07A5F]"
                            >
                              <Plus className="h-3 w-3" /> Thêm thông số
                            </button>
                          </div>
                        </div>

                        {prod.specs.length === 0 ? (
                          <p className="text-xs text-[#A5ACC4]">
                            Chưa có thông số nào (ví dụ: Kích thước, Chất liệu, Size, Màu sắc...).
                          </p>
                        ) : (
                          <div className="space-y-2">
                            {prod.specs.map((sp, sIdx) => (
                              <div key={sIdx} className="flex items-center gap-2">
                                <input
                                  type="text"
                                  value={sp.label}
                                  onChange={(e) =>
                                    update((p) => {
                                      const products = [...p.products];
                                      const specs = [...products[realIdx].specs];
                                      specs[sIdx] = { ...specs[sIdx], label: e.target.value };
                                      products[realIdx] = { ...products[realIdx], specs };
                                      return { ...p, products };
                                    })
                                  }
                                  placeholder="Tên thông số"
                                  className="w-1/3 rounded-lg border border-[#2B334A] bg-[#0E121D] px-3 py-1.5 text-xs text-[#E6E8F0] outline-none focus:border-[#E07A5F]/60"
                                />
                                <input
                                  type="text"
                                  value={sp.value}
                                  onChange={(e) =>
                                    update((p) => {
                                      const products = [...p.products];
                                      const specs = [...products[realIdx].specs];
                                      specs[sIdx] = { ...specs[sIdx], value: e.target.value };
                                      products[realIdx] = { ...products[realIdx], specs };
                                      return { ...p, products };
                                    })
                                  }
                                  placeholder="Giá trị (vd: Gỗ óc chó, 25×25cm...)"
                                  className="flex-1 rounded-lg border border-[#2B334A] bg-[#0E121D] px-3 py-1.5 text-xs text-[#E6E8F0] outline-none focus:border-[#E07A5F]/60"
                                />
                                <button
                                  type="button"
                                  aria-label="Xoá thông số"
                                  onClick={() =>
                                    update((p) => {
                                      const products = [...p.products];
                                      products[realIdx] = {
                                        ...products[realIdx],
                                        specs: products[realIdx].specs.filter((_, i) => i !== sIdx),
                                      };
                                      return { ...p, products };
                                    })
                                  }
                                  className="rounded-lg p-1.5 text-[#A5ACC4] hover:text-red-400"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* Dynamic Variants Editor */}
                      <div className="mt-4 rounded-xl border border-[#2B334A] bg-[#131826] p-4">
                        <div className="mb-3 flex items-center justify-between">
                          <span className="text-xs font-semibold uppercase tracking-wider text-[#A5ACC4]">
                            Phiên bản / Size / Tuỳ chọn ({prod.variants.length})
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              update((p) => {
                                const products = [...p.products];
                                products[realIdx] = {
                                  ...products[realIdx],
                                  variants: [
                                    ...products[realIdx].variants,
                                    { name: "Phiên bản mới", priceText: "" },
                                  ],
                                };
                                return { ...p, products };
                              })
                            }
                            className="inline-flex items-center gap-1 rounded-full border border-[#2B334A] bg-[#0E121D] px-3 py-1 text-[11px] font-semibold text-[#E07A5F]"
                          >
                            <Plus className="h-3 w-3" /> Thêm phiên bản
                          </button>
                        </div>

                        {prod.variants.length === 0 ? (
                          <p className="text-xs text-[#A5ACC4]">
                            Tuỳ chọn: thêm nhiều kích thước, màu sắc hoặc gói combo để khách chọn trước khi nhắn Messenger.
                          </p>
                        ) : (
                          <div className="space-y-2">
                            {prod.variants.map((vr, vIdx) => (
                              <div key={vIdx} className="flex items-center gap-2">
                                <input
                                  type="text"
                                  value={vr.name}
                                  onChange={(e) =>
                                    update((p) => {
                                      const products = [...p.products];
                                      const variants = [...products[realIdx].variants];
                                      variants[vIdx] = { ...variants[vIdx], name: e.target.value };
                                      products[realIdx] = { ...products[realIdx], variants };
                                      return { ...p, products };
                                    })
                                  }
                                  placeholder="Tên phiên bản (vd: Size M / Bản có LED)"
                                  className="flex-1 rounded-lg border border-[#2B334A] bg-[#0E121D] px-3 py-1.5 text-xs text-[#E6E8F0] outline-none focus:border-[#E07A5F]/60"
                                />
                                <input
                                  type="text"
                                  value={vr.priceText}
                                  onChange={(e) =>
                                    update((p) => {
                                      const products = [...p.products];
                                      const variants = [...products[realIdx].variants];
                                      variants[vIdx] = {
                                        ...variants[vIdx],
                                        priceText: e.target.value,
                                      };
                                      products[realIdx] = { ...products[realIdx], variants };
                                      return { ...p, products };
                                    })
                                  }
                                  placeholder="Giá riêng (để trống = giá chung)"
                                  className="w-2/5 rounded-lg border border-[#2B334A] bg-[#0E121D] px-3 py-1.5 text-xs text-[#E6E8F0] outline-none focus:border-[#E07A5F]/60"
                                />
                                <button
                                  type="button"
                                  aria-label="Xoá phiên bản"
                                  onClick={() =>
                                    update((p) => {
                                      const products = [...p.products];
                                      products[realIdx] = {
                                        ...products[realIdx],
                                        variants: products[realIdx].variants.filter(
                                          (_, i) => i !== vIdx
                                        ),
                                      };
                                      return { ...p, products };
                                    })
                                  }
                                  className="rounded-lg p-1.5 text-[#A5ACC4] hover:text-red-400"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      <div className="mt-4">
                        <ImageUploader
                          label="Hình ảnh sản phẩm (nhiều ảnh)"
                          section="products"
                          multiple
                          value={prod.images}
                          onChange={(urls) =>
                            update((p) => {
                              const products = [...p.products];
                              products[realIdx] = { ...products[realIdx], images: urls };
                              return { ...p, products };
                            })
                          }
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </SectionCard>
          )}

          {tab === "gallery" && (
            <SectionCard
              title={`Thư viện ảnh thực tế (${content.gallery.length})`}
              description="Upload nhiều ảnh cùng lúc để thêm nhanh vào mục Góc nhìn cận cảnh."
            >
              <ImageUploader
                label="Thêm nhanh ảnh mới vào thư viện"
                section="gallery"
                multiple
                value={[]}
                onChange={(urls) => {
                  if (urls.length === 0) return;
                  update((p) => ({
                    ...p,
                    gallery: [
                      ...urls.map((url) => ({ id: uid("gal"), url, caption: "" })),
                      ...p.gallery,
                    ],
                  }));
                }}
              />

              <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                {content.gallery.map((item, idx) => (
                  <div
                    key={item.id}
                    className="overflow-hidden rounded-2xl border border-[#2B334A] bg-[#0E121D]"
                  >
                    <img
                      src={item.url}
                      alt={item.caption || "Gallery"}
                      className="aspect-[4/3] w-full object-cover"
                    />
                    <div className="space-y-3 p-3.5">
                      <TextField
                        label="Chú thích ảnh"
                        value={item.caption}
                        onChange={(v) =>
                          update((p) => {
                            const gallery = [...p.gallery];
                            gallery[idx] = { ...gallery[idx], caption: v };
                            return { ...p, gallery };
                          })
                        }
                      />
                      <div className="flex items-center justify-between">
                        <span className="truncate text-[10px] text-[#A5ACC4]">
                          #{idx + 1}
                        </span>
                        <ListItemControls
                          index={idx}
                          total={content.gallery.length}
                          onMoveUp={() =>
                            update((p) => ({
                              ...p,
                              gallery: moveItem(p.gallery, idx, idx - 1),
                            }))
                          }
                          onMoveDown={() =>
                            update((p) => ({
                              ...p,
                              gallery: moveItem(p.gallery, idx, idx + 1),
                            }))
                          }
                          onDelete={() =>
                            update((p) => ({
                              ...p,
                              gallery: p.gallery.filter((_, i) => i !== idx),
                            }))
                          }
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </SectionCard>
          )}

          {tab === "testimonials" && (
            <SectionCard
              title="Feedback khách hàng"
              description="Cảm nhận thực tế từ các runner đã nhận mô hình / kỷ vật."
              action={
                <button
                  type="button"
                  onClick={() =>
                    update((p) => ({
                      ...p,
                      testimonials: [
                        ...p.testimonials,
                        {
                          id: uid("fb"),
                          name: "Tên khách hàng",
                          race: "VMM 42km",
                          quote: "Nội dung đánh giá...",
                          avatarUrl: "",
                        },
                      ],
                    }))
                  }
                  className="btn-volt inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold"
                >
                  <Plus className="h-4 w-4" /> Thêm feedback
                </button>
              }
            >
              <div className="space-y-4">
                {content.testimonials.map((t, idx) => (
                  <div
                    key={t.id}
                    className="space-y-3 rounded-2xl border border-[#2B334A] bg-[#0E121D] p-4"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold">{t.name}</span>
                      <ListItemControls
                        index={idx}
                        total={content.testimonials.length}
                        onMoveUp={() =>
                          update((p) => ({
                            ...p,
                            testimonials: moveItem(p.testimonials, idx, idx - 1),
                          }))
                        }
                        onMoveDown={() =>
                          update((p) => ({
                            ...p,
                            testimonials: moveItem(p.testimonials, idx, idx + 1),
                          }))
                        }
                        onDelete={() =>
                          update((p) => ({
                            ...p,
                            testimonials: p.testimonials.filter((_, i) => i !== idx),
                          }))
                        }
                      />
                    </div>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <TextField
                        label="Tên"
                        value={t.name}
                        onChange={(v) =>
                          update((p) => {
                            const testimonials = [...p.testimonials];
                            testimonials[idx] = { ...testimonials[idx], name: v };
                            return { ...p, testimonials };
                          })
                        }
                      />
                      <TextField
                        label="Giải chạy / vai trò"
                        value={t.race}
                        onChange={(v) =>
                          update((p) => {
                            const testimonials = [...p.testimonials];
                            testimonials[idx] = { ...testimonials[idx], race: v };
                            return { ...p, testimonials };
                          })
                        }
                      />
                    </div>
                    <TextArea
                      label="Lời nhận xét"
                      rows={2}
                      value={t.quote}
                      onChange={(v) =>
                        update((p) => {
                          const testimonials = [...p.testimonials];
                          testimonials[idx] = { ...testimonials[idx], quote: v };
                          return { ...p, testimonials };
                        })
                      }
                    />
                    <ImageUploader
                      label="Ảnh đại diện (tuỳ chọn)"
                      section="avatars"
                      value={t.avatarUrl ? [t.avatarUrl] : []}
                      onChange={(urls) =>
                        update((p) => {
                          const testimonials = [...p.testimonials];
                          testimonials[idx] = { ...testimonials[idx], avatarUrl: urls[0] ?? "" };
                          return { ...p, testimonials };
                        })
                      }
                    />
                  </div>
                ))}
              </div>
            </SectionCard>
          )}

          {tab === "process" && (
            <SectionCard
              title="Quy trình đặt hàng"
              description="Các bước hiển thị dọc theo đường route cam."
              action={
                <button
                  type="button"
                  onClick={() =>
                    update((p) => ({
                      ...p,
                      process: [
                        ...p.process,
                        { title: "Bước mới", description: "Mô tả ngắn..." },
                      ],
                    }))
                  }
                  className="btn-volt inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold"
                >
                  <Plus className="h-4 w-4" /> Thêm bước
                </button>
              }
            >
              <div className="space-y-4">
                {content.process.map((step, idx) => (
                  <div
                    key={idx}
                    className="space-y-3 rounded-2xl border border-[#2B334A] bg-[#0E121D] p-4"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-display text-sm uppercase text-[#D8B49A]">
                        Bước 0{idx + 1}
                      </span>
                      <ListItemControls
                        index={idx}
                        total={content.process.length}
                        onMoveUp={() =>
                          update((p) => ({
                            ...p,
                            process: moveItem(p.process, idx, idx - 1),
                          }))
                        }
                        onMoveDown={() =>
                          update((p) => ({
                            ...p,
                            process: moveItem(p.process, idx, idx + 1),
                          }))
                        }
                        onDelete={() =>
                          update((p) => ({
                            ...p,
                            process: p.process.filter((_, i) => i !== idx),
                          }))
                        }
                      />
                    </div>
                    <TextField
                      label="Tiêu đề"
                      value={step.title}
                      onChange={(v) =>
                        update((p) => {
                          const process = [...p.process];
                          process[idx] = { ...process[idx], title: v };
                          return { ...p, process };
                        })
                      }
                    />
                    <TextArea
                      label="Mô tả"
                      rows={2}
                      value={step.description}
                      onChange={(v) =>
                        update((p) => {
                          const process = [...p.process];
                          process[idx] = { ...process[idx], description: v };
                          return { ...p, process };
                        })
                      }
                    />
                  </div>
                ))}
              </div>
            </SectionCard>
          )}

          {tab === "faq" && (
            <SectionCard
              title="Câu hỏi thường gặp (FAQ)"
              action={
                <button
                  type="button"
                  onClick={() =>
                    update((p) => ({
                      ...p,
                      faq: [
                        ...p.faq,
                        { id: uid("faq"), q: "Câu hỏi mới?", a: "Câu trả lời..." },
                      ],
                    }))
                  }
                  className="btn-volt inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold"
                >
                  <Plus className="h-4 w-4" /> Thêm câu hỏi
                </button>
              }
            >
              <div className="space-y-4">
                {content.faq.map((item, idx) => (
                  <div
                    key={item.id}
                    className="space-y-3 rounded-2xl border border-[#2B334A] bg-[#0E121D] p-4"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-[#A5ACC4]">
                        FAQ #{idx + 1}
                      </span>
                      <ListItemControls
                        index={idx}
                        total={content.faq.length}
                        onMoveUp={() =>
                          update((p) => ({ ...p, faq: moveItem(p.faq, idx, idx - 1) }))
                        }
                        onMoveDown={() =>
                          update((p) => ({ ...p, faq: moveItem(p.faq, idx, idx + 1) }))
                        }
                        onDelete={() =>
                          update((p) => ({
                            ...p,
                            faq: p.faq.filter((_, i) => i !== idx),
                          }))
                        }
                      />
                    </div>
                    <TextField
                      label="Câu hỏi"
                      value={item.q}
                      onChange={(v) =>
                        update((p) => {
                          const faq = [...p.faq];
                          faq[idx] = { ...faq[idx], q: v };
                          return { ...p, faq };
                        })
                      }
                    />
                    <TextArea
                      label="Câu trả lời"
                      rows={3}
                      value={item.a}
                      onChange={(v) =>
                        update((p) => {
                          const faq = [...p.faq];
                          faq[idx] = { ...faq[idx], a: v };
                          return { ...p, faq };
                        })
                      }
                    />
                  </div>
                ))}
              </div>
            </SectionCard>
          )}

          {tab === "finalCta" && (
            <SectionCard
              title="Khối kêu gọi hành động cuối trang"
              description="Điểm chốt cuối cùng dẫn khách bấm sang Facebook Messenger."
            >
              <div className="space-y-4">
                <TextField
                  label="Tiêu đề lớn"
                  value={content.finalCta.title}
                  onChange={(v) =>
                    update((p) => ({ ...p, finalCta: { ...p.finalCta, title: v } }))
                  }
                />
                <TextArea
                  label="Mô tả ngắn"
                  value={content.finalCta.subtitle}
                  onChange={(v) =>
                    update((p) => ({ ...p, finalCta: { ...p.finalCta, subtitle: v } }))
                  }
                />
                <TextField
                  label="Chữ trên nút Messenger"
                  value={content.finalCta.ctaLabel}
                  onChange={(v) =>
                    update((p) => ({ ...p, finalCta: { ...p.finalCta, ctaLabel: v } }))
                  }
                />
              </div>
            </SectionCard>
          )}
        </main>
      </div>
    </div>
  );
}
