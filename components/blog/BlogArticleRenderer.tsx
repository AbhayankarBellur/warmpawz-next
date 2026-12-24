"use client";

import { useEffect } from "react";
import { ArrowLeft } from "lucide-react";
import Image from "next/image";
import { AppLink } from "@/components/shared/AppLink";
import type { BlogRecord } from "@/lib/blog-types";
import { BlogBlockView } from "./BlogBlockView";

export function BlogArticleRenderer({ blog }: { blog: BlogRecord }) {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const maxWidthClass = blog.containerWidth === "5xl" ? "max-w-5xl" : "max-w-4xl";
  const objPos = blog.coverImage.objectPosition.includes(" ")
    ? blog.coverImage.objectPosition
    : `center ${blog.coverImage.objectPosition || "30%"}`;

  return (
    <main
      className="min-h-screen pt-32 px-4 sm:px-6 lg:px-8 pb-16"
      style={{
        backgroundImage: "linear-gradient(180deg, #F69052 0%, #FAD3B5 60%, #FFF2E6 100%)",
      }}
    >
      <article className={`${maxWidthClass} mx-auto bg-white rounded-3xl shadow-lg p-8 sm:p-12 border-2 border-[#F5A855]`}>
        <AppLink
          href="/blog"
          className="flex items-center gap-2 text-gray-600 hover:text-[#f69052] transition-colors mb-8 group"
        >
          <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
          <span className="font-baloo">Back to Blog</span>
        </AppLink>

        <header className="mb-12 text-center">
          {blog.eyebrow && (
            <p className="text-sm sm:text-base font-semibold text-[#F69052] uppercase tracking-wide mb-3 font-baloo">
              {blog.eyebrow}
            </p>
          )}
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-foreground mb-6 font-baloo">
            {blog.title}
          </h1>
          {blog.subtitle && (
            <p className="text-base sm:text-lg text-muted-foreground max-w-2xl mx-auto mb-6 font-baloo">
              {blog.subtitle}
            </p>
          )}
          <div className="w-24 h-1 bg-[#F5A855] mx-auto rounded-full mb-8"></div>
        </header>

        <div className="aspect-video relative shrink-0 w-full h-full bg-gray-100 rounded-2xl overflow-hidden mb-12 border-2 border-[#F5A855]">
          <Image
            src={blog.coverImage.url}
            alt={blog.coverImage.alt || blog.title}
            fill
            className="object-cover"
            style={{ objectPosition: objPos }}
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 90vw, 896px"
            priority
          />
        </div>

        <div className="prose prose-lg max-w-none font-baloo">
          {blog.blocks.map((block) => (
            <BlogBlockView key={block.id} block={block} />
          ))}
        </div>

        <footer className="mt-12 pt-8 border-t-2 border-[#F5A855]">
          <div className="flex items-center justify-center">
            <AppLink
              href="/blog"
              className="bg-[#F5A855] text-white px-8 py-3 rounded-full font-bold font-baloo hover:bg-[#E09642] transition-colors shadow-md hover:shadow-lg"
            >
              ← Back to All Articles
            </AppLink>
          </div>
        </footer>
      </article>
    </main>
  );
}
