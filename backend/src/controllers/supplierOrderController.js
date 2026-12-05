
import {
    getSupplierOrders,
    getSupplierOrderById,
    updateSupplierOrderStatus
} from '../models/supplierOrderModel.js';

// Get all orders received by the supplier
export const getOrders = async (req, res) => {
    try {
        const { status } = req.query;

        const orders = await getSupplierOrders(
            req.user.id,
            status || null
        );

        return res.status(200).json({
            success: true,
            count: orders.length,
            currency: 'NGN',
            orders
        });
    } catch (error) {
        console.error('Get supplier orders error:', error);

        return res.status(500).json({
            success: false,
            message: 'Failed to retrieve supplier orders.'
        });
    }
};

// Get details of one supplier order
export const getOrderDetails = async (req, res) => {
    try {
        const order = await getSupplierOrderById(
            req.user.id,
            req.params.orderId
        );

        if (!order) {
            return res.status(404).json({
                success: false,
                message: 'Order not found.'
            });
        }

        return res.status(200).json({
            success: true,
            currency: 'NGN',
            order
        });
    } catch (error) {
        console.error('Get supplier order details error:', error);

        return res.status(500).json({
            success: false,
            message: 'Failed to retrieve order details.'
        });
    }
};

// Update order status

export const updateOrderStatus = async (req, res) => {
    try {
        const { status } = req.body;
        const { orderId } = req.params;

        const allowedTransitions = {
            pending: ['confirmed', 'cancelled'],
            confirmed: ['processing', 'cancelled'],
            processing: ['out_for_delivery'],
            out_for_delivery: ['delivered'],
            delivered: [],
            cancelled: []
        };

        const currentOrder = await getSupplierOrderById(
            req.user.id,
            orderId
        );

        if (!currentOrder) {
            return res.status(404).json({
                success: false,
                message: 'Order not found.'
            });
        }

        const permittedStatuses = allowedTransitions[currentOrder.status] || [];

        if (!permittedStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: `Cannot change order from ${currentOrder.status} to ${status}.`
            });
        }

        const updatedOrder = await updateSupplierOrderStatus(
            req.user.id,
            orderId,
            status
        );

        return res.status(200).json({
            success: true,
            message: 'Order status updated successfully.',
            order: updatedOrder
        });
    } catch (error) {
        console.error('Update supplier order status error:', error);

        return res.status(500).json({
            success: false,
            message: 'Failed to update order status.'
        });
    }
};
