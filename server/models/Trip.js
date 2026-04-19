const mongoose = require('mongoose');

const tripSchema = new mongoose.Schema({
  user:        { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title:       { type: String, required: true },
  destination: { type: String, default: 'TBD' },
  startDate:   { type: Date },
  endDate:     { type: Date },
  status:      { type: String, enum: ['planning', 'upcoming', 'ongoing', 'completed'], default: 'planning' },
  companions:  { type: Number, default: 1 },
  totalBudget: { type: Number, default: 0 },
  coverImg:    { type: String, default: '' },
  bookings:    [{ type: mongoose.Schema.Types.ObjectId, ref: 'Booking' }],
  checklist:   [{
    id:       String,
    text:     String,
    checked:  { type: Boolean, default: false },
    category: String,
  }],
}, { timestamps: true });

module.exports = mongoose.model('Trip', tripSchema);
