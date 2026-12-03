const path = require('path');
const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const morgan = require('morgan');
const mongoSanitize = require('express-mongo-sanitize');
const rateLimit = require('express-rate-limit');
const { clientUrl, nodeEnv } = require('./config/env');
const routes = require('./routes');
const errorHandler = require('./middleware/error');
const AppError = require('./utils/AppError');

const app = express();
app.set('trust proxy', 1);

app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(cors({ origin: clientUrl, credentials: true }));
if (nodeEnv !== 'test') app.use(morgan('dev'));
app.use(express.json({ limit: '1mb' }));
app.use(mongoSanitize());

// Global rate limit + stricter one for auth (NFR4.04)
app.use('/api', rateLimit({ windowMs: 60 * 1000, limit: 200 }));
app.use('/api/auth/login', rateLimit({ windowMs: 15 * 60 * 1000, limit: 20 }));

// Only PUBLIC files (product images). Receipts are NOT served statically.
app.use('/uploads/products', express.static(path.join(__dirname, '../uploads/products')));

app.use('/api', routes);
app.all('*', (req, res, next) => next(new AppError(`Route not found: ${req.originalUrl}`, 404)));
app.use(errorHandler);

module.exports = app;
