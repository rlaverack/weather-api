# Weather API

A REST API for retrieving weather data and managing favorite cities, built with Express.js and the OpenWeatherMap API.

## Features

- ✅ Current weather data for any city
- ✅ 5-day weather forecast
- ✅ Save and retrieve favorite cities
- ✅ Rate limiting (10 requests per minute)
- ✅ Comprehensive error handling
- ✅ Mock data mode for testing without API key

## Prerequisites

- Node.js 18+
- OpenWeatherMap API key (free tier) - [Get one here](https://openweathermap.org/api)

## Installation

1. Clone or download this project

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file:
```bash
cp .env.example .env
```

4. Edit `.env` and add your OpenWeatherMap API key:
```
OPENWEATHER_API_KEY=your_actual_api_key_here
PORT=3000
USE_MOCK_DATA=false
```

**Or** use mock data mode (no API key required):
```
USE_MOCK_DATA=true
```

## Running the Server

Start the server:
```bash
npm start
```

For development with auto-reload:
```bash
npm run dev
```

The server will start on `http://localhost:3000`

## API Endpoints

### 1. Get Current Weather

**GET** `/weather/:city`

Get current weather conditions for a city.

**Example:**
```bash
curl http://localhost:3000/weather/london
```

**Response:**
```json
{
  "success": true,
  "data": {
    "city": "London",
    "country": "GB",
    "temperature": {
      "current": 15.5,
      "feelsLike": 14.2,
      "min": 13.0,
      "max": 17.0
    },
    "conditions": {
      "main": "Clouds",
      "description": "overcast clouds",
      "icon": "04d"
    },
    "humidity": 72,
    "pressure": 1013,
    "wind": {
      "speed": 5.5,
      "direction": 230
    }
  }
}
```

### 2. Get 5-Day Forecast

**GET** `/weather/:city/forecast`

Get a 5-day weather forecast for a city.

**Example:**
```bash
curl http://localhost:3000/weather/paris/forecast
```

**Response:**
```json
{
  "success": true,
  "data": {
    "city": "Paris",
    "country": "FR",
    "forecast": [
      {
        "date": "2024-01-15",
        "timestamp": 1705334400,
        "temperature": {
          "current": 18.0,
          "min": 15.0,
          "max": 20.0
        },
        "conditions": {
          "main": "Clear",
          "description": "clear sky",
          "icon": "01d"
        },
        "humidity": 65,
        "wind": {
          "speed": 3.2
        }
      }
      // ... 4 more days
    ]
  }
}
```

### 3. Add Favorite City

**POST** `/weather/favorites`

Save a city to your favorites list.

**Request Body:**
```json
{
  "city": "London"
}
```

**Example:**
```bash
curl -X POST http://localhost:3000/weather/favorites \
  -H "Content-Type: application/json" \
  -d '{"city": "London"}'
```

**Response:**
```json
{
  "success": true,
  "message": "London added to favorites",
  "data": {
    "city": "London",
    "totalFavorites": 1
  }
}
```

### 4. Get Favorite Cities

**GET** `/weather/favorites`

Retrieve all saved favorite cities.

**Example:**
```bash
curl http://localhost:3000/weather/favorites
```

**Response:**
```json
{
  "success": true,
  "data": {
    "favorites": ["London", "Paris", "Tokyo"],
    "count": 3
  }
}
```

## Rate Limiting

The API implements rate limiting of **10 requests per minute** per IP address.

When the limit is exceeded, you'll receive:
```json
{
  "error": "Too many requests",
  "message": "You have exceeded the 10 requests per minute limit. Please try again later.",
  "retryAfter": 60
}
```

Rate limit headers are included in all responses:
- `RateLimit-Limit`: Maximum requests allowed
- `RateLimit-Remaining`: Requests remaining in current window
- `RateLimit-Reset`: Time when the limit resets

## Error Handling

The API provides detailed error messages for various scenarios:

### Invalid City (404)
```json
{
  "success": false,
  "error": "Not Found",
  "message": "City not found: InvalidCityName",
  "suggestion": "Please check the city name spelling and try again"
}
```

### Invalid API Key (401)
```json
{
  "success": false,
  "error": "Unauthorized",
  "message": "Invalid API key",
  "suggestion": "Please check your API key configuration"
}
```

### Service Unavailable (503)
```json
{
  "success": false,
  "error": "Service Unavailable",
  "message": "Weather API is not responding. Please try again later.",
  "suggestion": "The weather service is temporarily unavailable. Please try again in a few moments"
}
```

## Mock Data Mode

For testing without an API key, set `USE_MOCK_DATA=true` in `.env`.

Mock data is available for:
- London
- Paris

Example with mock data:
```bash
# In .env
USE_MOCK_DATA=true

# Then make requests
curl http://localhost:3000/weather/london
curl http://localhost:3000/weather/paris/forecast
```

## Project Structure

```
weather-api/
├── src/
│   ├── config/
│   │   └── config.js          # Configuration and environment variables
│   ├── controllers/
│   │   └── weatherController.js  # Request handlers
│   ├── middleware/
│   │   ├── errorHandler.js    # Error handling middleware
│   │   └── rateLimiter.js     # Rate limiting middleware
│   ├── routes/
│   │   └── weatherRoutes.js   # API route definitions
│   ├── services/
│   │   └── weatherService.js  # OpenWeatherMap API integration
│   └── index.js               # Application entry point
├── .env.example               # Environment variables template
├── .gitignore
├── package.json
└── README.md
```

## Development Notes

- Temperature values are in Celsius
- Wind speed is in meters/second
- The favorites list is stored in-memory (resets on server restart). For production, consider using a database.
- Mock data includes realistic values but is static

## License

ISC
