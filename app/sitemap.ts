import { MetadataRoute } from 'next';
import { fetchPublishedBlogs } from '@/lib/blog-api';
import { toAbsoluteUrl } from '@/lib/metadata';

export const revalidate = 300;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = 'https://warmpawz.com';

  const staticPages: MetadataRoute.Sitemap = [
    '',
    '/about',
    '/blog',
    '/careers',
    '/services',
    '/policies',
    '/news-events',
    '/user-walkthrough',
    '/vendor-onboarding',
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: 'weekly',
    priority: route === '' ? 1 : 0.8,
  }));

  const blogs = await fetchPublishedBlogs();
  const blogPages: MetadataRoute.Sitemap = blogs
    .filter((b) => !b.seo?.noIndex)
    .map((blog) => ({
      url: `${baseUrl}/blog/${blog.slug || blog.legacyId}`,
      lastModified: new Date(blog.updatedAt || blog.publishedAt),
      changeFrequency: 'monthly',
      priority: 0.7,
      images: [toAbsoluteUrl(blog.coverImage.url)],
    }));

  return [...staticPages, ...blogPages];
}
