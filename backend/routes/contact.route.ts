import { Router } from "express";
import { getContactUs, createContactUs, updateContactUs, deleteContactUs } from "../controllers/contactUs/contactUs.controller";
import { authenticate } from "../middlewares/auth.middleware";
import { requireAdmin } from "../middlewares/requireAdmin";
const router = Router();

router.get("/", getContactUs);
router.post("/",authenticate,requireAdmin, createContactUs);
router.put("/:id",authenticate,requireAdmin, updateContactUs);
router.delete("/:id",authenticate,requireAdmin, deleteContactUs);

export default router;