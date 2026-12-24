"use client";

import { useCallback, useEffect, useState } from "react";
import { LogOut, Plus, Save, Search } from "lucide-react";
import type { BlogRecord } from "@/lib/blog-types";
import { portalApi } from "@/lib/portal-api";
import { BlogRowCard } from "./BlogRowCard";

interface PortalDashboardProps {
  onCreateNew: () => void;
  onEdit: (blog: BlogRecord) => void;
  onLogout: () => void;
}

export function PortalDashboard({ onCreateNew, onEdit, onLogout }: PortalDashboardProps) {
  const [blogs, setBlogs] = useState<BlogRecord[]>([]);
  const [sort, setSort] = useState("order");
  const [search, setSearch] = useState("");
  const [dirtyOrder, setDirtyOrder] = useState(false);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await portalApi.listBlogs(sort, search);
      setBlogs(data.blogs);
      setDirtyOrder(false);
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Failed to load blogs");
    } finally {
      setLoading(false);
    }
  }, [sort, search]);

  useEffect(() => {
    const t = setTimeout(load, 150);
    return () => clearTimeout(t);
  }, [load]);

  const handleMove = (index: number, delta: -1 | 1) => {
    const nextIdx = index + delta;
    if (nextIdx < 0 || nextIdx >= blogs.length) return;
    const copy = [...blogs];
    const [item] = copy.splice(index, 1);
    copy.splice(nextIdx, 0, item);
    setBlogs(copy.map((b, i) => ({ ...b, displayOrder: i + 1 })));
    setDirtyOrder(true);
  };

  const handleSaveOrder = async () => {
    await portalApi.reorderBlogs(blogs.map((b, i) => ({ id: b._id, displayOrder: i + 1 })));
    setDirtyOrder(false);
    setMessage("Display order saved to MongoDB.");
  };

  const handleDelete = async (blog: BlogRecord) => {
    if (!window.confirm(`Permanently delete "${blog.title}" and its Cloudinary images?`)) return;
    await portalApi.deleteBlog(blog._id);
    setBlogs((prev) => prev.filter((b) => b._id !== blog._id));
    setMessage(`Deleted "${blog.title}".`);
  };

  return (
    <main className="min-h-screen px-4 sm:px-6 lg:px-8 pt-32 pb-20" style={{ backgroundImage: "linear-gradient(180deg, #F69052 0%, #FAD3B5 60%, #FFF2E6 100%)" }}>
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-white border-2 border-[#F5A855] p-6 shadow-md">
          <div>
            <h1 className="text-3xl font-bold text-[#3A2A26] font-baloo">Blog &amp; SEO Terminal</h1>
            <p className="text-sm text-gray-500">{blogs.length} articles • Cloudinary WebP • MongoDB Atlas</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {dirtyOrder && (
              <button type="button" onClick={handleSaveOrder} className="inline-flex items-center gap-2 rounded-full bg-[#6F8A73] px-5 py-2.5 text-sm font-bold text-white cursor-pointer">
                <Save className="h-4 w-4" /> Save Order
              </button>
            )}
            <button type="button" onClick={onCreateNew} className="inline-flex items-center gap-2 rounded-full bg-[#F69052] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#E09642] cursor-pointer">
              <Plus className="h-4 w-4" /> New Blog
            </button>
            <button type="button" onClick={onLogout} className="inline-flex items-center gap-2 rounded-full border border-gray-300 px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50 cursor-pointer">
              <LogOut className="h-4 w-4" /> Logout
            </button>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="h-4 w-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search title, category, SEO keywords..." className="w-full rounded-full border-2 border-white bg-white pl-10 pr-4 py-2.5 text-sm shadow-sm focus:border-[#F69052] focus:outline-none" />
          </div>
          <select value={sort} onChange={(e) => setSort(e.target.value)} className="rounded-full border-2 border-white bg-white px-4 py-2.5 text-sm font-semibold shadow-sm focus:border-[#F69052] focus:outline-none">
            <option value="order">Sort: Custom Order</option>
            <option value="newest">Sort: Newest First</option>
            <option value="oldest">Sort: Oldest First</option>
            <option value="title">Sort: Title A–Z</option>
          </select>
        </div>

        {message && <p className="rounded-xl bg-white/90 px-4 py-2 text-sm font-semibold text-[#3A2A26] border border-[#F5A855]">{message}</p>}

        <div className="space-y-3">
          {loading ? (
            <div className="rounded-2xl bg-white/80 p-10 text-center text-gray-500">Loading articles...</div>
          ) : (
            blogs.map((blog, idx) => (
              <BlogRowCard key={blog._id} blog={blog} index={idx} total={blogs.length} canReorder={sort === "order" && !search.trim()} onMove={handleMove} onEdit={onEdit} onDelete={handleDelete} />
            ))
          )}
        </div>
      </div>
    </main>
  );
}
