import { Destination } from '../models/Destination.js';
import { AppError } from '../utils/AppError.js';

export const listDestinations = async (filters) => {
  const {
    category,
    difficulty,
    suitableFor,
    minBudget,
    maxBudget,
    minRating,
    sortBy,
    q,
    lat,
    lng,
    radiusKm = 150,
    page = 1,
    limit = 12,
  } = filters;

  const query = {};

  if (category) query.category = category;
  if (difficulty) query.difficulty = difficulty;
  if (suitableFor) query.suitableFor = suitableFor;
  if (minRating !== undefined) query.avgRating = { $gte: minRating };

  if (minBudget !== undefined || maxBudget !== undefined) {
    query.estimatedCost = {};
    if (minBudget !== undefined) query.estimatedCost.$gte = minBudget;
    if (maxBudget !== undefined) query.estimatedCost.$lte = maxBudget;
  }

  if (q) {
    query.$or = [
      { name: { $regex: q, $options: 'i' } },
      { address: { $regex: q, $options: 'i' } },
      { description: { $regex: q, $options: 'i' } },
    ];
  }

  if (lat !== undefined && lng !== undefined) {
    query.location = {
      $nearSphere: {
        $geometry: { type: 'Point', coordinates: [lng, lat] },
        $maxDistance: radiusKm * 1000,
      },
    };
  }

  const skip = (page - 1) * limit;

  let sortOption = { avgRating: -1, createdAt: -1 };
  if (sortBy === 'price_asc') sortOption = { estimatedCost: 1 };
  if (sortBy === 'price_desc') sortOption = { estimatedCost: -1 };

  const [items, total] = await Promise.all([
    Destination.find(query)
      .sort(lat !== undefined ? undefined : sortOption)
      .skip(skip)
      .limit(limit)
      .lean(),
    Destination.countDocuments(query),
  ]);

  return {
    items,
    pagination: { page, limit, total },
  };
};

export const getDestinationBySlug = async (slug) => {
  const destination = await Destination.findOne({ slug }).lean();
  if (!destination) {
    throw new AppError('Destination not found', 404);
  }
  return destination;
};

export const createDestination = async (payload) => {
  const { coordinates, ...rest } = payload;
  return Destination.create({
    ...rest,
    location: { type: 'Point', coordinates },
  });
};
