import multer from 'multer';
import path from 'node:path';
import fs from 'node:fs';
import crypto from 'node:crypto';
import { config } from '../config/config.js';
import { HttpError } from './auth.js';

const EXT = { 'image/png': '.png', 'image/jpeg': '.jpg', 'image/webp': '.webp', 'image/svg+xml': '.svg', 'image/gif': '.gif' };

function make(subdir, { allowSvg }) {
  const dir = path.join(config.uploadsDir, subdir);
  fs.mkdirSync(dir, { recursive: true });
  return multer({
    storage: multer.diskStorage({
      destination: dir,
      filename: (_req, file, cb) => cb(null, crypto.randomUUID() + EXT[file.mimetype]),
    }),
    limits: { fileSize: 15 * 1024 * 1024 },
    fileFilter: (_req, file, cb) => {
      if (!EXT[file.mimetype]) return cb(new HttpError(400, 'Можно загружать только PNG, JPG, WEBP, GIF или SVG'));
      if (file.mimetype === 'image/svg+xml' && !allowSvg) return cb(new HttpError(400, 'SVG может загружать только администратор'));
      cb(null, true);
    },
  });
}

/** Загрузки администратора: картинки галереи, трафареты, логотипы */
export const adminUpload = make('', { allowSvg: true });
/** Загрузки покупателей (своя картинка для принта) */
export const userUpload = make('user', { allowSvg: false });

export const fileUrl = (file) => '/' + path.relative(config.root, file.path).split(path.sep).join('/');
