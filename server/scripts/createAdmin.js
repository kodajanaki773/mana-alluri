import "dotenv/config";
import mongoose from "mongoose";
import { AdminUser } from "../models/index.js";

async function main() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  const role = process.env.ADMIN_ROLE?.trim() || "admin";
  if (!process.env.MONGODB_URI?.trim()) throw new Error("MONGODB_URI is required.");
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error("Set a valid ADMIN_EMAIL.");
  if (!password || password.length < 12 || password.length > 200) throw new Error("Set ADMIN_PASSWORD to at least 12 characters.");
  if (!["admin", "editor", "reviewer"].includes(role)) throw new Error("ADMIN_ROLE must be admin, editor, or reviewer.");

  await mongoose.connect(process.env.MONGODB_URI.trim(), { serverSelectionTimeoutMS: 10000 });
  const existing = await AdminUser.exists({ email });
  if (existing) throw new Error("An account already exists for ADMIN_EMAIL.");
  await AdminUser.create({ email, passwordHash: await AdminUser.hashPassword(password), role });
  console.log(`Created ${role} account for ${email}.`);
}

main()
  .catch((error) => {
    console.error("Admin account creation failed:", error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    if (mongoose.connection.readyState) await mongoose.disconnect();
  });
