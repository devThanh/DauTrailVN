"use client";

import { useEffect, useState } from "react";
import {
  AlertCircle,
  Calendar,
  Camera,
  CheckCircle2,
  Edit3,
  ExternalLink,
  Loader2,
  MessageSquare,
  RotateCcw,
  Send,
  Trash2,
  X,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import {
  ORDER_COLUMNS,
  STATUS_MAP,
  formatDateTimeVi,
  formatDateVi,
  hasUnconfirmedRequirements,
  isOrderOverdue,
  telegramMessageUrl,
  type OrderStatus,
  type OrderUpdate,
  type ProductionOrder,
  type Supplier,
  type UpdatePhoto,
} from "@/lib/production";

interface OrderDetailModalProps {
  order: ProductionOrder;
  role: "admin" | "supplier";
  suppliers?: Supplier[];
  telegramChatId?: string;
  requirePhoto: boolean;
  onClose: () => void;
  onOrderChanged: (updated: ProductionOrder) => void;
  onOrderDeleted?: (orderId: string) => void;
  onOpenSupplierUpdate?: (
    order: ProductionOrder,
    target: "in_progress" | "pending_review" | "note_only"
  ) => void;
  onAdminAction?: {
    updateStatus: (
      orderId: string,
      status: OrderStatus,
      note?: string
    ) => Promise<{ ok: boolean; order?: ProductionOrder; error?: string }>;
    updateRequirements: (
      orderId: string,
      payload: {
        title: string;
        requirements: string;
        due_date: string | null;
        supplier_id: string;
        bumpVersion: boolean;
      }
    ) => Promise<{ ok: boolean; order?: ProductionOrder; error?: string }>;
    addNote: (
      orderId: string,
      note: string
    ) => Promise<{ ok: boolean; order?: ProductionOrder; error?: string }>;
    deleteOrder: (
      orderId: string
    ) => Promise<{ ok: boolean; error?: string }>;
  };
}

export function OrderDetailModal({
  order,
  role,
  suppliers = [],
  telegramChatId,
  onClose,
  onOrderChanged,
  onOrderDeleted,
  onOpenSupplierUpdate,
  onAdminAction,
}: OrderDetailModalProps) {
  const [updates, setUpdates] = useState<OrderUpdate[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  // Admin: sửa yêu cầu / đổi trạng thái kèm ghi chú
  const [editingReq, setEditingReq] = useState(false);
  const [editTitle, setEditTitle] = useState(order.title);
  const [editReqText, setEditReqText] = useState(order.requirements);
  const [editDue, setEditDue] = useState(order.due_date ?? "");
  const [editSupplierId, setEditSupplierId] = useState(order.supplier_id);
  const [revisionNote, setRevisionNote] = useState("");
  const [showRevisionBox, setShowRevisionBox] = useState(false);
  const [adminNote, setAdminNote] = useState("");

  const supplierName =
    suppliers.find((s) => s.id === order.supplier_id)?.name ?? "";
  const overdue = isOrderOverdue(order);
  const unconfirmed = hasUnconfirmedRequirements(order);
  const statusMeta = STATUS_MAP[order.status];

  const loadHistory = async () => {
    setLoadingHistory(true);
    try {
      const supabase = createClient();
      const [{ data: updData }, { data: photoData }] = await Promise.all([
        supabase
          .from("order_updates")
          .select("*")
          .eq("order_id", order.id)
          .order("created_at", { ascending: false }),
        supabase
          .from("update_photos")
          .select("*")
          .eq("order_id", order.id)
          .order("created_at", { ascending: true }),
      ]);

      const photosByUpdate = new Map<string, UpdatePhoto[]>();
      for (const p of (photoData ?? []) as UpdatePhoto[]) {
        const list = photosByUpdate.get(p.update_id) ?? [];
        list.push(p);
        photosByUpdate.set(p.update_id, list);
      }

      const merged = ((updData ?? []) as OrderUpdate[]).map((u) => ({
        ...u,
        photos: photosByUpdate.get(u.id) ?? [],
      }));
      setUpdates(merged);
    } finally {
      setLoadingHistory(false);
    }
  };

  useEffect(() => {
    setEditTitle(order.title);
    setEditReqText(order.requirements);
    setEditDue(order.due_date ?? "");
    setEditSupplierId(order.supplier_id);
    loadHistory();

    let active = true;
    const supabase = createClient();
    let ch: ReturnType<typeof supabase.channel> | null = null;

    (async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!active) return;
      if (session?.access_token) {
        await supabase.realtime.setAuth(session.access_token);
      }
      ch = supabase
        .channel(`order-updates-${order.id}-${Date.now()}`)
        .on(
          "postgres_changes",
          {
            event: "INSERT",
            schema: "public",
            table: "order_updates",
            filter: `order_id=eq.${order.id}`,
          },
          () => {
            if (active) loadHistory();
          }
        )
        .subscribe();
    })();

    return () => {
      active = false;
      if (ch) supabase.removeChannel(ch);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [order.id, order.updated_at]);

  const handleConfirmRequirements = async () => {
    setError(null);
    setInfoMsg(null);
    setBusy(true);
    try {
      const supabase = createClient();
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!session?.access_token) {
        setError("Phiên đăng nhập hết hạn.");
        return;
      }
      const form = new FormData();
      form.append("order_id", order.id);
      form.append("action", "confirm_requirements");

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_SUPABASE_URL}/functions/v1/supplier-update-order`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${session.access_token}`,
            apikey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
          },
          body: form,
        }
      );
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.ok) {
        setError(data?.error || "Không xác nhận được yêu cầu. Vui lòng thử lại.");
        return;
      }
      onOrderChanged(data.order as ProductionOrder);
      setInfoMsg(`Đã xác nhận yêu cầu v${order.requirements_version}.`);
      await loadHistory();
    } catch {
      setError("Lỗi mạng khi xác nhận yêu cầu.");
    } finally {
      setBusy(false);
    }
  };

  const handleAdminStatus = async (status: OrderStatus, note?: string) => {
    if (!onAdminAction) return;
    setError(null);
    setBusy(true);
    const res = await onAdminAction.updateStatus(order.id, status, note);
    setBusy(false);
    if (!res.ok) {
      setError(res.error || "Không đổi được trạng thái.");
      return;
    }
    if (res.order) onOrderChanged(res.order);
    setShowRevisionBox(false);
    setRevisionNote("");
    await loadHistory();
  };

  const handleSaveRequirements = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!onAdminAction) return;
    setError(null);
    setBusy(true);
    const reqChanged = editReqText.trim() !== order.requirements.trim();
    const res = await onAdminAction.updateRequirements(order.id, {
      title: editTitle.trim() || order.title,
      requirements: editReqText.trim(),
      due_date: editDue || null,
      supplier_id: editSupplierId,
      bumpVersion: reqChanged,
    });
    setBusy(false);
    if (!res.ok) {
      setError(res.error || "Không lưu được yêu cầu.");
      return;
    }
    if (res.order) onOrderChanged(res.order);
    setEditingReq(false);
    setInfoMsg(
      reqChanged
        ? "Đã cập nhật yêu cầu & tăng phiên bản. Hãy báo nhà cung cấp vào xác nhận."
        : "Đã cập nhật thông tin đơn hàng."
    );
    await loadHistory();
  };

  const handleAdminNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!onAdminAction || !adminNote.trim()) return;
    setError(null);
    setBusy(true);
    const res = await onAdminAction.addNote(order.id, adminNote.trim());
    setBusy(false);
    if (!res.ok) {
      setError(res.error || "Không gửi được ghi chú.");
      return;
    }
    setAdminNote("");
    if (res.order) onOrderChanged(res.order);
    await loadHistory();
  };

  const latestTgUrl = telegramMessageUrl(
    telegramChatId,
    order.latest_telegram_message_id
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/80 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-t-2xl border border-[#2B334A] bg-[#131826] text-[#E6E8F0] shadow-2xl sm:rounded-xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-[#2B334A] bg-[#181E2E] px-5 py-4 sm:px-6">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-xs font-semibold uppercase text-[#D8B49A]">
                {order.code}
              </span>
              <span
                className={`rounded-sm border px-2 py-0.5 font-mono text-[11px] font-medium ${statusMeta.badgeClass}`}
              >
                {statusMeta.label}
              </span>
              {overdue && (
                <span className="rounded-sm border border-[#FCA5A5]/40 bg-[#6D2E3B]/40 px-2 py-0.5 font-mono text-[11px] font-semibold text-[#FCA5A5]">
                  Quá hạn
                </span>
              )}
              {unconfirmed && (
                <span className="rounded-sm border border-[#FCD34D]/40 bg-[#FCD34D]/12 px-2 py-0.5 font-mono text-[11px] font-semibold text-[#FCD34D]">
                  Yêu cầu mới v{order.requirements_version}
                </span>
              )}
            </div>
            <h2 className="mt-1.5 truncate text-lg font-bold text-[#E6E8F0] sm:text-xl">
              {order.title}
            </h2>
            <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#A5ACC4]">
              {supplierName && <span>NCC: {supplierName}</span>}
              <span className="inline-flex items-center gap-1 font-mono">
                <Calendar className="h-3.5 w-3.5 text-[#D8B49A]" />
                Hạn: {formatDateVi(order.due_date)}
              </span>
              <span className="font-mono">
                Phiên bản: v{order.requirements_version} (NCC đã xác nhận v
                {order.confirmed_version})
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng"
            className="rounded-md border border-[#2B334A] bg-[#0E121D] p-2 text-[#A5ACC4] hover:text-[#E6E8F0]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body: 2 columns — Left: Requirements & Actions | Right: History & Notes */}
        <div className="grid flex-1 grid-cols-1 divide-y divide-[#2B334A] overflow-y-auto lg:grid-cols-12 lg:divide-x lg:divide-y-0">
          {/* LEFT: Requirements & Status Actions */}
          <div className="flex flex-col gap-5 p-5 sm:p-6 lg:col-span-6">
            {error && (
              <div className="rounded-md border border-[#FCA5A5]/40 bg-[#6D2E3B]/30 px-3.5 py-2.5 text-xs text-[#FCA5A5]">
                {error}
              </div>
            )}
            {infoMsg && (
              <div className="rounded-md border border-[#6EE7B7]/35 bg-[#6EE7B7]/10 px-3.5 py-2.5 text-xs text-[#6EE7B7]">
                {infoMsg}
              </div>
            )}

            {/* Supplier: Banner xác nhận yêu cầu mới */}
            {role === "supplier" && unconfirmed && (
              <div className="rounded-lg border border-[#FCD34D]/45 bg-[#FCD34D]/10 p-4">
                <div className="flex items-start gap-2.5">
                  <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#FCD34D]" />
                  <div className="flex-1">
                    <p className="text-sm font-bold text-[#FCD34D]">
                      Yêu cầu vừa được cập nhật lên phiên bản v
                      {order.requirements_version}
                    </p>
                    <p className="mt-1 text-xs text-[#E6E8F0]/85">
                      Vui lòng đọc kỹ yêu cầu mới bên dưới rồi bấm xác nhận để Dấu Trail nắm thông tin.
                    </p>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={handleConfirmRequirements}
                      className="btn-volt mt-3 inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold disabled:opacity-60"
                    >
                      {busy ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <CheckCircle2 className="h-3.5 w-3.5" />
                      )}
                      <span>Xác nhận yêu cầu v{order.requirements_version}</span>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Requirements Box */}
            <div>
              <div className="mb-2 flex items-center justify-between">
                <span className="font-mono text-xs font-medium uppercase tracking-wider text-[#D8B49A]">
                  Yêu cầu sản xuất (v{order.requirements_version})
                </span>
                {role === "admin" && !editingReq && (
                  <button
                    type="button"
                    onClick={() => setEditingReq(true)}
                    className="inline-flex items-center gap-1 rounded-md border border-[#2B334A] bg-[#181E2E] px-2.5 py-1 text-xs font-semibold text-[#E6E8F0] hover:border-[#E07A5F]"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    <span>Sửa yêu cầu</span>
                  </button>
                )}
              </div>

              {editingReq && role === "admin" ? (
                <form
                  onSubmit={handleSaveRequirements}
                  className="space-y-3 rounded-lg border border-[#2B334A] bg-[#0B0E17] p-4"
                >
                  <label className="block">
                    <span className="mb-1 block font-mono text-[11px] uppercase text-[#A5ACC4]">
                      Tên đơn
                    </span>
                    <input
                      type="text"
                      required
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      className="w-full rounded-md border border-[#2B334A] bg-[#131826] px-3 py-2 text-sm text-[#E6E8F0] outline-none focus:border-[#E07A5F]"
                    />
                  </label>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <label className="block">
                      <span className="mb-1 block font-mono text-[11px] uppercase text-[#A5ACC4]">
                        Nhà cung cấp
                      </span>
                      <select
                        value={editSupplierId}
                        onChange={(e) => setEditSupplierId(e.target.value)}
                        className="w-full rounded-md border border-[#2B334A] bg-[#131826] px-3 py-2 text-sm text-[#E6E8F0] outline-none focus:border-[#E07A5F]"
                      >
                        {suppliers.map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.name} {!s.is_active ? "(Đã khoá)" : ""}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="block">
                      <span className="mb-1 block font-mono text-[11px] uppercase text-[#A5ACC4]">
                        Hạn hoàn thành
                      </span>
                      <input
                        type="date"
                        value={editDue}
                        onChange={(e) => setEditDue(e.target.value)}
                        className="w-full rounded-md border border-[#2B334A] bg-[#131826] px-3 py-2 text-sm text-[#E6E8F0] outline-none focus:border-[#E07A5F]"
                      />
                    </label>
                  </div>

                  <label className="block">
                    <span className="mb-1 block font-mono text-[11px] uppercase text-[#A5ACC4]">
                      Nội dung yêu cầu (đổi nội dung sẽ tăng lên v
                      {order.requirements_version + 1})
                    </span>
                    <textarea
                      rows={5}
                      value={editReqText}
                      onChange={(e) => setEditReqText(e.target.value)}
                      className="w-full rounded-md border border-[#2B334A] bg-[#131826] px-3 py-2 text-sm leading-relaxed text-[#E6E8F0] outline-none focus:border-[#E07A5F]"
                    />
                  </label>

                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingReq(false)}
                      className="rounded-full border border-[#2B334A] px-4 py-1.5 text-xs font-semibold text-[#A5ACC4]"
                    >
                      Huỷ
                    </button>
                    <button
                      type="submit"
                      disabled={busy}
                      className="btn-volt rounded-full px-4 py-1.5 text-xs font-semibold disabled:opacity-60"
                    >
                      {busy ? "Đang lưu..." : "Lưu yêu cầu"}
                    </button>
                  </div>
                </form>
              ) : (
                <div className="whitespace-pre-wrap rounded-lg border border-[#2B334A] bg-[#0B0E17] p-4 text-sm leading-relaxed text-[#E6E8F0]/90">
                  {order.requirements || "Chưa có ghi chú yêu cầu chi tiết."}
                </div>
              )}
            </div>

            {/* Action Panel theo vai trò */}
            {role === "supplier" ? (
              <div className="flex flex-wrap gap-2.5 border-t border-[#2B334A] pt-4">
                {order.status !== "completed" && (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        onOpenSupplierUpdate?.(order, "in_progress")
                      }
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border border-sky-400/40 bg-sky-500/12 px-4 py-2.5 text-xs font-semibold text-sky-300 hover:bg-sky-500/20"
                    >
                      <Camera className="h-4 w-4" />
                      <span>Chuyển Đang làm</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onOpenSupplierUpdate?.(order, "pending_review")
                      }
                      className="btn-volt inline-flex flex-1 items-center justify-center gap-1.5 rounded-full px-4 py-2.5 text-xs font-semibold"
                    >
                      <Camera className="h-4 w-4" />
                      <span>Gửi Chờ duyệt</span>
                    </button>
                  </>
                )}
                <button
                  type="button"
                  onClick={() => onOpenSupplierUpdate?.(order, "note_only")}
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-full border border-[#2B334A] bg-[#181E2E] px-4 py-2.5 text-xs font-semibold text-[#E6E8F0] hover:border-[#E07A5F]"
                >
                  <MessageSquare className="h-4 w-4" />
                  <span>Gửi thêm ảnh / ghi chú tiến độ</span>
                </button>
              </div>
            ) : (
              <div className="space-y-4 border-t border-[#2B334A] pt-4">
                {/* Admin Quick Review Actions */}
                <div className="flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    disabled={busy || order.status === "completed"}
                    onClick={() =>
                      handleAdminStatus("completed", "Admin duyệt hoàn thành đơn.")
                    }
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border border-[#6EE7B7]/40 bg-[#6EE7B7]/12 px-4 py-2.5 text-xs font-semibold text-[#6EE7B7] hover:bg-[#6EE7B7]/20 disabled:opacity-40"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    <span>Duyệt hoàn thành</span>
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => setShowRevisionBox((v) => !v)}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border border-[#E07A5F]/45 bg-[#E07A5F]/12 px-4 py-2.5 text-xs font-semibold text-[#E07A5F] hover:bg-[#E07A5F]/20 disabled:opacity-40"
                  >
                    <RotateCcw className="h-4 w-4" />
                    <span>Yêu cầu sửa</span>
                  </button>
                </div>

                {showRevisionBox && (
                  <div className="space-y-2 rounded-lg border border-[#E07A5F]/40 bg-[#0B0E17] p-3.5">
                    <textarea
                      rows={2}
                      value={revisionNote}
                      onChange={(e) => setRevisionNote(e.target.value)}
                      placeholder="Nhập lý do / điểm cần nhà cung cấp chỉnh sửa..."
                      className="w-full rounded-md border border-[#2B334A] bg-[#131826] px-3 py-2 text-xs text-[#E6E8F0] outline-none focus:border-[#E07A5F]"
                    />
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setShowRevisionBox(false)}
                        className="rounded-full px-3 py-1 text-xs text-[#A5ACC4]"
                      >
                        Huỷ
                      </button>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() =>
                          handleAdminStatus(
                            "needs_revision",
                            revisionNote.trim() || "Admin yêu cầu chỉnh sửa lại."
                          )
                        }
                        className="btn-volt rounded-full px-4 py-1.5 text-xs font-semibold"
                      >
                        Chuyển sang Cần sửa
                      </button>
                    </div>
                  </div>
                )}

                {/* Manual Status Select + Telegram Link + Delete */}
                <div className="flex flex-wrap items-center justify-between gap-2.5">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[11px] uppercase text-[#A5ACC4]">
                      Trạng thái:
                    </span>
                    <select
                      value={order.status}
                      disabled={busy}
                      onChange={(e) =>
                        handleAdminStatus(e.target.value as OrderStatus)
                      }
                      className="rounded-md border border-[#2B334A] bg-[#0B0E17] px-2.5 py-1.5 text-xs font-semibold text-[#E6E8F0] outline-none focus:border-[#E07A5F]"
                    >
                      {ORDER_COLUMNS.map((col) => (
                        <option key={col.id} value={col.id}>
                          {col.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex items-center gap-2">
                    {latestTgUrl && (
                      <a
                        href={latestTgUrl}
                        target="_blank"
                        rel="noopener"
                        className="inline-flex items-center gap-1.5 rounded-full border border-[#2B334A] bg-[#181E2E] px-3 py-1.5 text-xs font-semibold text-[#D8B49A] hover:border-[#E07A5F]"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                        <span>Ảnh mới nhất (Telegram)</span>
                      </a>
                    )}
                    {onAdminAction && onOrderDeleted && (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={async () => {
                          if (
                            !window.confirm(
                              `Xoá vĩnh viễn đơn ${order.code}?`
                            )
                          )
                            return;
                          setBusy(true);
                          const res = await onAdminAction.deleteOrder(order.id);
                          setBusy(false);
                          if (res.ok) {
                            onOrderDeleted(order.id);
                            onClose();
                          } else {
                            setError(res.error || "Xoá đơn thất bại.");
                          }
                        }}
                        aria-label="Xoá đơn"
                        className="rounded-md border border-[#2B334A] bg-[#0B0E17] p-1.5 text-[#A5ACC4] hover:border-red-500/40 hover:text-red-400"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* RIGHT: History & Notes */}
          <div className="flex flex-col bg-[#0E121D] p-5 sm:p-6 lg:col-span-6">
            <div className="mb-3 flex items-center justify-between">
              <span className="font-mono text-xs font-medium uppercase tracking-wider text-[#D8B49A]">
                Lịch sử cập nhật ({updates.length})
              </span>
              <span className="font-mono text-[11px] text-[#A5ACC4]">
                {order.photo_count} ảnh • {order.note_count} ghi chú
              </span>
            </div>

            {role === "admin" && onAdminAction && (
              <form onSubmit={handleAdminNote} className="mb-4 flex gap-2">
                <input
                  type="text"
                  value={adminNote}
                  onChange={(e) => setAdminNote(e.target.value)}
                  placeholder="Thêm ghi chú nội bộ / phản hồi cho đơn..."
                  className="flex-1 rounded-md border border-[#2B334A] bg-[#131826] px-3 py-2 text-xs text-[#E6E8F0] placeholder-[#7D85A1] outline-none focus:border-[#E07A5F]"
                />
                <button
                  type="submit"
                  disabled={busy || !adminNote.trim()}
                  className="btn-volt inline-flex items-center gap-1 rounded-md px-3.5 py-2 text-xs font-semibold disabled:opacity-50"
                >
                  <Send className="h-3.5 w-3.5" />
                  <span>Ghi</span>
                </button>
              </form>
            )}

            <div className="flex-1 space-y-3 overflow-y-auto pr-1">
              {loadingHistory ? (
                <div className="flex items-center justify-center py-10 text-xs text-[#A5ACC4]">
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Đang tải lịch sử...
                </div>
              ) : updates.length === 0 ? (
                <div className="rounded-lg border border-[#2B334A] bg-[#131826] p-6 text-center text-xs text-[#A5ACC4]">
                  Chưa có cập nhật nào cho đơn này.
                </div>
              ) : (
                updates.map((upd) => {
                  const st = STATUS_MAP[upd.status];
                  const firstPhoto = upd.photos?.[0];
                  const tgUrl = telegramMessageUrl(
                    telegramChatId,
                    firstPhoto?.telegram_message_id
                  );
                  return (
                    <div
                      key={upd.id}
                      className="rounded-lg border border-[#2B334A] bg-[#131826] p-3.5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span
                            className={`rounded-sm px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase ${
                              upd.sender_role === "admin"
                                ? "bg-[#E07A5F]/15 text-[#E07A5F]"
                                : "bg-sky-500/15 text-sky-300"
                            }`}
                          >
                            {upd.sender_role === "admin" ? "Admin" : "NCC"}
                          </span>
                          <span className="text-xs font-semibold text-[#E6E8F0]">
                            {upd.sender_name ||
                              (upd.sender_role === "admin"
                                ? "Quản trị viên"
                                : "Nhà cung cấp")}
                          </span>
                        </div>
                        <span className="font-mono text-[10px] text-[#A5ACC4]">
                          {formatDateTimeVi(upd.created_at)}
                        </span>
                      </div>

                      <div className="mt-2 flex flex-wrap items-center gap-1.5">
                        <span
                          className={`rounded-sm border px-2 py-0.5 font-mono text-[10px] ${st?.badgeClass}`}
                        >
                          {st?.label ?? upd.status}
                        </span>
                        {upd.confirmed_version != null && (
                          <span className="rounded-sm border border-[#6EE7B7]/35 bg-[#6EE7B7]/10 px-2 py-0.5 font-mono text-[10px] text-[#6EE7B7]">
                            Đã xác nhận v{upd.confirmed_version}
                          </span>
                        )}
                        {upd.photos && upd.photos.length > 0 && (
                          <span className="inline-flex items-center gap-1 rounded-sm border border-[#2B334A] bg-[#181E2E] px-2 py-0.5 font-mono text-[10px] text-[#D8B49A]">
                            <Camera className="h-3 w-3" />
                            {upd.photos.length} ảnh Telegram
                          </span>
                        )}
                      </div>

                      {upd.note && (
                        <p className="mt-2 whitespace-pre-wrap text-xs leading-relaxed text-[#E6E8F0]/90">
                          {upd.note}
                        </p>
                      )}

                      {role === "admin" && tgUrl && (
                        <a
                          href={tgUrl}
                          target="_blank"
                          rel="noopener"
                          className="mt-2 inline-flex items-center gap-1 font-mono text-[11px] text-[#D8B49A] hover:text-[#E07A5F] hover:underline"
                        >
                          <ExternalLink className="h-3 w-3" />
                          <span>Mở ảnh trên nhóm Telegram</span>
                        </a>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
