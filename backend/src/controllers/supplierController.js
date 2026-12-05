
import {
    createSupplierProfile,
    getSupplierProfile,
    updateSupplierProfile
} from '../models/supplierModel.js';

// Create supplier business profile
export const createProfile = async (req, res) => {
    try {
        const { business_name } = req.body;

        if (!business_name || !business_name.trim()) {
            return res.status(400).json({
                message: 'Business name is required.'
            });
        }

        const profile = await createSupplierProfile(req.user.id, req.body);

        return res.status(201).json({
            message: 'Supplier profile created successfully.',
            profile
        });
    } catch (error) {
        if (error.code === '23505') {
            return res.status(409).json({
                message: 'You already have a supplier profile.'
            });
        }

        console.error('Create supplier profile error:', error);
        return res.status(500).json({
            message: 'Server error while creating supplier profile.'
        });
    }
};

// Get supplier business profile
export const getMyProfile = async (req, res) => {
    try {
        const profile = await getSupplierProfile(req.user.id);

        if (!profile) {
            return res.status(404).json({
                message: 'Supplier profile not found.'
            });
        }

        return res.status(200).json({ profile });
    } catch (error) {
        console.error('Get supplier profile error:', error);
        return res.status(500).json({
            message: 'Server error while retrieving supplier profile.'
        });
    }
};

// Update supplier business profile
export const updateMyProfile = async (req, res) => {
    try {
        const { business_name } = req.body;

        if (!business_name || !business_name.trim()) {
            return res.status(400).json({
                message: 'Business name is required.'
            });
        }

        const profile = await updateSupplierProfile(req.user.id, req.body);

        if (!profile) {
            return res.status(404).json({
                message: 'Supplier profile not found.'
            });
        }

        return res.status(200).json({
            message: 'Supplier profile updated successfully.',
            profile
        });
    } catch (error) {
        console.error('Update supplier profile error:', error);
        return res.status(500).json({
            message: 'Server error while updating supplier profile.'
        });
    }
};
