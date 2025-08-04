const express = require('express');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const Course = require('../models/Course');
const Placement = require('../models/Placement');
const { auth, requireAdmin } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/admin/dashboard
// @desc    Get admin dashboard statistics
// @access  Private (Admin)
router.get('/dashboard', auth, requireAdmin, async (req, res) => {
  try {
    // User statistics
    const totalUsers = await User.countDocuments();
    const totalStudents = await User.countDocuments({ role: 'student' });
    const totalInstructors = await User.countDocuments({ role: 'instructor' });
    const activeUsers = await User.countDocuments({ isActive: true });
    const verifiedUsers = await User.countDocuments({ isEmailVerified: true });

    // Course statistics
    const totalCourses = await Course.countDocuments();
    const publishedCourses = await Course.countDocuments({ isPublished: true });
    const totalEnrollments = await Course.aggregate([
      { $group: { _id: null, total: { $sum: '$enrollmentCount' } } }
    ]);

    // Placement statistics
    const totalPlacements = await Placement.countDocuments();
    const activePlacements = await Placement.countDocuments({ isActive: true });
    const totalApplications = await Placement.aggregate([
      { $group: { _id: null, total: { $sum: '$applicationsCount' } } }
    ]);

    // Recent activity
    const recentUsers = await User.find()
      .select('name email role createdAt')
      .sort({ createdAt: -1 })
      .limit(5);

    const recentCourses = await Course.find()
      .select('title instructor enrollmentCount createdAt')
      .populate('instructor', 'name')
      .sort({ createdAt: -1 })
      .limit(5);

    const recentPlacements = await Placement.find()
      .select('title company.name location type createdAt')
      .sort({ createdAt: -1 })
      .limit(5);

    // Monthly growth data (last 6 months)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const monthlyUserGrowth = await User.aggregate([
      { $match: { createdAt: { $gte: sixMonthsAgo } } },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' }
          },
          count: { $sum: 1 }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]);

    const monthlyCourseGrowth = await Course.aggregate([
      { $match: { createdAt: { $gte: sixMonthsAgo } } },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' }
          },
          count: { $sum: 1 }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]);

    res.json({
      stats: {
        users: {
          total: totalUsers,
          students: totalStudents,
          instructors: totalInstructors,
          active: activeUsers,
          verified: verifiedUsers
        },
        courses: {
          total: totalCourses,
          published: publishedCourses,
          totalEnrollments: totalEnrollments[0]?.total || 0
        },
        placements: {
          total: totalPlacements,
          active: activePlacements,
          totalApplications: totalApplications[0]?.total || 0
        }
      },
      recentActivity: {
        users: recentUsers,
        courses: recentCourses,
        placements: recentPlacements
      },
      growth: {
        users: monthlyUserGrowth,
        courses: monthlyCourseGrowth
      }
    });

  } catch (error) {
    console.error('Get admin dashboard error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/admin/analytics
// @desc    Get detailed analytics
// @access  Private (Admin)
router.get('/analytics', auth, requireAdmin, async (req, res) => {
  try {
    const { period = '30' } = req.query;
    const daysAgo = new Date();
    daysAgo.setDate(daysAgo.getDate() - parseInt(period));

    // User analytics
    const newUsers = await User.countDocuments({ createdAt: { $gte: daysAgo } });
    const activeUsers = await User.countDocuments({ lastLogin: { $gte: daysAgo } });

    // Course analytics
    const newCourses = await Course.countDocuments({ createdAt: { $gte: daysAgo } });
    const courseViews = await Course.aggregate([
      { $match: { createdAt: { $gte: daysAgo } } },
      { $group: { _id: null, total: { $sum: '$stats.totalViews' } } }
    ]);

    // Top performing courses
    const topCourses = await Course.find()
      .select('title instructor enrollmentCount rating stats.totalViews')
      .populate('instructor', 'name')
      .sort({ enrollmentCount: -1 })
      .limit(10);

    // User engagement by role
    const userEngagement = await User.aggregate([
      {
        $group: {
          _id: '$role',
          count: { $sum: 1 },
          activeCount: {
            $sum: {
              $cond: [{ $gte: ['$lastLogin', daysAgo] }, 1, 0]
            }
          }
        }
      }
    ]);

    // Course completion rates
    const courseCompletion = await Course.aggregate([
      {
        $project: {
          title: 1,
          enrollmentCount: 1,
          completionRate: '$stats.completionRate'
        }
      },
      { $sort: { completionRate: -1 } },
      { $limit: 10 }
    ]);

    res.json({
      period: parseInt(period),
      analytics: {
        newUsers,
        activeUsers,
        newCourses,
        courseViews: courseViews[0]?.total || 0
      },
      topCourses,
      userEngagement,
      courseCompletion
    });

  } catch (error) {
    console.error('Get analytics error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/admin/settings
// @desc    Update admin settings
// @access  Private (Admin)
router.post('/settings', [
  auth,
  requireAdmin,
  body('siteName').optional().trim(),
  body('siteDescription').optional().trim(),
  body('contactEmail').optional().isEmail().withMessage('Invalid email'),
  body('maintenanceMode').optional().isBoolean().withMessage('Invalid maintenance mode setting')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    // Here you would typically save settings to a database
    // For now, we'll just return a success message
    res.json({
      message: 'Settings updated successfully',
      settings: req.body
    });

  } catch (error) {
    console.error('Update settings error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/admin/settings
// @desc    Get admin settings
// @access  Private (Admin)
router.get('/settings', auth, requireAdmin, async (req, res) => {
  try {
    // Here you would typically get settings from a database
    const settings = {
      siteName: 'CodeDevh',
      siteDescription: 'Learn, Grow, Succeed',
      contactEmail: 'admin@codedevh.com',
      maintenanceMode: false,
      features: {
        courseEnrollment: true,
        certificateGeneration: true,
        placementServices: true,
        emailNotifications: true
      }
    };

    res.json({ settings });

  } catch (error) {
    console.error('Get settings error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/admin/backup
// @desc    Create database backup
// @access  Private (Admin)
router.post('/backup', auth, requireAdmin, async (req, res) => {
  try {
    // Here you would implement database backup logic
    // For now, we'll just return a success message
    res.json({
      message: 'Database backup created successfully',
      backupId: Date.now().toString(),
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Create backup error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/admin/logs
// @desc    Get system logs
// @access  Private (Admin)
router.get('/logs', auth, requireAdmin, async (req, res) => {
  try {
    const { page = 1, limit = 50, level } = req.query;

    // Here you would typically get logs from a logging service
    // For now, we'll return mock data
    const logs = [
      {
        timestamp: new Date().toISOString(),
        level: 'info',
        message: 'System started successfully',
        details: { component: 'server' }
      },
      {
        timestamp: new Date(Date.now() - 60000).toISOString(),
        level: 'info',
        message: 'User registered',
        details: { userId: '123', email: 'user@example.com' }
      }
    ];

    res.json({
      logs,
      totalPages: 1,
      currentPage: page,
      total: logs.length
    });

  } catch (error) {
    console.error('Get logs error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router; 