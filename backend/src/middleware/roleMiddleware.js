
// Check whether a user has permission to access a resource
const authorizeRoles = (...allowedRoles) => {
    return (req, res, next) => {

        // Check whether the user is authenticated
        if (!req.user) {
            return res.status(401).json({
                message: 'Authentication required.'
            });
        }

        // Check whether the user's role is allowed
        if (!allowedRoles.includes(req.user.role)) {
            return res.status(403).json({
                message: 'You do not have permission to access this resource.'
            });
        }

        // Allow the request to continue
        next();
    };
};

module.exports = { authorizeRoles };
