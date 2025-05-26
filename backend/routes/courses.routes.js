const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth.middleware');
const Course = require('../models/Course');

// @route   GET api/courses
// @desc    Get all courses for the current user
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    console.log('Fetching courses for user:', req.user._id);
    const courses = await Course.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json(courses);
  } catch (err) {
    console.error('Error fetching courses:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST api/courses
// @desc    Create a new course
// @access  Private
router.post('/', auth, async (req, res) => {
  try {
    const { title, description, price, currency } = req.body;

    // Create new course
    const newCourse = new Course({
      title,
      description,
      price,
      currency,
      user: req.user._id
    });

    const course = await newCourse.save();
    res.json(course);
  } catch (err) {
    console.error('Error creating course:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET api/courses/:id
// @desc    Get course by ID
// @access  Private
router.get('/:id', auth, async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);

    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    // Make sure user owns the course
    if (course.user.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    res.json(course);
  } catch (err) {
    console.error('Error fetching course:', err);
    if (err.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Course not found' });
    }
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT api/courses/:id
// @desc    Update a course
// @access  Private
router.put('/:id', auth, async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);

    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    // Make sure user owns the course
    if (course.user.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    // Update course fields
    const { title, description, price, currency } = req.body;
    if (title) course.title = title;
    if (description) course.description = description;
    if (price) course.price = price;
    if (currency) course.currency = currency;

    await course.save();
    res.json(course);
  } catch (err) {
    console.error('Error updating course:', err);
    if (err.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Course not found' });
    }
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE api/courses/:id
// @desc    Delete a course
// @access  Private
router.delete('/:id', auth, async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);

    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    // Make sure user owns the course
    if (course.user.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    await course.remove();
    res.json({ message: 'Course removed' });
  } catch (err) {
    console.error('Error deleting course:', err);
    if (err.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Course not found' });
    }
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
