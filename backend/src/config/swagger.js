import swaggerJsdoc from 'swagger-jsdoc';

const options = {
    definition: {
        openapi: '3.0.0',
        info: {
            title: 'AquaConnect API',
            version: '1.0.0',
            description: 'API documentation for the AquaConnect water delivery platform.'
        },
        servers: [
            {
                url: 'http://localhost:3000',
                description: 'Local development server'
            },
            {
                url: 'https://aquaconnect-backend-cy49.onrender.com',
                description: 'Production server'
            }
        ],
        components: {
            securitySchemes: {
                bearerAuth: {
                    type: 'http',
                    scheme: 'bearer',
                    bearerFormat: 'JWT'
                }
            }
        }
    },
    apis: ['./src/routes/*.js', './src/app.js']
};

const swaggerSpec = swaggerJsdoc(options);

export default swaggerSpec;
