const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
require('express-async-errors');

const { loadEnv } = require('./config/env');
const { connectDB } = require('./config/db');
const { notFound } = require('./middleware/notFound');
const { errorHandler } = require('./middleware/errorHandler');
const { router } = require('./routes');

function createServer() {
  loadEnv();

  const app = express();

  // Load DB before returning the app so startup fails fast if Mongo is misconfigured.
  connectDB();


  // Security & parsing
  app.use(helmet());
  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: false }));

  // Logging
  app.use(morgan('dev'));

  // CORS
  const corsOrigin = process.env.CORS_ORIGIN || 'http://localhost:5173';
  app.use(cors({ origin: corsOrigin, credentials: true }));

  // Routes
  app.use('/api', router);

  // Health
  app.get('/api/health', (_req, res) => res.json({ ok: true }));

  // 404 + error handler
  app.use(notFound);
  app.use(errorHandler);

  return app;
}


module.exports = { createServer };

