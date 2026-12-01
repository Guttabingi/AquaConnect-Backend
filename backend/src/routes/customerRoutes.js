
const express = require('express');

const { getMyProfile } = require('../controllers/customerController');
const { authenticateUser } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

const router = express.Router();

// Get the logged-in customer's profile
router.get(
    '/me',
    authenticateUser,
    authorizeRoles('customer'),
    getMyProfile
);

module.exports = router;
