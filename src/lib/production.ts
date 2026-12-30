export type OrderStatus =
  | "new"
  | "in_progress"
  | "pending_review"
  | "needs_revision"
  | "completed";

export interface Supplier {
  id: string;
  user_id: string;
  name: string;
  contact: string;
  email: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface ProductionOrder {
  id: string;
  code: string;
  title: string;
  supplier_id: string;
  requirements: string;
  requirements_version: number;
  confirmed_version: number;
  due_date: string | null;
  status: OrderStatus;
  latest_telegram_message_id: number | null;
  photo_count: number;
  note_count: number;
  created_at: string;
  updated_at: string;
}

export interface UpdatePhoto {
  id: string;
  update_id: string;
  order_id: string;
  telegram_file_id: string;
  telegram_message_id: number;
  created_at: string;
}

export interface OrderUpdate {
  id: string;
  order_id: string;
  status: OrderStatus;
  note: string;
  sender_role: "admin" | "supplier";
  sender_id: string | null;
  sender_name: string;
  confirmed_version: number | null;
  created_at: string;
  photos?: UpdatePhoto[];
}

export interface ProductionSettings {
  id: number;
  require_photo: boolean;
  telegram_chat_id: string;
  updated_at?: string;
}

export interface StatusColumnMeta {
  id: OrderStatus;
  label: string;
  shortLabel: string;
  dotColor: string;
  badgeClass: string;
  supplierDroppable: boolean;
}

export const ORDER_COLUMNS: StatusColumnMeta[] = [
  {
    id: "new",
    label: "Đơn mới",
    shortLabel: "Mới",
    dotColor: "bg-[#A5ACC4]",
    badgeClass: "border-[#2B334A] bg-[#181E2E] text-[#A5ACC4]",
    supplierDroppable: false,
  },
  {
    id: "in_progress",
    label: "Đang làm",
    shortLabel: "Đang làm",
    dotColor: "bg-sky-400",
    badgeClass: "border-sky-400/35 bg-sky-500/10 text-sky-300",
    supplierDroppable: true,
  },
  {
    id: "pending_review",
    label: "Chờ duyệt",
    shortLabel: "Chờ duyệt",
    dotColor: "bg-[#FCD34D]",
    badgeClass: "border-[#FCD34D]/35 bg-[#FCD34D]/10 text-[#FCD34D]",
    supplierDroppable: true,
  },
  {
    id: "needs_revision",
    label: "Cần sửa",
    shortLabel: "Cần sửa",
    dotColor: "bg-[#E07A5F]",
    badgeClass: "border-[#E07A5F]/40 bg-[#E07A5F]/12 text-[#E07A5F]",
    supplierDroppable: false,
  },
  {
    id: "completed",
    label: "Hoàn thành",
    shortLabel: "Xong",
    dotColor: "bg-[#6EE7B7]",
    badgeClass: "border-[#6EE7B7]/35 bg-[#6EE7B7]/10 text-[#6EE7B7]",
    supplierDroppable: false,
  },
];

export const STATUS_MAP: Record<OrderStatus, StatusColumnMeta> = Object.fromEntries(
  ORDER_COLUMNS.map((c) => [c.id, c])
) as Record<OrderStatus, StatusColumnMeta>;

export function isOrderOverdue(order: ProductionOrder): boolean {
  if (!order.due_date || order.status === "completed") return false;
  const today = new Date();
  const y = today.getFullYear();
  const m = String(today.getMonth() + 1).padStart(2, "0");
  const d = String(today.getDate()).padStart(2, "0");
  const todayStr = `${y}-${m}-${d}`;
  return order.due_date < todayStr;
}

export function hasUnconfirmedRequirements(order: ProductionOrder): boolean {
  return order.confirmed_version < order.requirements_version;
}

export function telegramMessageUrl(
  chatId: string | undefined | null,
  messageId: number | undefined | null
): string | null {
  if (!chatId || !messageId) return null;
  const cleaned = chatId.trim();
  if (!cleaned) return null;
  // Supergroup/channel chat_id dạng -1001234567890 → https://t.me/c/1234567890/<msg_id>
  if (cleaned.startsWith("-100")) {
    return `https://t.me/c/${cleaned.slice(4)}/${messageId}`;
  }
  if (cleaned.startsWith("@")) {
    return `https://t.me/${cleaned.slice(1)}/${messageId}`;
  }
  if (/^\d+$/.test(cleaned)) {
    return `https://t.me/c/${cleaned}/${messageId}`;
  }
  return null;
}

export function formatDateVi(dateStr: string | null | undefined): string {
  if (!dateStr) return "Chưa đặt hạn";
  const parts = dateStr.split("-");
  if (parts.length !== 3) return dateStr;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

export function formatDateTimeVi(iso: string): string {
  try {
    return new Intl.DateTimeFormat("vi-VN", {
      hour: "2-digit",
      minute: "2-digit",
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function generateOrderCode(): string {
  const now = new Date();
  const yy = String(now.getFullYear()).slice(-2);
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const dd = String(now.getDate()).padStart(2, "0");
  const rand = Math.floor(100 + Math.random() * 900);
  return `DT-${yy}${mm}${dd}-${rand}`;
}
