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
    <div className="rounded-2xl border border-[#1F2A22] bg-[#121813] p-5 sm:p-6">
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3 border-b border-[#1F2A22] pb-4">
        <div>
          <h2 className="text-lg font-bold text-[#EDEFE8]">{title}</h2>
          {description && (
            <p className="mt-1 text-xs text-[#8A958C] sm:text-sm">{description}</p>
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
      <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#8A958C]">
        {label}
      </span>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-xl border border-[#1F2A22] bg-[#0A0D0B] px-3.5 py-2.5 text-sm text-[#EDEFE8] placeholder-[#8A958C]/50 outline-none transition focus:border-[#D4FF3A]/70 focus:ring-2 focus:ring-[#D4FF3A]/15"
      />
      {hint && <span className="mt-1 block text-[11px] text-[#8A958C]">{hint}</span>}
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
      <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#8A958C]">
        {label}
      </span>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        rows={rows}
        className="w-full rounded-xl border border-[#1F2A22] bg-[#0A0D0B] px-3.5 py-2.5 text-sm leading-relaxed text-[#EDEFE8] placeholder-[#8A958C]/50 outline-none transition focus:border-[#D4FF3A]/70 focus:ring-2 focus:ring-[#D4FF3A]/15"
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
          checked ? "bg-[#D4FF3A]" : "bg-[#1F2A22]"
        }`}
      >
        <span
          className={`absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-[#0A0D0B] transition-transform ${
            checked ? "translate-x-5" : "translate-x-0"
          }`}
        />
      </button>
      <span className="text-sm text-[#EDEFE8]">{label}</span>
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
        className="rounded-lg border border-[#1F2A22] bg-[#0A0D0B] p-1.5 text-[#8A958C] transition hover:border-[#D4FF3A]/50 hover:text-[#EDEFE8] disabled:opacity-30"
      >
        <ArrowUp className="h-3.5 w-3.5" />
      </button>
      <button
        type="button"
        onClick={onMoveDown}
        disabled={index === total - 1}
        aria-label="Di chuyển xuống"
        className="rounded-lg border border-[#1F2A22] bg-[#0A0D0B] p-1.5 text-[#8A958C] transition hover:border-[#D4FF3A]/50 hover:text-[#EDEFE8] disabled:opacity-30"
      >
        <ArrowDown className="h-3.5 w-3.5" />
      </button>
      <button
        type="button"
        onClick={() => {
          if (window.confirm(deleteConfirmLabel)) onDelete();
        }}
        aria-label="Xoá"
        className="rounded-lg border border-[#1F2A22] bg-[#0A0D0B] p-1.5 text-[#8A958C] transition hover:border-red-500/50 hover:text-red-400"
      >
        <Trash2 className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
