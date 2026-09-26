import express from "express";
import {
  getUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser
} from "../controllers/user/user.controller";
import { requireAdmin } from "../middlewares/requireAdmin";
import { userPersonalUpdate } from "../controllers/user/userpersonal.controller";

const router = express.Router();

router.patch("/personal-details",userPersonalUpdate);
router.get("/", requireAdmin, getUsers);
router.post("/",requireAdmin, createUser);
router.get("/:id",requireAdmin, getUserById);
router.put("/:id",requireAdmin, updateUser);
router.delete("/:id",requireAdmin, deleteUser);


export default router;