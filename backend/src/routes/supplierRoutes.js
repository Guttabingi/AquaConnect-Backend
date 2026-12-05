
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
router.post('/profile', createProfile);
router.get('/profile', getMyProfile);
router.put('/profile', updateMyProfile);

// Supplier products
router.post('/products', addProduct);
router.get('/products', getMyProducts);
router.put('/products/:productId', editProduct);
router.patch('/products/:productId/availability', changeProductAvailability);

export default router;
