const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const {
  createBooking, getMyBookings, getHostBookings,
  getBooking, updateBookingStatus, cancelBooking,
} = require('../controllers/bookingController');

router.post('/', protect, createBooking);
router.get('/my', protect, getMyBookings);
router.get('/host', protect, getHostBookings);
router.get('/:id', protect, getBooking);
router.put('/:id/status', protect, updateBookingStatus);
router.put('/:id/cancel', protect, cancelBooking);

module.exports = router;