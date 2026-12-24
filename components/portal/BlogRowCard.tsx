"use client";

import Image from "next/image";
import { ArrowDown, ArrowUp, ExternalLink, Pencil, Trash2 } from "lucide-react";
import type { BlogRecord } from "@/lib/blog-types";

interface BlogRowCardProps {
  blog: BlogRecord;
  index: number;
  total: number;
  canReorder: boolean;
  onMove: (index: number, delta: -1 | 1) => void;
  onEdit: (blog: BlogRecord) => void;
  onDelete: (blog: BlogRecord) => void;
}

export function BlogRowCard({ blog, index, total, canReorder, onMove, onEdit, onDelete }: BlogRowCardProps) {
  const isWebp = blog.coverImage.url.includes("res.cloudinary.com");
  const kwCount = (blog.seo?.keywords?.length || 0) + (blog.seo?.longTailKeywords?.length || 0);

  return (
    <div className="flex flex-col sm:flex-row sm:items-center gap-4 rounded-2xl border-2 border-[#F5A855]/40 bg-white p-4 shadow-sm hover:border-[#F69052] transition-colors">
      <div className="flex items-center gap-2 shrink-0">
        {canReorder && (
          <div className="flex flex-col gap-1">
            <button type="button" onClick={() => onMove(index, -1)} disabled={index === 0} aria-label="Move up" className="rounded-lg border border-gray-200 p-1 hover:bg-[#FFF2E6] disabled:opacity-30 cursor-pointer">
              <ArrowUp className="h-3.5 w-3.5" />
            </button>
            <button type="button" onClick={() => onMove(index, 1)} disabled={index === total - 1} aria-label="Move down" className="rounded-lg border border-gray-200 p-1 hover:bg-[#FFF2E6] disabled:opacity-30 cursor-pointer">
              <ArrowDown className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
        <div className="relative h-16 w-24 overflow-hidden rounded-xl border border-[#F5A855]/50 bg-gray-100 shrink-0">
          <Image src={blog.coverImage.url} alt={blog.title} fill className="object-cover" sizes="96px" />
        </div>
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2 mb-1">
          <span className="font-mono text-xs text-gray-400">#{blog.displayOrder}</span>
          <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${blog.status === "published" ? "bg-green-100 text-green-700" : "bg-amber-100 text-amber-700"}`}>
            {blog.status}
          </span>
          {isWebp && <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-bold text-blue-700">WebP CDN</span>}
          <span className="rounded-full bg-[#FFF2E6] px-2 py-0.5 text-[10px] font-semibold text-[#F69052]">{kwCount} SEO tags</span>
          <span className="text-xs text-gray-400">{blog.category}</span>
        </div>
        <h3 className="font-bold text-[#3A2A26] truncate font-baloo text-lg">{blog.title}</h3>
        <p className="text-xs text-gray-500 truncate">/blog/{blog.slug}{blog.legacyId ? `  •  legacy /blog/${blog.legacyId}` : ""}</p>
      </div>

      <div className="flex flex-wrap items-center gap-2 shrink-0">
        <a href={`/blog/${blog.slug}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 rounded-full border border-gray-200 px-3 py-1.5 text-xs font-semibold text-gray-700 hover:bg-[#FFF2E6]">
          <ExternalLink className="h-3.5 w-3.5" /> New
        </a>
        {blog.legacyId && (
          <a href={`/blog/${blog.legacyId}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 rounded-full border border-gray-200 px-3 py-1.5 text-xs font-semibold text-gray-500 hover:bg-gray-50">
            Legacy
          </a>
        )}
        <button type="button" onClick={() => onEdit(blog)} className="inline-flex items-center gap-1 rounded-full bg-[#F69052] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#E09642] cursor-pointer">
          <Pencil className="h-3.5 w-3.5" /> Edit
        </button>
        <button type="button" onClick={() => onDelete(blog)} aria-label="Delete article" className="inline-flex items-center gap-1 rounded-full border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50 cursor-pointer">
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
