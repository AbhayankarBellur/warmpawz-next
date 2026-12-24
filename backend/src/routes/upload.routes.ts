import { Router } from "express";
import rateLimit from "express-rate-limit";
import { uploadController } from "../controllers/upload.controller";
import { requireAuth } from "../middleware/auth";
import { uploadImageMiddleware } from "../middleware/upload";

const router = Router();

const uploadLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 60,
  standardHeaders: true,
  legacyHeaders: false,
});

router.post("/", requireAuth, uploadLimiter, uploadImageMiddleware, uploadController.uploadImage);

export default router;
