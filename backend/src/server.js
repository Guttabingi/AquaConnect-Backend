import 'dotenv/config';

import app from './app.js';
import pool from './config/db.js';

const PORT = process.env.PORT ?? 3000;

if (!process.env.JWT_SECRET) {
    console.error('JWT_SECRET is missing. Add it to your .env file.');
    process.exit(1);
}

pool.query('SELECT NOW()')
    .then((result) => {
        console.log('Database connected successfully!');
        console.log('Database server time:', result.rows[0].now);
    })
    .catch((error) => {
        console.error('Database connection failed:', error.message);
    });

const server = app.listen(PORT, () => {
    console.log('AquaConnect server running on port ' + PORT);
});

// Close the server and the database connections cleanly (Render sends SIGTERM)
const shutdown = () => {
    server.close(() => {
        pool.end().then(() => process.exit(0));
    });
};

process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);

process.on('unhandledRejection', (reason) => {
    console.error('Unhandled rejection:', reason);
});