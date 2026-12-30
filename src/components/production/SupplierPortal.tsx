"use client";

import { useState } from "react";
import { AlertCircle, Camera, LogOut, Radio } from "lucide-react";
import { supplierSignOutAction } from "@/app/ncc/actions";
import {
  hasUnconfirmedRequirements,
  isOrderOverdue,
  type ProductionOrder,
  type Supplier,
} from "@/lib/production";
import { KanbanBoard } from "./KanbanBoard";

export function SupplierPortal({
  supplier,
  initialOrders,
  requirePhoto,
}: {
  supplier: Supplier;
  initialOrders: ProductionOrder[];
  requirePhoto: boolean;
}) {
  const [orders, setOrders] = useState<ProductionOrder[]>(initialOrders);

  const unconfirmedCount = orders.filter(hasUnconfirmedRequirements).length;
  const overdueCount = orders.filter(isOrderOverdue).length;

  return (
    <div className="min-h-screen bg-[#0E121D] text-[#E6E8F0]">
      {/* Sticky Mobile-First Top Bar */}
      <header className="sticky top-0 z-30 border-b border-[#2B334A] bg-[#0E121D]/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-2.5">
            <img
              src="/images/dautrail-logo.webp"
              alt="Dấu Trail"
              className="h-8 w-8 shrink-0 rounded-sm border border-[#2B334A] object-cover"
            />
            <div className="min-w-0">
              <div className="truncate font-display text-sm font-bold uppercase tracking-tight text-[#E6E8F0] sm:text-base">
                {supplier.name}
              </div>
              <div className="flex items-center gap-1.5 font-mono text-[10px] text-[#6EE7B7]">
                <Radio className="h-3 w-3" />
                <span>Realtime • {orders.length} đơn</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span
              className={`hidden items-center gap-1 rounded-sm border px-2.5 py-1 font-mono text-[11px] sm:inline-flex ${
                requirePhoto
                  ? "border-[#E07A5F]/40 bg-[#E07A5F]/10 text-[#E07A5F]"
                  : "border-[#2B334A] bg-[#131826] text-[#A5ACC4]"
              }`}
            >
              <Camera className="h-3.5 w-3.5" />
              {requirePhoto ? "Bắt buộc ảnh khi chuyển cột" : "Ảnh tuỳ chọn"}
            </span>

            <form action={supplierSignOutAction}>
              <button
                type="submit"
                aria-label="Đăng xuất"
                className="inline-flex items-center gap-1.5 rounded-full border border-[#2B334A] bg-[#131826] px-3 py-1.5 text-xs font-semibold text-[#A5ACC4] transition hover:border-[#FCA5A5]/40 hover:text-[#FCA5A5]"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Đăng xuất</span>
              </button>
            </form>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1440px] px-4 py-5 sm:px-6">
        {/* Alert Banner if new requirement versions or overdue */}
        {(unconfirmedCount > 0 || overdueCount > 0) && (
          <div className="mb-4 flex flex-wrap items-center gap-3 rounded-lg border border-[#FCD34D]/35 bg-[#FCD34D]/10 px-4 py-2.5 text-xs text-[#E6E8F0]">
            <AlertCircle className="h-4 w-4 shrink-0 text-[#FCD34D]" />
            {unconfirmedCount > 0 && (
              <span>
                Có <strong className="text-[#FCD34D]">{unconfirmedCount}</strong>{" "}
                đơn vừa thay đổi yêu cầu — bấm vào thẻ để xem &amp; xác nhận.
              </span>
            )}
            {overdueCount > 0 && (
              <span className="text-[#FCA5A5]">
                • <strong>{overdueCount}</strong> đơn đã quá hạn.
              </span>
            )}
          </div>
        )}

        <p className="mb-3 font-mono text-[11px] text-[#A5ACC4]">
          Vuốt ngang qua các cột • Nhấn giữ để kéo sang <strong>Đang làm</strong>{" "}
          / <strong>Chờ duyệt</strong> hoặc bấm <strong>Chuyển trạng thái</strong>{" "}
          ngay trên thẻ.
        </p>

        <KanbanBoard
          role="supplier"
          initialOrders={orders}
          requirePhoto={requirePhoto}
          onOrdersSync={setOrders}
        />
      </main>
    </div>
  );
}
