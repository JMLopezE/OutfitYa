
const swaggerJsdoc = require('swagger-jsdoc');

const opcionesSwagger = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'API de OutfitYa',
      version: '1.0.0',
      description:
        'Documentación de los servicios API de la tienda de ropa OutfitYa.'
    },
    servers: [
      {
        url: 'http://localhost:3000',
        description: 'Servidor local de OutfitYa'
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
  apis: ['./routes/*.js']
};

const swaggerSpec = swaggerJsdoc(opcionesSwagger);

module.exports = swaggerSpec;
