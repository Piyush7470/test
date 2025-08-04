const express = require('express');
const { body, validationResult } = require('express-validator');
const Placement = require('../models/Placement');
const User = require('../models/User');
const { auth, requireAdmin } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/placements
// @desc    Get all active placements
// @access  Public
router.get('/', async (req, res) => {
  try {
    const { 
      page = 1, 
      limit = 10, 
      type, 
      location, 
      search,
      featured 
    } = req.query;

    const query = { isActive: true };

    if (type) query.type = type;
    if (location) query.location = { $regex: location, $options: 'i' };
    if (featured === 'true') query.isFeatured = true;
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { 'company.name': { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { skills: { $in: [new RegExp(search, 'i')] } }
      ];
    }

    const placements = await Placement.find(query)
      .populate('postedBy', 'name avatar')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .exec();

    const total = await Placement.countDocuments(query);

    res.json({
      placements,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });

  } catch (error) {
    console.error('Get placements error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/placements/stats/overview
// @desc    Get placement statistics (Admin only)
// @access  Private (Admin)
router.get('/stats/overview', auth, requireAdmin, async (req, res) => {
  try {
    const totalPlacements = await Placement.countDocuments();
    const activePlacements = await Placement.countDocuments({ isActive: true });
    const totalApplications = await Placement.aggregate([
      { $group: { _id: null, total: { $sum: '$applicationsCount' } } }
    ]);

    const recentPlacements = await Placement.find()
      .select('title company.name location type createdAt')
      .sort({ createdAt: -1 })
      .limit(5);

    const applicationsByStatus = await Placement.aggregate([
      { $unwind: '$applications' },
      { $group: { _id: '$applications.status', count: { $sum: 1 } } }
    ]);

    res.json({
      totalPlacements,
      activePlacements,
      totalApplications: totalApplications[0]?.total || 0,
      recentPlacements,
      applicationsByStatus
    });

  } catch (error) {
    console.error('Get placement stats error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/placements/my-applications
// @desc    Get user's applications
// @access  Private
router.get('/my-applications', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .populate({
        path: 'studentProfile.placementApplications.placement',
        select: 'title company location type deadline'
      });

    const applications = user.studentProfile.placementApplications;

    res.json({ applications });

  } catch (error) {
    console.error('Get my applications error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/placements/:id
// @desc    Get placement by ID
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const placement = await Placement.findById(req.params.id)
      .populate('postedBy', 'name avatar bio')
      .populate('applications.student', 'name email avatar');

    if (!placement) {
      return res.status(404).json({ message: 'Placement not found' });
    }

    // Increment views
    placement.views += 1;
    await placement.save();

    res.json(placement);

  } catch (error) {
    console.error('Get placement error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/placements
// @desc    Create a new placement
// @access  Private (Admin)
router.post('/', [
  auth,
  requireAdmin,
  body('title').trim().isLength({ min: 3 }).withMessage('Title must be at least 3 characters'),
  body('description').isLength({ min: 10 }).withMessage('Description must be at least 10 characters'),
  body('company.name').notEmpty().withMessage('Company name is required'),
  body('type').isIn(['full-time', 'part-time', 'internship', 'contract']).withMessage('Invalid job type'),
  body('location').notEmpty().withMessage('Location is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const placement = new Placement({
      ...req.body,
      postedBy: req.user._id
    });

    await placement.save();

    res.status(201).json({
      message: 'Placement created successfully',
      placement
    });

  } catch (error) {
    console.error('Create placement error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/placements/:id
// @desc    Update placement
// @access  Private (Admin)
router.put('/:id', [
  auth,
  requireAdmin,
  body('title').optional().trim().isLength({ min: 3 }).withMessage('Title must be at least 3 characters'),
  body('description').optional().isLength({ min: 10 }).withMessage('Description must be at least 10 characters')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const placement = await Placement.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!placement) {
      return res.status(404).json({ message: 'Placement not found' });
    }

    res.json({
      message: 'Placement updated successfully',
      placement
    });

  } catch (error) {
    console.error('Update placement error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE /api/placements/:id
// @desc    Delete placement
// @access  Private (Admin)
router.delete('/:id', auth, requireAdmin, async (req, res) => {
  try {
    const placement = await Placement.findByIdAndDelete(req.params.id);

    if (!placement) {
      return res.status(404).json({ message: 'Placement not found' });
    }

    res.json({ message: 'Placement deleted successfully' });

  } catch (error) {
    console.error('Delete placement error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/placements/:id/apply
// @desc    Apply for a placement
// @access  Private
router.post('/:id/apply', [
  auth,
  body('resume').notEmpty().withMessage('Resume is required'),
  body('coverLetter').optional().trim(),
  body('portfolio').optional().trim()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const placement = await Placement.findById(req.params.id);
    if (!placement) {
      return res.status(404).json({ message: 'Placement not found' });
    }

    if (!placement.isActive) {
      return res.status(400).json({ message: 'This placement is no longer active' });
    }

    // Check if already applied
    const alreadyApplied = placement.applications.some(
      app => app.student.toString() === req.user._id.toString()
    );

    if (alreadyApplied) {
      return res.status(400).json({ message: 'You have already applied for this placement' });
    }

    // Add application
    placement.applications.push({
      student: req.user._id,
      appliedAt: new Date(),
      status: 'pending',
      resume: req.body.resume,
      coverLetter: req.body.coverLetter,
      portfolio: req.body.portfolio
    });

    placement.applicationsCount += 1;
    await placement.save();

    res.json({
      message: 'Application submitted successfully',
      application: placement.applications[placement.applications.length - 1]
    });

  } catch (error) {
    console.error('Apply placement error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/placements/:id/applications/:applicationId
// @desc    Update application status (Admin only)
// @access  Private (Admin)
router.put('/:id/applications/:applicationId', [
  auth,
  requireAdmin,
  body('status').isIn(['pending', 'shortlisted', 'interviewed', 'rejected', 'hired']).withMessage('Invalid status'),
  body('feedback').optional().trim(),
  body('interviewDate').optional().isISO8601().withMessage('Invalid interview date')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const placement = await Placement.findById(req.params.id);
    if (!placement) {
      return res.status(404).json({ message: 'Placement not found' });
    }

    const application = placement.applications.id(req.params.applicationId);
    if (!application) {
      return res.status(404).json({ message: 'Application not found' });
    }

    application.status = req.body.status;
    if (req.body.feedback) application.feedback = req.body.feedback;
    if (req.body.interviewDate) application.interviewDate = req.body.interviewDate;

    await placement.save();

    res.json({
      message: 'Application status updated successfully',
      application
    });

  } catch (error) {
    console.error('Update application error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router; 