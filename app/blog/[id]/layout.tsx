import { Metadata } from "next";
import { fetchBlogByIdOrSlug } from "@/lib/blog-api";
import { generateMetadata as buildSeoMetadata } from "@/lib/metadata";
import { StructuredData } from "@/components/shared/StructuredData";
import {
  generateArticleSchema,
  generateBreadcrumbSchema,
  generateFAQSchema,
} from "@/lib/structured-data";

type Props = {
  params: Promise<{ id: string }>;
  children: React.ReactNode;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const blog = await fetchBlogByIdOrSlug(id);

  if (!blog) {
    return {
      title: "Article Not Found",
      description: "The requested article could not be found.",
      robots: { index: false, follow: false },
    };
  }

  const allKeywords = Array.from(
    new Set([...(blog.seo?.keywords || []), ...(blog.seo?.longTailKeywords || [])])
  );

  return buildSeoMetadata({
    title: blog.seo?.metaTitle || blog.title,
    description: blog.seo?.metaDescription || blog.excerpt,
    image: blog.seo?.ogImage || blog.coverImage.url,
    url: `/blog/${blog.slug || blog.legacyId || id}`,
    canonicalUrl: blog.seo?.canonicalUrl,
    type: "article",
    publishedTime: new Date(blog.publishedAt).toISOString(),
    modifiedTime: blog.updatedAt ? new Date(blog.updatedAt).toISOString() : undefined,
    author: blog.author,
    keywords: allKeywords,
    ogTitle: blog.seo?.ogTitle,
    ogDescription: blog.seo?.ogDescription,
    twitterCard: blog.seo?.twitterCard,
    noIndex: blog.seo?.noIndex,
    noFollow: blog.seo?.noFollow,
    customMetaTags: blog.seo?.customMetaTags,
  });
}

export default async function BlogArticleLayout({ params, children }: Props) {
  const { id } = await params;
  const blog = await fetchBlogByIdOrSlug(id);

  if (!blog) return <>{children}</>;

  const allKeywords = Array.from(
    new Set([...(blog.seo?.keywords || []), ...(blog.seo?.longTailKeywords || [])])
  );
  const wordCount = blog.blocks
    .map((b) => [b.text, ...(b.items || [])].filter(Boolean).join(" "))
    .join(" ")
    .split(/\s+/)
    .filter(Boolean).length;

  const canonicalPath = `/blog/${blog.slug || blog.legacyId || id}`;

  return (
    <>
      <StructuredData
        data={generateArticleSchema({
          title: blog.title,
          description: blog.seo?.metaDescription || blog.excerpt,
          image: blog.coverImage.url,
          datePublished: new Date(blog.publishedAt).toISOString(),
          dateModified: blog.updatedAt ? new Date(blog.updatedAt).toISOString() : undefined,
          author: blog.author,
          url: canonicalPath,
          keywords: allKeywords,
          articleSection: blog.category,
          schemaType: blog.seo?.schemaType || "Article",
          wordCount,
        })}
      />
      <StructuredData
        data={generateBreadcrumbSchema([
          { name: "Home", url: "/" },
          { name: "Blog", url: "/blog" },
          { name: blog.title, url: canonicalPath },
        ])}
      />
      {blog.seo?.faqs && blog.seo.faqs.length > 0 && (
        <StructuredData data={generateFAQSchema(blog.seo.faqs)} />
      )}
      {children}
    </>
  );
}
