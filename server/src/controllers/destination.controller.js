import * as destinationService from '../services/destination.service.js';
import { sendResponse } from '../utils/apiResponse.js';

export const getDestinations = async (req, res, next) => {
  try {
    const { items, pagination } = await destinationService.listDestinations(req.query);
    return sendResponse(res, {
      statusCode: 200,
      message: 'Destinations retrieved successfully',
      data: items,
      pagination,
    });
  } catch (error) {
    return next(error);
  }
};

export const getDestination = async (req, res, next) => {
  try {
    const destination = await destinationService.getDestinationBySlug(req.params.slug);
    return sendResponse(res, {
      statusCode: 200,
      message: 'Destination retrieved successfully',
      data: destination,
    });
  } catch (error) {
    return next(error);
  }
};

export const createDestination = async (req, res, next) => {
  try {
    const destination = await destinationService.createDestination(req.body);
    return sendResponse(res, {
      statusCode: 201,
      message: 'Destination created successfully',
      data: destination,
    });
  } catch (error) {
    return next(error);
  }
};
