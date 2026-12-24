import mongoose, { Schema, type Document } from "mongoose";

export interface IContentBlock {
  id: string;
  type: "paragraph" | "heading" | "subheading" | "list" | "image" | "callout" | "table" | "divider_conclusion";
  text?: string;
  items?: string[];
  ordered?: boolean;
  align?: "left" | "center" | "justify";
  imageUrl?: string;
  imagePublicId?: string;
  alt?: string;
  caption?: string;
  objectPosition?: string;
  tableHeaders?: string[];
  tableRows?: string[][];
}

export interface IBlogSeo {
  metaTitle?: string;
  metaDescription?: string;
  keywords: string[];
  longTailKeywords: string[];
  canonicalUrl?: string;
  ogTitle?: string;
  ogDescription?: string;
  ogImage?: string;
  twitterCard: "summary" | "summary_large_image";
  noIndex: boolean;
  noFollow: boolean;
  schemaType: "Article" | "BlogPosting" | "NewsArticle";
  faqs: { question: string; answer: string }[];
  customMetaTags: { name?: string; property?: string; content: string }[];
}

export interface IBlog extends Document {
  legacyId?: number;
  slug: string;
  displayOrder: number;
  title: string;
  eyebrow?: string;
  subtitle?: string;
  excerpt: string;
  author: string;
  category: string;
  readTime: string;
  publishedAt: Date;
  updatedAt: Date;
  status: "draft" | "published";
  containerWidth: "4xl" | "5xl";
  coverImage: {
    url: string;
    publicId?: string;
    alt: string;
    objectPosition: string;
  };
  blocks: IContentBlock[];
  seo: IBlogSeo;
}

const ContentBlockSchema = new Schema<IContentBlock>(
  {
    id: { type: String, required: true },
    type: {
      type: String,
      enum: ["paragraph", "heading", "subheading", "list", "image", "callout", "table", "divider_conclusion"],
      required: true,
    },
    text: String,
    items: [String],
    ordered: Boolean,
    align: { type: String, enum: ["left", "center", "justify"] },
    imageUrl: String,
    imagePublicId: String,
    alt: String,
    caption: String,
    objectPosition: String,
    tableHeaders: [String],
    tableRows: [[String]],
  },
  { _id: false }
);

const SeoSchema = new Schema<IBlogSeo>(
  {
    metaTitle: String,
    metaDescription: String,
    keywords: { type: [String], default: [] },
    longTailKeywords: { type: [String], default: [] },
    canonicalUrl: String,
    ogTitle: String,
    ogDescription: String,
    ogImage: String,
    twitterCard: { type: String, enum: ["summary", "summary_large_image"], default: "summary_large_image" },
    noIndex: { type: Boolean, default: false },
    noFollow: { type: Boolean, default: false },
    schemaType: { type: String, enum: ["Article", "BlogPosting", "NewsArticle"], default: "Article" },
    faqs: {
      type: [{ question: { type: String, required: true }, answer: { type: String, required: true } }],
      default: [],
    },
    customMetaTags: {
      type: [{ name: String, property: String, content: { type: String, required: true } }],
      default: [],
    },
  },
  { _id: false }
);

const BlogSchema = new Schema<IBlog>(
  {
    legacyId: { type: Number, unique: true, sparse: true },
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true },
    displayOrder: { type: Number, required: true, default: 0, index: true },
    title: { type: String, required: true, trim: true },
    eyebrow: { type: String, trim: true },
    subtitle: { type: String, trim: true },
    excerpt: { type: String, required: true, trim: true },
    author: { type: String, required: true, default: "Warmpawz Team" },
    category: { type: String, required: true, default: "Pet Care" },
    readTime: { type: String, required: true, default: "5 min read" },
    publishedAt: { type: Date, default: Date.now },
    status: { type: String, enum: ["draft", "published"], default: "published", index: true },
    containerWidth: { type: String, enum: ["4xl", "5xl"], default: "4xl" },
    coverImage: {
      url: { type: String, required: true },
      publicId: String,
      alt: { type: String, required: true },
      objectPosition: { type: String, default: "30%" },
    },
    blocks: { type: [ContentBlockSchema], default: [] },
    seo: { type: SeoSchema, default: () => ({}) },
  },
  { timestamps: true }
);

BlogSchema.index({ displayOrder: 1, publishedAt: -1 });

export const BlogModel = mongoose.model<IBlog>("Blog", BlogSchema);
