import { Router } from 'express';
import { z } from 'zod';
import * as destinationController from '../controllers/destination.controller.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { createDestinationSchema, listDestinationsSchema } from '../validators/destination.validator.js';

const router = Router();

const createStaySchema = z.object({
  body: z.object({
    name: z.string().trim().min(2).max(120),
    description: z.string().trim().min(10).max(2000),
    category: z.enum(['resorts', 'camping']).default('resorts'),
    address: z.string().trim().min(3),
    estimatedCost: z.coerce.number().min(0),
    imageUrl: z.string().url().optional().or(z.literal('')),
    coordinates: z.tuple([z.number(), z.number()]).optional(),
  }),
});

router.get('/', validate(listDestinationsSchema), destinationController.getDestinations);
router.get('/:slug', destinationController.getDestination);
router.post('/stays', authenticate, validate(createStaySchema), async (req, res, next) => {
  const slug = `${req.body.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now().toString().slice(-4)}`;
  req.body = {
    ...req.body,
    slug,
    images: req.body.imageUrl ? [req.body.imageUrl] : [],
    coordinates: req.body.coordinates || [73.8567, 18.5204],
    suitableFor: ['family', 'friends'],
  };
  return destinationController.createDestination(req, res, next);
});
router.post('/', authenticate, authorize('admin'), validate(createDestinationSchema), destinationController.createDestination);

export default router;
