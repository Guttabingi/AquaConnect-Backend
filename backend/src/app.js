
import express from 'express';
import cors from 'cors';

import marketplaceRoutes from './routes/marketplaceRoutes.js';
import authRoutes from './routes/authRoutes.js';
import customerRoutes from './routes/customerRoutes.js';
import supplierRoutes from './routes/supplierRoutes.js';
import { authenticateUser, authorizeRoles } from './middleware/authMiddleware.js';
import supplierOrderRoutes from './routes/supplierOrderRoutes.js';
import swaggerUi from 'swagger-ui-express';
import swaggerSpec from './config/swagger.js';


const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// API Documentation
app.get('/api-docs.json', (req, res) => {
    res.json(swaggerSpec);
});

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Welcome route
app.get('/', (req, res) => {
    res.json({
        message: 'Welcome to AquaConnect API!'
    });
});

// Admin-only test route
/**
 * @swagger
 * /api/admin/test:
 *   get:
 *     summary: Test admin-only access
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Admin access granted
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Admin role required
 */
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
/**
 * @swagger
 * /api/protected:
 *   get:
 *     summary: Test authenticated access
 *     tags: [Authentication]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Protected resource accessed successfully
 *       401:
 *         description: Authentication required
 */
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

export default app;
