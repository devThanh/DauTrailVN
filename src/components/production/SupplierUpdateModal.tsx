"use client";

import { useRef, useState } from "react";
import imageCompression from "browser-image-compression";
import {
  AlertTriangle,
  Camera,
  Loader2,
  RefreshCw,
  Send,
  Trash2,
  X,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import {
  STATUS_MAP,
  type OrderStatus,
  type ProductionOrder,
} from "@/lib/production";

interface CompressedPhoto {
  file: File;
  previewUrl: string;
  sizeKb: number;
}

interface SupplierUpdateModalProps {
  order: ProductionOrder;
  initialTargetStatus: "in_progress" | "pending_review" | "note_only";
  requirePhoto: boolean;
  onClose: () => void;
  onSuccess: (updatedOrder: ProductionOrder, warning?: string | null) => void;
}

export function SupplierUpdateModal({
  order,
  initialTargetStatus,
  requirePhoto,
  onClose,
  onSuccess,
}: SupplierUpdateModalProps) {
  const [mode, setMode] = useState<"in_progress" | "pending_review" | "note_only">(
    initialTargetStatus
  );
  const [note, setNote] = useState("");
  const [photos, setPhotos] = useState<CompressedPhoto[]>([]);
  const [compressing, setCompressing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const isStatusChange = mode !== "note_only";
  const needsPhoto = isStatusChange && requirePhoto;

  const handleSelectFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setError(null);
    setCompressing(true);

    try {
      const remaining = Math.max(0, 10 - photos.length);
      const selected = Array.from(fileList)
        .filter((f) => f.type.startsWith("image/"))
        .slice(0, remaining);

      const next: CompressedPhoto[] = [];
      for (const rawFile of selected) {
        const compressedBlob = await imageCompression(rawFile, {
          maxSizeMB: 0.7,
          maxWidthOrHeight: 1600,
          fileType: "image/jpeg",
          useWebWorker: true,
        });
        const cleanName = `${rawFile.name.replace(/\.[^.]+$/, "")}.jpg`;
        const file = new File([compressedBlob], cleanName, {
          type: "image/jpeg",
        });
        next.push({
          file,
          previewUrl: URL.createObjectURL(file),
          sizeKb: Math.max(1, Math.round(file.size / 1024)),
        });
      }
      setPhotos((prev) => [...prev, ...next]);
    } catch {
      setError("Không thể nén ảnh. Vui lòng thử chọn ảnh khác.");
    } finally {
      setCompressing(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const removePhoto = (idx: number) => {
    setPhotos((prev) => {
      const item = prev[idx];
      if (item) URL.revokeObjectURL(item.previewUrl);
      return prev.filter((_, i) => i !== idx);
    });
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setError(null);

    if (needsPhoto && photos.length === 0) {
      setError("Quản trị viên yêu cầu đính kèm ít nhất 1 ảnh tiến độ trước khi chuyển trạng thái.");
      return;
    }
    if (mode === "note_only" && !note.trim() && photos.length === 0) {
      setError("Vui lòng nhập ghi chú hoặc chọn ảnh để gửi.");
      return;
    }

    setSubmitting(true);
    try {
      const supabase = createClient();
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session?.access_token) {
        setError("Phiên đăng nhập đã hết hạn. Vui lòng tải lại trang và đăng nhập lại.");
        setSubmitting(false);
        return;
      }

      const form = new FormData();
      form.append("order_id", order.id);
      if (mode === "note_only") {
        form.append("action", "note_only");
      } else {
        form.append("action", "status_update");
        form.append("target_status", mode);
      }
      if (note.trim()) form.append("note", note.trim());
      for (const p of photos) {
        form.append("photos", p.file, p.file.name);
      }

      const endpoint = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/functions/v1/supplier-update-order`;
      const res = await fetch(endpoint, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${session.access_token}`,
          apikey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
        },
        body: form,
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.ok) {
        setError(
          data?.error ||
            `Gửi cập nhật thất bại (mã ${res.status}). Dữ liệu chưa được lưu — vui lòng thử gửi lại.`
        );
        setSubmitting(false);
        return;
      }

      photos.forEach((p) => URL.revokeObjectURL(p.previewUrl));
      onSuccess(data.order as ProductionOrder, data.telegram_warning ?? null);
    } catch {
      setError(
        "Mất kết nối mạng khi gửi ảnh sang Telegram. Ảnh đã nén vẫn được giữ nguyên — bạn hãy bấm Thử gửi lại."
      );
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/80 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      onClick={() => !submitting && onClose()}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-2xl border border-[#2B334A] bg-[#131826] p-5 text-[#E6E8F0] shadow-2xl sm:rounded-xl sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 border-b border-[#2B334A] pb-4">
          <div>
            <span className="font-mono text-xs font-medium uppercase text-[#D8B49A]">
              {order.code}
            </span>
            <h2 className="mt-0.5 text-lg font-bold text-[#E6E8F0]">
              Cập nhật tiến độ đơn hàng
            </h2>
            <p className="text-xs text-[#A5ACC4]">{order.title}</p>
          </div>
          <button
            type="button"
            disabled={submitting}
            onClick={onClose}
            aria-label="Đóng"
            className="rounded-md border border-[#2B334A] bg-[#181E2E] p-1.5 text-[#A5ACC4] hover:text-[#E6E8F0]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-5">
          {/* Chọn trạng thái đích */}
          <div>
            <span className="mb-2 block font-mono text-[11px] font-medium uppercase tracking-wider text-[#A5ACC4]">
              Trạng thái cập nhật
            </span>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { id: "in_progress", label: "Đang làm" },
                  { id: "pending_review", label: "Chờ duyệt" },
                  { id: "note_only", label: "Chỉ ghi chú" },
                ] as const
              ).map((opt) => {
                const active = mode === opt.id;
                const disabled =
                  order.status === "completed" && opt.id !== "note_only";
                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={disabled || submitting}
                    onClick={() => setMode(opt.id)}
                    className={`rounded-md border px-3 py-2.5 text-xs font-semibold transition ${
                      active
                        ? "border-[#E07A5F] bg-[#E07A5F]/15 text-[#E07A5F]"
                        : "border-[#2B334A] bg-[#0B0E17] text-[#A5ACC4] hover:border-[#7D85A1] hover:text-[#E6E8F0]"
                    } disabled:opacity-40`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
            {isStatusChange && (
              <p className="mt-2 font-mono text-[11px] text-[#A5ACC4]">
                Hiện tại: {STATUS_MAP[order.status as OrderStatus]?.label} →{" "}
                <span className="text-[#E07A5F]">
                  {STATUS_MAP[mode]?.label}
                </span>
              </p>
            )}
          </div>

          {/* Chọn & nén ảnh tiến độ */}
          <div>
            <div className="mb-2 flex items-center justify-between">
              <span className="font-mono text-[11px] font-medium uppercase tracking-wider text-[#A5ACC4]">
                Ảnh tiến độ (gửi thẳng Telegram)
              </span>
              <span
                className={`rounded-sm px-2 py-0.5 font-mono text-[10px] font-semibold uppercase ${
                  needsPhoto
                    ? "bg-[#E07A5F]/15 text-[#E07A5F]"
                    : "bg-[#181E2E] text-[#A5ACC4]"
                }`}
              >
                {needsPhoto ? "Bắt buộc ≥ 1 ảnh" : "Tuỳ chọn"}
              </span>
            </div>

            <div className="rounded-lg border border-dashed border-[#2B334A] bg-[#0B0E17] p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-10 w-10 items-center justify-center rounded-md bg-[#181E2E] text-[#E07A5F]">
                    {compressing ? (
                      <Loader2 className="h-5 w-5 animate-spin" />
                    ) : (
                      <Camera className="h-5 w-5" />
                    )}
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-[#E6E8F0]">
                      {compressing
                        ? "Đang nén ảnh trên điện thoại..."
                        : "Chụp hoặc chọn ảnh từ máy"}
                    </p>
                    <p className="text-[11px] text-[#A5ACC4]">
                      Tự nén nhẹ để gửi nhanh qua 4G • Tối đa 10 ảnh
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  disabled={compressing || submitting || photos.length >= 10}
                  onClick={() => fileInputRef.current?.click()}
                  className="rounded-full border border-[#2B334A] bg-[#181E2E] px-3.5 py-2 text-xs font-semibold text-[#E6E8F0] transition hover:border-[#E07A5F] disabled:opacity-50"
                >
                  Chọn ảnh
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  onChange={(e) => handleSelectFiles(e.target.files)}
                />
              </div>

              {photos.length > 0 && (
                <div className="mt-4 grid grid-cols-3 gap-2.5">
                  {photos.map((p, idx) => (
                    <div
                      key={p.previewUrl}
                      className="relative overflow-hidden rounded-md border border-[#2B334A] bg-[#131826]"
                    >
                      <img
                        src={p.previewUrl}
                        alt={`Ảnh tiến độ ${idx + 1}`}
                        className="aspect-square w-full object-cover"
                      />
                      <span className="absolute bottom-1 left-1 rounded bg-black/75 px-1.5 py-0.5 font-mono text-[10px] text-[#E6E8F0]">
                        {p.sizeKb}KB
                      </span>
                      <button
                        type="button"
                        disabled={submitting}
                        onClick={() => removePhoto(idx)}
                        aria-label="Xoá ảnh"
                        className="absolute right-1 top-1 rounded bg-black/75 p-1 text-[#FCA5A5] hover:bg-black"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Ghi chú */}
          <label className="block">
            <span className="mb-1.5 block font-mono text-[11px] font-medium uppercase tracking-wider text-[#A5ACC4]">
              Ghi chú tiến độ
            </span>
            <textarea
              rows={3}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              disabled={submitting}
              placeholder="Ví dụ: Đã in xong địa hình, đang sơn lớp phủ nhám và gắn đế gỗ..."
              className="w-full rounded-md border border-[#2B334A] bg-[#0B0E17] px-3.5 py-2.5 text-sm text-[#E6E8F0] placeholder-[#7D85A1] outline-none focus:border-[#E07A5F]"
            />
          </label>

          {/* Báo lỗi rõ ràng để thử gửi lại */}
          {error && (
            <div className="flex items-start gap-2.5 rounded-md border border-[#FCA5A5]/40 bg-[#6D2E3B]/30 p-3 text-xs text-[#FCA5A5]">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              <div className="flex-1">
                <p>{error}</p>
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex items-center justify-end gap-2.5 border-t border-[#2B334A] pt-4">
            <button
              type="button"
              disabled={submitting}
              onClick={onClose}
              className="rounded-full border border-[#2B334A] bg-[#181E2E] px-4 py-2.5 text-xs font-semibold text-[#A5ACC4] hover:text-[#E6E8F0]"
            >
              Huỷ
            </button>
            <button
              type="submit"
              disabled={submitting || compressing}
              className="btn-volt inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold disabled:opacity-60 sm:text-sm"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Đang gửi sang Telegram...</span>
                </>
              ) : error ? (
                <>
                  <RefreshCw className="h-4 w-4" />
                  <span>Thử gửi lại</span>
                </>
              ) : (
                <>
                  <Send className="h-4 w-4" />
                  <span>Gửi cập nhật</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
