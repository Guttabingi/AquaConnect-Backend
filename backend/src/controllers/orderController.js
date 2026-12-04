
import {
    createCustomerOrder,
    getCustomerOrders,
    getCustomerOrderById,
    cancelCustomerOrder
} from '../models/orderModel.js';

// Place a new customer order
export const placeOrder = async (req, res) => {
    try {
        const { address_id, items } = req.body;

        if (!address_id || !Array.isArray(items) || items.length === 0) {
            return res.status(400).json({
                message: 'A delivery address and at least one order item are required.'
            });
        }

        const order = await createCustomerOrder(
            req.user.id,
            address_id,
            items
        );

        return res.status(201).json({
            message: 'Order placed successfully.',
            order
        });

    } catch (error) {
        console.error('Place order error:', error.message);

        const statusCodes = {
            ADDRESS_NOT_FOUND: 404,
            PRODUCT_NOT_FOUND: 404,
            DUPLICATE_PRODUCTS: 400,
            MIXED_SUPPLIERS: 400,
            SUPPLIER_UNAVAILABLE: 400,
            PRODUCT_UNAVAILABLE: 400,
            INVALID_QUANTITY: 400
        };

        return res.status(statusCodes[error.code] || 500).json({
            message: statusCodes[error.code]
                ? error.message
                : 'An error occurred while placing your order.'
        });
    }
};

// Get all orders belonging to the logged-in customer
export const getMyOrders = async (req, res) => {
    try {
        const orders = await getCustomerOrders(req.user.id);

        return res.status(200).json({
            message: 'Orders retrieved successfully.',
            orders
        });

    } catch (error) {
        console.error('Get customer orders error:', error.message);

        return res.status(500).json({
            message: 'An error occurred while retrieving your orders.'
        });
    }
};

// Get details of one customer order
export const getMyOrderDetails = async (req, res) => {
    try {
        const { orderId } = req.params;

        const order = await getCustomerOrderById(
            req.user.id,
            orderId
        );

        if (!order) {
            return res.status(404).json({
                message: 'Order not found.'
            });
        }

        return res.status(200).json({
            message: 'Order details retrieved successfully.',
            order
        });

    } catch (error) {
        console.error('Get order details error:', error.message);

        return res.status(500).json({
            message: 'An error occurred while retrieving order details.'
        });
    }
};

// Cancel a pending customer order
export const cancelMyOrder = async (req, res) => {
    try {
        const { orderId } = req.params;

        const order = await cancelCustomerOrder(
            req.user.id,
            orderId
        );

        if (!order) {
            return res.status(404).json({
                message: 'Order not found or it can no longer be cancelled.'
            });
        }

        return res.status(200).json({
            message: 'Order cancelled successfully.',
            order
        });

    } catch (error) {
        console.error('Cancel order error:', error.message);

        return res.status(500).json({
            message: 'An error occurred while cancelling your order.'
        });
    }
};
