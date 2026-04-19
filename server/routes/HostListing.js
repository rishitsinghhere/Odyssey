const express  = require('express');
const router   = express.Router();
const { protect, authorize } = require('../middleware/auth');
const Listing  = require('../models/Listing');
const cloudinary = require('cloudinary').v2;
const multer   = require('multer');

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key:    process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const storage = multer.memoryStorage();
const upload  = multer({ storage, limits: { fileSize: 10 * 1024 * 1024 } }); // 10MB per file

const uploadToCloudinary = (buffer, folder) => new Promise((resolve, reject) => {
  const stream = cloudinary.uploader.upload_stream(
    { folder, resource_type: 'image', transformation: [{ width: 1200, quality: 80 }] },
    (error, result) => { if (error) reject(error); else resolve(result.secure_url); }
  );
  stream.end(buffer);
});

router.use(protect);
router.use(authorize('host', 'admin'));

// ── UPLOAD images (up to 10) ──────────────────────────────────
router.post('/upload-images', upload.array('images', 10), async (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ success: false, message: 'No images uploaded' });
    }
    const urls = await Promise.all(
      req.files.map(f => uploadToCloudinary(f.buffer, 'odyssey/listings'))
    );
    res.json({ success: true, urls });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ── GET host's own listings ───────────────────────────────────
router.get('/my-listings', async (req, res) => {
  try {
    const listings = await Listing.find({ host: req.user.id }).sort({ submittedAt: -1 });
    res.json({ success: true, listings });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ── CREATE listing ────────────────────────────────────────────
router.post('/create', async (req, res) => {
  try {
    const listing = await Listing.create({
      ...req.body,
      host:        req.user.id,
      status:      'pending',
      submittedAt: new Date(),
    });
    res.status(201).json({ success: true, listing });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// ── UPDATE listing (resets to pending) ───────────────────────
router.put('/:id', async (req, res) => {
  try {
    const listing = await Listing.findOne({ _id: req.params.id, host: req.user.id });
    if (!listing) return res.status(404).json({ success: false, message: 'Not found or not yours' });
    const updated = await Listing.findByIdAndUpdate(
      req.params.id,
      { ...req.body, status: 'pending', submittedAt: new Date() },
      { new: true }
    );
    res.json({ success: true, listing: updated });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ── DELETE listing ────────────────────────────────────────────
router.delete('/:id', async (req, res) => {
  try {
    const listing = await Listing.findOneAndDelete({ _id: req.params.id, host: req.user.id });
    if (!listing) return res.status(404).json({ success: false, message: 'Not found or not yours' });
    res.json({ success: true, message: 'Listing deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;