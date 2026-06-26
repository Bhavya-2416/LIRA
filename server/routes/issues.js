const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const Issue = require('../models/Issue');
const { protect, adminOnly } = require('../middleware/auth');

// Make sure upload directory exists
const uploadDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Multer Storage Configuration
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

// File Filter for Images
const fileFilter = (req, file, cb) => {
  if (file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new Error('Only image files are allowed!'), false);
  }
};

const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 } // 5MB limit
});

// @desc    Report a new issue
// @route   POST /api/issues
// @access  Private (Citizen or Admin)
router.post('/', protect, upload.single('photo'), async (req, res) => {
  const { title, description, category, location, latitude, longitude } = req.body;

  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Please upload a photo of the issue' });
    }

    const photoUrl = `/uploads/${req.file.filename}`;

    const issue = await Issue.create({
      title,
      description,
      category,
      location,
      latitude: latitude ? parseFloat(latitude) : undefined,
      longitude: longitude ? parseFloat(longitude) : undefined,
      photoUrl,
      reporter: req.user.id,
      status: 'pending'
    });

    res.status(201).json({ success: true, data: issue });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @desc    Get all issues
// @route   GET /api/issues
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    let query = {};

    // If request contains query param 'myIssues=true', filter by reporter
    if (req.query.myIssues === 'true') {
      query.reporter = req.user.id;
    }

    // Filter by status if provided (e.g. pending, resolved)
    if (req.query.status) {
      query.status = req.query.status;
    }

    const issues = await Issue.find(query)
      .populate('reporter', 'name email')
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, count: issues.length, data: issues });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @desc    Get single issue
// @route   GET /api/issues/:id
// @access  Private
router.get('/:id', protect, async (req, res) => {
  try {
    const issue = await Issue.findById(req.params.id).populate('reporter', 'name email');

    if (!issue) {
      return res.status(404).json({ success: false, message: 'Issue not found' });
    }

    res.status(200).json({ success: true, data: issue });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @desc    Resolve an issue (Admin only)
// @route   PUT /api/issues/:id/resolve
// @access  Private (Admin only)
router.put('/:id/resolve', protect, adminOnly, upload.single('resolvedPhoto'), async (req, res) => {
  const { resolutionNotes } = req.body;

  try {
    const issue = await Issue.findById(req.params.id);

    if (!issue) {
      return res.status(404).json({ success: false, message: 'Issue not found' });
    }

    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Please upload a resolution proof photo' });
    }

    if (!resolutionNotes) {
      return res.status(400).json({ success: false, message: 'Please add resolution notes' });
    }

    const resolvedPhotoUrl = `/uploads/${req.file.filename}`;

    issue.status = 'resolved';
    issue.resolvedPhotoUrl = resolvedPhotoUrl;
    issue.resolutionNotes = resolutionNotes;
    issue.resolvedAt = Date.now();

    await issue.save();

    res.status(200).json({ success: true, data: issue });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
