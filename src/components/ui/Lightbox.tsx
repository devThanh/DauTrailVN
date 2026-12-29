"use client";

import { useEffect } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";

export interface LightboxImage {
  url: string;
  caption?: string;
}

interface LightboxProps {
  images: LightboxImage[];
  index: number;
  onClose: () => void;
  onChange: (nextIndex: number) => void;
}

export function Lightbox({ images, index, onClose, onChange }: LightboxProps) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight" && images.length > 1) {
        onChange((index + 1) % images.length);
      }
      if (e.key === "ArrowLeft" && images.length > 1) {
        onChange((index - 1 + images.length) % images.length);
      }
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [images.length, index, onChange, onClose]);

  const current = images[index];
  if (!current) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-md"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Đóng ảnh"
        className="absolute right-4 top-4 rounded-full border border-white/15 bg-[#131826]/90 p-2.5 text-[#E6E8F0] transition hover:border-[#E07A5F] hover:text-[#E07A5F]"
      >
        <X className="h-5 w-5" />
      </button>

      {images.length > 1 && (
        <>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onChange((index - 1 + images.length) % images.length);
            }}
            aria-label="Ảnh trước"
            className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full border border-white/15 bg-[#131826]/90 p-2.5 text-[#E6E8F0] transition hover:border-[#E07A5F] hover:text-[#E07A5F] sm:left-6"
          >
            <ChevronLeft className="h-6 w-6" />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onChange((index + 1) % images.length);
            }}
            aria-label="Ảnh tiếp"
            className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full border border-white/15 bg-[#131826]/90 p-2.5 text-[#E6E8F0] transition hover:border-[#E07A5F] hover:text-[#E07A5F] sm:right-6"
          >
            <ChevronRight className="h-6 w-6" />
          </button>
        </>
      )}

      <div
        className="flex max-h-[88vh] max-w-4xl flex-col items-center gap-3"
        onClick={(e) => e.stopPropagation()}
      >
        <img
          src={current.url}
          alt={current.caption || "Ảnh sản phẩm DautrailVN"}
          className="max-h-[78vh] w-auto rounded-2xl border border-[#2B334A] object-contain shadow-2xl"
        />
        {(current.caption || images.length > 1) && (
          <div className="flex items-center gap-4 text-center text-sm text-[#E6E8F0]/85">
            {current.caption && <span>{current.caption}</span>}
            {images.length > 1 && (
              <span className="tabular-nums text-xs text-[#A5ACC4]">
                {index + 1} / {images.length}
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
