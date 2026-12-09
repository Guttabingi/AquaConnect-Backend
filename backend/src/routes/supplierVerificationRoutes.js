import express from 'express';

import {
    submitVerification,
    getMyVerification
} from '../controllers/supplierVerificationController.js';

import { authenticateUser } from '../middleware/authMiddleware.js';
import { handleUpload } from '../middleware/uploadMiddleware.js';

const router = express.Router();

router.post(
    '/submit',
    authenticateUser,
    handleUpload('evidence'),
    submitVerification
);

router.get(
    '/me',
    authenticateUser,
    getMyVerification
);

export default router;