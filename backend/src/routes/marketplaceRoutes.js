
import express from 'express';

import {
    browseProducts,
    getProductDetails
} from '../controllers/marketplaceController.js';

const router = express.Router();

// Public marketplace endpoints
/**
 * @swagger
 * /api/marketplace/products:
 *   get:
 *     summary: Browse available water products
 *     tags: [Marketplace]
 *     parameters:
 *       - in: query
 *         name: water_type
 *         schema:
 *           type: string
 *         description: Filter products by water type
 *       - in: query
 *         name: unit
 *         schema:
 *           type: string
 *         description: Filter products by unit
 *     responses:
 *       200:
 *         description: Products retrieved successfully
 *       500:
 *         description: Server error
 */
router.get('/products', browseProducts);

/**
 * @swagger
 * /api/marketplace/products/{productId}:
 *   get:
 *     summary: Get details of a specific water product
 *     tags: [Marketplace]
 *     parameters:
 *       - in: path
 *         name: productId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: ID of the product
 *     responses:
 *       200:
 *         description: Product details retrieved successfully
 *       404:
 *         description: Product not found
 *       500:
 *         description: Server error
 */
router.get('/products/:productId', getProductDetails);

export default router;
