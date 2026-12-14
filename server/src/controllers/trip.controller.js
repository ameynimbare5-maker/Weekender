import * as tripService from '../services/trip.service.js';
import { sendResponse } from '../utils/apiResponse.js';

export const generateTrip = async (req, res, next) => {
  try {
    const trip = await tripService.generateAndSaveTrip(req.user._id, req.body);
    return sendResponse(res, {
      statusCode: 201,
      message: 'Itinerary generated successfully',
      data: trip,
    });
  } catch (error) {
    return next(error);
  }
};

export const getMyTrips = async (req, res, next) => {
  try {
    const trips = await tripService.getUserTrips(req.user._id);
    return sendResponse(res, {
      statusCode: 200,
      message: 'Trips retrieved successfully',
      data: trips,
    });
  } catch (error) {
    return next(error);
  }
};

export const updateBudget = async (req, res, next) => {
  try {
    const trip = await tripService.updateTripBudget(req.user._id, req.params.id, req.body.budgetBreakdown);
    return sendResponse(res, {
      statusCode: 200,
      message: 'Budget updated successfully',
      data: trip,
    });
  } catch (error) {
    return next(error);
  }
};

export const removeTrip = async (req, res, next) => {
  try {
    await tripService.deleteTrip(req.user._id, req.params.id);
    return sendResponse(res, {
      statusCode: 200,
      message: 'Trip deleted successfully',
    });
  } catch (error) {
    return next(error);
  }
};
