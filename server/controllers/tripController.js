const Trip = require('../models/Trip');

// @desc  Create trip
// @route POST /api/trips
exports.createTrip = async (req, res) => {
  try {
    const { title, destination, startDate, endDate, companions } = req.body;
    const trip = await Trip.create({
      title, destination, startDate, endDate,
      companions, user: req.user._id,
    });
    res.status(201).json({ success: true, trip });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @desc  Get my trips
// @route GET /api/trips
exports.getMyTrips = async (req, res) => {
  try {
    const trips = await Trip.find({ user: req.user._id })
      .populate('bookings')
      .sort('-createdAt');
    res.json({ success: true, trips });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @desc  Get single trip
// @route GET /api/trips/:id
exports.getTrip = async (req, res) => {
  try {
    const trip = await Trip.findById(req.params.id).populate('bookings');
    if (!trip) return res.status(404).json({ message: 'Trip not found' });
    if (trip.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }
    res.json({ success: true, trip });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @desc  Update trip
// @route PUT /api/trips/:id
exports.updateTrip = async (req, res) => {
  try {
    const trip = await Trip.findById(req.params.id);
    if (!trip) return res.status(404).json({ message: 'Trip not found' });
    if (trip.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }
    const updated = await Trip.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json({ success: true, trip: updated });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @desc  Add booking to trip
// @route PUT /api/trips/:id/bookings
exports.addBookingToTrip = async (req, res) => {
  try {
    const trip = await Trip.findById(req.params.id);
    if (!trip) return res.status(404).json({ message: 'Trip not found' });
    if (trip.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }
    if (!trip.bookings.includes(req.body.bookingId)) {
      trip.bookings.push(req.body.bookingId);
      await trip.save();
    }
    res.json({ success: true, trip });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @desc  Update checklist item
// @route PUT /api/trips/:id/checklist
exports.updateChecklist = async (req, res) => {
  try {
    const trip = await Trip.findById(req.params.id);
    if (!trip) return res.status(404).json({ message: 'Trip not found' });
    if (trip.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }
    trip.checklist = req.body.checklist;
    await trip.save();
    res.json({ success: true, trip });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @desc  Delete trip
// @route DELETE /api/trips/:id
exports.deleteTrip = async (req, res) => {
  try {
    const trip = await Trip.findById(req.params.id);
    if (!trip) return res.status(404).json({ message: 'Trip not found' });
    if (trip.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }
    await trip.deleteOne();
    res.json({ success: true, message: 'Trip deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};