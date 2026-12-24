import { Router } from "express";
import authRoutes from "./auth.routes";
import blogRoutes from "./blog.routes";
import uploadRoutes from "./upload.routes";

const router = Router();

router.get("/health", (_req, res) => {
  res.json({ status: "ok", service: "warmpawz-blog-backend", timestamp: new Date().toISOString() });
});

router.use("/auth", authRoutes);
router.use("/blogs", blogRoutes);
router.use("/upload", uploadRoutes);

export default router;
