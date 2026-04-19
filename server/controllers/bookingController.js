const Booking  = require('../models/Booking');
const Listing   = require('../models/Listing');
const Trip      = require('../models/Trip');
const User      = require('../models/User');
const { sendBookingConfirmation } = require('../utils/emailService');

// @desc  Create a booking — auto-creates trip, sends confirmation email
// @route POST /api/bookings
exports.createBooking = async (req, res) => {
  try {
    const {
      listing, checkIn, checkOut, guests,
      totalPrice, costBreakdown, specialRequests,
      timeSlot, bookingMode,
    } = req.body;

    const listingDoc = await Listing.findById(listing);
    if (!listingDoc) return res.status(404).json({ success: false, message: 'Listing not found' });

    // ── Conflict check ──────────────────────────────────
    if (bookingMode === 'timeslot' && checkIn && timeSlot) {
      const slotConflict = await Booking.findOne({
        listing, status: { $in: ['pending', 'confirmed'] },
        checkIn: new Date(checkIn), timeSlot,
      });
      if (slotConflict) return res.status(400).json({ success: false, message: `The ${timeSlot} slot is already booked` });
    } else if (checkIn && checkOut) {
      const conflict = await Booking.findOne({
        listing, status: { $in: ['pending', 'confirmed'] },
        $or: [{ checkIn: { $lte: new Date(checkOut) }, checkOut: { $gte: new Date(checkIn) } }],
      });
      if (conflict) return res.status(400).json({ success: false, message: 'These dates are already booked' });
    }

    // ── Create booking ──────────────────────────────────
    const booking = await Booking.create({
      listing, guest: req.user._id, host: listingDoc.host,
      checkIn: new Date(checkIn),
      checkOut: checkOut ? new Date(checkOut) : new Date(checkIn),
      guests, totalPrice, costBreakdown, specialRequests,
      timeSlot: timeSlot || null,
      bookingType: bookingMode || 'dates',
      status: 'confirmed', paymentStatus: 'paid',
    });

    // ── Block dates on listing ──────────────────────────
    await Listing.findByIdAndUpdate(listing, {
      $push: {
        bookedDates: {
          startDate: new Date(checkIn),
          endDate:   checkOut ? new Date(checkOut) : new Date(checkIn),
          bookedBy:  req.user._id,
          timeSlot:  timeSlot || null,
        },
      },
    });

    // ── Auto-create or update trip ──────────────────────
    // Find the user's most recent active trip
    let trip = await Trip.findOne({
      user: req.user._id,
      status: { $in: ['planning', 'upcoming', 'ongoing'] },
    }).sort({ createdAt: -1 });

    if (!trip) {
      // No trip exists — auto-create one
      trip = await Trip.create({
        user:        req.user._id,
        title:       `Trip to ${listingDoc.city}`,
        destination: listingDoc.city,
        status:      'upcoming',
        companions:  guests,
        startDate:   new Date(checkIn),
        endDate:     checkOut ? new Date(checkOut) : new Date(checkIn),
        bookings:    [booking._id],
        coverImg:    listingDoc.images?.[0] || '',
        checklist:   [],
      });
    } else {
      // Add to existing trip
      await Trip.findByIdAndUpdate(trip._id, {
        $push: { bookings: booking._id },
      });
    }

    // Link booking to trip
    await Booking.findByIdAndUpdate(booking._id, { trip: trip._id });

    // ── Send confirmation email (non-blocking) ──────────
    const guestUser = await User.findById(req.user._id).select('name email');
    if (guestUser?.email) {
      sendBookingConfirmation({
        to:          guestUser.email,
        userName:    guestUser.name,
        listing:     { title: listingDoc.title, city: listingDoc.city, country: listingDoc.country },
        checkIn:     new Date(checkIn),
        checkOut:    checkOut ? new Date(checkOut) : null,
        guests, total: totalPrice,
        timeSlot:    timeSlot || null,
        bookingType: bookingMode || 'dates',
      }).catch(e => console.error('Email error:', e.message));
    }

    await booking.populate('listing', 'title images city price');
    res.status(201).json({ success: true, booking, tripId: trip._id });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getMyBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({ guest: req.user._id })
      .populate('listing', 'title images city country price priceUnit type')
      .sort('-createdAt');
    res.json({ success: true, bookings });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

exports.getHostBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({ host: req.user._id })
      .populate('listing', 'title images city price')
      .populate('guest', 'name email avatar')
      .sort('-createdAt');
    res.json({ success: true, bookings });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

exports.getBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('listing').populate('guest', 'name email');
    if (!booking) return res.status(404).json({ message: 'Booking not found' });
    const isOwner =
      booking.guest._id.toString() === req.user._id.toString() ||
      booking.host.toString() === req.user._id.toString();
    if (!isOwner) return res.status(403).json({ message: 'Not authorized' });
    res.json({ success: true, booking });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

exports.updateBookingStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ message: 'Not found' });
    if (booking.host.toString() !== req.user._id.toString())
      return res.status(403).json({ message: 'Not authorized' });
    booking.status = status;
    await booking.save();
    res.json({ success: true, booking });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

exports.cancelBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ message: 'Not found' });
    const isOwner =
      booking.guest.toString() === req.user._id.toString() ||
      booking.host.toString() === req.user._id.toString();
    if (!isOwner) return res.status(403).json({ message: 'Not authorized' });
    booking.status = 'cancelled';
    await booking.save();
    res.json({ success: true, booking });
  } catch (err) { res.status(500).json({ message: err.message }); }
};
