import { Router } from "express";
import { authenticate } from '../middlewares/auth.middleware';
import { requireAdmin } from '../middlewares/requireAdmin';
import { getPages, getPageById, createPage, updatePage, deletePage } from "../controllers/page/page.controller";

const router = Router();

router.get("/", getPages);
router.get("/:id", getPageById);
router.post("/", authenticate, requireAdmin, createPage);
router.put("/:id", authenticate, requireAdmin, updatePage);
router.delete("/:id", authenticate, requireAdmin, deletePage);

export default router;
