import { Router } from "express";
import { getSocialLinks, createSocialLinks, updateSocialLinks, deleteSocialLinks } from "../controllers/links/links.controller";
import { authenticate } from "../middlewares/auth.middleware";
import { requireAdmin } from "../middlewares/requireAdmin";

const router = Router();

router.get("/", getSocialLinks);
router.post("/", authenticate,requireAdmin,createSocialLinks);
router.put("/:id",authenticate,requireAdmin,updateSocialLinks);
router.delete("/:id",authenticate,requireAdmin, deleteSocialLinks);

export default router;