"use client";

import { useEffect, useMemo, useState } from "react";
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  TouchSensor,
  closestCorners,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import {
  AlertCircle,
  Calendar,
  Camera,
  ExternalLink,
  GripVertical,
  MessageSquare,
  Send,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import {
  ORDER_COLUMNS,
  formatDateVi,
  hasUnconfirmedRequirements,
  isOrderOverdue,
  telegramMessageUrl,
  type OrderStatus,
  type ProductionOrder,
  type StatusColumnMeta,
  type Supplier,
} from "@/lib/production";
import { OrderDetailModal } from "./OrderDetailModal";
import { SupplierUpdateModal } from "./SupplierUpdateModal";

interface KanbanBoardProps {
  role: "admin" | "supplier";
  initialOrders: ProductionOrder[];
  suppliers?: Supplier[];
  supplierFilter?: string;
  requirePhoto: boolean;
  telegramChatId?: string;
  initialOpenOrderId?: string | null;
  onOrdersSync?: (orders: ProductionOrder[]) => void;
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

function OrderCardContent({
  order,
  role,
  supplierName,
  telegramChatId,
  isOverlay,
  onOpenDetail,
  onQuickStatus,
}: {
  order: ProductionOrder;
  role: "admin" | "supplier";
  supplierName?: string;
  telegramChatId?: string;
  isOverlay?: boolean;
  onOpenDetail?: () => void;
  onQuickStatus?: () => void;
}) {
  const overdue = isOrderOverdue(order);
  const unconfirmed = hasUnconfirmedRequirements(order);
  const tgUrl =
    role === "admin"
      ? telegramMessageUrl(telegramChatId, order.latest_telegram_message_id)
      : null;

  return (
    <div
      onClick={onOpenDetail}
      className={`group cursor-pointer rounded-lg border p-3.5 transition-colors ${
        overdue
          ? "border-[#FCA5A5]/55 bg-[#20131C]"
          : "border-[#2B334A] bg-[#181E2E] hover:border-[#7D85A1]"
      } ${isOverlay ? "rotate-2 scale-[1.02] border-[#E07A5F] shadow-2xl" : ""}`}
    >
      <div className="flex items-start justify-between gap-2">
        <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#D8B49A]">
          {order.code}
        </span>
        <GripVertical className="h-4 w-4 shrink-0 text-[#7D85A1]/70 group-hover:text-[#E6E8F0]" />
      </div>

      <h3 className="mt-1.5 text-sm font-semibold leading-snug text-[#E6E8F0]">
        {order.title}
      </h3>

      {role === "admin" && supplierName && (
        <p className="mt-1 truncate text-xs text-[#A5ACC4]">{supplierName}</p>
      )}

      {/* Nhãn màu: Quá hạn, Yêu cầu mới đổi */}
      {(overdue || unconfirmed) && (
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {overdue && (
            <span className="inline-flex items-center gap-1 rounded-sm border border-[#FCA5A5]/45 bg-[#6D2E3B]/45 px-2 py-0.5 font-mono text-[10px] font-semibold text-[#FCA5A5]">
              <AlertCircle className="h-3 w-3" />
              Quá hạn
            </span>
          )}
          {unconfirmed && (
            <span className="rounded-sm border border-[#FCD34D]/40 bg-[#FCD34D]/12 px-2 py-0.5 font-mono text-[10px] font-semibold text-[#FCD34D]">
              Yêu cầu mới v{order.requirements_version}
            </span>
          )}
        </div>
      )}

      {/* Footer metadata */}
      <div className="mt-3 flex items-center justify-between gap-2 border-t border-[#2B334A]/80 pt-2.5 font-mono text-[11px] text-[#A5ACC4]">
        <span
          className={`inline-flex items-center gap-1 ${
            overdue ? "font-semibold text-[#FCA5A5]" : ""
          }`}
        >
          <Calendar className="h-3 w-3" />
          {formatDateVi(order.due_date)}
        </span>

        <div className="flex items-center gap-2.5">
          <span className="inline-flex items-center gap-1" title="Số ảnh Telegram">
            <Camera className="h-3 w-3 text-[#D8B49A]" />
            {order.photo_count}
          </span>
          <span className="inline-flex items-center gap-1" title="Số ghi chú">
            <MessageSquare className="h-3 w-3" />
            {order.note_count}
          </span>
          {tgUrl && (
            <a
              href={tgUrl}
              target="_blank"
              rel="noopener"
              onClick={(e) => e.stopPropagation()}
              title="Mở ảnh mới nhất trên Telegram"
              className="rounded p-0.5 text-[#D8B49A] hover:bg-[#0E121D] hover:text-[#E07A5F]"
            >
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          )}
        </div>
      </div>

      {/* Nút Chuyển trạng thái tiện trên điện thoại cho Nhà cung cấp */}
      {role === "supplier" && order.status !== "completed" && onQuickStatus && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onQuickStatus();
          }}
          className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-md border border-[#E07A5F]/40 bg-[#E07A5F]/10 py-1.5 text-xs font-semibold text-[#E07A5F] transition hover:bg-[#E07A5F] hover:text-[#120A08]"
        >
          <Send className="h-3.5 w-3.5" />
          <span>Chuyển trạng thái</span>
        </button>
      )}
    </div>
  );
}

