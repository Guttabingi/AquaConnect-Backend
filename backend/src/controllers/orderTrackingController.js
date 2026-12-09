import { getCustomerOrderTracking } from '../models/orderTrackingModel.js';

// Get delivery tracking information for the logged-in customer
export const getMyOrderTracking = async (req, res) => {
    try {
        const tracking = await getCustomerOrderTracking(
            req.user.id,
            req.params.orderId
        );

        if (!tracking) {
            return res.status(404).json({
                success: false,
                message: 'Order not found.'
            });
        }

        return res.status(200).json({
            success: true,
            tracking
        });

    } catch (error) {
        console.error('Get order tracking error:', error);

        return res.status(500).json({
            success: false,
            message: 'Failed to retrieve order tracking information.'
        });
    }
};
