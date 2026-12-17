import jwt from "jsonwebtoken";
import { AdminUser } from "../models/index.js";
import { asyncHandler, HttpError } from "../lib/http.js";

export const requireAuth = asyncHandler(async (req, _res, next) => {
  const header = req.get("authorization") ?? "";
  const [scheme, token] = header.split(" ");
  if (scheme !== "Bearer" || !token) throw new HttpError(401, "Authentication required.");

  let payload;
  try {
    payload = jwt.verify(token, req.app.locals.config.jwtSecret, {
      issuer: "mana-alluri-skills-api",
      audience: "mana-alluri-admin",
    });
  } catch {
    throw new HttpError(401, "Session expired. Please sign in again.");
  }

  const user = await AdminUser.findById(payload.sub).select("email role active +tokenVersion");
  if (!user || !user.active) throw new HttpError(401, "This account is unavailable.");
  const tokenVersion = Number.isInteger(payload.tokenVersion) ? payload.tokenVersion : 0;
  if (tokenVersion !== (user.tokenVersion ?? 0)) throw new HttpError(401, "Session expired. Please sign in again.");
  req.user = { id: user.id, email: user.email, role: user.role };
  next();
});

export function requireRoles(...roles) {
  return function checkRole(req, _res, next) {
    if (!req.user || !roles.includes(req.user.role)) return next(new HttpError(403, "You do not have permission to do this."));
    next();
  };
}
