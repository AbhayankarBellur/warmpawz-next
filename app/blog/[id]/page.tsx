import { notFound } from "next/navigation";
import { BlogArticleRenderer } from "@/components/blog";
import { fetchBlogByIdOrSlug } from "@/lib/blog-api";

export const revalidate = 60;

export default async function DynamicBlogArticlePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const blog = await fetchBlogByIdOrSlug(id);

  if (!blog) notFound();

  return <BlogArticleRenderer blog={blog} />;
}
