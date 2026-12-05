
import {
    createSupplierProduct,
    getSupplierProducts,
    updateSupplierProduct,
    updateProductAvailability
} from '../models/supplierProductModel.js';

const validateProduct = (product) => {
    const { product_name, water_type, unit, price } = product;

    return (
        typeof product_name === 'string' &&
        product_name.trim() &&
        typeof water_type === 'string' &&
        water_type.trim() &&
        typeof unit === 'string' &&
        unit.trim() &&
        Number.isFinite(Number(price)) &&
        Number(price) > 0
    );
};

// Add product
export const addProduct = async (req, res) => {
    try {
        if (!validateProduct(req.body)) {
            return res.status(400).json({
                message: 'Provide a product name, water type, unit and a valid positive price.'
            });
        }

        const product = await createSupplierProduct(req.user.id, req.body);

        if (!product) {
            return res.status(404).json({
                message: 'Create your supplier profile before adding products.'
            });
        }

        return res.status(201).json({
            message: 'Product added successfully.',
            product,
            currency: 'NGN'
        });
    } catch (error) {
        console.error('Add product error:', error);
        return res.status(500).json({
            message: 'Server error while adding product.'
        });
    }
};

// View own products
export const getMyProducts = async (req, res) => {
    try {
        const products = await getSupplierProducts(req.user.id);

        return res.status(200).json({
            count: products.length,
            currency: 'NGN',
            products
        });
    } catch (error) {
        console.error('Get products error:', error);
        return res.status(500).json({
            message: 'Server error while retrieving products.'
        });
    }
};

// Edit product
export const editProduct = async (req, res) => {
    try {
        if (!validateProduct(req.body)) {
            return res.status(400).json({
                message: 'Provide a product name, water type, unit and a valid positive price.'
            });
        }

        const product = await updateSupplierProduct(
            req.user.id,
            req.params.productId,
            req.body
        );

        if (!product) {
            return res.status(404).json({
                message: 'Product not found or does not belong to your business.'
            });
        }

        return res.status(200).json({
            message: 'Product updated successfully.',
            product
        });
    } catch (error) {
        console.error('Update product error:', error);
        return res.status(500).json({
            message: 'Server error while updating product.'
        });
    }
};

// Enable or disable product
export const changeProductAvailability = async (req, res) => {
    try {
        const { is_available } = req.body;

        if (typeof is_available !== 'boolean') {
            return res.status(400).json({
                message: 'is_available must be true or false.'
            });
        }

        const product = await updateProductAvailability(
            req.user.id,
            req.params.productId,
            is_available
        );

        if (!product) {
            return res.status(404).json({
                message: 'Product not found or does not belong to your business.'
            });
        }

        return res.status(200).json({
            message: 'Product availability updated successfully.',
            product
        });
    } catch (error) {
        console.error('Change availability error:', error);
        return res.status(500).json({
            message: 'Server error while updating product availability.'
        });
    }
};
