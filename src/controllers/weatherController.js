import weatherService from '../services/weatherService.js';

// In-memory storage for favorites (in production, use a database)
const favorites = new Set();

export const getCurrentWeather = async (req, res, next) => {
  try {
    const { city } = req.params;

    if (!city || city.trim().length === 0) {
      return res.status(400).json({
        error: 'Bad Request',
        message: 'City parameter is required'
      });
    }

    const weatherData = await weatherService.getCurrentWeather(city);
    res.json(weatherData);
  } catch (error) {
    next(error);
  }
};

export const getForecast = async (req, res, next) => {
  try {
    const { city } = req.params;

    if (!city || city.trim().length === 0) {
      return res.status(400).json({
        error: 'Bad Request',
        message: 'City parameter is required'
      });
    }

    const forecastData = await weatherService.getForecast(city);
    res.json({
      success: true,
      data: forecastData
    });
  } catch (error) {
    next(error);
  }
};

export const addFavorite = async (req, res, next) => {
  try {
    const { city } = req.body;

    if (!city || city.trim().length === 0) {
      return res.status(400).json({
        error: 'Bad Request',
        message: 'City name is required in request body'
      });
    }

    // Validate that the city exists by making a weather request
    try {
      await weatherService.getCurrentWeather(city);
    } catch (error) {
      if (error.statusCode === 404) {
        return res.status(404).json({
          error: 'Not Found',
          message: `Cannot add favorite: City '${city}' not found`
        });
      }
      throw error;
    }

    // Normalize city name (capitalize first letter)
    const normalizedCity = city.charAt(0).toUpperCase() + city.slice(1).toLowerCase();

    if (favorites.has(normalizedCity)) {
      return res.status(409).json({
        error: 'Conflict',
        message: `${normalizedCity} is already in your favorites`
      });
    }

    favorites.add(normalizedCity);

    res.status(201).json({
      success: true,
      message: `${normalizedCity} added to favorites`,
      data: {
        city: normalizedCity,
        totalFavorites: favorites.size
      }
    });
  } catch (error) {
    next(error);
  }
};

export const getFavorites = async (req, res, next) => {
  try {
    const favoritesList = Array.from(favorites).sort();

    res.json({
      success: true,
      data: {
        favorites: favoritesList,
        count: favoritesList.length
      }
    });
  } catch (error) {
    next(error);
  }
};
