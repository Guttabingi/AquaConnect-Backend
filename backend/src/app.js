
import express from 'express';
import cors from 'cors';

import marketplaceRoutes from './routes/marketplaceRoutes.js';
import authRoutes from './routes/authRoutes.js';
import customerRoutes from './routes/customerRoutes.js';
import supplierRoutes from './routes/supplierRoutes.js';
import { authenticateUser, authorizeRoles } from './middleware/authMiddleware.js';
import supplierOrderRoutes from './routes/supplierOrderRoutes.js';
import supplierVerificationRoutes from './routes/supplierVerificationRoutes.js';
import adminSupplierRoutes from './routes/adminSupplierRoutes.js';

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
app.use('/api/suppliers', supplierRoutes);
app.use('/api/marketplace', marketplaceRoutes);
app.use('/api/suppliers/orders', supplierOrderRoutes);
app.use('/api/suppliers/verification', supplierVerificationRoutes);
app.use('/api/admin/suppliers', adminSupplierRoutes);

export default app;
