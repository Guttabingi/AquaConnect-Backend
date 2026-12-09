import {
    addFavoriteSupplier,
    getFavoriteSuppliers,
    removeFavoriteSupplier
} from '../models/favoriteModel.js';

// Add a supplier to favourites
export const addFavorite = async (req, res) => {
    try {
        const favorite = await addFavoriteSupplier(
            req.user.id,
            req.body.supplier_id
        );

        return res.status(201).json({
            success: true,
            message: 'Supplier added to favourites.',
            favorite
        });

    } catch (error) {
        if (error.code === 'SUPPLIER_NOT_FOUND') {
            return res.status(404).json({
                success: false,
                message: error.message
            });
        }

        if (error.code === 'FAVORITE_ALREADY_EXISTS') {
            return res.status(409).json({
                success: false,
                message: 'Supplier is already in your favourites.'
            });
        }

        console.error('Add favorite error:', error);

        return res.status(500).json({
            success: false,
            message: 'Failed to add supplier to favourites.'
        });
    }
};

// Get the logged-in customer's favourites
export const getMyFavorites = async (req, res) => {
    try {
        const favorites = await getFavoriteSuppliers(req.user.id);

        return res.status(200).json({
            success: true,
            count: favorites.length,
            favorites
        });

    } catch (error) {
        console.error('Get favorites error:', error);

        return res.status(500).json({
            success: false,
            message: 'Failed to retrieve favourites.'
        });
    }
};

// Remove a supplier from favourites
export const removeFavorite = async (req, res) => {
    try {
        const favorite = await removeFavoriteSupplier(
            req.user.id,
            req.params.supplierId
        );

        if (!favorite) {
            return res.status(404).json({
                success: false,
                message: 'Favourite supplier not found.'
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Supplier removed from favourites.'
        });

    } catch (error) {
        console.error('Remove favorite error:', error);

        return res.status(500).json({
            success: false,
            message: 'Failed to remove supplier from favourites.'
        });
    }
};
