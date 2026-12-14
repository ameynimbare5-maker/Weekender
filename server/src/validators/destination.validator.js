import { z } from 'zod';

export const listDestinationsSchema = z.object({
  query: z.object({
    category: z.string().optional(),
    difficulty: z.enum(['easy', 'moderate', 'hard', 'none']).optional(),
    suitableFor: z.enum(['family', 'friends', 'solo']).optional(),
    minBudget: z.coerce.number().min(0).optional(),
    maxBudget: z.coerce.number().min(0).optional(),
    minRating: z.coerce.number().min(0).max(5).optional(),
    sortBy: z.enum(['rating', 'price_asc', 'price_desc']).optional(),
    q: z.string().trim().max(100).optional(),
    lat: z.coerce.number().min(-90).max(90).optional(),
    lng: z.coerce.number().min(-180).max(180).optional(),
    radiusKm: z.coerce.number().min(1).max(1000).default(150),
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(50).default(12),
  }),
});

export const createDestinationSchema = z.object({
  body: z.object({
    name: z.string().trim().min(2).max(120),
    slug: z.string().trim().min(2).max(140).toLowerCase(),
    description: z.string().trim().min(10).max(2000),
    category: z.enum([
      'trekking',
      'forts',
      'waterfalls',
      'beaches',
      'resorts',
      'camping',
      'hill_stations',
      'adventure',
      'family',
    ]),
    images: z.array(z.string().url()).optional(),
    coordinates: z.tuple([z.number(), z.number()]), // [lng, lat]
    address: z.string().trim().min(3),
    state: z.string().trim().default('Maharashtra'),
    bestSeason: z.string().trim().optional(),
    difficulty: z.enum(['easy', 'moderate', 'hard', 'none']).default('none'),
    estimatedCost: z.number().min(0),
    safetyInfo: z.string().trim().optional(),
    suitableFor: z.array(z.enum(['family', 'friends', 'solo'])).optional(),
  }),
});
