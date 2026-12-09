import {
    createOrderReview,
    getCustomerOrderReview
} from '../models/orderReviewModel.js';

// Submit a delivery rating and review
export const submitOrderReview = async (req, res) => {
    try {
        const { rating, comment } = req.body;
        const { orderId } = req.params;

        if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
            return res.status(400).json({
                success: false,
                message: 'Rating must be a whole number between 1 and 5.'
            });
        }

        if (comment !== undefined && typeof comment !== 'string') {
            return res.status(400).json({
                success: false,
                message: 'Comment must be text.'
            });
        }

        const review = await createOrderReview(
            req.user.id,
            orderId,
            rating,
            comment
        );

        return res.status(201).json({
            success: true,
            message: 'Thank you for reviewing your order.',
            review
        });

    } catch (error) {
        if (error.code === 'ORDER_NOT_FOUND') {
            return res.status(404).json({
                success: false,
                message: error.message
            });
        }

        if (error.code === 'ORDER_NOT_DELIVERED') {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }

        if (error.code === 'REVIEW_ALREADY_EXISTS') {
            return res.status(409).json({
                success: false,
                message: 'You have already reviewed this order.'
            });
        }

        console.error('Submit order review error:', error);

        return res.status(500).json({
            success: false,
            message: 'Failed to submit order review.'
        });
    }
};

// Get a review belonging to the logged-in customer
export const getMyOrderReview = async (req, res) => {
    try {
        const review = await getCustomerOrderReview(
            req.user.id,
            req.params.orderId
        );

        return res.status(200).json({
            success: true,
            review: review || null
        });

    } catch (error) {
        console.error('Get order review error:', error);

        return res.status(500).json({
            success: false,
            message: 'Failed to retrieve order review.'
        });
    }
};
