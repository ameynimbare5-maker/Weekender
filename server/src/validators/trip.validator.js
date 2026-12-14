import { z } from 'zod';

export const generateTripSchema = z.object({
  body: z.object({
    destinationId: z.string().min(1, 'Destination is required'),
    startLocation: z.string().trim().min(2, 'Starting location is required').max(100),
    travelDate: z.string().min(1, 'Travel date is required'),
    travellersCount: z.coerce.number().int().min(1).max(50).default(2),
    durationDays: z.coerce.number().int().min(1).max(5).default(2),
    travelMethod: z.enum(['car', 'bike', 'bus', 'train']).default('car'),
    totalBudget: z.coerce.number().min(0).optional(),
  }),
});

export const updateTripBudgetSchema = z.object({
  body: z.object({
    budgetBreakdown: z.object({
      transport: z.coerce.number().min(0),
      food: z.coerce.number().min(0),
      entryTickets: z.coerce.number().min(0),
      accommodation: z.coerce.number().min(0),
      other: z.coerce.number().min(0),
    }),
  }),
});
