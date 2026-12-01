
const express = require('express');
const cors = require('cors');

const authRoutes = require('./routes/authRoutes');
const customerRoutes = require('./routes/customerRoutes');
const { authenticateUser, authorizeRoles } = require('./middleware/authMiddleware');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Welcome route
app.get('/', (req, res) => {
    res.json({
        message: 'Welcome to AquaConnect API!'
    });
});
// Admin-only test route
app.get(
    '/api/admin/test',
    authenticateUser,
    authorizeRoles('admin'),
    (req, res) => {
        res.json({
            message: 'Welcome, admin! You have accessed an admin-only route.',
            user: req.user
        });
    }
);
// Protected test route
app.get('/api/protected', authenticateUser, (req, res) => {
    res.json({
        message: 'You have accessed a protected route!',
        user: req.user
    });
});

// Authentication routes
app.use('/api/auth', authRoutes);
app.use('/api/customers', customerRoutes);


module.exports = app;