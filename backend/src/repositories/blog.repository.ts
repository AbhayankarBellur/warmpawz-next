import mongoose from "mongoose";
import { BlogModel, type IBlog } from "../models/Blog";

export interface BlogListFilters {
  includeDrafts?: boolean;
  category?: string;
  search?: string;
  sort?: "order" | "newest" | "oldest" | "title";
}

export const blogRepository = {
  async findAll(filters: BlogListFilters = {}) {
    const query: Record<string, unknown> = {};
    if (!filters.includeDrafts) query.status = "published";
    if (filters.category && filters.category !== "all") query.category = filters.category;
    if (filters.search?.trim()) {
      const rx = new RegExp(filters.search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
      query.$or = [{ title: rx }, { excerpt: rx }, { category: rx }, { "seo.keywords": rx }];
    }

    const sortMap: Record<string, Record<string, 1 | -1>> = {
      order: { displayOrder: 1, publishedAt: -1 },
      newest: { publishedAt: -1, createdAt: -1 },
      oldest: { publishedAt: 1, createdAt: 1 },
      title: { title: 1 },
    };

    return BlogModel.find(query)
      .sort(sortMap[filters.sort || "order"] || sortMap.order)
      .lean();
  },

  async findByIdOrSlug(idOrSlug: string, includeDrafts = false) {
    const statusFilter = includeDrafts ? {} : { status: "published" };

    if (/^\d+$/.test(idOrSlug)) {
      const byLegacy = await BlogModel.findOne({ legacyId: Number(idOrSlug), ...statusFilter }).lean();
      if (byLegacy) return byLegacy;
    }

    if (mongoose.isValidObjectId(idOrSlug)) {
      const byId = await BlogModel.findOne({ _id: idOrSlug, ...statusFilter }).lean();
      if (byId) return byId;
    }

    return BlogModel.findOne({ slug: idOrSlug.toLowerCase(), ...statusFilter }).lean();
  },

  async findById(id: string) {
    if (!mongoose.isValidObjectId(id)) return null;
    return BlogModel.findById(id).lean();
  },

  async getNextDisplayOrder(): Promise<number> {
    const last = await BlogModel.findOne().sort({ displayOrder: -1 }).select("displayOrder").lean();
    return last ? last.displayOrder + 1 : 1;
  },

  async create(data: Partial<IBlog>) {
    const doc = await BlogModel.create(data);
    return doc.toObject();
  },

  async updateById(id: string, data: Partial<IBlog>) {
    if (!mongoose.isValidObjectId(id)) return null;
    return BlogModel.findByIdAndUpdate(id, { $set: data }, { new: true, runValidators: true }).lean();
  },

  async deleteById(id: string) {
    if (!mongoose.isValidObjectId(id)) return null;
    return BlogModel.findByIdAndDelete(id).lean();
  },

  async bulkReorder(items: { id: string; displayOrder: number }[]) {
    const ops = items
      .filter((i) => mongoose.isValidObjectId(i.id))
      .map((i) => ({
        updateOne: {
          filter: { _id: new mongoose.Types.ObjectId(i.id) },
          update: { $set: { displayOrder: i.displayOrder } },
        },
      }));
    if (ops.length === 0) return { modifiedCount: 0 };
    return BlogModel.bulkWrite(ops);
  },

  async upsertByLegacyId(legacyId: number, data: Partial<IBlog>) {
    return BlogModel.findOneAndUpdate(
      { legacyId },
      { $set: { ...data, legacyId } },
      { upsert: true, new: true, runValidators: true }
    ).lean();
  },
};
