const Review  = require('../models/Review');
const Listing = require('../models/Listing');

// @desc  Create review — any logged-in user can review
// @route POST /api/reviews
exports.createReview = async (req, res) => {
  try {
    const { listing, rating, comment } = req.body;

    if (!listing || !rating || !comment) {
      return res.status(400).json({ success: false, message: 'Listing, rating and comment are required' });
    }

    if (rating < 1 || rating > 5) {
      return res.status(400).json({ success: false, message: 'Rating must be between 1 and 5' });
    }

    const listingDoc = await Listing.findById(listing);
    if (!listingDoc) return res.status(404).json({ success: false, message: 'Listing not found' });

    // One review per listing per user
    const existing = await Review.findOne({ listing, user: req.user._id });
    if (existing) {
      return res.status(400).json({ success: false, message: 'You have already reviewed this listing' });
    }

    const review = await Review.create({
      listing,
      user: req.user._id,
      rating: Number(rating),
      comment,
    });

    // Recalculate listing average rating
    const allReviews = await Review.find({ listing });
    const avgRating  = allReviews.reduce((sum, r) => sum + r.rating, 0) / allReviews.length;
    await Listing.findByIdAndUpdate(listing, {
      rating:      Math.round(avgRating * 10) / 10,
      reviewCount: allReviews.length,
    });

    await review.populate('user', 'name avatar');
    res.status(201).json({ success: true, review });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc  Get reviews for a listing
// @route GET /api/reviews/listing/:listingId
exports.getListingReviews = async (req, res) => {
  try {
    const reviews = await Review.find({ listing: req.params.listingId })
      .populate('user', 'name avatar')
      .sort('-createdAt');
    res.json({ success: true, reviews, count: reviews.length });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc  Delete review (author only or admin)
// @route DELETE /api/reviews/:id
exports.deleteReview = async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);
    if (!review) return res.status(404).json({ success: false, message: 'Review not found' });

    const isAuthor = review.user.toString() === req.user._id.toString();
    const isAdmin  = req.user.role === 'admin';
    if (!isAuthor && !isAdmin) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    await review.deleteOne();

    // Recalculate
    const allReviews = await Review.find({ listing: review.listing });
    const avgRating  = allReviews.length
      ? allReviews.reduce((sum, r) => sum + r.rating, 0) / allReviews.length
      : 0;
    await Listing.findByIdAndUpdate(review.listing, {
      rating:      Math.round(avgRating * 10) / 10,
      reviewCount: allReviews.length,
    });

    res.json({ success: true, message: 'Review deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};