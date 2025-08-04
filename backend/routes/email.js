const express = require('express');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const { auth, requireAdmin } = require('../middleware/auth');
const sendEmail = require('../utils/email');

const router = express.Router();

// @route   POST /api/email/send-announcement
// @desc    Send announcement email to all users
// @access  Private (Admin)
router.post('/send-announcement', [
  auth,
  requireAdmin,
  body('subject').trim().isLength({ min: 3 }).withMessage('Subject must be at least 3 characters'),
  body('message').isLength({ min: 10 }).withMessage('Message must be at least 10 characters'),
  body('recipients').isIn(['all', 'students', 'instructors', 'admins']).withMessage('Invalid recipient type')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { subject, message, recipients } = req.body;

    // Build query based on recipients
    let query = { isActive: true, isEmailVerified: true };
    if (recipients === 'students') {
      query.role = 'student';
    } else if (recipients === 'instructors') {
      query.role = 'instructor';
    } else if (recipients === 'admins') {
      query.role = 'admin';
    }

    const users = await User.find(query).select('name email');

    if (users.length === 0) {
      return res.status(400).json({ message: 'No users found to send email to' });
    }

    // Send emails in batches to avoid overwhelming the email service
    const batchSize = 50;
    const batches = [];
    
    for (let i = 0; i < users.length; i += batchSize) {
      batches.push(users.slice(i, i + batchSize));
    }

    let sentCount = 0;
    let failedCount = 0;

    for (const batch of batches) {
      const emailPromises = batch.map(user => 
        sendEmail({
          to: user.email,
          subject: subject,
          template: 'announcement',
          data: {
            name: user.name,
            message: message,
            announcementDate: new Date().toLocaleDateString()
          }
        }).catch(error => {
          console.error(`Failed to send email to ${user.email}:`, error);
          return null;
        })
      );

      const results = await Promise.allSettled(emailPromises);
      
      results.forEach(result => {
        if (result.status === 'fulfilled' && result.value) {
          sentCount++;
        } else {
          failedCount++;
        }
      });

      // Add a small delay between batches
      if (batches.indexOf(batch) < batches.length - 1) {
        await new Promise(resolve => setTimeout(resolve, 1000));
      }
    }

    res.json({
      message: 'Announcement emails sent',
      totalRecipients: users.length,
      sentCount,
      failedCount
    });

  } catch (error) {
    console.error('Send announcement error:', error);
    res.status(500).json({ message: 'Failed to send announcement emails' });
  }
});

// @route   POST /api/email/send-course-notification
// @desc    Send course-related notification
// @access  Private (Admin/Instructor)
router.post('/send-course-notification', [
  auth,
  body('courseId').notEmpty().withMessage('Course ID is required'),
  body('type').isIn(['new-lesson', 'course-update', 'reminder']).withMessage('Invalid notification type'),
  body('message').isLength({ min: 10 }).withMessage('Message must be at least 10 characters')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { courseId, type, message } = req.body;

    // Get enrolled students for the course
    const users = await User.find({
      'enrolledCourses.course': courseId,
      isActive: true,
      isEmailVerified: true
    }).select('name email');

    if (users.length === 0) {
      return res.status(400).json({ message: 'No enrolled students found for this course' });
    }

    const course = await Course.findById(courseId).select('title');
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    let sentCount = 0;
    let failedCount = 0;

    const emailPromises = users.map(user => 
      sendEmail({
        to: user.email,
        subject: `Course Update: ${course.title}`,
        template: 'courseNotification',
        data: {
          name: user.name,
          courseTitle: course.title,
          notificationType: type,
          message: message,
          courseUrl: `${process.env.FRONTEND_URL}/student/courses/${course.slug}`
        }
      }).catch(error => {
        console.error(`Failed to send course notification to ${user.email}:`, error);
        return null;
      })
    );

    const results = await Promise.allSettled(emailPromises);
    
    results.forEach(result => {
      if (result.status === 'fulfilled' && result.value) {
        sentCount++;
      } else {
        failedCount++;
      }
    });

    res.json({
      message: 'Course notification emails sent',
      totalRecipients: users.length,
      sentCount,
      failedCount
    });

  } catch (error) {
    console.error('Send course notification error:', error);
    res.status(500).json({ message: 'Failed to send course notification emails' });
  }
});

// @route   POST /api/email/send-welcome
// @desc    Send welcome email to new user
// @access  Private (Admin)
router.post('/send-welcome', [
  auth,
  requireAdmin,
  body('userId').notEmpty().withMessage('User ID is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const user = await User.findById(req.body.userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    await sendEmail({
      to: user.email,
      subject: 'Welcome to CodeDevh!',
      template: 'welcome',
      data: {
        name: user.name,
        role: user.role,
        dashboardUrl: `${process.env.FRONTEND_URL}/${user.role}/dashboard`
      }
    });

    res.json({
      message: 'Welcome email sent successfully',
      user: {
        name: user.name,
        email: user.email,
        role: user.role
      }
    });

  } catch (error) {
    console.error('Send welcome email error:', error);
    res.status(500).json({ message: 'Failed to send welcome email' });
  }
});

// @route   POST /api/email/send-certificate
// @desc    Send certificate email
// @access  Private
router.post('/send-certificate', [
  auth,
  body('courseId').notEmpty().withMessage('Course ID is required'),
  body('certificateUrl').notEmpty().withMessage('Certificate URL is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { courseId, certificateUrl } = req.body;

    const course = await Course.findById(courseId).select('title');
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    await sendEmail({
      to: req.user.email,
      subject: `Congratulations! You've completed ${course.title}`,
      template: 'courseCompletion',
      data: {
        studentName: req.user.name,
        courseTitle: course.title,
        completionDate: new Date().toLocaleDateString(),
        certificateUrl: certificateUrl
      }
    });

    res.json({
      message: 'Certificate email sent successfully'
    });

  } catch (error) {
    console.error('Send certificate email error:', error);
    res.status(500).json({ message: 'Failed to send certificate email' });
  }
});

// @route   GET /api/email/templates
// @desc    Get available email templates
// @access  Private (Admin)
router.get('/templates', auth, requireAdmin, async (req, res) => {
  try {
    const templates = [
      {
        name: 'welcome',
        subject: 'Welcome to CodeDevh!',
        description: 'Sent to new users upon registration'
      },
      {
        name: 'emailVerification',
        subject: 'Verify your email - CodeDevh',
        description: 'Sent for email verification'
      },
      {
        name: 'passwordReset',
        subject: 'Reset your password - CodeDevh',
        description: 'Sent for password reset'
      },
      {
        name: 'courseEnrollment',
        subject: 'Welcome to [Course Name] - CodeDevh',
        description: 'Sent when user enrolls in a course'
      },
      {
        name: 'courseCompletion',
        subject: 'Congratulations! You\'ve completed [Course Name]',
        description: 'Sent when user completes a course'
      },
      {
        name: 'courseNotification',
        subject: 'Course Update: [Course Name]',
        description: 'Sent for course-related notifications'
      },
      {
        name: 'announcement',
        subject: 'CodeDevh Announcement',
        description: 'Sent for general announcements'
      }
    ];

    res.json({ templates });

  } catch (error) {
    console.error('Get email templates error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router; 