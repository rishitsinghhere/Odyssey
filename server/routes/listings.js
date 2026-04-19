const express = require('express');
const router = express.Router();
const {
  getListings, getListing, createListing, updateListing, deleteListing, compareListings
} = require('../controllers/listingController');
const { protect, authorize } = require('../middleware/auth');

router.get('/compare', compareListings);
router.get('/', getListings);
router.get('/:id', getListing);
router.post('/', protect, authorize('host', 'admin'), createListing);
router.put('/:id', protect, authorize('host', 'admin'), updateListing);
router.delete('/:id', protect, authorize('host', 'admin'), deleteListing);

module.exports = router;