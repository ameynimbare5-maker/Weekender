import { z } from 'zod';

export const createTrekEventSchema = z.object({
  body: z.object({
    destinationId: z.string().min(1, 'Destination is required'),
    title: z.string().trim().min(4, 'Title must be at least 4 characters').max(120),
    description: z.string().trim().min(10, 'Description is required').max(2000),
    meetingPoint: z.string().trim().min(3, 'Meeting point is required'),
    departureDateTime: z.string().min(1, 'Departure date & time is required'),
    difficulty: z.enum(['easy', 'moderate', 'hard']).default('moderate'),
    maxParticipants: z.coerce.number().int().min(2).max(100),
    estimatedCostPerPerson: z.coerce.number().min(0),
    joiningRequirements: z.string().trim().max(500).optional(),
    organizerType: z.enum(['community', 'agency']).default('community'),
    agencyName: z.string().trim().max(100).optional(),
  }),
});

export const updateMemberStatusSchema = z.object({
  body: z.object({
    status: z.enum(['approved', 'rejected']),
  }),
});
