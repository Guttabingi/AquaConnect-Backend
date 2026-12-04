
import express from 'express';

import {
    getMyProfile,
    addAddress,
    getMyAddresses,
    editAddress,
    removeAddress
} from '../controllers/customerController.js';

import {
    placeOrder,
    getMyOrders,
    getMyOrderDetails,
    cancelMyOrder
} from '../controllers/orderController.js';

import { authenticateUser } from '../middleware/authMiddleware.js';
import { authorizeRoles } from '../middleware/roleMiddleware.js';

const router = express.Router();

// Customer profile
router.get(
    '/me',
    authenticateUser,
    authorizeRoles('customer'),
    getMyProfile
);

// Customer addresses
router.post(
    '/addresses',
    authenticateUser,
    authorizeRoles('customer'),
    addAddress
);

router.get(
    '/addresses',
    authenticateUser,
    authorizeRoles('customer'),
    getMyAddresses
);

router.put(
    '/addresses/:addressId',
    authenticateUser,
    authorizeRoles('customer'),
    editAddress
);

router.delete(
    '/addresses/:addressId',
    authenticateUser,
    authorizeRoles('customer'),
    removeAddress
);

// Customer orders
router.post(
    '/orders',
    authenticateUser,
    authorizeRoles('customer'),
    placeOrder
);

router.get(
    '/orders',
    authenticateUser,
    authorizeRoles('customer'),
    getMyOrders
);

router.get(
    '/orders/:orderId',
    authenticateUser,
    authorizeRoles('customer'),
    getMyOrderDetails
);

router.patch(
    '/orders/:orderId/cancel',
    authenticateUser,
    authorizeRoles('customer'),
    cancelMyOrder
);

export default router;
