import type { Request, Response } from "express";
import { blogService } from "../services/blog.service";
import { isAuthorizedRequest } from "../middleware/auth";
import { blogInputSchema, reorderSchema } from "../validators/blog.validator";

export const blogController = {
  async list(req: Request, res: Response): Promise<void> {
    const includeDrafts = req.query.includeDrafts === "true" && isAuthorizedRequest(req);
    const sortParam = String(req.query.sort || "order");
    const sort = ["order", "newest", "oldest", "title"].includes(sortParam)
      ? (sortParam as "order" | "newest" | "oldest" | "title")
      : "order";

    const blogs = await blogService.list({
      includeDrafts,
      category: req.query.category ? String(req.query.category) : undefined,
      search: req.query.search ? String(req.query.search) : undefined,
      sort,
    });

    res.json({ blogs, count: blogs.length });
  },

  async getOne(req: Request, res: Response): Promise<void> {
    const includeDrafts = isAuthorizedRequest(req);
    const blog = await blogService.getOne(String(req.params.idOrSlug), includeDrafts);
    res.json({ blog });
  },

  async create(req: Request, res: Response): Promise<void> {
    const payload = blogInputSchema.parse(req.body);
    const blog = await blogService.create(payload);
    res.status(201).json({ blog });
  },

  async update(req: Request, res: Response): Promise<void> {
    const payload = blogInputSchema.partial().parse(req.body);
    const blog = await blogService.update(String(req.params.id), payload);
    res.json({ blog });
  },

  async remove(req: Request, res: Response): Promise<void> {
    const result = await blogService.remove(String(req.params.id));
    res.json(result);
  },

  async reorder(req: Request, res: Response): Promise<void> {
    const { items } = reorderSchema.parse(req.body);
    const result = await blogService.reorder(items);
    res.json(result);
  },
};
