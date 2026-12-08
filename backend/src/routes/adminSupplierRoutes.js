import express from 'express';

import {
    listSuppliers,
    listPendingSuppliers,
    getVerificationDetails,
    getEvidence,
    verifySupplier
} from '../controllers/adminSupplierController.js';

import { authenticateUser } from '../middleware/authMiddleware.js';
import { authorizeRoles } from '../middleware/roleMiddleware.js';

const router = express.Router();

router.use(authenticateUser, authorizeRoles('admin'));

router.get('/', listSuppliers);
router.get('/pending', listPendingSuppliers); // keep above '/:id/...'
router.get('/:id/verification', getVerificationDetails);
router.get('/:id/evidence', getEvidence);
router.patch('/:id/verify', verifySupplier);

export default router;