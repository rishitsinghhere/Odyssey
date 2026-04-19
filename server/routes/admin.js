const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const Listing = require('../models/Listing');
const User = require('../models/User');
const Booking = require('../models/Booking');

// All admin routes require auth + admin role
router.use(protect);
router.use(authorize('admin'));

// ── GET all pending listings ──────────────────────────────────
router.get('/listings/pending', async (req, res) => {
  try {
    const listings = await Listing.find({ status: 'pending' })
      .populate('host', 'name email')
      .sort({ submittedAt: -1 });
    res.json({ success: true, listings });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ── GET all listings (any status) ────────────────────────────
router.get('/listings/all', async (req, res) => {
  try {
    const listings = await Listing.find({})
      .populate('host', 'name email')
      .sort({ submittedAt: -1 });
    res.json({ success: true, listings });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ── APPROVE listing ───────────────────────────────────────────
router.put('/listings/:id/approve', async (req, res) => {
  try {
    const listing = await Listing.findByIdAndUpdate(
      req.params.id,
      { status: 'approved', rejectionReason: '' },
      { new: true }
    );
    if (!listing) return res.status(404).json({ success: false, message: 'Listing not found' });
    res.json({ success: true, listing });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ── REJECT listing ────────────────────────────────────────────
router.put('/listings/:id/reject', async (req, res) => {
  try {
    const { reason } = req.body;
    const listing = await Listing.findByIdAndUpdate(
      req.params.id,
      { status: 'rejected', rejectionReason: reason || 'Does not meet our standards' },
      { new: true }
    );
    if (!listing) return res.status(404).json({ success: false, message: 'Listing not found' });
    res.json({ success: true, listing });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ── DELETE listing ────────────────────────────────────────────
router.delete('/listings/:id', async (req, res) => {
  try {
    await Listing.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Listing deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ── GET dashboard stats ───────────────────────────────────────
router.get('/stats', async (req, res) => {
  try {
    const [totalListings, pendingListings, approvedListings, rejectedListings, totalUsers, totalBookings] = await Promise.all([
      Listing.countDocuments(),
      Listing.countDocuments({ status: 'pending' }),
      Listing.countDocuments({ status: 'approved' }),
      Listing.countDocuments({ status: 'rejected' }),
      User.countDocuments(),
      Booking.countDocuments(),
    ]);
    res.json({ success: true, stats: { totalListings, pendingListings, approvedListings, rejectedListings, totalUsers, totalBookings } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ── GET all users ─────────────────────────────────────────────
router.get('/users', async (req, res) => {
  try {
    const users = await User.find({}).select('-password').sort({ createdAt: -1 });
    res.json({ success: true, users });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;