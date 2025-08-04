const express = require('express');
const { body, validationResult } = require('express-validator');
const Course = require('../models/Course');
const User = require('../models/User');
const { auth, requireInstructor, requireAdmin } = require('../middleware/auth');
const sendEmail = require('../utils/email');

const router = express.Router();

// @route   GET /api/courses
// @desc    Get all published courses
// @access  Public
router.get('/', async (req, res) => {
  try {
    const { 
      page = 1, 
      limit = 10, 
      category, 
      level, 
      search, 
      featured,
      instructor 
    } = req.query;

    const query = { isPublished: true };

    if (category) query.category = category;
    if (level) query.level = level;
    if (featured === 'true') query.isFeatured = true;
    if (instructor) query.instructor = instructor;
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { tags: { $in: [new RegExp(search, 'i')] } }
      ];
    }

    const courses = await Course.find(query)
      .populate('instructor', 'name avatar bio')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .exec();

    const total = await Course.countDocuments(query);

    res.json({
      courses,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });

  } catch (error) {
    console.error('Get courses error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/courses/instructor/my-courses
// @desc    Get instructor's courses
// @access  Private (Instructor)
router.get('/instructor/my-courses', auth, requireInstructor, async (req, res) => {
  try {
    const courses = await Course.find({ instructor: req.user._id })
      .populate('lessons', 'title duration')
      .sort({ createdAt: -1 });

    res.json(courses);

  } catch (error) {
    console.error('Get instructor courses error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/courses/:id
// @desc    Get course by ID
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const course = await Course.findById(req.params.id)
      .populate('instructor', 'name avatar bio instructorProfile')
      .populate('lessons', 'title duration type isFree');

    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    // Increment views
    course.stats.totalViews += 1;
    await course.save();

    res.json(course);

  } catch (error) {
    console.error('Get course error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/courses
// @desc    Create a new course
// @access  Private (Instructor/Admin)
router.post('/', [
  auth,
  requireInstructor,
  body('title').trim().isLength({ min: 3 }).withMessage('Title must be at least 3 characters'),
  body('description').isLength({ min: 10 }).withMessage('Description must be at least 10 characters'),
  body('category').isIn(['programming', 'design', 'business', 'marketing', 'data-science', 'other']).withMessage('Invalid category'),
  body('level').isIn(['beginner', 'intermediate', 'advanced']).withMessage('Invalid level'),
  body('price').isNumeric().withMessage('Price must be a number'),
  body('duration').isNumeric().withMessage('Duration must be a number')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const courseData = {
      ...req.body,
      instructor: req.user._id
    };

    const course = new Course(courseData);
    await course.save();

    res.status(201).json({
      message: 'Course created successfully',
      course
    });

  } catch (error) {
    console.error('Create course error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/courses/:id
// @desc    Update course
// @access  Private (Instructor/Admin)
router.put('/:id', [
  auth,
  requireInstructor,
  body('title').optional().trim().isLength({ min: 3 }).withMessage('Title must be at least 3 characters'),
  body('description').optional().isLength({ min: 10 }).withMessage('Description must be at least 10 characters')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const course = await Course.findById(req.params.id);

    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    // Check if user is instructor or admin
    if (course.instructor.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to update this course' });
    }

    const updatedCourse = await Course.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    res.json({
      message: 'Course updated successfully',
      course: updatedCourse
    });

  } catch (error) {
    console.error('Update course error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE /api/courses/:id
// @desc    Delete course
// @access  Private (Instructor/Admin)
router.delete('/:id', auth, requireInstructor, async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);

    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    // Check if user is instructor or admin
    if (course.instructor.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to delete this course' });
    }

    await Course.findByIdAndDelete(req.params.id);

    res.json({ message: 'Course deleted successfully' });

  } catch (error) {
    console.error('Delete course error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/courses/:id/enroll
// @desc    Enroll in a course
// @access  Private
router.post('/:id/enroll', auth, async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    if (!course.isPublished) {
      return res.status(400).json({ message: 'Course is not published' });
    }

    const user = await User.findById(req.user._id);
    
    // Check if already enrolled
    const isEnrolled = user.enrolledCourses.some(
      enrollment => enrollment.course.toString() === req.params.id
    );

    if (isEnrolled) {
      return res.status(400).json({ message: 'Already enrolled in this course' });
    }

    // Add course to user's enrolled courses
    user.enrolledCourses.push({
      course: req.params.id,
      enrolledAt: new Date(),
      progress: 0,
      completedLessons: [],
      certificates: []
    });

    await user.save();

    // Increment course enrollment count
    course.enrollmentCount += 1;
    await course.save();

    // Send enrollment email
    const instructor = await User.findById(course.instructor);
    await sendEmail({
      to: user.email,
      template: 'courseEnrollment',
      data: {
        studentName: user.name,
        courseTitle: course.title,
        instructorName: instructor.name,
        duration: course.durationHours + ' hours',
        totalLessons: course.lessons.length,
        courseUrl: `${process.env.FRONTEND_URL}/student/courses/${course.slug}`
      }
    });

    res.json({
      message: 'Successfully enrolled in course',
      enrollment: user.enrolledCourses[user.enrolledCourses.length - 1]
    });

  } catch (error) {
    console.error('Enroll error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/courses/:id/progress
// @desc    Get course progress for enrolled user
// @access  Private
router.get('/:id/progress', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const enrollment = user.enrolledCourses.find(
      e => e.course.toString() === req.params.id
    );

    if (!enrollment) {
      return res.status(404).json({ message: 'Not enrolled in this course' });
    }

    const course = await Course.findById(req.params.id).populate('lessons');
    
    // Calculate progress
    const totalLessons = course.lessons.length;
    const completedLessons = enrollment.completedLessons.length;
    const progress = totalLessons > 0 ? (completedLessons / totalLessons) * 100 : 0;

    res.json({
      enrollment,
      progress,
      totalLessons,
      completedLessons,
      remainingLessons: totalLessons - completedLessons
    });

  } catch (error) {
    console.error('Get progress error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/courses/:id/complete-lesson
// @desc    Mark lesson as completed
// @access  Private
router.post('/:id/complete-lesson', auth, async (req, res) => {
  try {
    const { lessonId } = req.body;

    const user = await User.findById(req.user._id);
    const enrollment = user.enrolledCourses.find(
      e => e.course.toString() === req.params.id
    );

    if (!enrollment) {
      return res.status(404).json({ message: 'Not enrolled in this course' });
    }

    // Add lesson to completed lessons if not already completed
    if (!enrollment.completedLessons.includes(lessonId)) {
      enrollment.completedLessons.push(lessonId);
      
      // Update progress
      const course = await Course.findById(req.params.id);
      const totalLessons = course.lessons.length;
      enrollment.progress = (enrollment.completedLessons.length / totalLessons) * 100;

      await user.save();
    }

    res.json({
      message: 'Lesson marked as completed',
      enrollment
    });

  } catch (error) {
    console.error('Complete lesson error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router; 