import express from 'express';
import { rateLimiter } from '../middleware/rateLimiter.js';
import {
  getCurrentWeather,
  getForecast,
  addFavorite,
  getFavorites
} from '../controllers/weatherController.js';

const router = express.Router();

// Apply rate limiting to all weather routes
router.use(rateLimiter);

// Favorites endpoints (must come before /:city to avoid route conflicts)
router.post('/favorites', addFavorite);
router.get('/favorites', getFavorites);

// Weather endpoints
router.get('/:city', getCurrentWeather);
router.get('/:city/forecast', getForecast);

export default router;
