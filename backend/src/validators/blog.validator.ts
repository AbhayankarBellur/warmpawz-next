import { z } from "zod";

export const contentBlockSchema = z.object({
  id: z.string().min(1),
  type: z.enum(["paragraph", "heading", "subheading", "list", "image", "callout", "table", "divider_conclusion"]),
  text: z.string().optional(),
  items: z.array(z.string()).optional(),
  ordered: z.boolean().optional(),
  align: z.enum(["left", "center", "justify"]).optional(),
  imageUrl: z.string().optional(),
  imagePublicId: z.string().optional(),
  alt: z.string().optional(),
  caption: z.string().optional(),
  objectPosition: z.string().optional(),
  tableHeaders: z.array(z.string()).optional(),
  tableRows: z.array(z.array(z.string())).optional(),
});

export const seoSchema = z.object({
  metaTitle: z.string().optional(),
  metaDescription: z.string().optional(),
  keywords: z.array(z.string()).default([]),
  longTailKeywords: z.array(z.string()).default([]),
  canonicalUrl: z.string().optional(),
  ogTitle: z.string().optional(),
  ogDescription: z.string().optional(),
  ogImage: z.string().optional(),
  twitterCard: z.enum(["summary", "summary_large_image"]).default("summary_large_image"),
  noIndex: z.boolean().default(false),
  noFollow: z.boolean().default(false),
  schemaType: z.enum(["Article", "BlogPosting", "NewsArticle"]).default("Article"),
  faqs: z.array(z.object({ question: z.string().min(1), answer: z.string().min(1) })).default([]),
  customMetaTags: z
    .array(
      z.object({
        name: z.string().optional(),
        property: z.string().optional(),
        content: z.string().min(1),
      })
    )
    .default([]),
});

export const blogInputSchema = z.object({
  slug: z.string().min(1).max(160).optional(),
  displayOrder: z.number().int().optional(),
  title: z.string().min(2).max(220),
  eyebrow: z.string().max(120).optional(),
  subtitle: z.string().max(400).optional(),
  excerpt: z.string().min(5).max(500),
  author: z.string().min(1).max(100).default("Warmpawz Team"),
  category: z.string().min(1).max(80).default("Pet Care"),
  readTime: z.string().min(1).max(40).default("5 min read"),
  publishedAt: z.string().optional(),
  status: z.enum(["draft", "published"]).default("published"),
  containerWidth: z.enum(["4xl", "5xl"]).default("4xl"),
  coverImage: z.object({
    url: z.string().min(1),
    publicId: z.string().optional(),
    alt: z.string().min(1),
    objectPosition: z.string().default("30%"),
  }),
  blocks: z.array(contentBlockSchema).default([]),
  seo: seoSchema.default({
    keywords: [],
    longTailKeywords: [],
    twitterCard: "summary_large_image",
    noIndex: false,
    noFollow: false,
    schemaType: "Article",
    faqs: [],
    customMetaTags: [],
  }),
});

export const reorderSchema = z.object({
  items: z
    .array(
      z.object({
        id: z.string().min(1),
        displayOrder: z.number().int(),
      })
    )
    .min(1),
});

export const loginSchema = z.object({
  password: z.string().min(1),
});
