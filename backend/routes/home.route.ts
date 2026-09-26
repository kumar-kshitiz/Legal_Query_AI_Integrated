import { Router } from "express";
import { getHomeContent, createHomeContent, updateHomeContent, deleteHomeContent } from "../controllers/home/home.controller";
import { authenticate } from "../middlewares/auth.middleware";
import { requireAdmin } from "../middlewares/requireAdmin";
const router = Router();

router.get("/", getHomeContent);
router.post("/", authenticate,requireAdmin,createHomeContent);
router.put("/:id",authenticate, requireAdmin,updateHomeContent);
router.delete("/:id",authenticate,requireAdmin, deleteHomeContent);

export default router;