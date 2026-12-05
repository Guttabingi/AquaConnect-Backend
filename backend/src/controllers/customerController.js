
import bcrypt from 'bcryptjs';
import pool from '../config/db.js';
import { getCustomerById, updateCustomerProfile } from '../models/customerModel.js';
import {createAddress, getCustomerAddresses, updateAddress, deleteAddress} from '../models/addressModel.js';

// Add a new customer address
export const addAddress = async (req, res) => {
    try {
        const {
            label,
            address_line,
            city,
            state,
            landmark,
            is_default
        } = req.body;

        if (!address_line || !city) {
            return res.status(400).json({
                message: 'Address line and city are required.'
            });
        }

        const address = await createAddress(req.user.id, {
            label,
            address_line,
            city,
            state,
            landmark,
            is_default
        });

        return res.status(201).json({
            message: 'Address added successfully.',
            address
        });

    } catch (error) {
        console.error('Add customer address error:', error.message);

        return res.status(500).json({
            message: 'An error occurred while adding the address.'
        });
    }
};

// Get the logged-in customer's profile
export const getMyProfile = async (req, res) => {
    try {
        const customer = await getCustomerById(req.user.id);

        if (!customer) {
            return res.status(404).json({
                message: 'Customer profile not found.'
            });
        }

        return res.status(200).json({
            message: 'Customer profile retrieved successfully.',
            customer
        });

    } catch (error) {
        console.error('Get customer profile error:', error.message);

        return res.status(500).json({
            message: 'An error occurred while retrieving your profile.'
        });
    }
};


// Update the logged-in customer's profile
export const editMyProfile = async (req, res) => {
    try {
        const { full_name, email, phone } = req.body;

        if (!full_name || !email || !phone) {
            return res.status(400).json({
                message: 'Full name, email and phone are required.'
            });
        }

        const customer = await updateCustomerProfile(
            req.user.id,
            { full_name, email, phone }
        );

        if (!customer) {
            return res.status(404).json({
                message: 'Customer profile not found.'
            });
        }

        return res.status(200).json({
            message: 'Customer profile updated successfully.',
            customer
        });

    } catch (error) {
        console.error('Update customer profile error:', error.message);

        if (error.code === '23505') {
            return res.status(409).json({
                message: 'Email or phone number is already in use.'
            });
        }

        return res.status(500).json({
            message: 'An error occurred while updating your profile.'
        });
    }
};


// Get all addresses belonging to the logged-in customer
export const getMyAddresses = async (req, res) => {
    try {
        const addresses = await getCustomerAddresses(req.user.id);

        return res.status(200).json({
            message: 'Customer addresses retrieved successfully.',
            addresses
        });

    } catch (error) {
        console.error('Get customer addresses error:', error.message);

        return res.status(500).json({
            message: 'An error occurred while retrieving your addresses.'
        });
    }
};

// Update a customer's existing address
export const editAddress = async (req, res) => {
    try {
        const { addressId } = req.params;

        const {
            label,
            address_line,
            city,
            state,
            landmark,
            is_default
        } = req.body;

        if (!address_line || !city) {
            return res.status(400).json({
                message: 'Address line and city are required.'
            });
        }

        const address = await updateAddress(
            req.user.id,
            addressId,
            {
                label,
                address_line,
                city,
                state,
                landmark,
                is_default
            }
        );

        if (!address) {
            return res.status(404).json({
                message: 'Address not found.'
            });
        }

        return res.status(200).json({
            message: 'Address updated successfully.',
            address
        });

    } catch (error) {
        console.error('Update customer address error:', error.message);

        return res.status(500).json({
            message: 'An error occurred while updating the address.'
        });
    }
};

// Delete a customer's address
export const removeAddress = async (req, res) => {
    try {
        const { addressId } = req.params;

        const address = await deleteAddress(
            req.user.id,
            addressId
        );

        if (!address) {
            return res.status(404).json({
                message: 'Address not found.'
            });
        }

        return res.status(200).json({
            message: 'Address deleted successfully.',
            address
        });

    } catch (error) {
        console.error('Delete customer address error:', error.message);

        return res.status(500).json({
            message: 'An error occurred while deleting the address.'
        });
    }
};


 // Change the logged-in customer's password
export const changeMyPassword = async (req, res) => {
    try {
        const { current_password, new_password } = req.body;

        if (!current_password || !new_password) {
            return res.status(400).json({
                message: 'Current password and new password are required.'
            });
        }

        if (new_password.length < 8) {
            return res.status(400).json({
                message: 'New password must be at least 8 characters long.'
            });
        }

        // Retrieve the customer's current password hash
        const result = await pool.query(
            `SELECT password_hash
             FROM users
             WHERE id = $1
               AND role = 'customer'
               AND is_active = TRUE`,
            [req.user.id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: 'Customer account not found.'
            });
        }

        // Verify the current password
        const isPasswordValid = await bcrypt.compare(
            current_password,
            result.rows[0].password_hash
        );

        if (!isPasswordValid) {
            return res.status(400).json({
                message: 'Current password is incorrect.'
            });
        }

        if (current_password === new_password) {
            return res.status(400).json({
                message: 'New password must be different from the current password.'
            });
        }

        // Hash the new password
        const newPasswordHash = await bcrypt.hash(new_password, 12);

        // Update the password in the database
        await pool.query(
            `UPDATE users
             SET password_hash = $1,
                 updated_at = CURRENT_TIMESTAMP
             WHERE id = $2`,
            [newPasswordHash, req.user.id]
        );

        return res.status(200).json({
            message: 'Password changed successfully. Please log in again.'
        });

    } catch (error) {
        console.error('Change password error:', error.message);

        return res.status(500).json({
            message: 'An error occurred while changing your password.'
        });
    }
};
