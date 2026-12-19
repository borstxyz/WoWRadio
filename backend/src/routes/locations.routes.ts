import { Router } from 'express';
import { contentService } from '../services/contentService.js';
import { HttpError } from '../middleware/errorHandler.js';
import { categoryIdSchema, expansionIdSchema } from '../schemas/content.schema.js';
import type { CategoryId, ExpansionId } from '@wowradio/shared';

export const locationsRouter = Router();

locationsRouter.get('/', (req, res, next) => {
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

  const featured = req.query.featured === 'true';
  const q = typeof req.query.q === 'string' ? req.query.q : undefined;

  const locations = contentService.getLocations({
    expansion,
    category,
    featured,
    q,
  });

  res.json({
    data: locations,
    meta: { count: locations.length },
  });
});

locationsRouter.get('/:slug', (req, res, next) => {
  const location = contentService.getLocationBySlug(req.params.slug);
  if (!location) {
    next(new HttpError(404, `Location "${req.params.slug}" not found.`));
    return;
  }

  const expansion = contentService.getExpansionBySlug(location.expansionId);
  const tracks = contentService.getAllTracks({ locationSlug: location.slug });

  res.json({
    data: {
      location,
      expansion,
      tracks,
    },
  });
});
