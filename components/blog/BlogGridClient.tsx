"use client";

import { useEffect, useState } from "react";
import { BackButton } from "@/components/shared";
import type { BlogRecord } from "@/lib/blog-types";
import BlogCard from "./BlogCard";

export function BlogGridClient({ blogs }: { blogs: BlogRecord[] }) {
  const [currentColorIndex, setCurrentColorIndex] = useState(0);
  const colors = ["#F69052", "#FAD3B5", "#FFF2E6"];

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentColorIndex((prev) => (prev + 1) % colors.length);
    }, 3000);
    return () => clearInterval(interval);
  }, [colors.length]);

  return (
    <div
      className="min-h-screen transition-colors duration-[3000ms] ease-in-out"
      style={{ backgroundColor: colors[currentColorIndex] }}
    >
      <div className="px-4 sm:px-6 lg:px-8 pt-32">
        <BackButton className="bg-secondary border-border hover:bg-muted text-foreground" />
        <div className="max-w-7xl mx-auto py-16 sm:py-24">
          <div className="text-center mb-12 sm:mb-16">
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-display font-bold text-foreground mb-4">
              Blogs
            </h1>
            <p className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto">
              Discover insights, tips, and stories about pet care
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8 auto-rows-fr">
            {blogs.map((blog, index) => (
              <BlogCard
                key={blog._id}
                id={blog.legacyId || index + 1}
                href={`/blog/${blog.slug}`}
                title={blog.title}
                excerpt={blog.excerpt}
                imageUrl={blog.coverImage.url}
                readTime={blog.readTime}
                imagePosition={blog.coverImage.objectPosition || "30%"}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
