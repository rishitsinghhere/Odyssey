const express = require('express');
const router  = express.Router();
const { protect } = require('../middleware/auth');
const { createReview, getListingReviews, deleteReview } = require('../controllers/reviewController');

router.post('/',                     protect, createReview);
router.get('/listing/:listingId',             getListingReviews);
router.delete('/:id',                protect, deleteReview);

module.exports = router;