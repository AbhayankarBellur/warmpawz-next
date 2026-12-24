"use client";

import { useState } from "react";
import { Upload } from "lucide-react";
import type { BlogPayload } from "@/lib/blog-types";
import { portalApi } from "@/lib/portal-api";

export function BlogMetaForm({
  draft,
  onChange,
}: {
  draft: BlogPayload;
  onChange: (next: BlogPayload) => void;
}) {
  const [uploadStats, setUploadStats] = useState("");
  const [uploading, setUploading] = useState(false);

  const handleCoverUpload = async (file?: File) => {
    if (!file) return;
    setUploading(true);
    setUploadStats("Compressing with Sharp -> WebP...");
    try {
      const res = await portalApi.uploadImage(file);
      onChange({
        ...draft,
        coverImage: { ...draft.coverImage, url: res.url, publicId: res.publicId, alt: draft.coverImage.alt || draft.title },
      });
      setUploadStats(`WebP uploaded: ${(res.originalBytes / 1024).toFixed(0)}KB -> ${(res.webpBytes / 1024).toFixed(0)}KB (${res.savingsPercent}% smaller)`);
    } catch (err) {
      setUploadStats(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-4 rounded-2xl bg-white border-2 border-[#F5A855]/40 p-5">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <label className="block text-sm font-semibold text-gray-700">
          Title
          <input value={draft.title} onChange={(e) => onChange({ ...draft, title: e.target.value })} className="mt-1 w-full rounded-xl border border-gray-300 px-3 py-2 text-sm" />
        </label>
        <label className="block text-sm font-semibold text-gray-700">
          URL Slug
          <input value={draft.slug} onChange={(e) => onChange({ ...draft, slug: e.target.value })} placeholder="auto-from-title" className="mt-1 w-full rounded-xl border border-gray-300 px-3 py-2 text-sm font-mono" />
        </label>
        <label className="block text-sm font-semibold text-gray-700">
          Eyebrow (optional)
          <input value={draft.eyebrow || ""} onChange={(e) => onChange({ ...draft, eyebrow: e.target.value })} placeholder="e.g. Warmpawz Pawints Program" className="mt-1 w-full rounded-xl border border-gray-300 px-3 py-2 text-sm" />
        </label>
        <label className="block text-sm font-semibold text-gray-700">
          Subtitle (optional)
          <input value={draft.subtitle || ""} onChange={(e) => onChange({ ...draft, subtitle: e.target.value })} className="mt-1 w-full rounded-xl border border-gray-300 px-3 py-2 text-sm" />
        </label>
      </div>

      <label className="block text-sm font-semibold text-gray-700">
        Excerpt
        <textarea rows={2} value={draft.excerpt} onChange={(e) => onChange({ ...draft, excerpt: e.target.value })} className="mt-1 w-full rounded-xl border border-gray-300 px-3 py-2 text-sm" />
      </label>

      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        <label className="text-xs font-semibold text-gray-700">Category<input value={draft.category} onChange={(e) => onChange({ ...draft, category: e.target.value })} className="mt-1 w-full rounded-xl border border-gray-300 px-3 py-2 text-sm" /></label>
        <label className="text-xs font-semibold text-gray-700">Author<input value={draft.author} onChange={(e) => onChange({ ...draft, author: e.target.value })} className="mt-1 w-full rounded-xl border border-gray-300 px-3 py-2 text-sm" /></label>
        <label className="text-xs font-semibold text-gray-700">Read Time<input value={draft.readTime} onChange={(e) => onChange({ ...draft, readTime: e.target.value })} className="mt-1 w-full rounded-xl border border-gray-300 px-3 py-2 text-sm" /></label>
        <label className="text-xs font-semibold text-gray-700">Status<select value={draft.status} onChange={(e) => onChange({ ...draft, status: e.target.value as "draft" | "published" })} className="mt-1 w-full rounded-xl border border-gray-300 px-3 py-2 text-sm"><option value="published">Published</option><option value="draft">Draft</option></select></label>
        <label className="text-xs font-semibold text-gray-700">Width<select value={draft.containerWidth} onChange={(e) => onChange({ ...draft, containerWidth: e.target.value as "4xl" | "5xl" })} className="mt-1 w-full rounded-xl border border-gray-300 px-3 py-2 text-sm"><option value="4xl">max-w-4xl</option><option value="5xl">max-w-5xl</option></select></label>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center pt-2 border-t border-gray-100">
        <label className="flex items-center justify-center gap-2 rounded-xl border-2 border-dashed border-[#F5A855] bg-[#FFF2E6]/50 px-4 py-3 text-sm font-bold text-[#F69052] cursor-pointer hover:bg-[#FFF2E6]">
          <Upload className="h-4 w-4" /> {uploading ? "Uploading..." : "Upload Cover (WebP)"}
          <input type="file" accept="image/*" className="hidden" onChange={(e) => handleCoverUpload(e.target.files?.[0])} />
        </label>
        <label className="text-xs font-semibold text-gray-700">Cover Alt Text<input value={draft.coverImage.alt} onChange={(e) => onChange({ ...draft, coverImage: { ...draft.coverImage, alt: e.target.value } })} className="mt-1 w-full rounded-xl border border-gray-300 px-3 py-2 text-sm" /></label>
        <label className="text-xs font-semibold text-gray-700">Focal Y Position ({draft.coverImage.objectPosition})<input type="range" min={0} max={100} value={parseInt(draft.coverImage.objectPosition) || 30} onChange={(e) => onChange({ ...draft, coverImage: { ...draft.coverImage, objectPosition: `${e.target.value}%` } })} className="mt-2 w-full accent-[#F69052]" /></label>
      </div>
      {uploadStats && <p className="text-xs font-semibold text-[#6F8A73]">{uploadStats}</p>}
    </div>
  );
}
