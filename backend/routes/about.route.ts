import express from "express";
import {
  getAbout,
  createAbout,
  updateAbout,
  deleteAbout,
} from "../controllers/about/about.controller";

import { requireAdmin } from "../middlewares/requireAdmin";
// import { verifyToken } from "../middlewares/verifytoken";
import { authenticate } from "../middlewares/auth.middleware";

const router = express.Router();

router.get("/", getAbout);              
router.post("/",authenticate,requireAdmin, createAbout);           // Create new About
router.put("/:id",authenticate,requireAdmin, updateAbout);         // Update About by ID
router.delete("/:id",authenticate,requireAdmin, deleteAbout);      // Delete About by ID

export default router;