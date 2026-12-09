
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

/**
 * @swagger
 * /api/suppliers/orders:
 *   get:
 *     summary: Get all orders received by the supplier
 *     tags: [Supplier Orders]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: status
 *         required: false
 *         schema:
 *           type: string
 *           enum: [pending, confirmed, processing, out_for_delivery, delivered, cancelled]
 *         description: Filter orders by status
 *     responses:
 *       200:
 *         description: Orders retrieved successfully
 *       500:
 *         description: Failed to retrieve supplier orders
 */
router.get('/', getOrders);

/**
 * @swagger
 * /api/suppliers/orders/{orderId}:
 *   get:
 *     summary: Get details of a specific supplier order
 *     tags: [Supplier Orders]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: orderId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Order ID
 *     responses:
 *       200:
 *         description: Order details retrieved successfully
 *       404:
 *         description: Order not found
 *       401:
 *         description: Unauthorized
 */
router.get('/:orderId', getOrderDetails);

/**
 * @swagger
 * /api/suppliers/orders/{orderId}/status:
 *   patch:
 *     summary: Update supplier order status
 *     tags: [Supplier Orders]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: orderId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - status
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [confirmed, processing, out_for_delivery, delivered, cancelled]
 *                 example: confirmed
 *     responses:
 *       200:
 *         description: Order status updated successfully
 *       400:
 *         description: Invalid status transition
 *       404:
 *         description: Order not found
 *       500:
 *         description: Failed to update order status
 */
router.patch('/:orderId/status', updateOrderStatus);

export default router;
