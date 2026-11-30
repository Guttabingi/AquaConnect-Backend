
const jwt = require('jsonwebtoken');

// Verify the JWT token
const authenticateUser = (req, res, next) => {
    try {
        // Get the Authorization header
        const authHeader = req.headers.authorization;

        // Check whether the token was provided
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({
                message: 'Authentication token is required.'
            });
        }

        // Extract the token
        const token = authHeader.split(' ')[1];

        // Verify the token
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        // Attach user information to the request
        req.user = decoded;

        // Continue to the next middleware or route
        next();

    } catch (error) {
        console.error('Authentication error:', error.message);

        return res.status(401).json({
            message: 'Invalid or expired authentication token.'
        });
    }
};
// Check whether the logged-in user has an allowed role
const authorizeRoles = (...allowedRoles) => {
    return (req, res, next) => {

        // Check whether the user is authenticated
        if (!req.user) {
            return res.status(401).json({
                message: 'Authentication required.'
            });
        }

        // Check whether the user's role is permitted
        if (!allowedRoles.includes(req.user.role)) {
            return res.status(403).json({
                message: 'You do not have permission to access this resource.'
            });
        }

        next();
    };
};

module.exports = { authenticateUser, authorizeRoles };
