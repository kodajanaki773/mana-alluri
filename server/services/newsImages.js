import { rm } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { NewsEvent, NewsImage } from "../models/index.js";

const defaultStorageDirectory = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../storage/news-images",
);

export function newsImageStorageDirectory(config) {
  return path.resolve(config?.newsImageStorageDir || defaultStorageDirectory);
}

export function newsImageResponse(image) {
  const id = image._id?.toString() ?? image.id;
  const variants = (image.variants ?? []).map((variant) => ({
    width: variant.width,
    height: variant.height,
    size: variant.size,
    url: `/api/news-images/${id}/${variant.width}`,
  }));
  return {
    id,
    category: image.category,
    altText: image.altText,
    ...(image.caption ? { caption: image.caption } : {}),
    variants,
  };
}

export async function attachNewsImages(records) {
  const ids = [...new Set(records.flatMap((record) => [
    ...(record.imageIds ?? []),
    ...(record.featuredImageId ? [record.featuredImageId] : []),
  ]).map((id) => id.toString()))];
  if (!ids.length) return records.map((record) => ({
    ...record,
    featuredImage: null,
    images: [],
  }));

  const storedImages = await NewsImage.find({ _id: { $in: ids } }).lean();
  const imagesById = new Map(storedImages.map((image) => [image._id.toString(), newsImageResponse(image)]));
  return records.map((record) => {
    const images = (record.imageIds ?? [])
      .map((id) => imagesById.get(id.toString()))
      .filter(Boolean);
    return {
      ...record,
      imageIds: images.map((image) => image.id),
      featuredImageId: record.featuredImageId?.toString(),
      featuredImage: imagesById.get(record.featuredImageId?.toString()) ?? null,
      images,
    };
  });
}

export function newsImageVariantPath(image, width, storageDirectory) {
  const variant = image.variants?.find((item) => item.width === width);
  if (!variant || typeof variant.storageKey !== "string" || path.basename(variant.storageKey) !== variant.storageKey) {
    return null;
  }
  const root = path.resolve(storageDirectory);
  const file = path.resolve(root, variant.storageKey);
  return path.dirname(file) === root ? file : null;
}

export async function removeUnreferencedNewsImages(imageIds, storageDirectory) {
  const ids = [...new Set(imageIds.map((id) => id.toString()))];
  if (!ids.length) return [];
  const images = await NewsImage.find({ _id: { $in: ids } }).lean();
  const removed = [];
  for (const image of images) {
    const referenced = await NewsEvent.exists({
      $or: [
        { featuredImageId: image._id },
        { imageIds: image._id },
      ],
    });
    if (referenced) continue;
    await Promise.all((image.variants ?? []).map((variant) => {
      const file = newsImageVariantPath(image, variant.width, storageDirectory);
      return file ? rm(file, { force: true }) : Promise.resolve();
    }));
    await NewsImage.deleteOne({ _id: image._id });
    removed.push(image._id.toString());
  }
  return removed;
}
