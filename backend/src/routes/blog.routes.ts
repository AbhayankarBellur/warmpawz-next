import { Router } from "express";
import { blogController } from "../controllers/blog.controller";
import { requireAuth } from "../middleware/auth";

const router = Router();

router.get("/", blogController.list);
router.patch("/reorder", requireAuth, blogController.reorder);
router.get("/:idOrSlug", blogController.getOne);
router.post("/", requireAuth, blogController.create);
router.put("/:id", requireAuth, blogController.update);
router.delete("/:id", requireAuth, blogController.remove);

export default router;
