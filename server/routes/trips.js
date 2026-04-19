const express = require('express');
const router  = express.Router();
const { protect } = require('../middleware/auth');
const Trip = require('../models/Trip');

// GET all trips for logged-in user
router.get('/', protect, async (req, res) => {
  try {
    const trips = await Trip.find({ user: req.user._id })
      .populate({ path: 'bookings', populate: { path: 'listing', select: 'title images city country price priceUnit type' } })
      .sort('-createdAt');
    res.json({ success: true, trips });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// CREATE a new trip
router.post('/', protect, async (req, res) => {
  try {
    const trip = await Trip.create({ ...req.body, user: req.user._id });
    res.status(201).json({ success: true, trip });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// UPDATE checklist
router.put('/:id/checklist', protect, async (req, res) => {
  try {
    const trip = await Trip.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      { checklist: req.body },
      { new: true }
    );
    if (!trip) return res.status(404).json({ success: false, message: 'Trip not found' });
    res.json({ success: true, trip });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// SAVE checklist from ChecklistGenerator to most recent trip
router.post('/save-checklist', protect, async (req, res) => {
  try {
    const { checklist } = req.body;

    // Find most recent active trip
    let trip = await Trip.findOne({
      user: req.user._id,
      status: { $in: ['planning', 'upcoming', 'ongoing'] },
    }).sort({ createdAt: -1 });

    if (!trip) {
      // Create a new trip if none exists
      trip = await Trip.create({
        user:        req.user._id,
        title:       'My Trip',
        destination: 'TBD',
        status:      'planning',
        checklist,
      });
    } else {
      trip = await Trip.findByIdAndUpdate(
        trip._id,
        { checklist },
        { new: true }
      );
    }

    res.json({ success: true, trip });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// UPDATE trip
router.put('/:id', protect, async (req, res) => {
  try {
    const trip = await Trip.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      req.body,
      { new: true }
    );
    if (!trip) return res.status(404).json({ success: false, message: 'Not found' });
    res.json({ success: true, trip });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// DELETE trip
router.delete('/:id', protect, async (req, res) => {
  try {
    await Trip.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    res.json({ success: true, message: 'Trip deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
