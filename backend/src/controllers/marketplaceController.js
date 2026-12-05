
import {
    getMarketplaceProducts,
    getMarketplaceProductById
} from '../models/marketplaceModel.js';

// Browse and filter marketplace products
export const browseProducts = async (req, res) => {
    try {
        const { water_type, unit } = req.query;

        const products = await getMarketplaceProducts({
            water_type,
            unit
        });

        return res.status(200).json({
            message: 'Marketplace products retrieved successfully.',
            count: products.length,
            currency: 'NGN',
            products
        });
    } catch (error) {
        console.error('Browse marketplace error:', error);

        return res.status(500).json({
            message: 'Server error while retrieving marketplace products.'
        });
    }
};

// View details of a marketplace product
export const getProductDetails = async (req, res) => {
    try {
        const product = await getMarketplaceProductById(
            req.params.productId
        );

        if (!product) {
            return res.status(404).json({
                message: 'Product not found or currently unavailable.'
            });
        }

        return res.status(200).json({
            message: 'Product details retrieved successfully.',
            currency: 'NGN',
            product
        });
    } catch (error) {
        console.error('Get marketplace product error:', error);

        return res.status(500).json({
            message: 'Server error while retrieving product details.'
        });
    }
};
