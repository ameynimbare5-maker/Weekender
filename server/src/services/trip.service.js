import { Destination } from '../models/Destination.js';
import { Trip } from '../models/Trip.js';
import { AppError } from '../utils/AppError.js';

const TRANSPORT_BASE_COST = {
  car: 600,
  bike: 350,
  bus: 400,
  train: 250,
};

export const generateAndSaveTrip = async (userId, payload) => {
  const destination = await Destination.findById(payload.destinationId).lean();
  if (!destination) {
    throw new AppError('Selected destination not found', 404);
  }

  const { startLocation, travelDate, travellersCount, durationDays, travelMethod } = payload;

  const itinerary = [
    { day: 1, time: '06:30 AM', activity: `Depart from ${startLocation} by ${travelMethod}`, notes: 'Carry water, ID, and offline map.' },
    { day: 1, time: '09:00 AM', activity: `Arrive near ${destination.name} & breakfast`, notes: 'Local refreshments.' },
    { day: 1, time: '10:00 AM', activity: `Explore ${destination.name}`, notes: destination.safetyInfo },
    { day: 1, time: '01:30 PM', activity: 'Lunch break', notes: 'Estimated local meal.' },
    { day: 1, time: '03:30 PM', activity: 'Scenic viewpoints & photography', notes: `Best season: ${destination.bestSeason}` },
  ];

  if (durationDays >= 2) {
    itinerary.push(
      { day: 1, time: '06:30 PM', activity: 'Check-in to nearby stay / campsite & dinner', notes: 'Rest for next day.' },
      { day: 2, time: '07:00 AM', activity: 'Sunrise walk & breakfast', notes: 'Pack up before checkout.' },
      { day: 2, time: '10:00 AM', activity: 'Visit nearby local attraction', notes: 'Optional short stop.' },
      { day: 2, time: '03:00 PM', activity: `Return journey to ${startLocation}`, notes: 'Buffer time for weekend traffic.' }
    );
  } else {
    itinerary.push({ day: 1, time: '05:00 PM', activity: `Return journey to ${startLocation}`, notes: 'Aim to leave before dark.' });
  }

  const transport = TRANSPORT_BASE_COST[travelMethod] || 500;
  const food = 350 * durationDays;
  const entryTickets = destination.entryFee?.amount || 0;
  const accommodation = durationDays >= 2 ? 1000 * (durationDays - 1) : 0;
  const other = 200;
  const totalPerPerson = transport + food + entryTickets + accommodation + other;

  const trip = await Trip.create({
    userId,
    destinationId: destination._id,
    title: `${durationDays}-Day Weekend Trip to ${destination.name}`,
    startLocation,
    travelDate: new Date(travelDate),
    travellersCount,
    durationDays,
    travelMethod,
    itinerary,
    budgetBreakdown: {
      transport,
      food,
      entryTickets,
      accommodation,
      other,
      totalPerPerson,
      isEstimated: true,
    },
  });

  return trip.populate('destinationId', 'name slug address category images');
};

export const getUserTrips = async (userId) => {
  return Trip.find({ userId })
    .populate('destinationId', 'name slug address category images')
    .sort({ createdAt: -1 })
    .lean();
};

export const updateTripBudget = async (userId, tripId, budgetBreakdown) => {
  const trip = await Trip.findOne({ _id: tripId, userId });
  if (!trip) {
    throw new AppError('Trip not found', 404);
  }

  const { transport, food, entryTickets, accommodation, other } = budgetBreakdown;
  trip.budgetBreakdown = {
    transport,
    food,
    entryTickets,
    accommodation,
    other,
    totalPerPerson: transport + food + entryTickets + accommodation + other,
    isEstimated: true,
  };

  await trip.save();
  return trip.populate('destinationId', 'name slug address category images');
};

export const deleteTrip = async (userId, tripId) => {
  const deleted = await Trip.findOneAndDelete({ _id: tripId, userId });
  if (!deleted) {
    throw new AppError('Trip not found', 404);
  }
};
