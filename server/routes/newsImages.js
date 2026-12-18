import { randomUUID } from "node:crypto";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { Router } from "express";
import multer from "multer";
import mongoose from "mongoose";
import sharp from "sharp";
import { AuditHistory, NewsEvent, NewsImage } from "../models/index.js";
import { asyncHandler, HttpError } from "../lib/http.js";
import { requireAuth, requireRoles } from "../middleware/auth.js";
import {
  newsImageResponse,
  newsImageStorageDirectory,
  newsImageVariantPath,
  removeUnreferencedNewsImages,
} from "../services/newsImages.js";

const router = Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 8 * 1024 * 1024, files: 1 },
});
const editRoles = [requireAuth, requireRoles("admin", "editor")];
const categories = new Set([
  "district", "mandal", "village", "program", "health", "education", "farmer",
  "job", "skill", "cultural", "sports", "community", "awareness",
]);

function objectId(value) {
  return typeof value === "string" && /^[a-f\d]{24}$/i.test(value)
    ? new mongoose.Types.ObjectId(value)
    : null;
}

async function sendImage(req, res, image, { isPublic = false } = {}) {
  if (!image) throw new HttpError(404, "Image not found.");
  if (isPublic && !await NewsEvent.exists({
    status: "Verified",
    $or: [
      { featuredImageId: image._id },
      { imageIds: image._id },
    ],
  })) {
    throw new HttpError(404, "Image not found.");
  }
  const width = Number(req.params.width);
  const file = newsImageVariantPath(image, width, newsImageStorageDirectory(req.app.locals.config));
  if (!file) throw new HttpError(404, "Image variant not found.");
  let contents;
  try {
    contents = await readFile(file);
  } catch (error) {
    if (error?.code === "ENOENT") throw new HttpError(404, "Image file is unavailable.");
    throw error;
  }
  res.set({
    "Content-Type": "image/webp",
    "Content-Length": String(contents.length),
    "X-Content-Type-Options": "nosniff",
    "Cache-Control": isPublic ? "public, max-age=31536000, immutable" : "private, no-store",
  }).send(contents);
}

async function createVariants(buffer, imageId) {
  let metadata;
  try {
    metadata = await sharp(buffer, { limitInputPixels: 40_000_000, animated: false }).metadata();
  } catch {
    throw new HttpError(400, "The selected file is not a valid supported image.");
  }
  if (!["jpeg", "png", "webp"].includes(metadata.format) || !metadata.width || !metadata.height || (metadata.pages ?? 1) > 1) {
    throw new HttpError(415, "Choose a single-frame JPEG, PNG, or WebP image.");
  }

  const variants = [];
  const files = [];
  const seenDimensions = new Set();
  for (const width of [480, 960, 1600]) {
    let output;
    try {
      output = await sharp(buffer, { limitInputPixels: 40_000_000 })
        .rotate()
        .resize({ width, height: 1600, fit: "inside", withoutEnlargement: true })
        .webp({ quality: 82, effort: 4 })
        .toBuffer({ resolveWithObject: true });
    } catch {
      throw new HttpError(400, "The selected image could not be processed.");
    }
    const dimensions = `${output.info.width}x${output.info.height}`;
    if (seenDimensions.has(dimensions)) continue;
    seenDimensions.add(dimensions);
    const storageKey = `${imageId}-${output.info.width}.webp`;
    variants.push({
      storageKey,
      width: output.info.width,
      height: output.info.height,
      size: output.data.length,
    });
    files.push({ storageKey, contents: output.data });
  }
  return { variants, files };
}

