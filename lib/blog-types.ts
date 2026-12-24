export interface ContentBlock {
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

export interface BlogFaqItem {
  question: string;
  answer: string;
}

export interface CustomMetaTag {
  name?: string;
  property?: string;
  content: string;
}

export interface BlogSeo {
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
  faqs: BlogFaqItem[];
  customMetaTags: CustomMetaTag[];
}

export interface BlogRecord {
  _id: string;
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
  publishedAt: string;
  updatedAt?: string;
  status: "draft" | "published";
  containerWidth: "4xl" | "5xl";
  coverImage: {
    url: string;
    publicId?: string;
    alt: string;
    objectPosition: string;
  };
  blocks: ContentBlock[];
  seo: BlogSeo;
}

export type BlogPayload = Omit<BlogRecord, "_id" | "updatedAt">;

export interface UploadedImageResponse {
  url: string;
  publicId: string;
  width: number;
  height: number;
  originalBytes: number;
  webpBytes: number;
  savingsPercent: number;
}
