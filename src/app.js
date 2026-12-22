const path = require('path');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const swaggerUi = require('swagger-ui-express');

const routes = require('./routes');
const swaggerSpec = require('./config/swagger');
const { apiLimiter } = require('./middlewares/rateLimiter');
const { notFoundHandler, errorHandler } = require('./middlewares/errorHandler');

const app = express();

// Security & HTTP logging
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);
app.use(cors());
if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('dev'));
}

// Body parsers
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));

// Static file serving for uploaded images (avatars, covers, screenshots)
app.use('/uploads', express.static(path.resolve(process.cwd(), 'uploads')));

// Root info
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Selamat datang di PlayLog API (Tracker Backlog Game & Review Komunitas)',
    docs: '/api-docs',
    health: '/api/health',
  });
});

// Swagger OpenAPI documentation
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Rate limit & main API routes
app.use('/api', apiLimiter, routes);

// 404 & Global Error Handler
app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
