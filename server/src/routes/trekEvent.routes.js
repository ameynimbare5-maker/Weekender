import { Router } from 'express';
import * as trekEventController from '../controllers/trekEvent.controller.js';
import { authenticate } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { createTrekEventSchema, updateMemberStatusSchema } from '../validators/trekEvent.validator.js';

const router = Router();

router.get('/', trekEventController.getEvents);
router.get('/:id', authenticate, trekEventController.getEventDetails);
router.post('/', authenticate, validate(createTrekEventSchema), trekEventController.createEvent);
router.post('/:id/join', authenticate, trekEventController.joinEvent);
router.patch('/:id/members/:userId', authenticate, validate(updateMemberStatusSchema), trekEventController.manageMember);
router.post('/:id/leave', authenticate, trekEventController.leaveEvent);

export default router;
