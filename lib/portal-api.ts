import type { BlogPayload, BlogRecord, UploadedImageResponse } from "./blog-types";

const TOKEN_KEY = "warmpawz_portal_jwt";

export function getPortalApiBase(): string {
  return (process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000").replace(/\/$/, "");
}

export const portalStorage = {
  getToken(): string | null {
    if (typeof window === "undefined") return null;
    return window.localStorage.getItem(TOKEN_KEY);
  },
  setToken(token: string) {
    window.localStorage.setItem(TOKEN_KEY, token);
  },
  clearToken() {
    window.localStorage.removeItem(TOKEN_KEY);
  },
};

async function request<T>(path: string, options: RequestInit = {}, auth = false): Promise<T> {
  const headers = new Headers(options.headers);
  if (auth) {
    const token = portalStorage.getToken();
    if (token) headers.set("Authorization", `Bearer ${token}`);
  }
  if (!(options.body instanceof FormData) && options.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const res = await fetch(`${getPortalApiBase()}${path}`, { ...options, headers, cache: "no-store" });
  const data = (await res.json().catch(() => ({}))) as { error?: string } & T;
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
  return data;
}

export const portalApi = {
  login: (password: string) =>
    request<{ token: string; expiresIn: string }>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ password }),
    }),
  verify: () => request<{ authenticated: boolean }>("/api/auth/verify", {}, true),
  listBlogs: (sort = "order", search = "") => {
    const qs = new URLSearchParams({ includeDrafts: "true", sort });
    if (search.trim()) qs.set("search", search.trim());
    return request<{ blogs: BlogRecord[]; count: number }>(`/api/blogs?${qs.toString()}`, {}, true);
  },
  getBlog: (id: string) => request<{ blog: BlogRecord }>(`/api/blogs/${encodeURIComponent(id)}`, {}, true),
  createBlog: (payload: BlogPayload) =>
    request<{ blog: BlogRecord }>("/api/blogs", { method: "POST", body: JSON.stringify(payload) }, true),
  updateBlog: (id: string, payload: Partial<BlogPayload>) =>
    request<{ blog: BlogRecord }>(`/api/blogs/${id}`, { method: "PUT", body: JSON.stringify(payload) }, true),
  deleteBlog: (id: string) =>
    request<{ deletedId: string }>(`/api/blogs/${id}`, { method: "DELETE" }, true),
  reorderBlogs: (items: { id: string; displayOrder: number }[]) =>
    request<{ updatedCount: number }>("/api/blogs/reorder", { method: "PATCH", body: JSON.stringify({ items }) }, true),
  uploadImage: (file: File) => {
    const formData = new FormData();
    formData.append("image", file);
    return request<UploadedImageResponse>("/api/upload", { method: "POST", body: formData }, true);
  },
};