function DraggableCard({
  order,
  role,
  supplierName,
  telegramChatId,
  disabled,
  onOpenDetail,
  onQuickStatus,
}: {
  order: ProductionOrder;
  role: "admin" | "supplier";
  supplierName?: string;
  telegramChatId?: string;
  disabled?: boolean;
  onOpenDetail: () => void;
  onQuickStatus: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, isDragging } =
    useDraggable({
      id: order.id,
      disabled,
    });

  const style = {
    transform: CSS.Translate.toString(transform),
    opacity: isDragging ? 0.35 : 1,
  };

  return (
    <div ref={setNodeRef} style={style} {...listeners} {...attributes}>
      <OrderCardContent
        order={order}
        role={role}
        supplierName={supplierName}
        telegramChatId={telegramChatId}
        onOpenDetail={onOpenDetail}
        onQuickStatus={onQuickStatus}
      />
    </div>
  );
}

function DroppableColumn({
  column,
  orders,
  role,
  isDraggingAny,
  supplierById,
  telegramChatId,
  onOpenDetail,
  onQuickStatus,
}: {
  column: StatusColumnMeta;
  orders: ProductionOrder[];
  role: "admin" | "supplier";
  isDraggingAny: boolean;
  supplierById: Map<string, string>;
  telegramChatId?: string;
  onOpenDetail: (o: ProductionOrder) => void;
  onQuickStatus: (o: ProductionOrder) => void;
}) {
  const canDrop = role === "admin" || column.supplierDroppable;
  const { setNodeRef, isOver } = useDroppable({
    id: column.id,
    disabled: !canDrop,
  });

  return (
    <div
      ref={setNodeRef}
      className={`flex h-[calc(100vh-14.5rem)] min-h-[420px] w-[82vw] shrink-0 snap-center flex-col rounded-xl border transition-colors sm:w-[300px] lg:w-[272px] xl:flex-1 ${
        isOver && canDrop
          ? "border-[#E07A5F] bg-[#E07A5F]/10"
          : isDraggingAny && !canDrop
            ? "border-[#2B334A]/50 bg-[#0B0E17]/60 opacity-55"
            : "border-[#2B334A] bg-[#131826]"
      }`}
    >
      {/* Column Header */}
      <div className="flex items-center justify-between gap-2 border-b border-[#2B334A] px-4 py-3">
        <div className="flex items-center gap-2">
          <span className={`h-2.5 w-2.5 rounded-full ${column.dotColor}`} />
          <h2 className="text-sm font-bold text-[#E6E8F0]">{column.label}</h2>
        </div>
        <span className="rounded-sm border border-[#2B334A] bg-[#0E121D] px-2 py-0.5 font-mono text-xs font-semibold tabular-nums text-[#D8B49A]">
          {orders.length}
        </span>
      </div>

      {/* Scrollable Cards */}
      <div className="flex-1 space-y-3 overflow-y-auto p-3">
        {orders.map((order) => (
          <DraggableCard
            key={order.id}
            order={order}
            role={role}
            supplierName={supplierById.get(order.supplier_id)}
            telegramChatId={telegramChatId}
            disabled={role === "supplier" && order.status === "completed"}
            onOpenDetail={() => onOpenDetail(order)}
            onQuickStatus={() => onQuickStatus(order)}
          />
        ))}

        {orders.length === 0 && (
          <div className="rounded-lg border border-dashed border-[#2B334A] px-3 py-8 text-center text-xs text-[#7D85A1]">
            {isDraggingAny && canDrop ? "Thả đơn vào đây" : "Chưa có đơn"}
          </div>
        )}
      </div>
    </div>
  );
}

