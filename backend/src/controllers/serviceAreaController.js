import { findSupplierByUserId } from '../models/supplierVerificationModel.js';
import {
    findActiveArea,
    saveSupplierArea,
    listSupplierAreas,
    removeSupplierArea
} from '../models/serviceAreaModel.js';

const isIntId = (value) => /^\d+$/.test(String(value));

const serverError = (res, label, error) => {
    console.error(label, error);
    return res.status(500).json({ success: false, message: 'Something went wrong.' });
};

const noProfile = (res) =>
    res.status(404).json({ success: false, message: 'Create your supplier profile first.' });

// Supplier adds an area they deliver to, with a delivery fee in NGN
export const addServiceArea = async (req, res) => {
    try {
        const supplier = await findSupplierByUserId(req.user.id);
        if (!supplier) return noProfile(res);

        const body = req.body ?? {};
        const fee = body.delivery_fee === undefined ? 0 : Number(body.delivery_fee);
        const errors = [];

        if (!isIntId(body.service_area_id)) errors.push('service_area_id must be a valid id.');
        if (!(fee >= 0 && fee <= 1000000)) errors.push('delivery_fee must be 0 or more.');
        if (errors.length > 0) {
            return res.status(400).json({ success: false, message: 'Validation failed.', errors });
        }

        const area = await findActiveArea(body.service_area_id);
        if (!area) {
            return res.status(400).json({ success: false, message: 'Service area not found or inactive.' });
        }

        const saved = await saveSupplierArea(supplier.id, body.service_area_id, fee);

        return res.status(201).json({ success: true, message: 'Service area saved.', service_area: saved });
    } catch (error) {
        return serverError(res, 'Add service area error:', error);
    }
};

export const getMyServiceAreas = async (req, res) => {
    try {
        const supplier = await findSupplierByUserId(req.user.id);
        if (!supplier) return noProfile(res);

        const areas = await listSupplierAreas(supplier.id);

        return res.status(200).json({ success: true, count: areas.length, service_areas: areas });
    } catch (error) {
        return serverError(res, 'Get service areas error:', error);
    }
};

export const deleteServiceArea = async (req, res) => {
    try {
        if (!isIntId(req.params.areaId)) {
            return res.status(400).json({ success: false, message: 'Invalid service area id.' });
        }

        const supplier = await findSupplierByUserId(req.user.id);
        if (!supplier) return noProfile(res);

        const removed = await removeSupplierArea(supplier.id, req.params.areaId);
        if (!removed) {
            return res.status(404).json({ success: false, message: 'You do not deliver to this area.' });
        }

        return res.status(200).json({ success: true, message: 'Service area removed.' });
    } catch (error) {
        return serverError(res, 'Delete service area error:', error);
    }
};