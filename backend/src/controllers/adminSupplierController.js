import fs from 'fs';
import path from 'path';

import {
    getSuppliers,
    getPendingSuppliers,
    getSupplierVerificationDetails,
    getEvidencePath,
    reviewVerification
} from '../models/adminSupplierModel.js';

const STATUSES = ['pending', 'approved', 'rejected', 'suspended'];
const isId = (value) => /^\d+$/.test(value);

const badId = (res) =>
    res.status(400).json({ success: false, message: 'Invalid supplier ID.' });

const serverError = (res, label, error, message) => {
    console.error(label, error);
    return res.status(500).json({ success: false, message });
};

// List all suppliers (optional ?status=pending|approved|rejected|suspended)
export const listSuppliers = async (req, res) => {
    try {
        const { status } = req.query;

        if (status && !STATUSES.includes(status)) {
            return res.status(400).json({
                success: false,
                message: `status must be one of: ${STATUSES.join(', ')}.`
            });
        }

        const suppliers = await getSuppliers(status || null);

        return res.status(200).json({
            success: true,
            count: suppliers.length,
            suppliers
        });
    } catch (error) {
        return serverError(res, 'List suppliers error:', error, 'Failed to retrieve suppliers.');
    }
};

// Suppliers waiting for review, oldest first
export const listPendingSuppliers = async (req, res) => {
    try {
        const suppliers = await getPendingSuppliers();

        return res.status(200).json({
            success: true,
            count: suppliers.length,
            suppliers
        });
    } catch (error) {
        return serverError(res, 'List pending suppliers error:', error, 'Failed to retrieve pending suppliers.');
    }
};

// Full review details for one supplier
export const getVerificationDetails = async (req, res) => {
    try {
        if (!isId(req.params.id)) return badId(res);

        const supplier = await getSupplierVerificationDetails(req.params.id);

        if (!supplier) {
            return res.status(404).json({
                success: false,
                message: 'Supplier not found.'
            });
        }

        return res.status(200).json({ success: true, supplier });
    } catch (error) {
        return serverError(res, 'Get verification details error:', error, 'Failed to retrieve verification details.');
    }
};

// Admin views the evidence image (private: admins only)
export const getEvidence = async (req, res) => {
    try {
        if (!isId(req.params.id)) return badId(res);

        const evidencePath = await getEvidencePath(req.params.id);

        if (!evidencePath) {
            return res.status(404).json({
                success: false,
                message: 'No evidence uploaded for this supplier.'
            });
        }

        const filePath = path.resolve(evidencePath);

        if (!fs.existsSync(filePath)) {
            return res.status(404).json({
                success: false,
                message: 'Evidence file not found on the server.'
            });
        }

        return res.sendFile(filePath);
    } catch (error) {
        return serverError(res, 'Get evidence error:', error, 'Failed to retrieve evidence.');
    }
};

// Approve or reject the pending verification
export const verifySupplier = async (req, res) => {
    try {
        if (!isId(req.params.id)) return badId(res);

        const { status } = req.body || {};
        const notes = req.body?.notes?.trim() || null;

        if (!['approved', 'rejected'].includes(status)) {
            return res.status(400).json({
                success: false,
                message: 'status must be approved or rejected.'
            });
        }

        if (status === 'rejected' && !notes) {
            return res.status(400).json({
                success: false,
                message: 'notes are required when rejecting a supplier.'
            });
        }

        const supplier = await reviewVerification(req.params.id, req.user.id, status, notes);
        if (!supplier) {
            return res.status(404).json({
                success: false,
                message: 'No pending verification for this supplier.'
            });
        }

        return res.status(200).json({
            success: true,
            message: `Supplier ${status}.`,
            supplier
        });
    } catch (error) {
        return serverError(res, 'Verify supplier error:', error, 'Failed to review supplier.');
    }
};