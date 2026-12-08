
import express from 'express';

import {getMyProfile,  editMyProfile, changeMyPassword, addAddress, getMyAddresses, editAddress,removeAddress } from '../controllers/customerController.js';
import { authenticateUser } from '../middleware/authMiddleware.js';
import { authorizeRoles } from '../middleware/roleMiddleware.js';
import {placeOrder, getMyOrders, getMyOrderDetails, cancelMyOrder} from '../controllers/orderController.js';

const router = express.Router();

// Customer profile
router.get(
    '/me',
    authenticateUser,
    authorizeRoles('customer'),
    getMyProfile
);

// Update the logged-in customer's profile
router.put(
    '/me',
    authenticateUser,
    authorizeRoles('customer'),
    editMyProfile
);

// Change the logged-in customer's password
router.put(
    '/change-password',
    authenticateUser,
    authorizeRoles('customer'),
    changeMyPassword
);

// Add a new customer address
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
