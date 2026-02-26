const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const cookieParser = require('cookie-parser');
const compression = require('compression');
const hpp = require('hpp');
const path = require('path');

// Import middlewares
const { errorHandler, notFound } = require('./middlewares/errorMiddleware');
const { apiLimiter } = require('./middlewares/rateLimitMiddleware');
const logger = require('./utils/logger');

// Import routes
const routes = require('./routes');

// Create Express app
const app = express();

// Trust proxy (for deployment behind reverse proxy)
app.set('trust proxy', 1);

// Security Middleware
app.use(helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" },
  crossOriginEmbedderPolicy: false
}));

// CORS Configuration
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
}));

// Body Parser
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Cookie Parser
app.use(cookieParser());

// Prevent HTTP Parameter Pollution
app.use(hpp({
  whitelist: ['price', 'rating', 'category', 'country']
}));

// Compression
app.use(compression());

// Logging
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
} else {
  app.use(morgan('combined', { stream: logger.stream }));
}

// Rate Limiting
app.use('/api', apiLimiter);

// Static Files
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Health Check Endpoint
app.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Server is healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV
  });
});

// API Welcome Route
app.get('/api', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Welcome to Global Student Platform API',
    version: process.env.API_VERSION || 'v1',
    documentation: '/api/docs',
    endpoints: {
      auth: '/api/v1/auth',
      users: '/api/v1/users',
      countries: '/api/v1/countries',
      expenses: '/api/v1/expenses',
      blogs: '/api/v1/blogs',
      universities: '/api/v1/universities',
      scholarships: '/api/v1/scholarships',
      jobs: '/api/v1/jobs',
      chat: '/api/v1/chat',
      admin: '/api/v1/admin',
      superadmin: '/api/v1/superadmin'
    }
  });
});

// Mount Routes
app.use('/api/v1', routes);

// 404 Handler
app.use(notFound);

// Global Error Handler
app.use(errorHandler);

module.exports = app;