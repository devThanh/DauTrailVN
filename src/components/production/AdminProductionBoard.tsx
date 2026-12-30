"use client";

import { useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  Factory,
  KeyRound,
  LayoutDashboard,
  Loader2,
  Lock,
  LogOut,
  Plus,
  Save,
  Settings,
  Unlock,
  Users,
  X,
  XCircle,
} from "lucide-react";
import { signOutAction } from "@/app/admin/actions";
import {
  addOrderNoteAction,
  createOrderAction,
  deleteOrderAction,
  manageSupplierAction,
  updateOrderRequirementsAction,
  updateOrderStatusAction,
  updateProductionSettingsAction,
} from "@/app/admin/orders/actions";
import {
  generateOrderCode,
  hasUnconfirmedRequirements,
  isOrderOverdue,
  type ProductionOrder,
  type ProductionSettings,
  type Supplier,
} from "@/lib/production";
import { KanbanBoard } from "./KanbanBoard";

type SubView = "kanban" | "suppliers" | "settings";

export function AdminProductionBoard({
  adminBasePath,
  userEmail,
  initialOrders,
  initialSuppliers,
  initialSettings,
  initialOpenOrderId,
}: {
  adminBasePath: string;
  userEmail: string;
  initialOrders: ProductionOrder[];
  initialSuppliers: Supplier[];
  initialSettings: ProductionSettings;
  initialOpenOrderId: string | null;
}) {
  const [view, setView] = useState<SubView>("kanban");
  const [orders, setOrders] = useState<ProductionOrder[]>(initialOrders);
  const [suppliers, setSuppliers] = useState<Supplier[]>(initialSuppliers);
  const [settings, setSettings] = useState<ProductionSettings>(initialSettings);
  const [supplierFilter, setSupplierFilter] = useState<string>("all");

  // Modal tạo đơn mới
  const [showCreateOrder, setShowCreateOrder] = useState(false);
  const [newCode, setNewCode] = useState(() => generateOrderCode());
  const [newTitle, setNewTitle] = useState("");
  const [newSupplierId, setNewSupplierId] = useState(
    initialSuppliers.find((s) => s.is_active)?.id ?? ""
  );
  const [newDueDate, setNewDueDate] = useState("");
  const [newReqs, setNewReqs] = useState("");
  const [creatingOrder, setCreatingOrder] = useState(false);

  // Form tạo nhà cung cấp
  const [supName, setSupName] = useState("");
  const [supContact, setSupContact] = useState("");
  const [supEmail, setSupEmail] = useState("");
  const [supPassword, setSupPassword] = useState("");
  const [supBusy, setSupBusy] = useState(false);

  // Cài đặt
  const [reqPhotoDraft, setReqPhotoDraft] = useState(
    initialSettings.require_photo
  );
  const [tgChatDraft, setTgChatDraft] = useState(
    initialSettings.telegram_chat_id
  );
  const [savingSettings, setSavingSettings] = useState(false);

  const [toast, setToast] = useState<{ type: "ok" | "err"; msg: string } | null>(
    null
  );

  const showToast = (type: "ok" | "err", msg: string) => {
    setToast({ type, msg });
    window.setTimeout(() => setToast(null), 4500);
  };

  const overdueCount = orders.filter(isOrderOverdue).length;
  const pendingReviewCount = orders.filter(
    (o) => o.status === "pending_review"
  ).length;
  const unconfirmedCount = orders.filter(hasUnconfirmedRequirements).length;

  const handleCreateOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreatingOrder(true);
    const res = await createOrderAction({
      code: newCode,
      title: newTitle,
      supplier_id: newSupplierId,
      requirements: newReqs,
      due_date: newDueDate || null,
    });
    setCreatingOrder(false);
    if (!res.ok || !res.order) {
      showToast("err", res.error || "Không tạo được đơn.");
      return;
    }
    setOrders((prev) => [res.order!, ...prev]);
    setShowCreateOrder(false);
    setNewCode(generateOrderCode());
    setNewTitle("");
    setNewReqs("");
    setNewDueDate("");
    showToast("ok", `Đã tạo đơn ${res.order.code}!`);
  };

  const handleCreateSupplier = async (e: React.FormEvent) => {
    e.preventDefault();
    setSupBusy(true);
    const res = await manageSupplierAction({
      action: "create",
      name: supName,
      contact: supContact,
      email: supEmail,
      password: supPassword,
    });
    setSupBusy(false);
    if (!res.ok || !res.supplier) {
      showToast("err", res.error || "Không tạo được nhà cung cấp.");
      return;
    }
    setSuppliers((prev) => [res.supplier!, ...prev]);
    if (!newSupplierId) setNewSupplierId(res.supplier.id);
    setSupName("");
    setSupContact("");
    setSupEmail("");
    setSupPassword("");
    showToast("ok", `Đã tạo tài khoản NCC ${res.supplier.name}!`);
  };

  const handleToggleSupplier = async (sup: Supplier) => {
    const nextActive = !sup.is_active;
    if (
      !nextActive &&
      !window.confirm(
        `Khoá tài khoản nhà cung cấp "${sup.name}"? Họ sẽ không thể đăng nhập hay cập nhật đơn nữa.`
      )
    ) {
      return;
    }
    setSupBusy(true);
    const res = await manageSupplierAction({
      action: "toggle_active",
      supplier_id: sup.id,
      is_active: nextActive,
    });
    setSupBusy(false);
    if (!res.ok || !res.supplier) {
      showToast("err", res.error || "Không đổi được trạng thái tài khoản.");
      return;
    }
    setSuppliers((prev) =>
      prev.map((s) => (s.id === sup.id ? res.supplier! : s))
    );
    showToast(
      "ok",
      nextActive
        ? `Đã mở khoá tài khoản ${sup.name}.`
        : `Đã khoá tài khoản ${sup.name}.`
    );
  };

  const handleResetPassword = async (sup: Supplier) => {
    const pw = window.prompt(
      `Nhập mật khẩu mới cho "${sup.name}" (tối thiểu 6 ký tự):`
    );
    if (!pw) return;
    if (pw.length < 6) {
      showToast("err", "Mật khẩu mới cần ít nhất 6 ký tự.");
      return;
    }
    setSupBusy(true);
    const res = await manageSupplierAction({
      action: "reset_password",
      supplier_id: sup.id,
      password: pw,
    });
    setSupBusy(false);
    if (!res.ok) {
      showToast("err", res.error || "Đổi mật khẩu thất bại.");
      return;
    }
    showToast("ok", `Đã đặt lại mật khẩu cho ${sup.name}.`);
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    const res = await updateProductionSettingsAction({
      require_photo: reqPhotoDraft,
      telegram_chat_id: tgChatDraft,
    });
    setSavingSettings(false);
    if (!res.ok || !res.settings) {
      showToast("err", res.error || "Không lưu được cài đặt.");
      return;
    }
    setSettings(res.settings);
    showToast("ok", "Đã lưu cài đặt theo dõi sản xuất!");
  };

  return (
    <div className="min-h-screen bg-[#0E121D] text-[#E6E8F0]">
      {/* Sticky Top Header */}
      <header className="sticky top-0 z-30 border-b border-[#2B334A] bg-[#0E121D]/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <img
              src="/images/dautrail-logo.webp"
              alt="Dấu Trail"
              className="h-8 w-8 rounded-sm border border-[#2B334A] object-cover"
            />
            <div className="flex items-center gap-1 rounded-full border border-[#2B334A] bg-[#131826] p-1">
              <Link
                href={adminBasePath}
                className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold text-[#A5ACC4] transition hover:text-[#E6E8F0]"
              >
                <LayoutDashboard className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Landing CMS</span>
              </Link>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E07A5F] px-3 py-1 text-xs font-semibold text-[#120A08]">
                <Factory className="h-3.5 w-3.5" />
                <span>Đơn sản xuất</span>
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="hidden font-mono text-xs text-[#A5ACC4] lg:inline">
              {userEmail}
            </span>
            <Link
              href="/ncc"
              target="_blank"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#2B334A] bg-[#131826] px-3 py-1.5 text-xs font-semibold text-[#E6E8F0] hover:border-[#E07A5F]"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Cổng NCC</span>
            </Link>
            <button
              type="button"
              onClick={() => {
                setNewCode(generateOrderCode());
                if (!newSupplierId && suppliers.length > 0) {
                  setNewSupplierId(
                    suppliers.find((s) => s.is_active)?.id ?? suppliers[0].id
                  );
                }
                setShowCreateOrder(true);
              }}
              className="btn-volt inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold"
            >
              <Plus className="h-4 w-4" />
              <span>Tạo đơn</span>
            </button>
            <form action={signOutAction}>
              <button
                type="submit"
                aria-label="Đăng xuất"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#2B334A] bg-[#131826] text-[#A5ACC4] hover:border-[#FCA5A5]/40 hover:text-[#FCA5A5]"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </form>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1440px] px-4 py-5 sm:px-6">
        {/* Sub-nav + Filter Row */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setView("kanban")}
              className={`inline-flex items-center gap-1.5 rounded-md border px-3.5 py-2 text-xs font-semibold transition ${
                view === "kanban"
                  ? "border-[#E07A5F] bg-[#E07A5F]/12 text-[#E07A5F]"
                  : "border-[#2B334A] bg-[#131826] text-[#A5ACC4] hover:text-[#E6E8F0]"
              }`}
            >
              <Factory className="h-3.5 w-3.5" />
              <span>Bảng Kanban ({orders.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setView("suppliers")}
              className={`inline-flex items-center gap-1.5 rounded-md border px-3.5 py-2 text-xs font-semibold transition ${
                view === "suppliers"
                  ? "border-[#E07A5F] bg-[#E07A5F]/12 text-[#E07A5F]"
                  : "border-[#2B334A] bg-[#131826] text-[#A5ACC4] hover:text-[#E6E8F0]"
              }`}
            >
              <Users className="h-3.5 w-3.5" />
              <span>Nhà cung cấp ({suppliers.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setView("settings")}
              className={`inline-flex items-center gap-1.5 rounded-md border px-3.5 py-2 text-xs font-semibold transition ${
                view === "settings"
                  ? "border-[#E07A5F] bg-[#E07A5F]/12 text-[#E07A5F]"
                  : "border-[#2B334A] bg-[#131826] text-[#A5ACC4] hover:text-[#E6E8F0]"
              }`}
            >
              <Settings className="h-3.5 w-3.5" />
              <span>Cài đặt</span>
            </button>
          </div>

          {view === "kanban" && (
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="flex items-center gap-2 font-mono text-[11px]">
                {pendingReviewCount > 0 && (
                  <span className="rounded-sm border border-[#FCD34D]/35 bg-[#FCD34D]/10 px-2 py-1 text-[#FCD34D]">
                    {pendingReviewCount} chờ duyệt
                  </span>
                )}
                {overdueCount > 0 && (
                  <span className="rounded-sm border border-[#FCA5A5]/40 bg-[#6D2E3B]/35 px-2 py-1 text-[#FCA5A5]">
                    {overdueCount} quá hạn
                  </span>
                )}
                {unconfirmedCount > 0 && (
                  <span className="rounded-sm border border-[#D8B49A]/35 bg-[#181E2E] px-2 py-1 text-[#D8B49A]">
                    {unconfirmedCount} chờ NCC xác nhận
                  </span>
                )}
              </div>

              <select
                value={supplierFilter}
                onChange={(e) => setSupplierFilter(e.target.value)}
                aria-label="Lọc theo nhà cung cấp"
                className="rounded-md border border-[#2B334A] bg-[#131826] px-3 py-2 text-xs font-medium text-[#E6E8F0] outline-none focus:border-[#E07A5F]"
              >
                <option value="all">Tất cả nhà cung cấp</option>
                {suppliers.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} {!s.is_active ? "(Đã khoá)" : ""}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {/* VIEW 1: KANBAN */}
        {view === "kanban" && (
          <>
            {suppliers.length === 0 && (
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#FCD34D]/35 bg-[#FCD34D]/10 p-4 text-xs">
                <div className="flex items-center gap-2 text-[#FCD34D]">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>
                    Chưa có nhà cung cấp nào. Tạo ít nhất 1 tài khoản nhà cung cấp trước khi tạo đơn sản xuất.
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setView("suppliers")}
                  className="btn-volt rounded-full px-3.5 py-1.5 text-xs font-semibold"
                >
                  Tạo nhà cung cấp
                </button>
              </div>
            )}

            <KanbanBoard
              role="admin"
              initialOrders={orders}
              suppliers={suppliers}
              supplierFilter={supplierFilter}
              requirePhoto={settings.require_photo}
              telegramChatId={settings.telegram_chat_id}
              initialOpenOrderId={initialOpenOrderId}
              onOrdersSync={setOrders}
              onAdminAction={{
                updateStatus: updateOrderStatusAction,
                updateRequirements: updateOrderRequirementsAction,
                addNote: addOrderNoteAction,
                deleteOrder: deleteOrderAction,
              }}
            />
          </>
        )}

        {/* VIEW 2: SUPPLIERS */}
        {view === "suppliers" && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Create Supplier Form */}
            <div className="rounded-xl border border-[#2B334A] bg-[#131826] p-5 lg:col-span-4">
              <h2 className="text-base font-bold text-[#E6E8F0]">
                Tạo tài khoản nhà cung cấp
              </h2>
              <p className="mt-1 text-xs text-[#A5ACC4]">
                Nhà cung cấp đăng nhập tại <code className="text-[#D8B49A]">/ncc</code>{" "}
                và chỉ thấy đơn được giao cho xưởng của mình.
              </p>

              <form onSubmit={handleCreateSupplier} className="mt-4 space-y-3.5">
                <label className="block">
                  <span className="mb-1 block font-mono text-[11px] uppercase text-[#A5ACC4]">
                    Tên xưởng / Nhà cung cấp
                  </span>
                  <input
                    type="text"
                    required
                    value={supName}
                    onChange={(e) => setSupName(e.target.value)}
                    placeholder="Ví dụ: Xưởng In 3D Thủ Đức"
                    className="w-full rounded-md border border-[#2B334A] bg-[#0B0E17] px-3 py-2 text-sm text-[#E6E8F0] outline-none focus:border-[#E07A5F]"
                  />
                </label>

                <label className="block">
                  <span className="mb-1 block font-mono text-[11px] uppercase text-[#A5ACC4]">
                    Liên hệ (SĐT / Zalo)
                  </span>
                  <input
                    type="text"
                    value={supContact}
                    onChange={(e) => setSupContact(e.target.value)}
                    placeholder="09xx xxx xxx"
                    className="w-full rounded-md border border-[#2B334A] bg-[#0B0E17] px-3 py-2 text-sm text-[#E6E8F0] outline-none focus:border-[#E07A5F]"
                  />
                </label>

                <label className="block">
                  <span className="mb-1 block font-mono text-[11px] uppercase text-[#A5ACC4]">
                    Email đăng nhập
                  </span>
                  <input
                    type="email"
                    required
                    value={supEmail}
                    onChange={(e) => setSupEmail(e.target.value)}
                    placeholder="xuong1@dautrail.vn"
                    className="w-full rounded-md border border-[#2B334A] bg-[#0B0E17] px-3 py-2 text-sm text-[#E6E8F0] outline-none focus:border-[#E07A5F]"
                  />
                </label>

                <label className="block">
                  <span className="mb-1 block font-mono text-[11px] uppercase text-[#A5ACC4]">
                    Mật khẩu (≥ 6 ký tự)
                  </span>
                  <input
                    type="text"
                    required
                    minLength={6}
                    value={supPassword}
                    onChange={(e) => setSupPassword(e.target.value)}
                    placeholder="Mật khẩu cấp cho xưởng"
                    className="w-full rounded-md border border-[#2B334A] bg-[#0B0E17] px-3 py-2 text-sm text-[#E6E8F0] outline-none focus:border-[#E07A5F]"
                  />
                </label>

                <button
                  type="submit"
                  disabled={supBusy}
                  className="btn-volt flex w-full items-center justify-center gap-2 rounded-full py-2.5 text-xs font-semibold disabled:opacity-60"
                >
                  {supBusy ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Plus className="h-4 w-4" />
                  )}
                  <span>Tạo tài khoản NCC</span>
                </button>
              </form>
            </div>

            {/* Suppliers List */}
            <div className="rounded-xl border border-[#2B334A] bg-[#131826] p-5 lg:col-span-8">
              <h2 className="text-base font-bold text-[#E6E8F0]">
                Danh sách nhà cung cấp ({suppliers.length})
              </h2>

              <div className="mt-4 space-y-3">
                {suppliers.length === 0 ? (
                  <p className="rounded-lg border border-dashed border-[#2B334A] p-8 text-center text-xs text-[#A5ACC4]">
                    Chưa có nhà cung cấp nào.
                  </p>
                ) : (
                  suppliers.map((sup) => {
                    const count = orders.filter(
                      (o) => o.supplier_id === sup.id
                    ).length;
                    return (
                      <div
                        key={sup.id}
                        className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#2B334A] bg-[#0B0E17] p-4"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-bold text-[#E6E8F0]">
                              {sup.name}
                            </span>
                            <span
                              className={`rounded-sm px-2 py-0.5 font-mono text-[10px] font-semibold uppercase ${
                                sup.is_active
                                  ? "bg-[#6EE7B7]/12 text-[#6EE7B7]"
                                  : "bg-[#6D2E3B]/45 text-[#FCA5A5]"
                              }`}
                            >
                              {sup.is_active ? "Đang hoạt động" : "Đã khoá"}
                            </span>
                          </div>
                          <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 font-mono text-xs text-[#A5ACC4]">
                            <span>{sup.email}</span>
                            {sup.contact && <span>• {sup.contact}</span>}
                            <span>• {count} đơn</span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            disabled={supBusy}
                            onClick={() => handleResetPassword(sup)}
                            className="inline-flex items-center gap-1 rounded-md border border-[#2B334A] bg-[#131826] px-3 py-1.5 text-xs font-semibold text-[#A5ACC4] hover:border-[#D8B49A] hover:text-[#E6E8F0]"
                          >
                            <KeyRound className="h-3.5 w-3.5" />
                            <span>Đổi MK</span>
                          </button>
                          <button
                            type="button"
                            disabled={supBusy}
                            onClick={() => handleToggleSupplier(sup)}
                            className={`inline-flex items-center gap-1 rounded-md border px-3 py-1.5 text-xs font-semibold ${
                              sup.is_active
                                ? "border-[#FCA5A5]/35 bg-[#6D2E3B]/25 text-[#FCA5A5] hover:bg-[#6D2E3B]/45"
                                : "border-[#6EE7B7]/35 bg-[#6EE7B7]/12 text-[#6EE7B7] hover:bg-[#6EE7B7]/25"
                            }`}
                          >
                            {sup.is_active ? (
                              <>
                                <Lock className="h-3.5 w-3.5" />
                                <span>Khoá</span>
                              </>
                            ) : (
                              <>
                                <Unlock className="h-3.5 w-3.5" />
                                <span>Mở khoá</span>
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        )}

        {/* VIEW 3: SETTINGS */}
        {view === "settings" && (
          <div className="mx-auto max-w-2xl space-y-6">
            <form
              onSubmit={handleSaveSettings}
              className="rounded-xl border border-[#2B334A] bg-[#131826] p-6"
            >
              <h2 className="text-base font-bold text-[#E6E8F0]">
                Cài đặt quy trình &amp; Telegram
              </h2>
              <p className="mt-1 text-xs text-[#A5ACC4]">
                Edge Function đọc trực tiếp thiết lập này trước khi cho phép nhà cung cấp đổi trạng thái.
              </p>

              <div className="mt-5 space-y-5">
                <label className="flex cursor-pointer items-start justify-between gap-4 rounded-lg border border-[#2B334A] bg-[#0B0E17] p-4">
                  <div>
                    <div className="text-sm font-semibold text-[#E6E8F0]">
                      Bắt buộc đính kèm ảnh khi chuyển trạng thái (require_photo)
                    </div>
                    <p className="mt-1 text-xs text-[#A5ACC4]">
                      Khi bật, nhà cung cấp phải gửi ít nhất 1 ảnh tiến độ sang nhóm Telegram thành công thì đơn mới chuyển sang Đang làm hoặc Chờ duyệt.
                    </p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={reqPhotoDraft}
                    onClick={() => setReqPhotoDraft((v) => !v)}
                    className={`relative mt-1 h-6 w-11 shrink-0 rounded-full transition ${
                      reqPhotoDraft ? "bg-[#E07A5F]" : "bg-[#2B334A]"
                    }`}
                  >
                    <span
                      className={`absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-[#0E121D] transition-transform ${
                        reqPhotoDraft ? "translate-x-5" : "translate-x-0"
                      }`}
                    />
                  </button>
                </label>

                <label className="block">
                  <span className="mb-1.5 block font-mono text-xs uppercase text-[#A5ACC4]">
                    Telegram Chat ID nhóm (để mở link ảnh trực tiếp từ thẻ Kanban)
                  </span>
                  <input
                    type="text"
                    value={tgChatDraft}
                    onChange={(e) => setTgChatDraft(e.target.value)}
                    placeholder="-1001234567890"
                    className="w-full rounded-md border border-[#2B334A] bg-[#0B0E17] px-3.5 py-2.5 font-mono text-sm text-[#E6E8F0] outline-none focus:border-[#E07A5F]"
                  />
                  <span className="mt-1 block text-[11px] text-[#A5ACC4]">
                    Nhập cùng Chat ID nhóm Telegram bạn cấu hình trong Supabase Secrets để mỗi thẻ Kanban có nút mở thẳng tin nhắn ảnh.
                  </span>
                </label>

                <button
                  type="submit"
                  disabled={savingSettings}
                  className="btn-volt inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold disabled:opacity-60"
                >
                  {savingSettings ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Save className="h-4 w-4" />
                  )}
                  <span>Lưu cài đặt</span>
                </button>
              </div>
            </form>

            <div className="rounded-xl border border-[#2B334A] bg-[#131826] p-6 text-xs leading-relaxed text-[#A5ACC4]">
              <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-[#D8B49A]">
                Hướng dẫn nối Bot Telegram (3 bước)
              </h3>
              <ol className="mt-3 list-decimal space-y-2 pl-4">
                <li>
                  Mở Telegram, nhắn <strong className="text-[#E6E8F0]">@BotFather</strong> → gõ{" "}
                  <code className="text-[#E07A5F]">/newbot</code> để tạo bot và lấy{" "}
                  <code className="text-[#E6E8F0]">TELEGRAM_BOT_TOKEN</code>.
                </li>
                <li>
                  Tạo 1 nhóm Telegram riêng cho team Dấu Trail, thêm bot vừa tạo vào nhóm (cấp quyền gửi tin nhắn), lấy{" "}
                  <code className="text-[#E6E8F0]">TELEGRAM_CHAT_ID</code> (dạng{" "}
                  <code className="text-[#E07A5F]">-100xxxxxxxxxx</code>).
                </li>
                <li>
                  Vào Supabase Dashboard → <strong className="text-[#E6E8F0]">Edge Functions → Secrets</strong> thêm 3 biến:{" "}
                  <code className="text-[#E6E8F0]">TELEGRAM_BOT_TOKEN</code>,{" "}
                  <code className="text-[#E6E8F0]">TELEGRAM_CHAT_ID</code>, và{" "}
                  <code className="text-[#E6E8F0]">ADMIN_APP_URL</code> (vd: https://dautrail.vercel.app).
                </li>
              </ol>
            </div>
          </div>
        )}
      </main>

      {/* Modal Tạo đơn sản xuất mới */}
      {showCreateOrder && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/80 p-0 backdrop-blur-sm sm:items-center sm:p-4"
          onClick={() => !creatingOrder && setShowCreateOrder(false)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="w-full max-w-lg rounded-t-2xl border border-[#2B334A] bg-[#131826] p-6 shadow-2xl sm:rounded-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#2B334A] pb-3.5">
              <h2 className="text-lg font-bold text-[#E6E8F0]">
                Tạo đơn sản xuất mới
              </h2>
              <button
                type="button"
                onClick={() => setShowCreateOrder(false)}
                className="rounded-md border border-[#2B334A] bg-[#0B0E17] p-1.5 text-[#A5ACC4]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleCreateOrder} className="mt-4 space-y-4">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <label className="block">
                  <span className="mb-1 block font-mono text-[11px] uppercase text-[#A5ACC4]">
                    Mã đơn
                  </span>
                  <input
                    type="text"
                    required
                    value={newCode}
                    onChange={(e) => setNewCode(e.target.value)}
                    className="w-full rounded-md border border-[#2B334A] bg-[#0B0E17] px-3 py-2 font-mono text-sm uppercase text-[#E6E8F0] outline-none focus:border-[#E07A5F]"
                  />
                </label>
                <label className="block">
                  <span className="mb-1 block font-mono text-[11px] uppercase text-[#A5ACC4]">
                    Hạn hoàn thành
                  </span>
                  <input
                    type="date"
                    value={newDueDate}
                    onChange={(e) => setNewDueDate(e.target.value)}
                    className="w-full rounded-md border border-[#2B334A] bg-[#0B0E17] px-3 py-2 text-sm text-[#E6E8F0] outline-none focus:border-[#E07A5F]"
                  />
                </label>
              </div>

              <label className="block">
                <span className="mb-1 block font-mono text-[11px] uppercase text-[#A5ACC4]">
                  Tên đơn / Sản phẩm
                </span>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="Ví dụ: Sa bàn VMM 100km — Đế gỗ óc chó + LED (Anh Minh)"
                  className="w-full rounded-md border border-[#2B334A] bg-[#0B0E17] px-3 py-2 text-sm text-[#E6E8F0] outline-none focus:border-[#E07A5F]"
                />
              </label>

              <label className="block">
                <span className="mb-1 block font-mono text-[11px] uppercase text-[#A5ACC4]">
                  Giao cho nhà cung cấp
                </span>
                <select
                  required
                  value={newSupplierId}
                  onChange={(e) => setNewSupplierId(e.target.value)}
                  className="w-full rounded-md border border-[#2B334A] bg-[#0B0E17] px-3 py-2 text-sm text-[#E6E8F0] outline-none focus:border-[#E07A5F]"
                >
                  <option value="">-- Chọn nhà cung cấp --</option>
                  {suppliers
                    .filter((s) => s.is_active)
                    .map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                </select>
              </label>

              <label className="block">
                <span className="mb-1 block font-mono text-[11px] uppercase text-[#A5ACC4]">
                  Yêu cầu chi tiết (kích thước, màu sắc, nội dung khắc...)
                </span>
                <textarea
                  rows={4}
                  value={newReqs}
                  onChange={(e) => setNewReqs(e.target.value)}
                  placeholder="Kích thước 25×25cm, tuyến cam, bảng đồng khắc: NGUYEN MINH TUAN — VMM 100KM — 21:45:12..."
                  className="w-full rounded-md border border-[#2B334A] bg-[#0B0E17] px-3 py-2 text-sm leading-relaxed text-[#E6E8F0] outline-none focus:border-[#E07A5F]"
                />
              </label>

              <div className="flex justify-end gap-2 border-t border-[#2B334A] pt-4">
                <button
                  type="button"
                  onClick={() => setShowCreateOrder(false)}
                  className="rounded-full border border-[#2B334A] px-4 py-2 text-xs font-semibold text-[#A5ACC4]"
                >
                  Huỷ
                </button>
                <button
                  type="submit"
                  disabled={creatingOrder || !newSupplierId}
                  className="btn-volt inline-flex items-center gap-1.5 rounded-full px-5 py-2 text-xs font-semibold disabled:opacity-50"
                >
                  {creatingOrder ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Plus className="h-4 w-4" />
                  )}
                  <span>Tạo đơn</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 rounded-lg border border-[#2B334A] bg-[#181E2E] px-4 py-3 text-xs font-medium shadow-2xl">
          {toast.type === "ok" ? (
            <CheckCircle2 className="h-4 w-4 text-[#6EE7B7]" />
          ) : (
            <XCircle className="h-4 w-4 text-[#FCA5A5]" />
          )}
          <span>{toast.msg}</span>
        </div>
      )}
    </div>
  );
}
