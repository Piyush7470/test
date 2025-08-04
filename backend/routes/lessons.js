const express = require('express');
const { body, validationResult } = require('express-validator');
const Lesson = require('../models/Lesson');
const Course = require('../models/Course');
const { auth, requireInstructor } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/lessons/course/:courseId
// @desc    Get lessons for a course
// @access  Public
router.get('/course/:courseId', async (req, res) => {
  try {
    const lessons = await Lesson.find({ 
      course: req.params.courseId,
      isPublished: true 
    })
    .sort({ order: 1 })
    .select('-content.quiz.questions.correctAnswer');

    res.json(lessons);
  } catch (error) {
    console.error('Get lessons error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/lessons/:id
// @desc    Get lesson by ID
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const lesson = await Lesson.findById(req.params.id)
      .populate('course', 'title instructor');

    if (!lesson) {
      return res.status(404).json({ message: 'Lesson not found' });
    }

    // Increment views
    lesson.views += 1;
    await lesson.save();

    res.json(lesson);
  } catch (error) {
    console.error('Get lesson error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/lessons
// @desc    Create a new lesson
// @access  Private (Instructor)
router.post('/', [
  auth,
  requireInstructor,
  body('title').trim().isLength({ min: 3 }).withMessage('Title must be at least 3 characters'),
  body('description').isLength({ min: 10 }).withMessage('Description must be at least 10 characters'),
  body('course').notEmpty().withMessage('Course ID is required'),
  body('type').isIn(['video', 'text', 'quiz', 'assignment']).withMessage('Invalid lesson type'),
  body('order').isNumeric().withMessage('Order must be a number')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    // Check if course exists and user is the instructor
    const course = await Course.findById(req.body.course);
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    if (course.instructor.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to add lessons to this course' });
    }

    const lesson = new Lesson({
      ...req.body,
      course: req.body.course
    });

    await lesson.save();

    // Add lesson to course
    course.lessons.push(lesson._id);
    await course.save();

    res.status(201).json({
      message: 'Lesson created successfully',
      lesson
    });

  } catch (error) {
    console.error('Create lesson error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/lessons/:id
// @desc    Update lesson
// @access  Private (Instructor)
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

    const lesson = await Lesson.findById(req.params.id);
    if (!lesson) {
      return res.status(404).json({ message: 'Lesson not found' });
    }

    // Check if user is the instructor of the course
    const course = await Course.findById(lesson.course);
    if (course.instructor.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to update this lesson' });
    }

    const updatedLesson = await Lesson.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    res.json({
      message: 'Lesson updated successfully',
      lesson: updatedLesson
    });

  } catch (error) {
    console.error('Update lesson error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE /api/lessons/:id
// @desc    Delete lesson
// @access  Private (Instructor)
router.delete('/:id', auth, requireInstructor, async (req, res) => {
  try {
    const lesson = await Lesson.findById(req.params.id);
    if (!lesson) {
      return res.status(404).json({ message: 'Lesson not found' });
    }

    // Check if user is the instructor of the course
    const course = await Course.findById(lesson.course);
    if (course.instructor.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to delete this lesson' });
    }

    // Remove lesson from course
    course.lessons = course.lessons.filter(l => l.toString() !== req.params.id);
    await course.save();

    await Lesson.findByIdAndDelete(req.params.id);

    res.json({ message: 'Lesson deleted successfully' });

  } catch (error) {
    console.error('Delete lesson error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/lessons/:id/quiz-submit
// @desc    Submit quiz answers
// @access  Private
router.post('/:id/quiz-submit', auth, async (req, res) => {
  try {
    const { answers } = req.body;

    const lesson = await Lesson.findById(req.params.id);
    if (!lesson || lesson.type !== 'quiz') {
      return res.status(404).json({ message: 'Quiz not found' });
    }

    const questions = lesson.content.quiz.questions;
    let correctAnswers = 0;

    answers.forEach((answer, index) => {
      if (questions[index] && answer === questions[index].correctAnswer) {
        correctAnswers++;
      }
    });

    const score = (correctAnswers / questions.length) * 100;
    const passed = score >= lesson.content.quiz.passingScore;

    res.json({
      score,
      passed,
      totalQuestions: questions.length,
      correctAnswers,
      passingScore: lesson.content.quiz.passingScore
    });

  } catch (error) {
    console.error('Quiz submit error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/lessons/:id/assignment-submit
// @desc    Submit assignment
// @access  Private
router.post('/:id/assignment-submit', auth, async (req, res) => {
  try {
    const { submission, submissionType } = req.body;

    const lesson = await Lesson.findById(req.params.id);
    if (!lesson || lesson.type !== 'assignment') {
      return res.status(404).json({ message: 'Assignment not found' });
    }

    // Here you would typically save the submission to a database
    // For now, we'll just return a success message
    res.json({
      message: 'Assignment submitted successfully',
      submissionId: Date.now().toString()
    });

  } catch (error) {
    console.error('Assignment submit error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/lessons/:id/reorder
// @desc    Reorder lessons
// @access  Private (Instructor)
router.put('/:id/reorder', [
  auth,
  requireInstructor,
  body('newOrder').isNumeric().withMessage('New order must be a number')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const lesson = await Lesson.findById(req.params.id);
    if (!lesson) {
      return res.status(404).json({ message: 'Lesson not found' });
    }

    // Check if user is the instructor of the course
    const course = await Course.findById(lesson.course);
    if (course.instructor.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to reorder this lesson' });
    }

    lesson.order = req.body.newOrder;
    await lesson.save();

    res.json({
      message: 'Lesson reordered successfully',
      lesson
    });

  } catch (error) {
    console.error('Reorder lesson error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router; 