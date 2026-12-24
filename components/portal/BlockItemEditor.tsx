"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp, Trash2, Upload } from "lucide-react";
import type { ContentBlock } from "@/lib/blog-types";
import { portalApi } from "@/lib/portal-api";

interface BlockItemEditorProps {
  block: ContentBlock;
  index: number;
  total: number;
  onChange: (next: ContentBlock) => void;
  onMove: (delta: -1 | 1) => void;
  onDelete: () => void;
}

export function BlockItemEditor({ block, index, total, onChange, onMove, onDelete }: BlockItemEditorProps) {
  const [status, setStatus] = useState("");

  const uploadBlockImage = async (file?: File) => {
    if (!file) return;
    setStatus("Compressing to WebP...");
    try {
      const res = await portalApi.uploadImage(file);
      onChange({ ...block, imageUrl: res.url, imagePublicId: res.publicId });
      setStatus(`Saved ${res.savingsPercent}% -> ${(res.webpBytes / 1024).toFixed(0)}KB WebP`);
    } catch (err) {
      setStatus(err instanceof Error ? err.message : "Upload failed");
    }
  };

  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-4 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <span className="rounded-full bg-[#FFF2E6] px-2.5 py-0.5 text-[11px] font-bold uppercase text-[#F69052]">
          {index + 1}. {block.type.replace("_", " ")}
        </span>
        <div className="flex items-center gap-1">
          <button type="button" onClick={() => onMove(-1)} disabled={index === 0} className="rounded-lg border p-1 disabled:opacity-30 cursor-pointer"><ArrowUp className="h-3.5 w-3.5" /></button>
          <button type="button" onClick={() => onMove(1)} disabled={index === total - 1} className="rounded-lg border p-1 disabled:opacity-30 cursor-pointer"><ArrowDown className="h-3.5 w-3.5" /></button>
          <button type="button" onClick={onDelete} className="rounded-lg border border-red-200 p-1 text-red-600 cursor-pointer"><Trash2 className="h-3.5 w-3.5" /></button>
        </div>
      </div>

      {block.type === "list" ? (
        <textarea rows={4} value={(block.items || []).join("\n")} onChange={(e) => onChange({ ...block, items: e.target.value.split("\n") })} placeholder="One list item per line..." className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm" />
      ) : block.type === "image" ? (
        <div className="space-y-2">
          <label className="inline-flex items-center gap-2 rounded-xl border border-dashed border-[#F5A855] px-3 py-2 text-xs font-bold text-[#F69052] cursor-pointer">
            <Upload className="h-3.5 w-3.5" /> Upload Block Image (WebP)
            <input type="file" accept="image/*" className="hidden" onChange={(e) => uploadBlockImage(e.target.files?.[0])} />
          </label>
          {status && <span className="ml-3 text-xs text-[#6F8A73] font-semibold">{status}</span>}
          <input value={block.imageUrl || ""} onChange={(e) => onChange({ ...block, imageUrl: e.target.value })} placeholder="Cloudinary WebP URL" className="w-full rounded-xl border border-gray-200 px-3 py-1.5 text-xs font-mono" />
          <div className="grid grid-cols-2 gap-2">
            <input value={block.alt || ""} onChange={(e) => onChange({ ...block, alt: e.target.value })} placeholder="Image alt text (SEO)" className="rounded-xl border border-gray-200 px-3 py-1.5 text-xs" />
            <input value={block.caption || ""} onChange={(e) => onChange({ ...block, caption: e.target.value })} placeholder="Caption (optional)" className="rounded-xl border border-gray-200 px-3 py-1.5 text-xs" />
          </div>
        </div>
      ) : block.type === "table" ? (
        <div className="space-y-2">
          <input value={(block.tableHeaders || []).join(" | ")} onChange={(e) => onChange({ ...block, tableHeaders: e.target.value.split("|").map((s) => s.trim()) })} placeholder="Headers separated by |" className="w-full rounded-xl border border-gray-200 px-3 py-1.5 text-xs" />
          <textarea rows={4} value={(block.tableRows || []).map((r) => r.join(" | ")).join("\n")} onChange={(e) => onChange({ ...block, tableRows: e.target.value.split("\n").filter(Boolean).map((line) => line.split("|").map((s) => s.trim())) })} placeholder="Row cells separated by | (one row per line)" className="w-full rounded-xl border border-gray-200 px-3 py-1.5 text-xs font-mono" />
        </div>
      ) : (
        <textarea rows={block.type === "heading" || block.type === "subheading" ? 1 : 3} value={block.text || ""} onChange={(e) => onChange({ ...block, text: e.target.value })} placeholder="Use **bold** for Warmpawz orange highlight, *italic*, or [text](url)" className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm" />
      )}
    </div>
  );
}
