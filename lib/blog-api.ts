import { blogArticles } from "@/data/blogArticles";
import type { BlogRecord } from "./blog-types";

const DEFAULT_API = "http://localhost:4000";

const LEGACY_POSITIONS = [
  "30%", "20%", "20%", "30%", "30%", "45%", "20%", "20%", "30%", "30%", "30%",
  "70%", "15%", "50%", "100%", "30%", "30%", "30%", "30%", "30%", "25%", "30%",
];

export function getServerApiBase(): string {
  return (process.env.BLOG_API_URL || process.env.NEXT_PUBLIC_API_URL || DEFAULT_API).replace(/\/$/, "");
}

function legacyToRecord(article: (typeof blogArticles)[number], index: number): BlogRecord {
  const legacyId = index + 1;
  return {
    _id: `legacy-${legacyId}`,
    legacyId,
    slug: article.id,
    displayOrder: legacyId,
    title: article.title,
    excerpt: article.excerpt,
    author: article.author,
    category: article.category,
    readTime: article.readTime,
    publishedAt: new Date(article.date).toISOString(),
    status: "published",
    containerWidth: [5, 6, 7, 8, 9, 10, 11, 19, 20, 21, 22].includes(legacyId) ? "5xl" : "4xl",
    coverImage: {
      url: article.image,
      alt: article.title,
      objectPosition: LEGACY_POSITIONS[index] || "30%",
    },
    blocks: article.content.map((text, idx) => ({ id: `legacy-p-${idx}`, type: "paragraph", text, align: "justify" })),
    seo: {
      metaTitle: article.title,
      metaDescription: article.excerpt,
      keywords: [article.category, "pet care India", "WarmPawz"],
      longTailKeywords: [],
      twitterCard: "summary_large_image",
      noIndex: false,
      noFollow: false,
      schemaType: "Article",
      faqs: [],
      customMetaTags: [],
    },
  };
}

export async function fetchPublishedBlogs(): Promise<BlogRecord[]> {
  try {
    const res = await fetch(`${getServerApiBase()}/api/blogs?sort=order`, {
      next: { revalidate: 60 },
    });
    if (!res.ok) throw new Error(`API ${res.status}`);
    const data = (await res.json()) as { blogs?: BlogRecord[] };
    if (Array.isArray(data.blogs) && data.blogs.length > 0) return data.blogs;
  } catch {
    // Graceful fallback keeps builds & local previews intact when backend is offline
  }
  return blogArticles.map(legacyToRecord);
}

export async function fetchBlogByIdOrSlug(idOrSlug: string): Promise<BlogRecord | null> {
  try {
    const res = await fetch(`${getServerApiBase()}/api/blogs/${encodeURIComponent(idOrSlug)}`, {
      next: { revalidate: 60 },
    });
    if (res.ok) {
      const data = (await res.json()) as { blog?: BlogRecord };
      if (data.blog) return data.blog;
    }
  } catch {
    // Fallback below
  }

  const index = blogArticles.findIndex(
    (a, idx) => a.id === idOrSlug || String(idx + 1) === idOrSlug
  );
  return index >= 0 ? legacyToRecord(blogArticles[index], index) : null;
}
