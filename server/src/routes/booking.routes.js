import { Router } from 'express';
import { z } from 'zod';
import { authenticate } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { Booking } from '../models/Booking.js';
import { Destination } from '../models/Destination.js';
import { AppError } from '../utils/AppError.js';
import { sendResponse } from '../utils/apiResponse.js';

const router = Router();
router.use(authenticate);

const createBookingSchema = z.object({
  body: z.object({
    destinationId: z.string().min(1),
    checkIn: z.string().min(1),
    checkOut: z.string().min(1),
    guests: z.coerce.number().int().min(1).max(20).default(2),
    rooms: z.coerce.number().int().min(1).max(10).default(1),
  }),
});

router.post('/', validate(createBookingSchema), async (req, res, next) => {
  try {
    const { destinationId, checkIn, checkOut, guests, rooms } = req.body;
    const start = new Date(checkIn);
    const end = new Date(checkOut);

    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end <= start) {
      return next(new AppError('Check-out date must be after check-in date', 400));
    }

    const stay = await Destination.findById(destinationId).lean();
    if (!stay) {
      return next(new AppError('Stay not found', 404));
    }

    const nights = Math.max(1, Math.ceil((end - start) / (1000 * 60 * 60 * 24)));
    const totalPrice = nights * rooms * (stay.estimatedCost || 1000);

    const booking = await Booking.create({
      userId: req.user._id,
      destinationId,
      checkIn: start,
      checkOut: end,
      guests,
      rooms,
      totalPrice,
    });

    return sendResponse(res, {
      statusCode: 201,
      message: 'Room booked successfully',
      data: booking,
    });
  } catch (error) {
    return next(error);
  }
});

router.get('/me', async (req, res, next) => {
  try {
    const bookings = await Booking.find({ userId: req.user._id })
      .populate('destinationId', 'name slug address category')
      .sort({ createdAt: -1 })
      .lean();
    return sendResponse(res, { statusCode: 200, message: 'Bookings retrieved', data: bookings });
  } catch (error) {
    return next(error);
  }
});

router.patch('/:id/cancel', async (req, res, next) => {
  try {
    const booking = await Booking.findOne({ _id: req.params.id, userId: req.user._id });
    if (!booking) return next(new AppError('Booking not found', 404));
    booking.status = 'cancelled';
    await booking.save();
    return sendResponse(res, { statusCode: 200, message: 'Booking cancelled', data: booking });
  } catch (error) {
    return next(error);
  }
});

export default router;
