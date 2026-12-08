import multer from 'multer';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';

export const UPLOAD_DIR = process.env.UPLOAD_DIR || 'uploads/verification';
const MAX_MB = Number(process.env.MAX_UPLOAD_MB) || 5;
const ALLOWED_TYPES = ['image/jpeg', 'image/png'];

fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, UPLOAD_DIR),
    filename: (req, file, cb) =>
        cb(null, crypto.randomUUID() + path.extname(file.originalname).toLowerCase())
});

const upload = multer({
    storage,
    limits: { fileSize: MAX_MB * 1024 * 1024 },
    fileFilter: (req, file, cb) =>
        ALLOWED_TYPES.includes(file.mimetype)
            ? cb(null, true)
            : cb(new Error('Only JPG or PNG images are allowed.'))
});

// Returns a clean JSON error instead of a server crash
export const handleUpload = (fieldName) => (req, res, next) => {
    upload.single(fieldName)(req, res, (err) => {
        if (!err) return next();

        const message =
            err.code === 'LIMIT_FILE_SIZE'
                ? `Image must be ${MAX_MB}MB or smaller.`
                : err.message;

        return res.status(400).json({ success: false, message });
    });
};