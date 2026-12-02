
import express from 'express';

import { getMyProfile } from '../controllers/customerController.js';
import { authenticateUser } from '../middleware/authMiddleware.js';
import { authorizeRoles } from '../middleware/roleMiddleware.js';

const router = express.Router();

// Get the logged-in customer's profile
router.get(
    '/me',
    authenticateUser,
    authorizeRoles('customer'),
    getMyProfile
);

export default router;
