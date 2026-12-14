import { Router } from 'express';
import * as tripController from '../controllers/trip.controller.js';
import { authenticate } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { generateTripSchema, updateTripBudgetSchema } from '../validators/trip.validator.js';

const router = Router();

router.use(authenticate);

router.post('/generate', validate(generateTripSchema), tripController.generateTrip);
router.get('/', tripController.getMyTrips);
router.patch('/:id/budget', validate(updateTripBudgetSchema), tripController.updateBudget);
router.delete('/:id', tripController.removeTrip);

export default router;
