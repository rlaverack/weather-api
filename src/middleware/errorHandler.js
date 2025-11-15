export const errorHandler = (err, req, res, next) => {
  // Log error for debugging
  console.error('Error:', err.message);
  console.error('Stack:', err.stack);

  // Default error response
  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal Server Error';

  // Construct error response
  const errorResponse = {
    success: false,
    error: getErrorName(statusCode),
    message: message
  };

  // Add additional details in development mode
  if (process.env.NODE_ENV === 'development') {
    errorResponse.stack = err.stack;
  }

  // Add specific guidance for common errors
  if (statusCode === 404) {
    errorResponse.suggestion = 'Please check the city name spelling and try again';
  } else if (statusCode === 503) {
    errorResponse.suggestion = 'The weather service is temporarily unavailable. Please try again in a few moments';
  } else if (statusCode === 401) {
    errorResponse.suggestion = 'Please check your API key configuration';
  }

  res.status(statusCode).json(errorResponse);
};

function getErrorName(statusCode) {
  const errorNames = {
    400: 'Bad Request',
    401: 'Unauthorized',
    404: 'Not Found',
    409: 'Conflict',
    429: 'Too Many Requests',
    500: 'Internal Server Error',
    503: 'Service Unavailable'
  };

  return errorNames[statusCode] || 'Error';
}
