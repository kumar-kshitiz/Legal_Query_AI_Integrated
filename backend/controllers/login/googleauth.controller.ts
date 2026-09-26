// controllers/login/googleauth.controller.ts
import { Request, Response } from "express";
import crypto from "crypto";
import googleConfig from "../../Config/google";

export const googleAuth = (req: Request, res: Response): void => {
  const redirectUri: string = googleConfig.redirectUri;
  const clientId: string = googleConfig.clientId;
  const scope = encodeURIComponent("openid email profile");
  const responseType = "code";

  console.log(googleConfig.redirectUri);

  // generate cryptographically secure state
  const state = crypto.randomBytes(16).toString("hex");

  // set short-lived HttpOnly cookie for state (5 minutes)
  const isProd = process.env.NODE_ENV === "production";
  res.cookie("oauth_state", state, {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? "none" : "lax",
    maxAge: 5 * 60 * 1000,
    path: "/",
  });

  const googleAuthUrl: string = `https://accounts.google.com/o/oauth2/v2/auth?client_id=${encodeURIComponent(
    clientId
  )}&redirect_uri=${encodeURIComponent(
    redirectUri
  )}&response_type=${encodeURIComponent(
    responseType
  )}&scope=${scope}&prompt=select_account&state=${encodeURIComponent(state)}`;

  res.redirect(googleAuthUrl);
};