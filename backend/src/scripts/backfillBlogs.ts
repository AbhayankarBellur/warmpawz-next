import fs from "fs";
import path from "path";
import vm from "vm";
import { assertRequiredEnv } from "../config/env";
import { connectDatabase } from "../config/db";
import { blogRepository } from "../repositories/blog.repository";
import { imageService } from "../services/image.service";
import { parseLegacyBlogFile } from "./parseLegacyBlog";

interface LegacyArticleMeta {
  id: string;
  title: string;
  excerpt: string;
  author: string;
  date: string;
  readTime: string;
  category: string;
  image: string;
}

function loadLegacyArticles(rootDir: string): LegacyArticleMeta[] {
  const filePath = path.join(rootDir, "data", "blogArticles.ts");
  const src = fs.readFileSync(filePath, "utf8");
  const startMatch = src.match(/export const blogArticles[^=]*=\s*/);
  if (!startMatch || startMatch.index === undefined) throw new Error("Could not locate blogArticles array");
  const startIdx = startMatch.index + startMatch[0].length;
  const endIdx = src.indexOf("\n];", startIdx);
  if (endIdx < 0) throw new Error("Could not locate end of blogArticles array");
  const arrayLiteral = src.slice(startIdx, endIdx + 2);
  return vm.runInNewContext(`(${arrayLiteral})`) as LegacyArticleMeta[];
}

function loadImagePositions(rootDir: string): string[] {
  const src = fs.readFileSync(path.join(rootDir, "app", "blog", "page.tsx"), "utf8");
  const m = src.match(/const imagePositions\s*=\s*(\[[\s\S]*?\]);/);
  if (!m) return [];
  return vm.runInNewContext(`(${m[1]})`) as string[];
}

function buildInitialSeo(meta: LegacyArticleMeta, blocks: { type: string; text?: string }[]) {
  const headingWords = blocks
    .filter((b) => b.type === "heading" && b.text)
    .map((b) => b.text as string)
    .slice(0, 4);

  const keywords = Array.from(
    new Set([meta.category, "pet care India", "WarmPawz", ...headingWords.map((h) => h.slice(0, 45))])
  ).filter(Boolean);

  const longTailKeywords = [
    `${meta.title.toLowerCase()} India`,
    `${meta.category.toLowerCase()} guide for pet parents in India`,
  ];

  return {
    metaTitle: meta.title,
    metaDescription: meta.excerpt.slice(0, 160),
    keywords,
    longTailKeywords,
    twitterCard: "summary_large_image" as const,
    noIndex: false,
    noFollow: false,
    schemaType: "Article" as const,
    faqs: [],
    customMetaTags: [],
  };
}

async function run() {
  assertRequiredEnv();
  await connectDatabase();

  const rootDir = path.resolve(__dirname, "../../..");
  const articles = loadLegacyArticles(rootDir);
  const gridPositions = loadImagePositions(rootDir);

  let totalOrig = 0;
  let totalWebp = 0;

  for (let i = 0; i < articles.length; i++) {
    const legacyId = i + 1;
    const meta = articles[i];
    const pageFile = path.join(rootDir, "app", "blog", String(legacyId), "page.tsx");
    const pageSrc = fs.readFileSync(pageFile, "utf8");
    const parsed = parseLegacyBlogFile(pageSrc);

    const imgFile = path.join(rootDir, "public", meta.image.replace(/^\//, ""));
    let coverUrl = meta.image;
    let coverPublicId: string | undefined;

    if (fs.existsSync(imgFile)) {
      const buf = fs.readFileSync(imgFile);
      const uploaded = await imageService.uploadBufferAsWebp(buf, {
        publicId: `blog-${legacyId}`,
        maxWidth: 1600,
        quality: 80,
      });
      coverUrl = uploaded.url;
      coverPublicId = uploaded.publicId;
      totalOrig += uploaded.originalBytes;
      totalWebp += uploaded.webpBytes;
      console.log(
        `[backfill] #${legacyId} ${meta.id}: ${(uploaded.originalBytes / 1024).toFixed(0)}KB -> ${(uploaded.webpBytes / 1024).toFixed(0)}KB (${uploaded.savingsPercent}% saved) | ${parsed.blocks.length} blocks`
      );
    }

    const pos = gridPositions[i] || "30%";
    const normalizedDate = new Date(meta.date);

    await blogRepository.upsertByLegacyId(legacyId, {
      slug: meta.id,
      displayOrder: legacyId,
      title: parsed.h1Title || meta.title,
      eyebrow: parsed.eyebrow,
      subtitle: parsed.subtitle,
      excerpt: meta.excerpt,
      author: meta.author || "Warmpawz Team",
      category: meta.category || "Pet Care",
      readTime: meta.readTime || "5 min read",
      publishedAt: Number.isNaN(normalizedDate.getTime()) ? new Date() : normalizedDate,
      status: "published",
      containerWidth: parsed.containerWidth,
      coverImage: {
        url: coverUrl,
        publicId: coverPublicId,
        alt: parsed.h1Title || meta.title,
        objectPosition: pos,
      },
      blocks: parsed.blocks,
      seo: buildInitialSeo(meta, parsed.blocks),
    });
  }

  const totalPct = totalOrig > 0 ? Math.round(((totalOrig - totalWebp) / totalOrig) * 100) : 0;
  console.log(
    `[backfill] Done! ${articles.length} articles upserted. Images: ${(totalOrig / 1024 / 1024).toFixed(2)}MB -> ${(totalWebp / 1024 / 1024).toFixed(2)}MB (${totalPct}% saved).`
  );
  process.exit(0);
}

run().catch((err) => {
  console.error("[backfill] Failed:", err instanceof Error ? err.message : err);
  process.exit(1);
});
