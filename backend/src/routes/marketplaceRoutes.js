
import express from 'express';

import {
    browseProducts,
    getProductDetails
} from '../controllers/marketplaceController.js';

const router = express.Router();

// Public marketplace endpoints
router.get('/products', browseProducts);
router.get('/products/:productId', getProductDetails);

export default router;
