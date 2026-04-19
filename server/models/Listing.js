const mongoose = require('mongoose');

const ListingSchema = new mongoose.Schema({
  title:       { type: String, required: true, trim: true },
  description: { type: String, required: true },
  type:        { type: String, enum: ['Stay', 'Experience', 'Service', 'Package'], required: true },
  category:    { type: String, default: '' },
  duration:    { type: String, default: '' },

  city:        { type: String, required: true },
  country:     { type: String, required: true },
  address:     { type: String, default: '' },

  price:       { type: Number, required: true },
  priceUnit:   { type: String, default: 'night' },

  images:      [{ type: String }],
  amenities:   [{ type: String }],
  tags:        [{ type: String }],

  maxGuests:   { type: Number, default: 2 },
  bedrooms:    { type: Number, default: 0 },
  bathrooms:   { type: Number, default: 0 },

  rating:      { type: Number, default: 0 },
  reviewCount: { type: Number, default: 0 },

  featured:    { type: Boolean, default: false },
  available:   { type: Boolean, default: true },

  // ── Admin approval system ──────────────────────────────────
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: 'pending',
  },
  rejectionReason: { type: String, default: '' },
  submittedAt:     { type: Date, default: Date.now },

  bookedDates: [{
    startDate: Date,
    endDate:   Date,
  }],

  host: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
}, { timestamps: true });

module.exports = mongoose.model('Listing', ListingSchema);