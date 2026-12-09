import 'dotenv/config';

import app from './app.js';
import pool from './config/db.js';

const PORT = process.env.PORT ?? 3000;

if (!process.env.JWT_SECRET) {
    console.error('JWT_SECRET is missing. Add it to your .env file.');
    process.exit(1);
}

let server;

const startServer = async () => {
    try {
        const result = await pool.query('SELECT NOW()');

        console.log('Database connected successfully!');
        console.log('Database server time:', result.rows[0].now);

        server = app.listen(PORT, () => {
            console.log(`AquaConnect server running on port ${PORT}`);
        });

    } catch (error) {
        console.error('Database connection failed:', error.message);
        await pool.end();
        process.exit(1);
    }
};

const shutdown = () => {
    if (!server) {
        pool.end().then(() => process.exit(0));
        return;
    }

    server.close(async () => {
        await pool.end();
        process.exit(0);
    });
};

process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);

process.on('unhandledRejection', (reason) => {
    console.error('Unhandled rejection:', reason);
});

startServer();