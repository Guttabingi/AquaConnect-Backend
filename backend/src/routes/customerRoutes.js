
import express from 'express';

import {getMyProfile, addAddress, getMyAddresses, editAddress,removeAddress } from '../controllers/customerController.js';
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

// Add a new customer address
router.post(
    '/addresses',
    authenticateUser,
    authorizeRoles('customer'),
    addAddress
);

// Get all addresses belonging to the logged-in customer
router.get(
    '/addresses',
    authenticateUser,
    authorizeRoles('customer'),
    getMyAddresses
);

// Update a customer's address
router.put(
    '/addresses/:addressId',
    authenticateUser,
    authorizeRoles('customer'),
    editAddress
);

// Delete a customer's address
router.delete(
    '/addresses/:addressId',
    authenticateUser,
    authorizeRoles('customer'),
    removeAddress
);

export default router;
