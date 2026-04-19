const express = require('express');
const router  = express.Router();
const { protect, authorize } = require('../middleware/auth');
const User = require('../models/User');
const cloudinary = require('cloudinary').v2;
const multer = require('multer');

// Configure cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key:    process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// Multer for file uploads (memory storage, then upload to cloudinary)
const storage = multer.memoryStorage();
const upload  = multer({ storage, limits: { fileSize: 5 * 1024 * 1024 } }); // 5MB

// Helper: upload buffer to cloudinary
const uploadToCloudinary = (buffer, folder) => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder, resource_type: 'auto' },
      (error, result) => {
        if (error) reject(error);
        else resolve(result.secure_url);
      }
    );
    stream.end(buffer);
  });
};

// ── GET my host profile ────────────────────────────────────────
router.get('/profile', protect, authorize('host', 'admin'), async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    res.json({ success: true, user });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ── UPDATE host profile (no docs) ────────────────────────────
router.put('/profile', protect, authorize('host', 'admin'), async (req, res) => {
  try {
    const {
      phone, bio, hostBio, businessName, gstNumber,
      languages, responseTime, aadhaarNumber, panNumber,
      bankAccount, ifscCode,
    } = req.body;

    const user = await User.findByIdAndUpdate(
      req.user._id,
      {
        phone, bio,
        'hostProfile.hostBio':       hostBio,
        'hostProfile.businessName':  businessName,
        'hostProfile.gstNumber':     gstNumber,
        'hostProfile.languages':     languages,
        'hostProfile.responseTime':  responseTime,
        'hostProfile.aadhaarNumber': aadhaarNumber,
        'hostProfile.panNumber':     panNumber,
        'hostProfile.bankAccount':   bankAccount,
        'hostProfile.ifscCode':      ifscCode,
      },
      { new: true }
    ).select('-password');

    // If profile filled enough, set to pending
    if (aadhaarNumber && phone) {
      await User.findByIdAndUpdate(req.user._id, {
        'hostProfile.verificationStatus': 'pending',
      });
    }

    res.json({ success: true, user });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ── UPLOAD verification document ─────────────────────────────
router.post('/upload-doc', protect, authorize('host', 'admin'),
  upload.single('document'), async (req, res) => {
    try {
      const { docType } = req.body; // 'aadhaar' | 'pan'
      if (!req.file) return res.status(400).json({ success: false, message: 'No file uploaded' });

      const url = await uploadToCloudinary(req.file.buffer, 'odyssey/host-docs');

      const field = docType === 'pan' ? 'hostProfile.panDoc' : 'hostProfile.aadhaarDoc';
      const user = await User.findByIdAndUpdate(
        req.user._id,
        { [field]: url, 'hostProfile.verificationStatus': 'pending' },
        { new: true }
      ).select('-password');

      res.json({ success: true, url, user });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  }
);

// ── ADMIN: Get all hosts pending verification ─────────────────
router.get('/pending', protect, authorize('admin'), async (req, res) => {
  try {
    const hosts = await User.find({
      role: 'host',
      'hostProfile.verificationStatus': 'pending',
    }).select('-password');
    res.json({ success: true, hosts });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ── ADMIN: Get all hosts ──────────────────────────────────────
router.get('/all-hosts', protect, authorize('admin'), async (req, res) => {
  try {
    const hosts = await User.find({ role: 'host' }).select('-password');
    res.json({ success: true, hosts });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ── ADMIN: Verify a host ──────────────────────────────────────
router.put('/verify/:userId', protect, authorize('admin'), async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.params.userId,
      {
        'hostProfile.isVerified':          true,
        'hostProfile.verificationStatus':  'verified',
        'hostProfile.verifiedAt':          new Date(),
        'hostProfile.verifiedBy':          req.user._id,
        'hostProfile.rejectionNote':       '',
      },
      { new: true }
    ).select('-password');
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    res.json({ success: true, user });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ── ADMIN: Reject host verification ──────────────────────────
router.put('/reject/:userId', protect, authorize('admin'), async (req, res) => {
  try {
    const { reason } = req.body;
    const user = await User.findByIdAndUpdate(
      req.params.userId,
      {
        'hostProfile.isVerified':          false,
        'hostProfile.verificationStatus':  'rejected',
        'hostProfile.rejectionNote':       reason || 'Documents incomplete',
      },
      { new: true }
    ).select('-password');
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    res.json({ success: true, user });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;