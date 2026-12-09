
import express from 'express';

import {
    getMyProfile,
    editMyProfile,
    changeMyPassword,
    addAddress,
    getMyAddresses,
    editAddress,
    removeAddress
} from '../controllers/customerController.js';

import { getMyOrderTracking } from '../controllers/orderTrackingController.js';
import { submitOrderReview, getMyOrderReview } from '../controllers/orderReviewController.js';
import { selectPaymentMethod, getMyOrderPayment } from '../controllers/paymentController.js';
import { addFavorite, getMyFavorites, removeFavorite } from '../controllers/favoriteController.js';
import { authenticateUser } from '../middleware/authMiddleware.js';
import { authorizeRoles } from '../middleware/roleMiddleware.js';

import {
    placeOrder,
    getMyOrders,
    getMyOrderDetails,
    cancelMyOrder
} from '../controllers/orderController.js';

const router = express.Router();

// Customer profile

/**
 * @swagger
 * /api/customers/me:
 *   get:
 *     summary: Get the logged-in customer's profile
 *     tags: [Customer]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Customer profile retrieved successfully
 *       404:
 *         description: Customer profile not found
 */
router.get('/me', authenticateUser, authorizeRoles('customer'), getMyProfile);

/**
 * @swagger
 * /api/customers/me:
 *   put:
 *     summary: Update the logged-in customer's profile
 *     tags: [Customer]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - full_name
 *               - email
 *               - phone
 *             properties:
 *               full_name:
 *                 type: string
 *                 example: Amina Yusuf
 *               email:
 *                 type: string
 *                 format: email
 *                 example: amina@example.com
 *               phone:
 *                 type: string
 *                 example: "+2348012345678"
 *     responses:
 *       200:
 *         description: Profile updated successfully
 *       400:
 *         description: Required fields missing
 *       404:
 *         description: Customer not found
 *       409:
 *         description: Email or phone already in use
 */
router.put('/me', authenticateUser, authorizeRoles('customer'), editMyProfile);

/**
 * @swagger
 * /api/customers/change-password:
 *   put:
 *     summary: Change the customer's password
 *     tags: [Customer]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - current_password
 *               - new_password
 *             properties:
 *               current_password:
 *                 type: string
 *                 example: "OldPassword123"
 *               new_password:
 *                 type: string
 *                 minLength: 8
 *                 example: "NewPassword123"
 *     responses:
 *       200:
 *         description: Password changed successfully
 *       400:
 *         description: Incorrect current password or invalid new password
 *       404:
 *         description: Customer account not found
 */
router.put('/change-password', authenticateUser, authorizeRoles('customer'), changeMyPassword);

// Customer addresses

/**
 * @swagger
 * /api/customers/addresses:
 *   post:
 *     summary: Add a new customer address
 *     tags: [Customer Addresses]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - address_line
 *               - city
 *             properties:
 *               label:
 *                 type: string
 *                 example: Home
 *               address_line:
 *                 type: string
 *                 example: 25 Allen Avenue
 *               city:
 *                 type: string
 *                 example: Ikeja
 *               state:
 *                 type: string
 *                 example: Lagos
 *               landmark:
 *                 type: string
 *                 example: Near the central market
 *               is_default:
 *                 type: boolean
 *                 example: true
 *     responses:
 *       201:
 *         description: Address added successfully
 *       400:
 *         description: Address line and city are required
 */
router.post('/addresses', authenticateUser, authorizeRoles('customer'), addAddress);

/**
 * @swagger
 * /api/customers/addresses:
 *   get:
 *     summary: Get all addresses belonging to the customer
 *     tags: [Customer Addresses]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Customer addresses retrieved successfully
 */
router.get('/addresses', authenticateUser, authorizeRoles('customer'), getMyAddresses);

/**
 * @swagger
 * /api/customers/addresses/{addressId}:
 *   put:
 *     summary: Update a customer address
 *     tags: [Customer Addresses]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: addressId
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
 *               - address_line
 *               - city
 *             properties:
 *               label:
 *                 type: string
 *                 example: Home
 *               address_line:
 *                 type: string
 *                 example: 25 Allen Avenue
 *               city:
 *                 type: string
 *                 example: Ikeja
 *               state:
 *                 type: string
 *                 example: Lagos
 *               landmark:
 *                 type: string
 *                 example: Near the central market
 *               is_default:
 *                 type: boolean
 *                 example: true
 *     responses:
 *       200:
 *         description: Address updated successfully
 *       400:
 *         description: Required address fields missing
 *       404:
 *         description: Address not found
 */
router.put('/addresses/:addressId', authenticateUser, authorizeRoles('customer'), editAddress);

/**
 * @swagger
 * /api/customers/addresses/{addressId}:
 *   delete:
 *     summary: Delete a customer address
 *     tags: [Customer Addresses]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: addressId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Address deleted successfully
 *       404:
 *         description: Address not found
 */
router.delete('/addresses/:addressId', authenticateUser, authorizeRoles('customer'), removeAddress);

// Customer orders


/**
 * @swagger
 * /api/customers/orders:
 *   post:
 *     summary: Place a customer order
 *     tags: [Customer Orders]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - address_id
 *               - items
 *             properties:
 *               address_id:
 *                 type: string
 *                 format: uuid
 *               items:
 *                 type: array
 *                 minItems: 1
 *                 items:
 *                   type: object
 *                   required:
 *                     - supplier_product_id
 *                     - quantity
 *                   properties:
 *                     supplier_product_id:
 *                       type: string
 *                       format: uuid
 *                     quantity:
 *                       type: integer
 *                       minimum: 1
 *           example:
 *             address_id: "550e8400-e29b-41d4-a716-446655440000"
 *             items:
 *               - supplier_product_id: "550e8400-e29b-41d4-a716-446655440001"
 *                 quantity: 2
 *     responses:
 *       201:
 *         description: Order placed successfully
 *       400:
 *         description: Invalid order details or unavailable products
 *       404:
 *         description: Delivery address or product not found
 *       500:
 *         description: Server error
 */
