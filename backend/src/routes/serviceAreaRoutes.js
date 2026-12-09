import express from 'express';

import {
    addServiceArea,
    getMyServiceAreas,
    deleteServiceArea
} from '../controllers/serviceAreaController.js';

import { authenticateUser, authorizeRoles } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(authenticateUser, authorizeRoles('supplier'));

router.post('/', addServiceArea);
router.get('/', getMyServiceAreas);
router.delete('/:areaId', deleteServiceArea);

export default router;