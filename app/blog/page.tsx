import { BlogGridClient } from "@/components/blog";
import { fetchPublishedBlogs } from "@/lib/blog-api";

export const revalidate = 60;

export default async function BlogPage() {
  const blogs = await fetchPublishedBlogs();
  return <BlogGridClient blogs={blogs} />;
}
