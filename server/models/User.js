const mongoose = require('mongoose');
const bcrypt   = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name:     { type: String, required: true, trim: true },
  email:    { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true, minlength: 6, select: false },
  role:     { type: String, enum: ['traveler', 'host', 'admin'], default: 'traveler' },
  avatar:   { type: String, default: '' },
  phone:    { type: String, default: '' },
  location: { type: String, default: '' },
  bio:      { type: String, default: '' },

  // ── Host verification fields ───────────────────────────────
  hostProfile: {
    // Personal
    aadhaarNumber:  { type: String, default: '' },   // last 4 digits only for display
    aadhaarDoc:     { type: String, default: '' },   // Cloudinary URL
    panNumber:      { type: String, default: '' },
    panDoc:         { type: String, default: '' },   // Cloudinary URL
    phoneVerified:  { type: Boolean, default: false },

    // Property/Business
    businessName:   { type: String, default: '' },
    gstNumber:      { type: String, default: '' },
    bankAccount:    { type: String, default: '' },   // last 4 digits only
    ifscCode:       { type: String, default: '' },

    // About
    hostBio:        { type: String, default: '' },
    languages:      [{ type: String }],
    responseTime:   { type: String, default: 'Within a day' },

    // Verification status (set by admin)
    isVerified:     { type: Boolean, default: false },
    verifiedAt:     { type: Date },
    verifiedBy:     { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    rejectionNote:  { type: String, default: '' },
    verificationStatus: {
      type: String,
      enum: ['unsubmitted', 'pending', 'verified', 'rejected'],
      default: 'unsubmitted',
    },
  },

  // Persisted user data
  wishlist: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Listing' }],
  notifications: {
    bookingUpdates: { type: Boolean, default: true },
    deals:          { type: Boolean, default: true },
    reminders:      { type: Boolean, default: false },
    newsletter:     { type: Boolean, default: false },
  },
}, { timestamps: true });

userSchema.pre('save', async function () {
  if (!this.isModified('password')) return;
  this.password = await bcrypt.hash(this.password, 12);
});

userSchema.methods.matchPassword = async function (entered) {
  return bcrypt.compare(entered, this.password);
};

module.exports = mongoose.model('User', userSchema);