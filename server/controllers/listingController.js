const Listing = require('../models/Listing');

// GET /api/listings — only approved listings for public
exports.getListings = async (req, res) => {
  try {
    const listings = await Listing.find({ status: 'approved' })
      .populate('host', 'name avatar')
      .sort({ featured: -1, rating: -1 });
    res.json({ success: true, listings });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/listings/:id
exports.getListing = async (req, res) => {
  try {
    const listing = await Listing.findById(req.params.id)
      .populate('host', 'name avatar email phone');
    if (!listing)
      return res.status(404).json({ success: false, message: 'Listing not found' });
    res.json({ success: true, listing });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/listings — host creates, defaults to pending
exports.createListing = async (req, res) => {
  try {
    const listing = await Listing.create({
      ...req.body,
      host: req.user._id,
      status: 'pending',
      submittedAt: new Date(),
    });
    res.status(201).json({ success: true, listing });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

// PUT /api/listings/:id
exports.updateListing = async (req, res) => {
  try {
    const listing = await Listing.findByIdAndUpdate(
      req.params.id,
      { ...req.body, status: 'pending' }, // resets to pending on edit
      { new: true }
    );
    if (!listing)
      return res.status(404).json({ success: false, message: 'Listing not found' });
    res.json({ success: true, listing });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// DELETE /api/listings/:id
exports.deleteListing = async (req, res) => {
  try {
    await Listing.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Listing deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/listings/compare?ids=id1,id2,id3
exports.compareListings = async (req, res) => {
  try {
    const ids = req.query.ids?.split(',') || [];
    const listings = await Listing.find({ _id: { $in: ids } })
      .populate('host', 'name avatar');
    res.json({ success: true, listings });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};