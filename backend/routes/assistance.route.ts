import { Router } from "express";
import { getAssistance, createAssistance, updateAssistance, deleteAssistance } from "../controllers/assistance/assistance.controller";
import { authenticate } from "../middlewares/auth.middleware";
import { requireAdmin } from "../middlewares/requireAdmin";

const router = Router();

router.get("/", getAssistance);
router.post("/", authenticate,requireAdmin,createAssistance);
router.put("/:id",authenticate,requireAdmin,updateAssistance);
router.delete("/:id",authenticate,requireAdmin, deleteAssistance);

export default router;