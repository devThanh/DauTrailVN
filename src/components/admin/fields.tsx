"use client";

import { ArrowDown, ArrowUp, Trash2 } from "lucide-react";

export function SectionCard({
  title,
  description,
  children,
  action,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
  action?: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-[#2B334A] bg-[#131826] p-5 sm:p-6">
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3 border-b border-[#2B334A] pb-4">
        <div>
          <h2 className="text-lg font-bold text-[#E6E8F0]">{title}</h2>
          {description && (
            <p className="mt-1 text-xs text-[#A5ACC4] sm:text-sm">{description}</p>
          )}
        </div>
        {action}
      </div>
      {children}
    </div>
  );
}

export function TextField({
  label,
  value,
  onChange,
  placeholder,
  hint,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  hint?: string;
  type?: "text" | "url" | "tel" | "email";
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#A5ACC4]">
        {label}
      </span>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-xl border border-[#2B334A] bg-[#0E121D] px-3.5 py-2.5 text-sm text-[#E6E8F0] placeholder-[#A5ACC4]/50 outline-none transition focus:border-[#E07A5F]/70 focus:ring-2 focus:ring-[#E07A5F]/15"
      />
      {hint && <span className="mt-1 block text-[11px] text-[#A5ACC4]">{hint}</span>}
    </label>
  );
}

export function TextArea({
  label,
  value,
  onChange,
  placeholder,
  rows = 3,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  rows?: number;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#A5ACC4]">
        {label}
      </span>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        rows={rows}
        className="w-full rounded-xl border border-[#2B334A] bg-[#0E121D] px-3.5 py-2.5 text-sm leading-relaxed text-[#E6E8F0] placeholder-[#A5ACC4]/50 outline-none transition focus:border-[#E07A5F]/70 focus:ring-2 focus:ring-[#E07A5F]/15"
      />
    </label>
  );
}

export function ToggleField({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label className="inline-flex cursor-pointer items-center gap-2.5 select-none">
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative h-6 w-11 rounded-full transition ${
          checked ? "bg-[#E07A5F]" : "bg-[#2B334A]"
        }`}
      >
        <span
          className={`absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-[#0E121D] transition-transform ${
            checked ? "translate-x-5" : "translate-x-0"
          }`}
        />
      </button>
      <span className="text-sm text-[#E6E8F0]">{label}</span>
    </label>
  );
}

export function ListItemControls({
  index,
  total,
  onMoveUp,
  onMoveDown,
  onDelete,
  deleteConfirmLabel = "Xoá mục này?",
}: {
  index: number;
  total: number;
  onMoveUp: () => void;
  onMoveDown: () => void;
  onDelete: () => void;
  deleteConfirmLabel?: string;
}) {
  return (
    <div className="flex items-center gap-1">
      <button
        type="button"
        onClick={onMoveUp}
        disabled={index === 0}
        aria-label="Di chuyển lên"
        className="rounded-lg border border-[#2B334A] bg-[#0E121D] p-1.5 text-[#A5ACC4] transition hover:border-[#E07A5F]/50 hover:text-[#E6E8F0] disabled:opacity-30"
      >
        <ArrowUp className="h-3.5 w-3.5" />
      </button>
      <button
        type="button"
        onClick={onMoveDown}
        disabled={index === total - 1}
        aria-label="Di chuyển xuống"
        className="rounded-lg border border-[#2B334A] bg-[#0E121D] p-1.5 text-[#A5ACC4] transition hover:border-[#E07A5F]/50 hover:text-[#E6E8F0] disabled:opacity-30"
      >
        <ArrowDown className="h-3.5 w-3.5" />
      </button>
      <button
        type="button"
        onClick={() => {
          if (window.confirm(deleteConfirmLabel)) onDelete();
        }}
        aria-label="Xoá"
        className="rounded-lg border border-[#2B334A] bg-[#0E121D] p-1.5 text-[#A5ACC4] transition hover:border-red-500/50 hover:text-red-400"
      >
        <Trash2 className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
