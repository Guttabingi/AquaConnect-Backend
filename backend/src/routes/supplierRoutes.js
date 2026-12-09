
import express from 'express';

import {
    createProfile,
    getMyProfile,
    updateMyProfile
} from '../controllers/supplierController.js';

import {
    addProduct,
    getMyProducts,
    editProduct,
    changeProductAvailability
} from '../controllers/supplierProductController.js';

import { authenticateUser } from '../middleware/authMiddleware.js';
import { authorizeRoles } from '../middleware/roleMiddleware.js';

const router = express.Router();

// All supplier routes require supplier authentication
router.use(authenticateUser, authorizeRoles('supplier'));

// Supplier profile

/**
 * @swagger
 * /api/suppliers/profile:
 *   post:
 *     summary: Create supplier business profile
 *     tags: [Supplier Profile]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - business_name
 *             properties:
 *               business_name:
 *                 type: string
 *               business_description:
 *                 type: string
 *               business_phone:
 *                 type: string
 *               business_email:
 *                 type: string
 *                 format: email
 *     responses:
 *       201:
 *         description: Supplier profile created successfully
 *       400:
 *         description: Business name is required
 *       409:
 *         description: Supplier profile already exists
 *       500:
 *         description: Server error
 */
router.post('/profile', createProfile);

/**
 * @swagger
 * /api/suppliers/profile:
 *   get:
 *     summary: Get the logged-in supplier's profile
 *     tags: [Supplier Profile]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Supplier profile retrieved successfully
 *       401:
 *         description: Unauthorized
 */
router.get('/profile', getMyProfile);

/**
 * @swagger
 * /api/suppliers/profile:
 *   put:
 *     summary: Update supplier business profile
 *     tags: [Supplier Profile]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - business_name
 *             properties:
 *               business_name:
 *                 type: string
 *               business_description:
 *                 type: string
 *               business_phone:
 *                 type: string
 *               business_email:
 *                 type: string
 *                 format: email
 *     responses:
 *       200:
 *         description: Supplier profile updated successfully
 *       400:
 *         description: Business name is required
 *       404:
 *         description: Supplier profile not found
 *       500:
 *         description: Server error
 */
router.put('/profile', updateMyProfile);

// Supplier products

/**
 * @swagger
 * /api/suppliers/products:
 *   post:
 *     summary: Add a supplier product
 *     tags: [Supplier Products]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - product_name
 *               - water_type
 *               - unit
 *               - price
 *             properties:
 *               product_name:
 *                 type: string
 *               water_type:
 *                 type: string
 *               unit:
 *                 type: string
 *               price:
 *                 type: number
 *                 exclusiveMinimum: 0
 *               description:
 *                 type: string
 *     responses:
 *       201:
 *         description: Product added successfully
 *       400:
 *         description: Invalid product details
 *       404:
 *         description: Supplier profile not found
 *       500:
 *         description: Server error
 */
router.post('/products', addProduct);

/**
 * @swagger
 * /api/suppliers/products:
 *   get:
 *     summary: Get the supplier's products
 *     tags: [Supplier Products]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Supplier products retrieved successfully
 *       401:
 *         description: Unauthorized
 */
router.get('/products', getMyProducts);

/**
 * @swagger
 * /api/suppliers/products/{productId}:
 *   put:
 *     summary: Update a supplier product
 *     tags: [Supplier Products]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: productId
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
 *               - product_name
 *               - water_type
 *               - unit
 *               - price
 *             properties:
 *               product_name:
 *                 type: string
 *               water_type:
 *                 type: string
 *               unit:
 *                 type: string
 *               price:
 *                 type: number
 *                 exclusiveMinimum: 0
 *               description:
 *                 type: string
 *     responses:
 *       200:
 *         description: Product updated successfully
 *       400:
 *         description: Invalid product details
 *       404:
 *         description: Product not found or does not belong to supplier
 *       500:
 *         description: Server error
 */
router.put('/products/:productId', editProduct);

/**
 * @swagger
 * /api/suppliers/products/{productId}/availability:
 *   patch:
 *     summary: Enable or disable product availability
 *     tags: [Supplier Products]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: productId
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
 *               - is_available
 *             properties:
 *               is_available:
 *                 type: boolean
 *     responses:
 *       200:
 *         description: Product availability updated successfully
 *       400:
 *         description: is_available must be true or false
 *       404:
 *         description: Product not found or does not belong to supplier
 *       500:
 *         description: Server error
 */
router.patch('/products/:productId/availability', changeProductAvailability);

export default router;
