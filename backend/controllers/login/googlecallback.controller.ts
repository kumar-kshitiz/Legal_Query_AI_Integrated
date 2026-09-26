import type { Request, Response } from "express";
import { OAuth2Client } from "google-auth-library";
import jwt from "jsonwebtoken";
import { User } from "../../models/user.model";

const client = new OAuth2Client(
  process.env.GOOGLE_CLIENT_ID,
  process.env.GOOGLE_CLIENT_SECRET,
  process.env.GOOGLE_REDIRECT_URI
);

export const googleCallback = async (req: Request, res: Response): Promise<void> => {
  try {
    const code = req.query.code as string | undefined;
    const state = req.query.state as string | undefined;
    const cookieState = req.cookies?.oauth_state as string | undefined;

    if (!code) {
      res.status(400).send("No authorization code provided");
      return;
    }

    if (!state || !cookieState || state !== cookieState) {
      res.clearCookie("oauth_state");
      res.status(400).send("Invalid or missing OAuth state.");
      return;
    }

    // 🔹 Exchange code
    const { tokens } = await client.getToken({ code });

    if (!tokens.id_token) {
      res.status(500).send("No ID token returned");
      return;
    }

    // 🔹 Verify Google token (from :contentReference[oaicite:0]{index=0})
    const ticket = await client.verifyIdToken({
      idToken: tokens.id_token,
      audience: process.env.GOOGLE_CLIENT_ID,
    });

    const payload = ticket.getPayload();
    if (!payload) {
      res.status(400).send("Invalid Google user");
      return;
    }

    const { sub, email, given_name, family_name, picture } = payload as any;

    if (!email) {
      res.status(400).send("Email not found");
      return;
    }

    //  Find or create user
    let user = await User.findOne({ email });

    if (!user) {
      user = new User({
        fullName:
          `${given_name || ""} ${family_name || ""}`.trim() || email,
        email,
        role: "Client",
        status: "active",
        googleId: sub,
        provider: "google",
        picture,
      });
      await user.save();
    }

    if (!process.env.JWT_SECRET) {
      throw new Error("JWT_SECRET missing");
    }

    const accessToken = jwt.sign(
      { userId: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    const refreshToken = jwt.sign(
      { userId: user._id, role: user.role, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    const isProd = process.env.NODE_ENV === "production";

    res.cookie("accessToken", accessToken, {
      httpOnly: true,
      secure: isProd,
      sameSite: isProd ? "none" : "lax",
      maxAge: 15 * 24 * 60 * 60 * 1000,
    });

    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: isProd,
      sameSite: isProd ? "none" : "lax",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    res.clearCookie("oauth_state");

    return res.redirect(`${process.env.USER_FRONTEND_URL}/profile`);

  } catch (err) {
    console.error("Google OAuth error:", err);
    return res.redirect(`${process.env.USER_FRONTEND_URL || 'http://localhost:5173'}/login?error=oauth_failed`);
  }
};