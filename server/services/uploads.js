import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const UPLOAD_ROOT = path.join(__dirname, '..', 'uploads');

const MIME_EXT = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };
const MAX_BYTES = 4 * 1024 * 1024;
const DATA_URL = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=\s]+)$/;
const PNG_MAGIC = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

export function isDataUrl(value) {
  return typeof value === 'string' && value.startsWith('data:');
}

/** Image URLs a gig may keep: bundled sample photos or files this server saved. */
export function isKnownImageUrl(value) {
  return typeof value === 'string' && /^\/(images\/(gigs|avatars)|uploads\/(gigs|avatars))\/[\w.-]+\.(jpe?g|png|webp)$/i.test(value) && !value.includes('..');
}

/** Decode a base64 data URL, verify it really is an image, store it, return its public URL. */
export function saveImageDataUrl(dataUrl, folder) {
  if (folder !== 'gigs' && folder !== 'avatars') throw new Error('Unknown upload folder');
  const match = DATA_URL.exec(dataUrl || '');
  if (!match) throw new Error('Only JPG, PNG or WebP photos are allowed');
  const [, mime, b64] = match;
  const buf = Buffer.from(b64, 'base64');
  if (!buf.length || buf.length > MAX_BYTES) throw new Error('Each photo must be under 4 MB');

  const looksRight =
    (mime === 'image/jpeg' && buf[0] === 0xff && buf[1] === 0xd8) ||
    (mime === 'image/png' && buf.subarray(0, 8).equals(PNG_MAGIC)) ||
    (mime === 'image/webp' && buf.subarray(0, 4).toString('ascii') === 'RIFF' && buf.subarray(8, 12).toString('ascii') === 'WEBP');
  if (!looksRight) throw new Error('That file is not a valid image');

  const dir = path.join(UPLOAD_ROOT, folder);
  fs.mkdirSync(dir, { recursive: true });
  const name = `${Date.now().toString(36)}-${crypto.randomBytes(6).toString('hex')}.${MIME_EXT[mime]}`;
  fs.writeFileSync(path.join(dir, name), buf);
  return `/uploads/${folder}/${name}`;
}

/** Best-effort delete of a file this server saved earlier. Bundled sample photos are never touched. */
export function removeUpload(url) {
  if (typeof url !== 'string' || url.includes('..') || !/^\/uploads\/(gigs|avatars)\/[\w.-]+$/.test(url)) return;
  const file = path.join(UPLOAD_ROOT, url.replace('/uploads/', ''));
  if (!file.startsWith(UPLOAD_ROOT + path.sep)) return;
  fs.rm(file, { force: true }, () => {});
}
