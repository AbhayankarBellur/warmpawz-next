"use client";

import type { BlogPayload } from "@/lib/blog-types";

export function SeoPanel({ draft, onChange }: { draft: BlogPayload; onChange: (next: BlogPayload) => void }) {
  const seo = draft.seo;
  const setSeo = (patch: Partial<BlogPayload["seo"]>) => onChange({ ...draft, seo: { ...seo, ...patch } });
  const splitList = (raw: string) => raw.split(",").map((s) => s.trim()).filter(Boolean);

  return (
    <div className="space-y-5 rounded-2xl bg-white border-2 border-[#F5A855]/40 p-5">
      <div className="rounded-2xl border border-gray-200 bg-gray-50 p-4">
        <p className="text-[11px] font-bold uppercase text-gray-400 mb-1">Google SERP Preview</p>
        <p className="text-xs text-green-700 truncate">https://warmpawz.com/blog/{draft.slug || "your-article-slug"}</p>
        <p className="text-lg text-blue-700 font-medium truncate">{seo.metaTitle || draft.title || "Article Title"} | WarmPawz</p>
        <p className="text-sm text-gray-600 line-clamp-2">{seo.metaDescription || draft.excerpt}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <label className="text-xs font-semibold text-gray-700">
          Meta Title ({(seo.metaTitle || "").length}/60)
          <input value={seo.metaTitle || ""} onChange={(e) => setSeo({ metaTitle: e.target.value })} className="mt-1 w-full rounded-xl border border-gray-300 px-3 py-2 text-sm" />
        </label>
        <label className="text-xs font-semibold text-gray-700">
          Canonical URL Override
          <input value={seo.canonicalUrl || ""} onChange={(e) => setSeo({ canonicalUrl: e.target.value })} placeholder="https://warmpawz.com/blog/..." className="mt-1 w-full rounded-xl border border-gray-300 px-3 py-2 text-sm font-mono" />
        </label>
      </div>

      <label className="block text-xs font-semibold text-gray-700">
        Meta Description ({(seo.metaDescription || "").length}/160)
        <textarea rows={2} value={seo.metaDescription || ""} onChange={(e) => setSeo({ metaDescription: e.target.value })} className="mt-1 w-full rounded-xl border border-gray-300 px-3 py-2 text-sm" />
      </label>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <label className="text-xs font-semibold text-gray-700">
          Short-Tail Keywords (comma-separated → meta/OG/JSON-LD)
          <textarea rows={2} value={seo.keywords.join(", ")} onChange={(e) => setSeo({ keywords: splitList(e.target.value) })} placeholder="pet care, dog grooming, vet India" className="mt-1 w-full rounded-xl border border-gray-300 px-3 py-2 text-sm" />
        </label>
        <label className="text-xs font-semibold text-gray-700">
          Long-Tail Keywords (comma-separated → meta/OG/JSON-LD)
          <textarea rows={2} value={seo.longTailKeywords.join(", ")} onChange={(e) => setSeo({ longTailKeywords: splitList(e.target.value) })} placeholder="best dog food for senior dogs in India" className="mt-1 w-full rounded-xl border border-gray-300 px-3 py-2 text-sm" />
        </label>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <label className="text-xs font-semibold text-gray-700">Schema Type
          <select value={seo.schemaType} onChange={(e) => setSeo({ schemaType: e.target.value as BlogPayload["seo"]["schemaType"] })} className="mt-1 w-full rounded-xl border border-gray-300 px-3 py-2 text-sm">
            <option value="Article">Article</option><option value="BlogPosting">BlogPosting</option><option value="NewsArticle">NewsArticle</option>
          </select>
        </label>
        <label className="text-xs font-semibold text-gray-700">Twitter Card
          <select value={seo.twitterCard} onChange={(e) => setSeo({ twitterCard: e.target.value as BlogPayload["seo"]["twitterCard"] })} className="mt-1 w-full rounded-xl border border-gray-300 px-3 py-2 text-sm">
            <option value="summary_large_image">Large Image</option><option value="summary">Summary</option>
          </select>
        </label>
        <div className="flex items-end gap-4 pb-2 text-xs font-semibold">
          <label className="flex items-center gap-1.5"><input type="checkbox" checked={seo.noIndex} onChange={(e) => setSeo({ noIndex: e.target.checked })} /> noIndex</label>
          <label className="flex items-center gap-1.5"><input type="checkbox" checked={seo.noFollow} onChange={(e) => setSeo({ noFollow: e.target.checked })} /> noFollow</label>
        </div>
      </div>

      <label className="block text-xs font-semibold text-gray-700">
        FAQ Schema Items (one per line as Question :: Answer → emits FAQPage JSON-LD)
        <textarea rows={3} value={seo.faqs.map((f) => `${f.question} :: ${f.answer}`).join("\n")} onChange={(e) => setSeo({ faqs: e.target.value.split("\n").map((l) => l.split("::")).filter((p) => p.length >= 2 && p[0].trim()).map((p) => ({ question: p[0].trim(), answer: p.slice(1).join("::").trim() })) })} className="mt-1 w-full rounded-xl border border-gray-300 px-3 py-2 text-xs font-mono" />
      </label>

      <label className="block text-xs font-semibold text-gray-700">
        Custom Meta Tags (one per line as name=value)
        <textarea rows={2} value={seo.customMetaTags.map((t) => `${t.name || t.property || ""}=${t.content}`).join("\n")} onChange={(e) => setSeo({ customMetaTags: e.target.value.split("\n").map((l) => l.split("=")).filter((p) => p.length >= 2 && p[0].trim()).map((p) => ({ name: p[0].trim(), content: p.slice(1).join("=").trim() })) })} placeholder="geo.region=IN" className="mt-1 w-full rounded-xl border border-gray-300 px-3 py-2 text-xs font-mono" />
      </label>
    </div>
  );
}
