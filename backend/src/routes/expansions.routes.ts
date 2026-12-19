import { Router } from 'express';
import { contentService } from '../services/contentService.js';
import { HttpError } from '../middleware/errorHandler.js';
import type { CategoryId } from '@wowradio/shared';
import { categoryIdSchema } from '../schemas/content.schema.js';

export const expansionsRouter = Router();

expansionsRouter.get('/', (_req, res) => {
  res.json({ data: contentService.getExpansions() });
});

expansionsRouter.get('/:slug', (req, res, next) => {
  const expansion = contentService.getExpansionBySlug(req.params.slug);
  if (!expansion) {
    next(new HttpError(404, `Expansion "${req.params.slug}" not found.`));
    return;
  }

  const rawCategory = typeof req.query.category === 'string' ? req.query.category : undefined;
  let category: CategoryId | undefined;
  if (rawCategory) {
    const parsed = categoryIdSchema.safeParse(rawCategory);
    if (!parsed.success) {
      next(new HttpError(400, `Invalid category "${rawCategory}".`));
      return;
    }
    category = parsed.data;
  }

  const locations = contentService.getLocations({
    expansion: expansion.id,
    category,
  });

  res.json({
    data: {
      expansion,
      locations,
    },
  });
});
