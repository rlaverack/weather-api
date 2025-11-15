import { describe, it, expect, vi, beforeEach } from 'vitest';
import axios from 'axios';
import weatherService from '../src/services/weatherService.js';

// Mock axios
vi.mock('axios');

// Mock config to use mock data
vi.mock('../src/config/config.js', () => ({
  config: {
    useMockData: true,
    openWeatherApiKey: 'test-key',
    openWeatherBaseUrl: 'https://api.openweathermap.org/data/2.5'
  }
}));

describe('WeatherService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('getCurrentWeather', () => {
    it('should return formatted weather data for London', async () => {
      const result = await weatherService.getCurrentWeather('London');

      expect(result).toHaveProperty('city');
      expect(result).toHaveProperty('temp');
      expect(result).toHaveProperty('condition');
      expect(result).toHaveProperty('humidity');
      expect(result.city).toBe('London');
      expect(typeof result.temp).toBe('number');
      expect(typeof result.condition).toBe('string');
      expect(typeof result.humidity).toBe('number');
    });

    it('should return formatted weather data for Paris', async () => {
      const result = await weatherService.getCurrentWeather('Paris');

      expect(result).toHaveProperty('city');
      expect(result.city).toBe('Paris');
      expect(result.temp).toBeGreaterThan(0);
    });

    it('should handle case-insensitive city names', async () => {
      const result1 = await weatherService.getCurrentWeather('london');
      const result2 = await weatherService.getCurrentWeather('LONDON');
      const result3 = await weatherService.getCurrentWeather('London');

      expect(result1.city).toBe('London');
      expect(result2.city).toBe('London');
      expect(result3.city).toBe('London');
    });

    it('should throw 404 error for unknown city', async () => {
      await expect(
        weatherService.getCurrentWeather('UnknownCity')
      ).rejects.toThrow('City not found: UnknownCity');

      try {
        await weatherService.getCurrentWeather('UnknownCity');
      } catch (error) {
        expect(error.statusCode).toBe(404);
      }
    });

    it('should format temperature as rounded number', async () => {
      const result = await weatherService.getCurrentWeather('London');

      expect(Number.isInteger(result.temp)).toBe(true);
    });

    it('should return condition in lowercase', async () => {
      const result = await weatherService.getCurrentWeather('London');

      expect(result.condition).toBe(result.condition.toLowerCase());
    });
  });

  describe('getForecast', () => {
    it('should return forecast data for London', async () => {
      const result = await weatherService.getForecast('London');

      expect(result).toHaveProperty('city');
      expect(result).toHaveProperty('country');
      expect(result).toHaveProperty('forecast');
      expect(result.city).toBe('London');
      expect(result.country).toBe('GB');
      expect(Array.isArray(result.forecast)).toBe(true);
    });

    it('should return 5 days of forecast data', async () => {
      const result = await weatherService.getForecast('Paris');

      expect(result.forecast).toHaveLength(5);
    });

    it('should include required fields in each forecast item', async () => {
      const result = await weatherService.getForecast('London');

      result.forecast.forEach(item => {
        expect(item).toHaveProperty('date');
        expect(item).toHaveProperty('timestamp');
        expect(item).toHaveProperty('temperature');
        expect(item).toHaveProperty('conditions');
        expect(item).toHaveProperty('humidity');
        expect(item).toHaveProperty('wind');

        // Check temperature object structure
        expect(item.temperature).toHaveProperty('current');
        expect(item.temperature).toHaveProperty('min');
        expect(item.temperature).toHaveProperty('max');

        // Check conditions object structure
        expect(item.conditions).toHaveProperty('main');
        expect(item.conditions).toHaveProperty('description');
        expect(item.conditions).toHaveProperty('icon');

        // Check wind object structure
        expect(item.wind).toHaveProperty('speed');
      });
    });

    it('should throw 404 error for unknown city in forecast', async () => {
      await expect(
        weatherService.getForecast('UnknownCity')
      ).rejects.toThrow('City not found: UnknownCity');

      try {
        await weatherService.getForecast('UnknownCity');
      } catch (error) {
        expect(error.statusCode).toBe(404);
      }
    });

    it('should handle case-insensitive city names in forecast', async () => {
      const result1 = await weatherService.getForecast('paris');
      const result2 = await weatherService.getForecast('PARIS');

      expect(result1.city).toBe('Paris');
      expect(result2.city).toBe('Paris');
    });
  });

  describe('Error Handling', () => {
    it('should throw error with statusCode for not found cities', async () => {
      try {
        await weatherService.getCurrentWeather('NonExistentCity123');
        expect.fail('Should have thrown an error');
      } catch (error) {
        expect(error).toHaveProperty('statusCode');
        expect(error.statusCode).toBe(404);
        expect(error.message).toContain('City not found');
      }
    });

    it('should throw error with statusCode for not found in forecast', async () => {
      try {
        await weatherService.getForecast('NonExistentCity123');
        expect.fail('Should have thrown an error');
      } catch (error) {
        expect(error).toHaveProperty('statusCode');
        expect(error.statusCode).toBe(404);
        expect(error.message).toContain('City not found');
      }
    });
  });
});
