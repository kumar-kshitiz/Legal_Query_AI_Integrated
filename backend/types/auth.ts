// src/types/auth.ts
import { Request } from "express";

export type UserRole = "Client" | "Admin";

export interface JwtUserPayload {
  userId: string;
  email: string;
  role: UserRole;
}

export interface AuthRequest extends Request {
  user?: JwtUserPayload;
}