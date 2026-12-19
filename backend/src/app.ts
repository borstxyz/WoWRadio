import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import { expansionsRouter } from './routes/expansions.routes.js';
import { locationsRouter } from './routes/locations.routes.js';
import { catalogRouter } from './routes/catalog.routes.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import { contentService } from './services/contentService.js';

export function createApp() {
  // Validate and preload all structured JSON archives at boot
  contentService.load();

  const app = express();

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    }),
  );
  app.use(cors());
  app.use(compression());
  app.use(express.json());

  app.use('/api', catalogRouter);
  app.use('/api/expansions', expansionsRouter);
  app.use('/api/locations', locationsRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