router.post("/", ...editRoles, upload.single("image"), asyncHandler(async (req, res) => {
  if (!req.file) throw new HttpError(400, "Choose an image to upload.");
  const category = typeof req.body?.category === "string" ? req.body.category.trim() : "";
  const altText = typeof req.body?.altText === "string" ? req.body.altText.trim() : "";
  const caption = typeof req.body?.caption === "string" ? req.body.caption.trim() : "";
  if (!categories.has(category)) throw new HttpError(400, "Choose a valid news category.");
  if (!altText || altText.length > 300 || caption.length > 300) {
    throw new HttpError(400, "Provide alternative text and keep image text within 300 characters.");
  }

  const id = new mongoose.Types.ObjectId();
  const { variants, files } = await createVariants(req.file.buffer, id.toString());
  const image = new NewsImage({
    _id: id,
    category,
    altText,
    ...(caption ? { caption } : {}),
    variants,
    uploadedBy: req.user.id,
  });
  await image.validate();

  const storageDirectory = newsImageStorageDirectory(req.app.locals.config);
  await mkdir(storageDirectory, { recursive: true });
  const writtenFiles = [];
  try {
    for (const file of files) {
      const location = path.join(storageDirectory, file.storageKey);
      await writeFile(location, file.contents, { flag: "wx" });
      writtenFiles.push(location);
    }
    await image.save();
  } catch (error) {
    await Promise.all(writtenFiles.map((file) => rm(file, { force: true })));
    throw error;
  }

  await AuditHistory.create({
    actor: req.user.id,
    actorEmail: req.user.email,
    action: "create",
    resourceType: "news-images",
    resourceId: id.toString(),
    after: image.toObject(),
  });
  res.status(201).json(newsImageResponse(image));
}));

router.get("/events/:eventId", ...editRoles, asyncHandler(async (req, res) => {
  const eventId = objectId(req.params.eventId);
  if (!eventId) throw new HttpError(404, "News record not found.");
  const event = await NewsEvent.findById(eventId).select("imageIds featuredImageId").lean();
  if (!event) throw new HttpError(404, "News record not found.");
  const ids = [...new Set([
    ...(event.imageIds ?? []).map((value) => value.toString()),
    ...(event.featuredImageId ? [event.featuredImageId.toString()] : []),
  ])];
  const images = await NewsImage.find({ _id: { $in: ids } }).lean();
  const byId = new Map(images.map((image) => [image._id.toString(), newsImageResponse(image)]));
  res.json({
    images: ids.map((id) => byId.get(id)).filter(Boolean),
    featuredImageId: event.featuredImageId?.toString() ?? "",
  });
}));

router.get("/admin/:id/:width", requireAuth, asyncHandler(async (req, res) => {
  const id = objectId(req.params.id);
  if (!id) throw new HttpError(404, "Image not found.");
  await sendImage(req, res, await NewsImage.findById(id).lean());
}));

router.get("/:id/:width", asyncHandler(async (req, res) => {
  const id = objectId(req.params.id);
  if (!id) throw new HttpError(404, "Image not found.");
  await sendImage(req, res, await NewsImage.findById(id).lean(), { isPublic: true });
}));

router.patch("/:id", ...editRoles, asyncHandler(async (req, res) => {
  const id = objectId(req.params.id);
  if (!id) throw new HttpError(404, "Image not found.");
  const image = await NewsImage.findById(id);
  if (!image) throw new HttpError(404, "Image not found.");
  const category = typeof req.body?.category === "string" ? req.body.category.trim() : "";
  const altText = typeof req.body?.altText === "string" ? req.body.altText.trim() : "";
  const caption = typeof req.body?.caption === "string" ? req.body.caption.trim() : "";
  if (!categories.has(category) || !altText || altText.length > 300 || caption.length > 300) {
    throw new HttpError(400, "Provide a valid category, alternative text, and image caption.");
  }
  const before = image.toObject();
  image.category = category;
  image.altText = altText;
  image.caption = caption || undefined;
  await image.validate();
  await image.save();
  await AuditHistory.create({
    actor: req.user.id,
    actorEmail: req.user.email,
    action: "update",
    resourceType: "news-images",
    resourceId: id.toString(),
    before,
    after: image.toObject(),
  });
  res.json(newsImageResponse(image));
}));

router.delete("/:id", ...editRoles, asyncHandler(async (req, res) => {
  const id = objectId(req.params.id);
  if (!id) throw new HttpError(404, "Image not found.");
  const image = await NewsImage.findById(id).lean();
  if (!image) throw new HttpError(404, "Image not found.");
  const removed = await removeUnreferencedNewsImages([id], newsImageStorageDirectory(req.app.locals.config));
  if (!removed.includes(id.toString())) throw new HttpError(409, "Remove this image from its news record before deleting it.");
  await AuditHistory.create({
    actor: req.user.id,
    actorEmail: req.user.email,
    action: "delete",
    resourceType: "news-images",
    resourceId: id.toString(),
    before: image,
  });
  res.status(204).end();
}));

export default router;
