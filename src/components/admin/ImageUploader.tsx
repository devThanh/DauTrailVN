"use client";

import { useRef, useState } from "react";
import imageCompression from "browser-image-compression";
import { ArrowLeft, ArrowRight, Link2, Loader2, Trash2, UploadCloud } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

interface ImageUploaderProps {
  label: string;
  section: string;
  multiple?: boolean;
  value: string[];
  onChange: (urls: string[]) => void;
}

export function ImageUploader({
  label,
  section,
  multiple = false,
  value,
  onChange,
}: ImageUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const [manualUrl, setManualUrl] = useState("");

  const handleFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setError(null);
    setUploading(true);

    try {
      const supabase = createClient();
      const files = Array.from(fileList).filter((f) => f.type.startsWith("image/"));
      if (files.length === 0) {
        setError("Vui lòng chọn file ảnh (JPG, PNG, WebP...).");
        return;
      }

      const uploadedUrls: string[] = [];
      for (const file of multiple ? files : [files[0]]) {
        const compressed = await imageCompression(file, {
          maxSizeMB: 0.85,
          maxWidthOrHeight: 2000,
          fileType: "image/webp",
          useWebWorker: true,
        });

        const rand = Math.random().toString(36).slice(2, 8);
        const path = `${section}/${Date.now()}-${rand}.webp`;

        const { error: uploadError } = await supabase.storage
          .from("media")
          .upload(path, compressed, {
            contentType: "image/webp",
            cacheControl: "31536000",
            upsert: false,
          });

        if (uploadError) {
          throw new Error(uploadError.message);
        }

        const { data } = supabase.storage.from("media").getPublicUrl(path);
        uploadedUrls.push(data.publicUrl);
      }

      onChange(multiple ? [...value, ...uploadedUrls] : [uploadedUrls[0]]);
    } catch (err) {
      setError(
        err instanceof Error
          ? `Tải ảnh thất bại: ${err.message}`
          : "Không thể tải ảnh lên Supabase Storage."
      );
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  const addManualUrl = () => {
    const trimmed = manualUrl.trim();
    if (!trimmed) return;
    onChange(multiple ? [...value, trimmed] : [trimmed]);
    setManualUrl("");
  };

  const move = (from: number, to: number) => {
    if (to < 0 || to >= value.length) return;
    const next = [...value];
    const [item] = next.splice(from, 1);
    next.splice(to, 0, item);
    onChange(next);
  };

  return (
    <div>
      <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#A5ACC4]">
        {label}
      </span>

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          handleFiles(e.dataTransfer.files);
        }}
        className={`rounded-2xl border border-dashed p-4 transition ${
          dragging
            ? "border-[#E07A5F] bg-[#E07A5F]/5"
            : "border-[#2B334A] bg-[#0E121D]"
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#131826] text-[#E07A5F]">
              {uploading ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                <UploadCloud className="h-5 w-5" />
              )}
            </div>
            <div>
              <p className="text-sm font-medium text-[#E6E8F0]">
                {uploading ? "Đang nén & tải ảnh WebP..." : "Kéo thả ảnh vào đây"}
              </p>
              <p className="text-[11px] text-[#A5ACC4]">
                Tự động nén WebP ≤ 2000px • Lưu trên Supabase Storage
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={uploading}
            onClick={() => inputRef.current?.click()}
            className="rounded-full border border-[#2B334A] bg-[#131826] px-4 py-2 text-xs font-semibold text-[#E6E8F0] transition hover:border-[#E07A5F]/60 hover:text-[#E07A5F] disabled:opacity-50"
          >
            Chọn ảnh từ máy
          </button>
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            multiple={multiple}
            className="hidden"
            onChange={(e) => handleFiles(e.target.files)}
          />
        </div>

        {/* Manual URL quick paste */}
        <div className="mt-3 flex gap-2 border-t border-[#2B334A] pt-3">
          <div className="relative flex-1">
            <Link2 className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#A5ACC4]" />
            <input
              type="text"
              value={manualUrl}
              onChange={(e) => setManualUrl(e.target.value)}
              placeholder="Hoặc dán URL ảnh (https://... hoặc /images/...)"
              className="w-full rounded-lg border border-[#2B334A] bg-[#131826] py-1.5 pl-8 pr-3 text-xs text-[#E6E8F0] placeholder-[#A5ACC4]/60 outline-none focus:border-[#E07A5F]/60"
            />
          </div>
          <button
            type="button"
            onClick={addManualUrl}
            className="rounded-lg border border-[#2B334A] bg-[#131826] px-3 py-1.5 text-xs font-medium text-[#E6E8F0] hover:border-[#E07A5F]/60"
          >
            Thêm
          </button>
        </div>

        {error && <p className="mt-2 text-xs text-red-400">{error}</p>}

        {value.length > 0 && (
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
            {value.map((url, idx) => (
              <div
                key={`${url}-${idx}`}
                className="group relative overflow-hidden rounded-xl border border-[#2B334A] bg-[#131826]"
              >
                <img
                  src={url}
                  alt={`Ảnh ${idx + 1}`}
                  className="aspect-square w-full object-cover"
                />
                {idx === 0 && multiple && (
                  <span className="absolute left-1.5 top-1.5 rounded bg-[#E07A5F] px-1.5 py-0.5 text-[10px] font-bold text-[#0E121D]">
                    Chính
                  </span>
                )}
                <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-black/75 p-1.5 opacity-95 backdrop-blur-sm">
                  <div className="flex gap-1">
                    {multiple && (
                      <>
                        <button
                          type="button"
                          onClick={() => move(idx, idx - 1)}
                          disabled={idx === 0}
                          className="rounded p-1 text-[#E6E8F0] hover:bg-white/15 disabled:opacity-30"
                          aria-label="Sang trái"
                        >
                          <ArrowLeft className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => move(idx, idx + 1)}
                          disabled={idx === value.length - 1}
                          className="rounded p-1 text-[#E6E8F0] hover:bg-white/15 disabled:opacity-30"
                          aria-label="Sang phải"
                        >
                          <ArrowRight className="h-3 w-3" />
                        </button>
                      </>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => onChange(value.filter((_, i) => i !== idx))}
                    className="rounded p-1 text-red-400 hover:bg-red-500/20"
                    aria-label="Xoá ảnh"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
