import axios from 'axios';
import { config } from '../config/config.js';

// Mock data for testing without API key
const mockWeatherData = {
  london: {
    name: 'London',
    main: {
      temp: 15,
      feels_like: 14,
      temp_min: 13,
      temp_max: 17,
      pressure: 1013,
      humidity: 65
    },
    weather: [{ main: 'Cloudy', description: 'overcast clouds', icon: '04d' }],
    wind: { speed: 5.5, deg: 230 },
    sys: { country: 'GB' }
  },
  paris: {
    name: 'Paris',
    main: {
      temp: 18.0,
      feels_like: 16.5,
      temp_min: 16.0,
      temp_max: 20.0,
      pressure: 1015,
      humidity: 65
    },
    weather: [{ main: 'Clear', description: 'clear sky', icon: '01d' }],
    wind: { speed: 3.2, deg: 180 },
    sys: { country: 'FR' }
  }
};

const mockForecastData = {
  london: {
    city: { name: 'London', country: 'GB' },
    list: Array(5).fill(null).map((_, i) => ({
      dt: Date.now() / 1000 + (i * 86400),
      dt_txt: new Date(Date.now() + (i * 86400000)).toISOString(),
      main: {
        temp: 15 + Math.random() * 5,
        temp_min: 12 + Math.random() * 3,
        temp_max: 17 + Math.random() * 3,
        humidity: 60 + Math.random() * 20
      },
      weather: [{ main: 'Clouds', description: 'scattered clouds', icon: '03d' }],
      wind: { speed: 3 + Math.random() * 4 }
    }))
  },
  paris: {
    city: { name: 'Paris', country: 'FR' },
    list: Array(5).fill(null).map((_, i) => ({
      dt: Date.now() / 1000 + (i * 86400),
      dt_txt: new Date(Date.now() + (i * 86400000)).toISOString(),
      main: {
        temp: 18 + Math.random() * 5,
        temp_min: 15 + Math.random() * 3,
        temp_max: 20 + Math.random() * 3,
        humidity: 55 + Math.random() * 20
      },
      weather: [{ main: 'Clear', description: 'clear sky', icon: '01d' }],
      wind: { speed: 2 + Math.random() * 3 }
    }))
  }
};

class WeatherService {
  async getCurrentWeather(city) {
    if (config.useMockData) {
      return this._getMockWeather(city);
    }

    if (!config.openWeatherApiKey) {
      throw new Error('OpenWeatherMap API key not configured. Set OPENWEATHER_API_KEY in .env or enable USE_MOCK_DATA=true');
    }

    try {
      const response = await axios.get(`${config.openWeatherBaseUrl}/weather`, {
        params: {
          q: city,
          appid: config.openWeatherApiKey,
          units: 'metric'
        },
        timeout: 5000
      });

      return this._formatWeatherResponse(response.data);
    } catch (error) {
      this._handleApiError(error, city);
    }
  }

  async getForecast(city) {
    if (config.useMockData) {
      return this._getMockForecast(city);
    }

    if (!config.openWeatherApiKey) {
      throw new Error('OpenWeatherMap API key not configured. Set OPENWEATHER_API_KEY in .env or enable USE_MOCK_DATA=true');
    }

    try {
      const response = await axios.get(`${config.openWeatherBaseUrl}/forecast`, {
        params: {
          q: city,
          appid: config.openWeatherApiKey,
          units: 'metric',
          cnt: 40 // 5 days of 3-hour forecasts
        },
        timeout: 5000
      });

      return this._formatForecastResponse(response.data);
    } catch (error) {
      this._handleApiError(error, city);
    }
  }

  _getMockWeather(city) {
    const cityKey = city.toLowerCase();
    const data = mockWeatherData[cityKey];

    if (!data) {
      const error = new Error(`City not found: ${city}`);
      error.statusCode = 404;
      throw error;
    }

    return this._formatWeatherResponse(data);
  }

  _getMockForecast(city) {
    const cityKey = city.toLowerCase();
    const data = mockForecastData[cityKey];

    if (!data) {
      const error = new Error(`City not found: ${city}`);
      error.statusCode = 404;
      throw error;
    }

    return this._formatForecastResponse(data);
  }

  _formatWeatherResponse(data) {
    return {
      city: data.name,
      temp: Math.round(data.main.temp),
      condition: data.weather[0].main.toLowerCase(),
      humidity: data.main.humidity
    };
  }

  _formatForecastResponse(data) {
    // Group by day and get one forecast per day
    const dailyForecasts = [];
    const seenDates = new Set();

    for (const item of data.list) {
      const date = item.dt_txt.split(' ')[0];

      if (!seenDates.has(date) && dailyForecasts.length < 5) {
        seenDates.add(date);
        dailyForecasts.push({
          date: date,
          timestamp: item.dt,
          temperature: {
            current: item.main.temp,
            min: item.main.temp_min,
            max: item.main.temp_max
          },
          conditions: {
            main: item.weather[0].main,
            description: item.weather[0].description,
            icon: item.weather[0].icon
          },
          humidity: item.main.humidity,
          wind: {
            speed: item.wind.speed
          }
        });
      }
    }

    return {
      city: data.city.name,
      country: data.city.country,
      forecast: dailyForecasts
    };
  }

  _handleApiError(error, city) {
    if (error.response) {
      // API responded with error
      if (error.response.status === 404) {
        const err = new Error(`City not found: ${city}`);
        err.statusCode = 404;
        throw err;
      } else if (error.response.status === 401) {
        const err = new Error('Invalid API key');
        err.statusCode = 401;
        throw err;
      } else {
        const err = new Error(`Weather API error: ${error.response.data.message || 'Unknown error'}`);
        err.statusCode = error.response.status;
        throw err;
      }
    } else if (error.request) {
      // Request made but no response
      const err = new Error('Weather API is not responding. Please try again later.');
      err.statusCode = 503;
      throw err;
    } else {
      // Something else happened
      throw error;
    }
  }
}

export default new WeatherService();