router.post('/orders', authenticateUser, authorizeRoles('customer'), placeOrder);

/**
 * @swagger
 * /api/customers/orders:
 *   get:
 *     summary: Get the logged-in customer's orders
 *     tags: [Customer Orders]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Customer orders retrieved successfully
 */
router.get('/orders', authenticateUser, authorizeRoles('customer'), getMyOrders);

/**
 * @swagger
 * /api/customers/orders/{orderId}:
 *   get:
 *     summary: Get details of a specific customer order
 *     tags: [Customer Orders]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: orderId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Order details retrieved successfully
 *       404:
 *         description: Order not found
 */
router.get('/orders/:orderId', authenticateUser, authorizeRoles('customer'), getMyOrderDetails);

/**
 * @swagger
 * /api/customers/orders/{orderId}/cancel:
 *   patch:
 *     summary: Cancel a pending customer order
 *     tags: [Customer Orders]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: orderId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Order cancelled successfully
 *       400:
 *         description: Order cannot be cancelled
 *       404:
 *         description: Order not found
 */
router.patch('/orders/:orderId/cancel', authenticateUser, authorizeRoles('customer'), cancelMyOrder);


/**
 * @swagger
 * /api/customers/orders/{orderId}/tracking:
 *   get:
 *     summary: Get delivery tracking history for a customer order
 *     tags: [Customer Orders]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: orderId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Order tracking retrieved successfully
 *       404:
 *         description: Order not found
 *       500:
 *         description: Failed to retrieve tracking information
 */
router.get(
    '/orders/:orderId/tracking',
    authenticateUser,
    authorizeRoles('customer'),
    getMyOrderTracking
);


/**
 * @swagger
 * /api/customers/orders/{orderId}/reviews:
 *   post:
 *     summary: Submit a rating and review for a delivered order
 *     tags: [Order Reviews]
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
 *               - rating
 *             properties:
 *               rating:
 *                 type: integer
 *                 minimum: 1
 *                 maximum: 5
 *                 example: 5
 *               comment:
 *                 type: string
 *                 example: Excellent delivery service.
 *     responses:
 *       201:
 *         description: Review submitted successfully
 *       400:
 *         description: Invalid rating or order not delivered
 *       404:
 *         description: Order not found
 *       409:
 *         description: Order already reviewed
 *   get:
 *     summary: Get the customer's review for an order
 *     tags: [Order Reviews]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: orderId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Review retrieved successfully
 *       500:
 *         description: Failed to retrieve review
 */
router.post(
    '/orders/:orderId/reviews',
    authenticateUser,
    authorizeRoles('customer'),
    submitOrderReview
);

router.get(
    '/orders/:orderId/reviews',
    authenticateUser,
    authorizeRoles('customer'),
    getMyOrderReview
);


/**
 * @swagger
 * /api/customers/orders/{orderId}/payment:
 *   post:
 *     summary: Select a payment method for an order
 *     tags: [Payments]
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
 *               - payment_method
 *             properties:
 *               payment_method:
 *                 type: string
 *                 enum: [cash_on_delivery, mobile_money, card]
 *     responses:
 *       201:
 *         description: Payment method saved
 *       400:
 *         description: Invalid method or cancelled order
 *       404:
 *         description: Order not found
 *       409:
 *         description: Payment already processed
 *   get:
 *     summary: Get payment details for an order
 *     tags: [Payments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: orderId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Payment details retrieved successfully
 *       500:
 *         description: Failed to retrieve payment details
 */
router.post(
    '/orders/:orderId/payment',
    authenticateUser,
    authorizeRoles('customer'),
    selectPaymentMethod
);

router.get(
    '/orders/:orderId/payment',
    authenticateUser,
    authorizeRoles('customer'),
    getMyOrderPayment
);


/**
 * @swagger
 * /api/customers/favorites/suppliers:
 *   post:
 *     summary: Add a verified supplier to customer favourites
 *     tags: [Favourites]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - supplier_id
 *             properties:
 *               supplier_id:
 *                 type: string
 *                 format: uuid
 *     responses:
 *       201:
 *         description: Supplier added to favourites
 *       404:
 *         description: Verified supplier not found
 *       409:
 *         description: Supplier already favourited
 *   get:
 *     summary: Get the customer's favourite suppliers
 *     tags: [Favourites]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Favourite suppliers retrieved successfully
 */
router.post(
    '/favorites/suppliers',
    authenticateUser,
    authorizeRoles('customer'),
    addFavorite
);

router.get(
    '/favorites/suppliers',
    authenticateUser,
    authorizeRoles('customer'),
    getMyFavorites
);

/**
 * @swagger
 * /api/customers/favorites/suppliers/{supplierId}:
 *   delete:
 *     summary: Remove a supplier from customer favourites
 *     tags: [Favourites]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: supplierId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Supplier removed from favourites
 *       404:
 *         description: Favourite supplier not found
 */
router.delete(
    '/favorites/suppliers/:supplierId',
    authenticateUser,
    authorizeRoles('customer'),
    removeFavorite
);

export default router;
