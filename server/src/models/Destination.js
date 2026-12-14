import mongoose from 'mongoose';

const destinationSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Destination name is required'],
      trim: true,
      maxlength: 120,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
      maxlength: 2000,
    },
    category: {
      type: String,
      required: true,
      enum: [
        'trekking',
        'forts',
        'waterfalls',
        'beaches',
        'resorts',
        'camping',
        'hill_stations',
        'adventure',
        'family',
      ],
    },
    images: [{ type: String }],
    location: {
      type: {
        type: String,
        enum: ['Point'],
        default: 'Point',
      },
      coordinates: {
        type: [Number], // [longitude, latitude]
        required: true,
      },
    },
    address: {
      type: String,
      required: true,
      trim: true,
    },
    state: {
      type: String,
      default: 'Maharashtra',
      trim: true,
    },
    bestSeason: {
      type: String,
      default: 'October to March',
    },
    difficulty: {
      type: String,
      enum: ['easy', 'moderate', 'hard', 'none'],
      default: 'none',
    },
    entryFee: {
      amount: { type: Number, default: 0 },
      isVerified: { type: Boolean, default: false },
    },
    openingHours: {
      text: { type: String, default: '6:00 AM - 6:00 PM (Estimated)' },
      isVerified: { type: Boolean, default: false },
    },
    estimatedCost: {
      type: Number,
      required: true,
      min: 0,
    },
    safetyInfo: {
      type: String,
      default: 'Carry sufficient water, wear sturdy footwear, and check local weather before travelling.',
    },
    suitableFor: [
      {
        type: String,
        enum: ['family', 'friends', 'solo'],
      },
    ],
    avgRating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    reviewCount: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

destinationSchema.index({ location: '2dsphere' });
destinationSchema.index({ category: 1, difficulty: 1, avgRating: -1 });
destinationSchema.index({ name: 'text', address: 'text', description: 'text' });

export const Destination = mongoose.model('Destination', destinationSchema);
