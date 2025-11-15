import dotenv from 'dotenv';

dotenv.config();

export const config = {
  port: process.env.PORT || 3000,
  openWeatherApiKey: process.env.OPENWEATHER_API_KEY,
  useMockData: process.env.USE_MOCK_DATA === 'true',
  openWeatherBaseUrl: 'https://api.openweathermap.org/data/2.5',
  rateLimit: {
    windowMs: 60 * 1000, // 1 minute
    max: 10 // 10 requests per minute
  }
};
