
import express from 'express';

import {
    getOrders,
    getOrderDetails,
    updateOrderStatus
} from '../controllers/supplierOrderController.js';

import { authenticateUser } from '../middleware/authMiddleware.js';
import { authorizeRoles } from '../middleware/roleMiddleware.js';

const router = express.Router();

// All supplier order routes require supplier authentication
router.use(authenticateUser, authorizeRoles('supplier'));

// View all orders received by the supplier
router.get('/', getOrders);

// View one order's details
router.get('/:orderId', getOrderDetails);

// Update an order's status
router.patch('/:orderId/status', updateOrderStatus);

export default router;
