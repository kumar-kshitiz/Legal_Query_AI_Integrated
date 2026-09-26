import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

export interface AuthRequest extends Request {
  user?: any;
}

export const verifyToken = (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const token = req.cookies?.accessToken;

    if (!token) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    if (!process.env.JWT_SECRET) {
      throw new Error("JWT_SECRET missing");
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(403).json({ message: "Invalid or expired token" });
  }
};

export const verifyjwtToken = (
  token: string
): string | jwt.JwtPayload | null => {
  if (!process.env.JWT_SECRET) {
    console.error("JWT_SECRET not configured");
    return null;
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET as jwt.Secret);
    return decoded as string | jwt.JwtPayload;
  } catch (err: any) {
    // err might be undefined or not an Error in some environments
    const name = err && err.name ? err.name : "UnknownError";
    const message = err && err.message ? err.message : String(err);
    console.error("JWT verify error:", name, message);
    return null;
  }
};