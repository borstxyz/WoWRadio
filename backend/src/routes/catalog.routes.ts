import { Router } from 'express';
import { contentService } from '../services/contentService.js';
import { HttpError } from '../middleware/errorHandler.js';
import { categoryIdSchema, expansionIdSchema } from '../schemas/content.schema.js';
import type { CategoryId, ExpansionId } from '@wowradio/shared';

export const catalogRouter = Router();

catalogRouter.get('/overview', (_req, res) => {
  res.json({ data: contentService.getOverview() });
});

catalogRouter.get('/categories', (_req, res) => {
  res.json({ data: contentService.getCategories() });
});

catalogRouter.get('/tracks', (req, res, next) => {
  let expansion: ExpansionId | undefined;
  if (typeof req.query.expansion === 'string' && req.query.expansion.length > 0) {
    const parsed = expansionIdSchema.safeParse(req.query.expansion);
    if (!parsed.success) {
      next(new HttpError(400, `Invalid expansion "${req.query.expansion}".`));
      return;
    }
    expansion = parsed.data;
  }

  let category: CategoryId | undefined;
  if (typeof req.query.category === 'string' && req.query.category.length > 0) {
    const parsed = categoryIdSchema.safeParse(req.query.category);
    if (!parsed.success) {
      next(new HttpError(400, `Invalid category "${req.query.category}".`));
      return;
    }
    category = parsed.data;
  }

  const locationSlug = typeof req.query.location === 'string' ? req.query.location : undefined;
  const q = typeof req.query.q === 'string' ? req.query.q : undefined;

  const tracks = contentService.getAllTracks({
    expansion,
    category,
    locationSlug,
    q,
  });

  res.json({
    data: tracks,
    meta: { count: tracks.length },
  });
});

catalogRouter.get('/search', (req, res) => {
  const q = typeof req.query.q === 'string' ? req.query.q : '';
  res.json({ data: contentService.search(q) });
});

catalogRouter.get('/health', (_req, res) => {
  const overview = contentService.getOverview();
  res.json({
    status: 'ok',
    service: 'wowradio-api',
    stats: overview.stats,
  });
});
