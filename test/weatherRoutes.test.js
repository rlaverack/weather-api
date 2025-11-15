import { describe, it, expect, vi } from 'vitest';
import express from 'express';
import request from 'supertest';
import weatherRoutes from '../src/routes/weatherRoutes.js';
import { errorHandler } from '../src/middleware/errorHandler.js';

// Mock the config to use mock data and disable rate limiting for tests
vi.mock('../src/config/config.js', () => ({
  config: {
    useMockData: true,
    openWeatherApiKey: 'test-key',
    openWeatherBaseUrl: 'https://api.openweathermap.org/data/2.5',
    rateLimit: {
      windowMs: 60 * 1000,
      max: 1000 // High limit for testing
    }
  }
}));

// Create test app
const app = express();
app.use(express.json());
app.use('/api/weather', weatherRoutes);
app.use(errorHandler);

describe('Weather Routes', () => {
  describe('GET /api/weather/:city', () => {
    it('should return weather data for London', async () => {
      const response = await request(app)
        .get('/api/weather/London')
        .expect(200);

      expect(response.body).toHaveProperty('city');
      expect(response.body).toHaveProperty('temp');
      expect(response.body).toHaveProperty('condition');
      expect(response.body).toHaveProperty('humidity');
      expect(response.body.city).toBe('London');
    });

    it('should return weather data for Paris', async () => {
      const response = await request(app)
        .get('/api/weather/Paris')
        .expect(200);

      expect(response.body.city).toBe('Paris');
    });

    it('should handle case-insensitive city names', async () => {
      const response = await request(app)
        .get('/api/weather/london')
        .expect(200);

      expect(response.body.city).toBe('London');
    });

    it('should return 404 for unknown city', async () => {
      const response = await request(app)
        .get('/api/weather/UnknownCity')
        .expect(404);

      expect(response.body).toHaveProperty('error');
      expect(response.body.message).toContain('City not found');
    });

    it('should return 400 for empty city parameter', async () => {
      const response = await request(app)
        .get('/api/weather/%20')
        .expect(400);

      expect(response.body.error).toBe('Bad Request');
      expect(response.body.message).toContain('City parameter is required');
    });
  });

  describe('GET /api/weather/:city/forecast', () => {
    it('should return forecast data for London', async () => {
      const response = await request(app)
        .get('/api/weather/London/forecast')
        .expect(200);

      expect(response.body).toHaveProperty('success', true);
      expect(response.body).toHaveProperty('data');
      expect(response.body.data).toHaveProperty('city', 'London');
      expect(response.body.data).toHaveProperty('country', 'GB');
      expect(response.body.data).toHaveProperty('forecast');
      expect(Array.isArray(response.body.data.forecast)).toBe(true);
    });

    it('should return 5 days of forecast', async () => {
      const response = await request(app)
        .get('/api/weather/Paris/forecast')
        .expect(200);

      expect(response.body.data.forecast).toHaveLength(5);
    });

    it('should return 404 for unknown city in forecast', async () => {
      const response = await request(app)
        .get('/api/weather/UnknownCity/forecast')
        .expect(404);

      expect(response.body).toHaveProperty('error');
    });

    it('should return 400 for empty city parameter in forecast', async () => {
      const response = await request(app)
        .get('/api/weather/ /forecast')
        .expect(400);

      expect(response.body.message).toContain('City parameter is required');
    });
  });

  describe('POST /api/weather/favorites', () => {
    it('should add a city to favorites', async () => {
      const response = await request(app)
        .post('/api/weather/favorites')
        .send({ city: 'London' })
        .expect(201);

      expect(response.body).toHaveProperty('success', true);
      expect(response.body).toHaveProperty('message');
      expect(response.body.message).toContain('added to favorites');
      expect(response.body.data).toHaveProperty('city', 'London');
      expect(response.body.data).toHaveProperty('totalFavorites');
    });

    it('should normalize city names when adding to favorites', async () => {
      const response = await request(app)
        .post('/api/weather/favorites')
        .send({ city: 'paris' })
        .expect(201);

      expect(response.body.data.city).toBe('Paris');
    });

    it('should return 400 for missing city in request body', async () => {
      const response = await request(app)
        .post('/api/weather/favorites')
        .send({})
        .expect(400);

      expect(response.body.message).toContain('City name is required');
    });

    it('should return 400 for empty city name', async () => {
      const response = await request(app)
        .post('/api/weather/favorites')
        .send({ city: '   ' })
        .expect(400);

      expect(response.body.message).toContain('City name is required');
    });

    it('should return 404 when adding non-existent city to favorites', async () => {
      const response = await request(app)
        .post('/api/weather/favorites')
        .send({ city: 'UnknownCity' })
        .expect(404);

      expect(response.body.message).toContain('City');
      expect(response.body.message).toContain('not found');
    });

    it('should return 409 when adding duplicate favorite', async () => {
      // Add city first time
      const firstAdd = await request(app)
        .post('/api/weather/favorites')
        .send({ city: 'Paris' });

      // First add should be either 201 (new) or 409 (already exists from previous test)
      expect([201, 409]).toContain(firstAdd.status);

      // Try adding same city again - this should always be 409
      const response = await request(app)
        .post('/api/weather/favorites')
        .send({ city: 'Paris' })
        .expect(409);

      expect(response.body.error).toBe('Conflict');
      expect(response.body.message).toContain('already in your favorites');
    });
  });

  describe('GET /api/weather/favorites', () => {
    it('should return list of favorite cities', async () => {
      const response = await request(app)
        .get('/api/weather/favorites')
        .expect(200);

      expect(response.body).toHaveProperty('success', true);
      expect(response.body).toHaveProperty('data');
      expect(response.body.data).toHaveProperty('favorites');
      expect(response.body.data).toHaveProperty('count');
      expect(Array.isArray(response.body.data.favorites)).toBe(true);
    });

    it('should return sorted list of favorites', async () => {
      const response = await request(app)
        .get('/api/weather/favorites')
        .expect(200);

      const favorites = response.body.data.favorites;
      const sortedFavorites = [...favorites].sort();
      expect(favorites).toEqual(sortedFavorites);
    });

    it('should return correct count of favorites', async () => {
      const response = await request(app)
        .get('/api/weather/favorites')
        .expect(200);

      expect(response.body.data.count).toBe(response.body.data.favorites.length);
    });
  });

  describe('Rate Limiting', () => {
    it('should include rate limit headers', async () => {
      const response = await request(app)
        .get('/api/weather/London')
        .expect(200);

      expect(response.headers).toHaveProperty('ratelimit-limit');
      expect(response.headers).toHaveProperty('ratelimit-remaining');
      expect(response.headers).toHaveProperty('ratelimit-reset');
    });
  });
});
