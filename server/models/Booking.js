const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
  guest:   { type: mongoose.Schema.Types.ObjectId, ref: 'User',    required: true },
  listing: { type: mongoose.Schema.Types.ObjectId, ref: 'Listing', required: true },
  host:    { type: mongoose.Schema.Types.ObjectId, ref: 'User',    required: true },
  trip:    { type: mongoose.Schema.Types.ObjectId, ref: 'Trip' },

  // ── Booking type ──────────────────────────────────────────
  // 'dates'    = Stay / Package (multi-day date range)
  // 'timeslot' = Service / Experience (single date + time slot)
  bookingType: {
    type: String,
    enum: ['dates', 'timeslot', 'package'],
    default: 'dates',
  },

  checkIn:  { type: Date, required: true },
  checkOut: { type: Date },

  // For time slot bookings (services / experiences)
  timeSlot: {
    type: String,
    enum: ['Morning (9:00 AM)', 'Afternoon (2:00 PM)', 'Evening (6:00 PM)', null],
    default: null,
  },

  guests: { type: Number, required: true, min: 1 },

  // Cost breakdown
  costBreakdown: {
    basePrice:  Number,
    nights:     Number,
    serviceFee: Number,
    taxes:      Number,
    total:      Number,
  },

  splitBetween:  { type: Number, default: 1 },
  perPersonCost: Number,

  status: {
    type: String,
    enum: ['pending', 'confirmed', 'cancelled', 'completed'],
    default: 'pending',
  },

  paymentStatus: {
    type: String,
    enum: ['unpaid', 'paid', 'refunded'],
    default: 'unpaid',
  },

  razorpayOrderId:   String,
  razorpayPaymentId: String,

  cancellationReason: String,
  specialRequests:    String,
  totalPrice:         Number,
}, { timestamps: true });

module.exports = mongoose.model('Booking', bookingSchema);