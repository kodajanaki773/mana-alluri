import test from "node:test";
import assert from "node:assert/strict";
import jwt from "jsonwebtoken";
import { createServer } from "node:http";
import { mkdtemp, readdir, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import sharp from "sharp";
import { createApp } from "../app.js";
import { AdminUser, AuditHistory, NewsEvent, NewsImage } from "../models/index.js";

const config = {
  jwtSecret: "test-secret-that-is-long-enough-to-pass-config",
  tokenTtl: "15m",
  corsOrigin: "http://localhost:5173",
};

function token(role = "editor") {
  return jwt.sign({ sub: "507f1f77bcf86cd799439011", role, tokenVersion: 0 }, config.jwtSecret, {
    expiresIn: "15m",
    issuer: "mana-alluri-skills-api",
    audience: "mana-alluri-admin",
  });
}

async function stopServer(server) {
  await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
}

async function imageForm(buffer, { fileName = "news.png", type = "image/png", altText = "Community programme", category = "community" } = {}) {
  const form = new FormData();
  form.append("image", new Blob([buffer], { type }), fileName);
  form.append("category", category);
  form.append("altText", altText);
  form.append("caption", "Public programme");
  return form;
}

test("news image upload requires an editor and validates image bytes and alt text", async () => {
  const originalAuthLookup = AdminUser.findById;
  const storageDirectory = await mkdtemp(path.join(os.tmpdir(), "mana-news-"));
  AdminUser.findById = () => ({
    select: async () => ({
      id: "507f1f77bcf86cd799439011",
      email: "editor@example.org",
      role: "editor",
      active: true,
      tokenVersion: 0,
    }),
  });
  const server = createServer(createApp({ ...config, newsImageStorageDir: storageDirectory }));
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const url = `http://127.0.0.1:${server.address().port}/api/news-images`;

  try {
    const unauthorized = await fetch(url, { method: "POST", body: await imageForm(Buffer.from("not an image")) });
    assert.equal(unauthorized.status, 401);

    const invalid = await fetch(url, {
      method: "POST",
      headers: { authorization: `Bearer ${token()}` },
      body: await imageForm(Buffer.from("not an image")),
    });
    assert.equal(invalid.status, 400);

    const unsupportedImage = await sharp({
      create: { width: 8, height: 8, channels: 3, background: { r: 24, g: 64, b: 48 } },
    }).gif().toBuffer();
    const unsupported = await fetch(url, {
      method: "POST",
      headers: { authorization: `Bearer ${token()}` },
      body: await imageForm(unsupportedImage, { fileName: "news.gif", type: "image/gif" }),
    });
    assert.equal(unsupported.status, 415);

    const missingAlt = await fetch(url, {
      method: "POST",
      headers: { authorization: `Bearer ${token()}` },
      body: await imageForm(Buffer.from("not an image"), { altText: "" }),
    });
    assert.equal(missingAlt.status, 400);

    const oversized = await fetch(url, {
      method: "POST",
      headers: { authorization: `Bearer ${token()}` },
      body: await imageForm(Buffer.alloc(8 * 1024 * 1024 + 1)),
    });
    assert.equal(oversized.status, 413);
    assert.deepEqual(await readdir(storageDirectory), []);
  } finally {
    AdminUser.findById = originalAuthLookup;
    await stopServer(server);
    await rm(storageDirectory, { recursive: true, force: true });
  }
});

test("uploaded news images generate WebP variants and remain private until news is verified", async () => {
  const originalAuthLookup = AdminUser.findById;
  const originalAuditCreate = AuditHistory.create;
  const originalImageSave = NewsImage.prototype.save;
  const originalImageFindById = NewsImage.findById;
  const originalImageFind = NewsImage.find;
  const originalImageDeleteOne = NewsImage.deleteOne;
  const originalNewsExists = NewsEvent.exists;
  const storageDirectory = await mkdtemp(path.join(os.tmpdir(), "mana-news-"));
  let storedImage;
  let isPublished = false;
  AdminUser.findById = () => ({
    select: async () => ({
      id: "507f1f77bcf86cd799439011",
      email: "editor@example.org",
      role: "editor",
      active: true,
      tokenVersion: 0,
    }),
  });
  AuditHistory.create = async () => ({});
  NewsImage.prototype.save = async function saveImage() {
    storedImage = this;
    return this;
  };
  NewsImage.findById = () => ({
    lean: async () => storedImage?.toObject(),
    then(resolve, reject) { return Promise.resolve(storedImage).then(resolve, reject); },
  });
  NewsImage.find = () => ({
    lean: async () => storedImage ? [storedImage.toObject()] : [],
  });
  NewsImage.deleteOne = async () => ({ deletedCount: 1 });
  NewsEvent.exists = async () => isPublished ? { _id: "verified-news-record" } : null;
  const server = createServer(createApp({ ...config, newsImageStorageDir: storageDirectory }));
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const root = `http://127.0.0.1:${server.address().port}`;

  try {
    const input = await sharp({
      create: { width: 900, height: 600, channels: 3, background: { r: 32, g: 112, b: 72 } },
    }).png().toBuffer();
    const response = await fetch(`${root}/api/news-images`, {
      method: "POST",
      headers: { authorization: `Bearer ${token()}` },
      body: await imageForm(input),
    });
    const image = await response.json();
    assert.equal(response.status, 201);
    assert.equal(image.category, "community");
    assert.equal(image.altText, "Community programme");
    assert.ok(image.variants.some((variant) => variant.width === 480));
    assert.ok(image.variants.every((variant) => variant.url.startsWith(`/api/news-images/${image.id}/`)));
    assert.ok((await readdir(storageDirectory)).length >= 1);

    const variant = image.variants[0];
    const privatePreviewUrl = `${root}/api/news-images/admin/${image.id}/${variant.width}`;
    const unauthorizedPreview = await fetch(privatePreviewUrl);
    assert.equal(unauthorizedPreview.status, 401);
    const authorizedPreview = await fetch(privatePreviewUrl, {
      headers: { authorization: `Bearer ${token()}` },
    });
    assert.equal(authorizedPreview.status, 200);
    assert.equal(authorizedPreview.headers.get("content-type"), "image/webp");

    const metadataUpdate = await fetch(`${root}/api/news-images/${image.id}`, {
      method: "PATCH",
      headers: {
        authorization: `Bearer ${token()}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({ category: "community", altText: "Updated community image", caption: "" }),
    });
    const updatedImage = await metadataUpdate.json();
    assert.equal(metadataUpdate.status, 200);
    assert.equal(updatedImage.altText, "Updated community image");

    const imageUrl = `${root}${variant.url}`;
    const privateResponse = await fetch(imageUrl);
    assert.equal(privateResponse.status, 404);

    isPublished = true;
    const publicResponse = await fetch(imageUrl);
    assert.equal(publicResponse.status, 200);
    assert.equal(publicResponse.headers.get("content-type"), "image/webp");
    assert.ok((await publicResponse.arrayBuffer()).byteLength > 0);

    const deleteUrl = `${root}/api/news-images/${image.id}`;
    const referencedDelete = await fetch(deleteUrl, {
      method: "DELETE",
      headers: { authorization: `Bearer ${token()}` },
    });
    assert.equal(referencedDelete.status, 409);

    isPublished = false;
    const deleted = await fetch(deleteUrl, {
      method: "DELETE",
      headers: { authorization: `Bearer ${token()}` },
    });
    assert.equal(deleted.status, 204);
    assert.deepEqual(await readdir(storageDirectory), []);
  } finally {
    AdminUser.findById = originalAuthLookup;
    AuditHistory.create = originalAuditCreate;
    NewsImage.prototype.save = originalImageSave;
    NewsImage.findById = originalImageFindById;
    NewsImage.find = originalImageFind;
    NewsImage.deleteOne = originalImageDeleteOne;
    NewsEvent.exists = originalNewsExists;
    await stopServer(server);
    await rm(storageDirectory, { recursive: true, force: true });
  }
});
