import { Router } from "express";
import { getFAQs, getFAQById, createFAQ, updateFAQ, deleteFAQ } from "../controllers/faq/faq.controller";
import { requireAdmin } from "../middlewares/requireAdmin";

const router = Router();

router.get("/", getFAQs);
router.get("/:id",requireAdmin, getFAQById);
router.post("/", requireAdmin,createFAQ);
router.put("/:id",requireAdmin, updateFAQ);
router.delete("/:id",requireAdmin, deleteFAQ);

export default router;