import { Router } from "express";
import { authenticate } from '../middlewares/auth.middleware';
import { requireAdmin } from '../middlewares/requireAdmin';
import { getMedia, getMediaById, createMedia, deleteMedia } from "../controllers/media/media.controller";
// Add multer middleware for file uploads as needed

const router = Router();

router.get("/", getMedia);
router.get("/:id", getMediaById);
router.post("/", authenticate, requireAdmin, createMedia); // Should handle file upload
router.delete("/:id", authenticate, requireAdmin, deleteMedia);

export default router;
