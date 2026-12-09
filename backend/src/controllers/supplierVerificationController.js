import { authenticateUser } from '../middleware/authMiddleware.js';
import { handleUpload } from '../middleware/uploadMiddleware.js';
import fs from 'fs';
import {
    findSupplierByUserId,
    getLatestVerification,
    createVerification
} from '../models/supplierVerificationModel.js';

// Trim text; empty or missing becomes null
const clean = (value) => {
    const text = typeof value === 'string' ? value.trim() : '';
    return text === '' ? null : text;
};

// Delete an uploaded image when the request is rejected
const removeUpload = (file) => {
    if (file) fs.unlink(file.path, () => {});
};

// Supplier submits verification details
export const submitVerification = async (req, res) => {
    try {
        const body = req.body ?? {};
        const waterSource = clean(body.water_source);

        if (!waterSource) {
            removeUpload(req.file);
            return res.status(400).json({
                success: false,
                message: 'water_source is required.'
            });
        }

        const supplier = await findSupplierByUserId(req.user.id);

        if (!supplier) {
            removeUpload(req.file);
            return res.status(404).json({
                success: false,
                message: 'Create your supplier profile first.'
            });
        }

        if (supplier.verification_status === 'verified') {
            removeUpload(req.file);
            return res.status(409).json({
                success: false,
                message: 'Your supplier account is already verified.'
            });
        }

        if (supplier.verification_status === 'suspended') {
            removeUpload(req.file);
            return res.status(403).json({
                success: false,
                message: 'Your supplier account is suspended. Contact support.'
            });
        }

        const latest = await getLatestVerification(supplier.id);

        if (latest && latest.status === 'pending') {
            removeUpload(req.file);
            return res.status(409).json({
                success: false,
                message: 'A verification is already under review.'
            });
        }

        const verification = await createVerification(supplier.id, {
            business_registration_no: clean(body.business_registration_no),
            nafdac_registration_no: clean(body.nafdac_registration_no),
            water_source: waterSource,
            water_source_details: clean(body.water_source_details),
            vehicle_details: clean(body.vehicle_details),
            evidence_path: req.file ? req.file.path : null
        });

        return res.status(201).json({
            success: true,
            message: 'Verification submitted for review.',
            verification
        });
    } catch (error) {
        removeUpload(req.file);

        // Two requests at the same time: only one pending submission is allowed
        if (error.code === '23505') {
            return res.status(409).json({
                success: false,
                message: 'A verification is already under review.'
            });
        }

        console.error('Submit verification error:', error);

        return res.status(500).json({
            success: false,
            message: 'Failed to submit verification.'
        });
    }
};

// Supplier views their verification status
export const getMyVerification = async (req, res) => {
    try {
        const supplier = await findSupplierByUserId(req.user.id);

        if (!supplier) {
            return res.status(404).json({
                success: false,
                message: 'Supplier profile not found.'
            });
        }

        const latest = await getLatestVerification(supplier.id);

        return res.status(200).json({
            success: true,
            supplier_status: supplier.verification_status,
            latest_submission: latest ?? null
        });
    } catch (error) {
        console.error('Get verification error:', error);

        return res.status(500).json({
            success: false,
            message: 'Failed to retrieve verification status.'
        });
    }
};