// middlewares/requireAdmin.ts
import { Response, NextFunction } from "express";
import { AuthRequest } from "../types/auth";

export const requireAdmin = (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  if (req.user?.role !== "Admin") {
    return res.status(403).json({ message: "asAdmin access required" });
  }
  next();
};
