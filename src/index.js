import express from 'express';
import { config } from './config/config.js';
import weatherRoutes from './routes/weatherRoutes.js';
import { errorHandler } from './middleware/errorHandler.js';

const app = express();

// Middleware
app.use(express.json());

// Routes
app.use('/weather', weatherRoutes);

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Error handling middleware (must be last)
app.use(errorHandler);

app.listen(config.port, () => {
  console.log(`Weather API server running on port ${config.port}`);
  console.log(`Mode: ${config.useMockData ? 'MOCK DATA' : 'LIVE API'}`);
});
