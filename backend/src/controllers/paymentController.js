import {
    createOrderPayment,
    getCustomerOrderPayment
} from '../models/paymentModel.js';

// Select a payment method for an order
export const selectPaymentMethod = async (req, res) => {
    try {
        const { payment_method } = req.body;

        const allowedMethods = [
            'cash_on_delivery',
            'mobile_money',
            'card'
        ];

        if (!allowedMethods.includes(payment_method)) {
            return res.status(400).json({
                success: false,
                message: 'Choose cash_on_delivery, mobile_money, or card.'
            });
        }

        const payment = await createOrderPayment(
            req.user.id,
            req.params.orderId,
            payment_method
        );

        return res.status(201).json({
            success: true,
            message: 'Payment method saved. Payment is awaiting confirmation.',
            payment
        });

    } catch (error) {
        if (error.code === 'ORDER_NOT_FOUND') {
            return res.status(404).json({
                success: false,
                message: error.message
            });
        }

        if (error.code === 'ORDER_CANCELLED') {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }

        if (error.code === 'PAYMENT_ALREADY_PROCESSED') {
            return res.status(409).json({
                success: false,
                message: error.message
            });
        }

        console.error('Select payment method error:', error);

        return res.status(500).json({
            success: false,
            message: 'Failed to save payment method.'
        });
    }
};

// Get payment details for a customer's order
export const getMyOrderPayment = async (req, res) => {
    try {
        const payment = await getCustomerOrderPayment(
            req.user.id,
            req.params.orderId
        );

        return res.status(200).json({
            success: true,
            payment: payment || null
        });

    } catch (error) {
        console.error('Get order payment error:', error);

        return res.status(500).json({
            success: false,
            message: 'Failed to retrieve payment details.'
        });
    }
};
