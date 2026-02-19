const swaggerJSDoc = require('swagger-jsdoc');

const swaggerSpec = swaggerJSDoc({
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'AthleteWears API',
      version: '1.0.0',
      description: 'AthleteWears E-commerce Backend API'
    },
    servers: [
      {
        url: 'http://localhost:5000/api/v1'
      }
    ]
  },
  apis: ['./src/routes/**/*.js'] // VERY IMPORTANT
});

module.exports = swaggerSpec;
