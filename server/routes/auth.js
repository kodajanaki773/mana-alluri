import { Router } from "express";
import rateLimit from "express-rate-limit";
import jwt from "jsonwebtoken";
import { AdminUser } from "../models/index.js";
import { asyncHandler, HttpError } from "../lib/http.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();
const loginLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 8,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { error: "Too many sign-in attempts. Try again later." },
});

router.post("/login", loginLimit, asyncHandler(async (req, res) => {
  const email = typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : "";
  const password = typeof req.body?.password === "string" ? req.body.password : "";
  if (!email || !password || password.length > 200) throw new HttpError(400, "Enter your email and password.");

  const user = await AdminUser.findOne({ email }).select("+passwordHash +tokenVersion");
  const valid = user && user.active && (!user.lockedUntil || user.lockedUntil < new Date()) && await user.verifyPassword(password);
  if (!valid) {
    if (user && user.active) {
      user.failedLoginCount += 1;
      if (user.failedLoginCount >= 8) user.lockedUntil = new Date(Date.now() + 15 * 60 * 1000);
      await user.save();
    }
    throw new HttpError(401, "Email or password is incorrect.");
  }

  user.failedLoginCount = 0;
  user.lockedUntil = undefined;
  await user.save();
  const token = jwt.sign({
    sub: user.id,
    role: user.role,
    ...(Number.isInteger(user.tokenVersion) ? { tokenVersion: user.tokenVersion } : {}),
  }, req.app.locals.config.jwtSecret, {
    expiresIn: req.app.locals.config.tokenTtl,
    issuer: "mana-alluri-skills-api",
    audience: "mana-alluri-admin",
  });
  res.json({ token, user: { id: user.id, email: user.email, role: user.role } });
}));

router.post("/register", (_req, _res, next) => {
  next(new HttpError(403, "Public registration is disabled. An administrator must create authorized accounts."));
});

router.get("/me", requireAuth, (req, res) => {
  res.json({ user: req.user });
});

router.post("/logout", requireAuth, asyncHandler(async (req, res) => {
  const user = await AdminUser.findById(req.user.id).select("+tokenVersion");
  if (!user) throw new HttpError(401, "This account is unavailable.");
  user.tokenVersion = (user.tokenVersion ?? 0) + 1;
  await user.save();
  res.status(204).end();
}));

export default router;
