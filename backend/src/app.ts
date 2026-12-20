import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import path from 'node:path';
import fs from 'node:fs';
import { expansionsRouter } from './routes/expansions.routes.js';
import { locationsRouter } from './routes/locations.routes.js';
import { catalogRouter } from './routes/catalog.routes.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import { contentService } from './services/contentService.js';

export function createApp() {
  contentService.load();

  const app = express();

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
      referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          scriptSrc: [
            "'self'",
            "'unsafe-inline'",
            'https://www.youtube.com',
            'https://*.youtube.com',
            'https://www.youtube-nocookie.com',
            'https://*.youtube-nocookie.com',
          ],
          styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
          fontSrc: ["'self'", 'https://fonts.gstatic.com'],
          imgSrc: ["'self'", 'data:', 'https:', 'http:'],
          connectSrc: [
            "'self'",
            'https://www.youtube.com',
            'https://*.youtube.com',
            'https://www.youtube-nocookie.com',
            'https://*.youtube-nocookie.com',
            'https://fonts.googleapis.com',
          ],
          frameSrc: [
            "'self'",
            'https://www.youtube.com',
            'https://*.youtube.com',
            'https://www.youtube-nocookie.com',
            'https://*.youtube-nocookie.com',
          ],
          objectSrc: ["'none'"],
          upgradeInsecureRequests: null,
        },
      },
    }),
  );
  app.use(cors());
  app.use(compression());
  app.use(express.json());

  app.use('/api', catalogRouter);
  app.use('/api/expansions', expansionsRouter);
  app.use('/api/locations', locationsRouter);

  // Productie: dezelfde poort serveert ook de gebouwde frontend (SPA).
  const staticDir = process.env.STATIC_DIR;
  if (staticDir && fs.existsSync(staticDir)) {
    app.use(express.static(staticDir));
    app.get(/^(?!\/api\/).*/, (_req, res) => {
      res.sendFile(path.join(staticDir, 'index.html'));
    });
  }

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
