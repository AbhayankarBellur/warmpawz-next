import { blogRepository, type BlogListFilters } from "../repositories/blog.repository";
import { imageService } from "./image.service";
import { HttpError } from "../middleware/errorHandler";
import type { IBlog } from "../models/Blog";

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 120);
}

export const blogService = {
  async list(filters: BlogListFilters) {
    return blogRepository.findAll(filters);
  },

  async getOne(idOrSlug: string, includeDrafts: boolean) {
    const blog = await blogRepository.findByIdOrSlug(idOrSlug, includeDrafts);
    if (!blog) throw new HttpError(404, "Blog article not found");
    return blog;
  },

  async create(payload: Record<string, unknown>) {
    const title = String(payload.title || "");
    const rawSlug = payload.slug ? String(payload.slug) : title;
    const baseSlug = slugify(rawSlug) || `article-${Date.now()}`;
    const existing = await blogRepository.findByIdOrSlug(baseSlug, true);
    const slug = existing ? `${baseSlug}-${Date.now().toString().slice(-4)}` : baseSlug;

    const displayOrder =
      typeof payload.displayOrder === "number"
        ? payload.displayOrder
        : await blogRepository.getNextDisplayOrder();

    const publishedAt = payload.publishedAt ? new Date(String(payload.publishedAt)) : new Date();

    return blogRepository.create({
      ...(payload as Partial<IBlog>),
      slug,
      displayOrder,
      publishedAt,
    });
  },

  async update(id: string, payload: Record<string, unknown>) {
    const existing = await blogRepository.findById(id);
    if (!existing) throw new HttpError(404, "Blog article not found");

    const nextSlug = payload.slug ? slugify(String(payload.slug)) : existing.slug;
    const publishedAt = payload.publishedAt ? new Date(String(payload.publishedAt)) : existing.publishedAt;

    const updated = await blogRepository.updateById(id, {
      ...(payload as Partial<IBlog>),
      slug: nextSlug,
      publishedAt,
    });

    const newCoverId = (payload.coverImage as { publicId?: string } | undefined)?.publicId;
    if (existing.coverImage?.publicId && newCoverId && existing.coverImage.publicId !== newCoverId) {
      await imageService.deleteAsset(existing.coverImage.publicId);
    }

    return updated;
  },

  async remove(id: string) {
    const deleted = await blogRepository.deleteById(id);
    if (!deleted) throw new HttpError(404, "Blog article not found");

    const assetIds = [
      deleted.coverImage?.publicId,
      ...(deleted.blocks || []).map((b) => b.imagePublicId),
    ].filter((pid): pid is string => Boolean(pid));

    await Promise.all(assetIds.map((pid) => imageService.deleteAsset(pid)));
    return { deletedId: id, slug: deleted.slug, removedAssets: assetIds.length };
  },

  async reorder(items: { id: string; displayOrder: number }[]) {
    const result = await blogRepository.bulkReorder(items);
    return { updatedCount: result.modifiedCount ?? items.length };
  },
};