export function KanbanBoard({
  role,
  initialOrders,
  suppliers = [],
  supplierFilter = "all",
  requirePhoto,
  telegramChatId,
  initialOpenOrderId,
  onOrdersSync,
  onAdminAction,
}: KanbanBoardProps) {
  const [orders, setOrders] = useState<ProductionOrder[]>(initialOrders);
  const [realtimeLive, setRealtimeLive] = useState(false);
  const [activeDragId, setActiveDragId] = useState<string | null>(null);
  const [detailOrderId, setDetailOrderId] = useState<string | null>(
    initialOpenOrderId ?? null
  );
  const [supplierModal, setSupplierModal] = useState<{
    order: ProductionOrder;
    target: "in_progress" | "pending_review" | "note_only";
  } | null>(null);
  const [adminRevisionModal, setAdminRevisionModal] = useState<{
    order: ProductionOrder;
    note: string;
    submitting: boolean;
  } | null>(null);
  const [toast, setToast] = useState<{ type: "ok" | "err"; msg: string } | null>(
    null
  );

  // Đồng bộ khi parent thêm đơn mới (vd: vừa tạo đơn ở AdminProductionBoard)
  useEffect(() => {
    setOrders(initialOrders);
  }, [initialOrders]);

  // Helper cập nhật state nội bộ + báo parent ngoài state updater (tránh React 19 snapback)
  const commitOrders = (
    updater: (prev: ProductionOrder[]) => ProductionOrder[]
  ) => {
    setOrders((prev) => {
      const next = updater(prev);
      queueMicrotask(() => onOrdersSync?.(next));
      return next;
    });
  };

  // Supabase Realtime chuẩn JWT (setAuth trước khi subscribe để vượt RLS) + tự đồng bộ khi quay lại tab
  useEffect(() => {
    let active = true;
    const supabase = createClient();
    let channel: ReturnType<typeof supabase.channel> | null = null;
    let pollTimer: number | null = null;

    const fetchLatestOrders = async () => {
      const { data, error } = await supabase
        .from("orders")
        .select("*")
        .order("due_date", { ascending: true, nullsFirst: false })
        .order("created_at", { ascending: false });
      if (!active || error || !data) return;
      commitOrders(() => data as ProductionOrder[]);
    };

    const startRealtime = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!active) return;
      if (session?.access_token) {
        await supabase.realtime.setAuth(session.access_token);
      }

      channel = supabase
        .channel(`kanban-orders-${role}-${Date.now()}`)
        .on(
          "postgres_changes",
          { event: "*", schema: "public", table: "orders" },
          (payload) => {
            if (!active) return;
            if (payload.eventType === "DELETE") {
              const deletedId = (payload.old as { id?: string })?.id;
              if (deletedId) {
                commitOrders((prev) => prev.filter((o) => o.id !== deletedId));
              }
              return;
            }
            const row = payload.new as ProductionOrder;
            if (!row?.id) return;
            commitOrders((prev) => {
              const exists = prev.some((o) => o.id === row.id);
              return exists
                ? prev.map((o) => (o.id === row.id ? row : o))
                : [row, ...prev];
            });
          }
        )
        .subscribe((status) => {
          if (!active) return;
          if (status === "SUBSCRIBED") {
            isSubscribed = true;
            setRealtimeLive(true);
            if (pollTimer) {
              window.clearInterval(pollTimer);
              pollTimer = null;
            }
          } else if (
            status === "CHANNEL_ERROR" ||
            status === "TIMED_OUT" ||
            status === "CLOSED"
          ) {
            isSubscribed = false;
            setRealtimeLive(false);
            if (!pollTimer) {
              pollTimer = window.setInterval(fetchLatestOrders, 5000);
            }
          }
        });
    };

    startRealtime();

    const { data: authSub } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        if (session?.access_token) {
          supabase.realtime.setAuth(session.access_token);
        }
      }
    );

    const onFocusOrVisible = () => {
      if (document.visibilityState === "visible") {
        fetchLatestOrders();
      }
    };
    window.addEventListener("focus", onFocusOrVisible);
    document.addEventListener("visibilitychange", onFocusOrVisible);

    let isSubscribed = false;
    const fallbackTimeout = window.setTimeout(() => {
      if (active && !isSubscribed && !pollTimer) {
        pollTimer = window.setInterval(fetchLatestOrders, 5000);
      }
    }, 4000);

    return () => {
      active = false;
      window.clearTimeout(fallbackTimeout);
      if (pollTimer) window.clearInterval(pollTimer);
      window.removeEventListener("focus", onFocusOrVisible);
      document.removeEventListener("visibilitychange", onFocusOrVisible);
      authSub.subscription.unsubscribe();
      if (channel) supabase.removeChannel(channel);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [role]);

  const showToast = (type: "ok" | "err", msg: string) => {
    setToast({ type, msg });
    window.setTimeout(() => setToast(null), 4500);
  };

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, {
      activationConstraint: { delay: 220, tolerance: 8 },
    })
  );

  const supplierById = useMemo(
    () => new Map(suppliers.map((s) => [s.id, s.name])),
    [suppliers]
  );

  const visibleOrders = useMemo(() => {
    if (role !== "admin" || supplierFilter === "all") return orders;
    return orders.filter((o) => o.supplier_id === supplierFilter);
  }, [orders, role, supplierFilter]);

  const ordersByStatus = useMemo(() => {
    const map: Record<OrderStatus, ProductionOrder[]> = {
      new: [],
      in_progress: [],
      pending_review: [],
      needs_revision: [],
      completed: [],
    };
    for (const o of visibleOrders) {
      if (map[o.status]) map[o.status].push(o);
    }
    return map;
  }, [visibleOrders]);

  const activeDragOrder = activeDragId
    ? orders.find((o) => o.id === activeDragId) ?? null
    : null;
  const detailOrder = detailOrderId
    ? orders.find((o) => o.id === detailOrderId) ?? null
    : null;

  const replaceOrder = (updated: ProductionOrder) => {
    commitOrders((prev) =>
      prev.map((o) => (o.id === updated.id ? updated : o))
    );
  };

  const handleDragStart = (event: DragStartEvent) => {
    setActiveDragId(String(event.active.id));
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveDragId(null);
    if (!over) return;

    const orderId = String(active.id);
    const targetStatus = String(over.id) as OrderStatus;
    const order = orders.find((o) => o.id === orderId);
    if (!order || order.status === targetStatus) return;

    if (role === "supplier") {
      if (targetStatus !== "in_progress" && targetStatus !== "pending_review") {
        return;
      }
      // Thả thẻ xong mở hộp cập nhật (ảnh bắt buộc theo cài đặt); huỷ thì thẻ giữ nguyên cột cũ
      setSupplierModal({ order, target: targetStatus });
      return;
    }

    // Admin kéo vào cột "Cần sửa" → mở hộp nhập lý do nhanh để ghi lịch sử & gửi Telegram
    if (!onAdminAction) return;
    if (targetStatus === "needs_revision") {
      setAdminRevisionModal({ order, note: "", submitting: false });
      return;
    }

    const prevOrders = orders;
    commitOrders((curr) =>
      curr.map((o) => (o.id === orderId ? { ...o, status: targetStatus } : o))
    );

    const res = await onAdminAction.updateStatus(orderId, targetStatus);
    if (!res.ok) {
      commitOrders(() => prevOrders);
      showToast("err", res.error || "Không thể chuyển trạng thái.");
      return;
    }
    if (res.order) replaceOrder(res.order);
    showToast(
      "ok",
      `Đã chuyển ${order.code} sang ${ORDER_COLUMNS.find((c) => c.id === targetStatus)?.label} & báo Telegram.`
    );
  };

  const confirmAdminRevision = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminRevisionModal || !onAdminAction) return;
    const { order, note } = adminRevisionModal;
    setAdminRevisionModal({ ...adminRevisionModal, submitting: true });

    const res = await onAdminAction.updateStatus(
      order.id,
      "needs_revision",
      note.trim() || "Admin yêu cầu chỉnh sửa."
    );
    if (!res.ok) {
      setAdminRevisionModal({ ...adminRevisionModal, submitting: false });
      showToast("err", res.error || "Không thể chuyển sang Cần sửa.");
      return;
    }
    if (res.order) replaceOrder(res.order);
    setAdminRevisionModal(null);
    showToast("ok", `Đã chuyển ${order.code} sang Cần sửa & gửi thông báo Telegram!`);
  };

  return (
    <>
      <div className="mb-2.5 flex items-center justify-end">
        <span
          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[10px] ${
            realtimeLive
              ? "border-[#6EE7B7]/35 bg-[#6EE7B7]/10 text-[#6EE7B7]"
              : "border-[#2B334A] bg-[#131826] text-[#A5ACC4]"
          }`}
        >
          <span
            className={`h-1.5 w-1.5 rounded-full ${
              realtimeLive ? "bg-[#6EE7B7]" : "bg-[#FCD34D]"
            }`}
          />
          {realtimeLive ? "Realtime trực tiếp" : "Đang đồng bộ tự động"}
        </span>
      </div>

      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        <div className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-4 lg:snap-none">
          {ORDER_COLUMNS.map((col) => (
            <DroppableColumn
              key={col.id}
              column={col}
              orders={ordersByStatus[col.id]}
              role={role}
              isDraggingAny={Boolean(activeDragId)}
              supplierById={supplierById}
              telegramChatId={telegramChatId}
              onOpenDetail={(o) => setDetailOrderId(o.id)}
              onQuickStatus={(o) =>
                setSupplierModal({
                  order: o,
                  target:
                    o.status === "in_progress" ? "pending_review" : "in_progress",
                })
              }
            />
          ))}
        </div>

        <DragOverlay>
          {activeDragOrder ? (
            <OrderCardContent
              order={activeDragOrder}
              role={role}
              supplierName={supplierById.get(activeDragOrder.supplier_id)}
              telegramChatId={telegramChatId}
              isOverlay
            />
          ) : null}
        </DragOverlay>
      </DndContext>

      {detailOrder && (
        <OrderDetailModal
          order={detailOrder}
          role={role}
          suppliers={suppliers}
          telegramChatId={telegramChatId}
          requirePhoto={requirePhoto}
          onClose={() => setDetailOrderId(null)}
          onOrderChanged={replaceOrder}
          onOrderDeleted={(id) =>
            commitOrders((prev) => prev.filter((o) => o.id !== id))
          }
          onOpenSupplierUpdate={(o, target) => {
            setDetailOrderId(null);
            setSupplierModal({ order: o, target });
          }}
          onAdminAction={onAdminAction}
        />
      )}

      {supplierModal && (
        <SupplierUpdateModal
          order={supplierModal.order}
          initialTargetStatus={supplierModal.target}
          requirePhoto={requirePhoto}
          onClose={() => setSupplierModal(null)}
          onSuccess={(updated, warning) => {
            replaceOrder(updated);
            setSupplierModal(null);
            showToast(
              "ok",
              warning
                ? `Đã cập nhật ${updated.code} (${warning})`
                : `Đã cập nhật ${updated.code} và gửi thông báo Telegram!`
            );
          }}
        />
      )}

      {adminRevisionModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          onClick={() => !adminRevisionModal.submitting && setAdminRevisionModal(null)}
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={confirmAdminRevision}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-xl border border-[#E07A5F]/50 bg-[#131826] p-5 text-[#E6E8F0] shadow-2xl"
          >
            <div className="font-mono text-xs font-semibold uppercase text-[#D8B49A]">
              {adminRevisionModal.order.code} → Cần sửa
            </div>
            <h3 className="mt-1 text-base font-bold">
              Ghi chú yêu cầu chỉnh sửa
            </h3>
            <p className="mt-1 text-xs text-[#A5ACC4]">
              Nội dung này sẽ được lưu vào lịch sử đơn và gửi thẳng vào nhóm Telegram.
            </p>
            <textarea
              rows={3}
              autoFocus
              value={adminRevisionModal.note}
              onChange={(e) =>
                setAdminRevisionModal({
                  ...adminRevisionModal,
                  note: e.target.value,
                })
              }
              placeholder="Ví dụ: Sơn lại đường chạy cam đậm hơn, khắc thiếu chữ trên bảng đồng..."
              className="mt-3 w-full rounded-md border border-[#2B334A] bg-[#0B0E17] px-3 py-2 text-sm text-[#E6E8F0] outline-none focus:border-[#E07A5F]"
            />
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                disabled={adminRevisionModal.submitting}
                onClick={() => setAdminRevisionModal(null)}
                className="rounded-full border border-[#2B334A] px-4 py-2 text-xs font-semibold text-[#A5ACC4]"
              >
                Huỷ
              </button>
              <button
                type="submit"
                disabled={adminRevisionModal.submitting}
                className="btn-volt rounded-full px-5 py-2 text-xs font-semibold disabled:opacity-60"
              >
                {adminRevisionModal.submitting
                  ? "Đang gửi..."
                  : "Chuyển Cần sửa & Báo Telegram"}
              </button>
            </div>
          </form>
        </div>
      )}

      {toast && (
        <div
          className={`fixed bottom-5 right-5 z-50 max-w-sm rounded-lg border px-4 py-3 text-xs font-medium shadow-2xl ${
            toast.type === "ok"
              ? "border-[#6EE7B7]/40 bg-[#181E2E] text-[#E6E8F0]"
              : "border-[#FCA5A5]/45 bg-[#6D2E3B]/90 text-[#FCA5A5]"
          }`}
        >
          {toast.msg}
        </div>
      )}
    </>
  );
}
