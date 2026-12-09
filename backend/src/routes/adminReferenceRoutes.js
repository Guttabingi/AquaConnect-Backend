import express from 'express';

import {
    adminListWaterTypes, adminCreateWaterType, adminUpdateWaterType, adminDeactivateWaterType,
    adminListUnits, adminCreateUnit, adminUpdateUnit,
    adminListAreas, adminCreateArea, adminUpdateArea, adminDeactivateArea
} from '../controllers/referenceDataController.js';

import { authenticateUser, authorizeRoles } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(authenticateUser, authorizeRoles('admin'));

router.get('/water-types', adminListWaterTypes);
router.post('/water-types', adminCreateWaterType);
router.put('/water-types/:id', adminUpdateWaterType);
router.delete('/water-types/:id', adminDeactivateWaterType);

router.get('/units', adminListUnits);
router.post('/units', adminCreateUnit);
router.put('/units/:id', adminUpdateUnit);

router.get('/service-areas', adminListAreas);
router.post('/service-areas', adminCreateArea);
router.put('/service-areas/:id', adminUpdateArea);
router.delete('/service-areas/:id', adminDeactivateArea);

export default router;