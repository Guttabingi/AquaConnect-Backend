

const { getCustomerById } = require('../models/customerModel');

// Get the logged-in customer's profile
const getMyProfile = async (req, res) => {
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

module.exports = {
    getMyProfile
};
