import express from 'express';

import { getWaterTypes, getUnits, getServiceAreas } from '../controllers/referenceDataController.js';

const router = express.Router();

router.get('/water-types', getWaterTypes);
router.get('/units', getUnits);
router.get('/service-areas', getServiceAreas);

export default router;