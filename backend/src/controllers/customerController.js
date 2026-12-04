
import { getCustomerById } from '../models/customerModel.js';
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