"use client";

import { useState } from "react";
import { ArrowLeft, Save } from "lucide-react";
import type { BlogPayload, BlogRecord } from "@/lib/blog-types";
import { portalApi } from "@/lib/portal-api";
import { BlogArticleRenderer } from "@/components/blog";
import { BlogMetaForm } from "./BlogMetaForm";
import { BlockBuilder } from "./BlockBuilder";
import { SeoPanel } from "./SeoPanel";

const emptyDraft = (): BlogPayload => ({
  slug: "",
  displayOrder: 0,
  title: "",
  excerpt: "",
  author: "Warmpawz Team",
  category: "Pet Care",
  readTime: "5 min read",
  publishedAt: new Date().toISOString(),
  status: "draft",
  containerWidth: "4xl",
  coverImage: { url: "/images/blog-1.png", alt: "", objectPosition: "30%" },
  blocks: [{ id: `p-${Date.now()}`, type: "paragraph", text: "", align: "justify" }],
  seo: { keywords: [], longTailKeywords: [], twitterCard: "summary_large_image", noIndex: false, noFollow: false, schemaType: "Article", faqs: [], customMetaTags: [] },
});

export function BlogEditor({ initialBlog, onClose, onSaved }: { initialBlog: BlogRecord | null; onClose: () => void; onSaved: () => void }) {
  const [tab, setTab] = useState<"content" | "seo" | "preview">("content");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [draft, setDraft] = useState<BlogPayload>(() =>
    initialBlog ? { ...initialBlog } : emptyDraft()
  );

  const handleSave = async () => {
    setError("");
    setSaving(true);
    try {
      if (initialBlog?._id) await portalApi.updateBlog(initialBlog._id, draft);
      else await portalApi.createBlog(draft);
      onSaved();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Save failed");
    } finally {
      setSaving(false);
    }
  };

  return (
    <main className="min-h-screen px-4 sm:px-6 lg:px-8 pt-28 pb-20" style={{ backgroundImage: "linear-gradient(180deg, #F69052 0%, #FAD3B5 60%, #FFF2E6 100%)" }}>
      <div className="mx-auto max-w-6xl space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl bg-white border-2 border-[#F5A855] p-4 shadow-md">
          <button type="button" onClick={onClose} className="inline-flex items-center gap-2 text-sm font-bold text-gray-700 hover:text-[#F69052] cursor-pointer">
            <ArrowLeft className="h-4 w-4" /> Back to Terminal
          </button>
          <div className="flex items-center gap-2">
            {(["content", "seo", "preview"] as const).map((t) => (
              <button key={t} type="button" onClick={() => setTab(t)} className={`rounded-full px-4 py-1.5 text-xs font-bold uppercase cursor-pointer ${tab === t ? "bg-[#F69052] text-white" : "bg-[#FFF2E6] text-[#3A2A26]"}`}>
                {t}
              </button>
            ))}
            <button type="button" onClick={handleSave} disabled={saving} className="inline-flex items-center gap-1.5 rounded-full bg-[#6F8A73] px-5 py-2 text-xs font-bold text-white cursor-pointer disabled:opacity-60">
              <Save className="h-3.5 w-3.5" /> {saving ? "Saving..." : "Save Blog"}
            </button>
          </div>
        </div>

        {error && <p className="rounded-xl bg-red-50 px-4 py-2 text-sm text-red-700 border border-red-200">{error}</p>}

        {tab === "content" && (
          <div className="space-y-5">
            <BlogMetaForm draft={draft} onChange={setDraft} />
            <BlockBuilder blocks={draft.blocks} onChange={(blocks) => setDraft({ ...draft, blocks })} />
          </div>
        )}
        {tab === "seo" && <SeoPanel draft={draft} onChange={setDraft} />}
        {tab === "preview" && (
          <div className="overflow-hidden rounded-3xl border-2 border-[#F5A855] shadow-lg">
            <BlogArticleRenderer blog={{ ...draft, _id: initialBlog?._id || "preview" }} />
          </div>
        )}
      </div>
    </main>
  );
}
