const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth.middleware');
const Course = require('../models/course.model');
const crypto = require('crypto');

// Get all courses
router.get('/', async (req, res) => {
  try {
    const courses = await Course.find({ published: true })
      .select('-lessons -modules')
      .populate('instructor', 'name');
    res.json(courses);
  } catch (error) {
    console.error('Get courses error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get course by ID
router.get('/:id', async (req, res) => {
  try {
    const course = await Course.findById(req.params.id)
      .populate('instructor', 'name email');
    
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }
    
    res.json(course);
  } catch (error) {
    console.error('Get course error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Create a new course (protected route)
router.post('/', auth, async (req, res) => {
  try {
    const { title, description, price, category, thumbnail } = req.body;
    
    const newCourse = new Course({
      title,
      description,
      price,
      category,
      thumbnail,
      instructor: req.user._id,
      modules: []
    });
    
    const savedCourse = await newCourse.save();
    res.status(201).json(savedCourse);
  } catch (error) {
    console.error('Create course error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update a course (protected route)
router.put('/:id', auth, async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }
    
    // Check if user is the course instructor
    if (course.instructor.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'Not authorized' });
    }
    
    const updatedCourse = await Course.findByIdAndUpdate(
      req.params.id,
      { ...req.body, updatedAt: Date.now() },
      { new: true }
    );
    
    res.json(updatedCourse);
  } catch (error) {
    console.error('Update course error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete a course (protected route)
router.delete('/:id', auth, async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }
    
    // Check if user is the course instructor
    if (course.instructor.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'Not authorized' });
    }
    
    await Course.findByIdAndDelete(req.params.id);
    res.json({ message: 'Course deleted' });
  } catch (error) {
    console.error('Delete course error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Generate a preview link for a course (protected route)
router.post('/:id/preview', auth, async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }
    
    // Check if user is the course instructor
    if (course.instructor.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'Not authorized' });
    }
    
    // Generate a random token for the preview link
    const previewToken = crypto.randomBytes(20).toString('hex');
    
    // Set expiration date (default: 7 days from now)
    const expirationDays = req.body.expirationDays || 7;
    const previewExpiration = new Date();
    previewExpiration.setDate(previewExpiration.getDate() + expirationDays);
    
    // Update preview settings if provided
    const previewSettings = {
      allowComments: req.body.allowComments !== undefined ? req.body.allowComments : true,
      showPricing: req.body.showPricing !== undefined ? req.body.showPricing : true,
      accessibleLessons: req.body.accessibleLessons || 1
    };
    
    // Update the course with preview information
    const updatedCourse = await Course.findByIdAndUpdate(
      req.params.id,
      {
        previewEnabled: true,
        previewToken,
        previewExpiration,
        previewSettings,
        updatedAt: Date.now()
      },
      { new: true }
    );
    
    // Create the preview URL
    const previewUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/course-preview/${course._id}/${previewToken}`;
    
    res.json({
      message: 'Preview link generated successfully',
      previewUrl,
      expiresAt: previewExpiration
    });
  } catch (error) {
    console.error('Generate preview error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Disable preview for a course (protected route)
router.delete('/:id/preview', auth, async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }
    
    // Check if user is the course instructor
    if (course.instructor.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'Not authorized' });
    }
    
    // Update the course to disable preview
    await Course.findByIdAndUpdate(
      req.params.id,
      {
        previewEnabled: false,
        previewToken: null,
        previewExpiration: null,
        updatedAt: Date.now()
      }
    );
    
    res.json({ message: 'Preview disabled successfully' });
  } catch (error) {
    console.error('Disable preview error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Access a course preview (public route)
router.get('/:id/preview/:token', async (req, res) => {
  try {
    const { id, token } = req.params;
    
    // Find the course by ID
    const course = await Course.findById(id)
      .populate('instructor', 'name email');
    
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }
    
    // Check if preview is enabled and token is valid
    if (!course.previewEnabled || course.previewToken !== token) {
      return res.status(401).json({ message: 'Invalid preview link' });
    }
    
    // Check if preview has expired
    if (course.previewExpiration < Date.now()) {
      return res.status(401).json({ message: 'Preview link has expired' });
    }
    
    // Prepare preview data based on settings
    const previewData = {
      _id: course._id,
      title: course.title,
      description: course.description,
      instructor: course.instructor,
      category: course.category,
      thumbnail: course.thumbnail,
      createdAt: course.createdAt,
      updatedAt: course.updatedAt,
      previewSettings: course.previewSettings,
      previewExpiration: course.previewExpiration
    };
    
    // Include pricing if allowed in preview settings
    if (course.previewSettings.showPricing) {
      previewData.price = course.price;
    }
    
    // Include accessible lessons based on preview settings
    if (course.modules && course.modules.length > 0) {
      const accessibleCount = Math.min(course.previewSettings.accessibleLessons, course.modules.length);
      previewData.modules = course.modules.slice(0, accessibleCount);
      previewData.totalModules = course.modules.length;
    } else {
      previewData.modules = [];
      previewData.totalModules = 0;
    }
    
    res.json(previewData);
  } catch (error) {
    console.error('Access preview error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Check course completion status (protected route)
router.get('/:id/completion-status', auth, async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }
    
    // Check if user is the course instructor
    if (course.instructor.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'Not authorized' });
    }
    
    // Check completion requirements
    const completionRequirements = {
      hasThumbnail: !!course.thumbnail,
      hasDescription: !!course.description && course.description.length >= 100,
      hasModules: course.modules && course.modules.length > 0,
      meetsMinimumModules: course.modules && course.modules.length >= course.completionRequirements.minimumModules
    };
    
    // Update course completion status
    const isComplete = Object.values(completionRequirements).every(val => val === true);
    
    // Update the course with completion status
    await Course.findByIdAndUpdate(
      req.params.id,
      {
        isComplete,
        'completionRequirements.hasThumbnail': completionRequirements.hasThumbnail,
        'completionRequirements.hasDescription': completionRequirements.hasDescription,
        'completionRequirements.hasModules': completionRequirements.hasModules,
        updatedAt: Date.now()
      }
    );
    
    res.json({
      isComplete,
      completionRequirements,
      publishStatus: course.publishStatus
    });
  } catch (error) {
    console.error('Check completion status error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Submit course for review (protected route)
router.post('/:id/submit', auth, async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }
    
    // Check if user is the course instructor
    if (course.instructor.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'Not authorized' });
    }
    
    // Check if course is already published or submitted
    if (['submitted', 'approved', 'published'].includes(course.publishStatus)) {
      return res.status(400).json({ message: `Course is already ${course.publishStatus}` });
    }
    
    // Check completion status
    if (!course.isComplete) {
      return res.status(400).json({ message: 'Course is not complete. Please fulfill all requirements before submitting.' });
    }
    
    // Update course status to submitted
    const updatedCourse = await Course.findByIdAndUpdate(
      req.params.id,
      {
        publishStatus: 'submitted',
        publishNotes: req.body.notes || '',
        updatedAt: Date.now()
      },
      { new: true }
    );
    
    res.json({
      message: 'Course submitted for review successfully',
      publishStatus: updatedCourse.publishStatus
    });
  } catch (error) {
    console.error('Submit course error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Approve course (admin only)
router.post('/:id/approve', auth, async (req, res) => {
  try {
    // Check if user is admin
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied. Admin privileges required.' });
    }
    
    const course = await Course.findById(req.params.id);
    
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }
    
    // Check if course is submitted
    if (course.publishStatus !== 'submitted') {
      return res.status(400).json({ message: 'Course must be submitted before it can be approved' });
    }
    
    // Update course status to approved
    const updatedCourse = await Course.findByIdAndUpdate(
      req.params.id,
      {
        publishStatus: 'approved',
        reviewedBy: req.user._id,
        reviewedAt: Date.now(),
        publishNotes: req.body.notes || '',
        updatedAt: Date.now()
      },
      { new: true }
    );
    
    res.json({
      message: 'Course approved successfully',
      publishStatus: updatedCourse.publishStatus
    });
  } catch (error) {
    console.error('Approve course error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Reject course (admin only)
router.post('/:id/reject', auth, async (req, res) => {
  try {
    // Check if user is admin
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied. Admin privileges required.' });
    }
    
    const course = await Course.findById(req.params.id);
    
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }
    
    // Check if course is submitted
    if (course.publishStatus !== 'submitted') {
      return res.status(400).json({ message: 'Course must be submitted before it can be rejected' });
    }
    
    // Validate rejection reason
    if (!req.body.notes) {
      return res.status(400).json({ message: 'Rejection reason is required' });
    }
    
    // Update course status to rejected
    const updatedCourse = await Course.findByIdAndUpdate(
      req.params.id,
      {
        publishStatus: 'rejected',
        reviewedBy: req.user._id,
        reviewedAt: Date.now(),
        publishNotes: req.body.notes,
        updatedAt: Date.now()
      },
      { new: true }
    );
    
    res.json({
      message: 'Course rejected',
      publishStatus: updatedCourse.publishStatus,
      notes: updatedCourse.publishNotes
    });
  } catch (error) {
    console.error('Reject course error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Publish course (instructor only, after approval)
router.post('/:id/publish', auth, async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }
    
    // Check if user is the course instructor
    if (course.instructor.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'Not authorized' });
    }
    
    // Check if course is approved
    if (course.publishStatus !== 'approved') {
      return res.status(400).json({ message: 'Course must be approved before it can be published' });
    }
    
    // Update course status to published
    const updatedCourse = await Course.findByIdAndUpdate(
      req.params.id,
      {
        publishStatus: 'published',
        published: true,
        publishedAt: Date.now(),
        updatedAt: Date.now()
      },
      { new: true }
    );
    
    res.json({
      message: 'Course published successfully',
      publishStatus: updatedCourse.publishStatus
    });
  } catch (error) {
    console.error('Publish course error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Unpublish course (instructor only)
router.post('/:id/unpublish', auth, async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }
    
    // Check if user is the course instructor
    if (course.instructor.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'Not authorized' });
    }
    
    // Check if course is published
    if (course.publishStatus !== 'published' || !course.published) {
      return res.status(400).json({ message: 'Course is not currently published' });
    }
    
    // Update course status to approved (back to pre-published state)
    const updatedCourse = await Course.findByIdAndUpdate(
      req.params.id,
      {
        publishStatus: 'approved',
        published: false,
        updatedAt: Date.now()
      },
      { new: true }
    );
    
    res.json({
      message: 'Course unpublished successfully',
      publishStatus: updatedCourse.publishStatus
    });
  } catch (error) {
    console.error('Unpublish course error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get courses pending review (admin only)
router.get('/pending-review', auth, async (req, res) => {
  try {
    // Check if user is admin
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied. Admin privileges required.' });
    }
    
    const pendingCourses = await Course.find({ publishStatus: 'submitted' })
      .select('-lessons -modules')
      .populate('instructor', 'name email');
    
    res.json(pendingCourses);
  } catch (error) {
    console.error('Get pending courses error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// MODULE MANAGEMENT ROUTES

// Get all modules for a course
router.get('/:id/modules', auth, async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }
    
    // Check if user is the course instructor or an admin
    if (course.instructor.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(401).json({ message: 'Not authorized' });
    }
    
    // Return modules sorted by order
    const modules = course.modules.sort((a, b) => a.order - b.order);
    res.json(modules);
  } catch (error) {
    console.error('Get modules error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Add a new module to a course
router.post('/:id/modules', auth, async (req, res) => {
  try {
    const { title, description } = req.body;
    
    // Validate required fields
    if (!title) {
      return res.status(400).json({ message: 'Module title is required' });
    }
    
    const course = await Course.findById(req.params.id);
    
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }
    
    // Check if user is the course instructor
    if (course.instructor.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'Not authorized' });
    }
    
    // Calculate the next order number
    const nextOrder = course.modules.length > 0 
      ? Math.max(...course.modules.map(module => module.order)) + 1 
      : 0;
    
    // Create new module
    const newModule = {
      title,
      description: description || '',
      order: nextOrder,
      lessons: []
    };
    
    // Add to course
    course.modules.push(newModule);
    await course.save();
    
    res.status(201).json(newModule);
  } catch (error) {
    console.error('Add module error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update a module
router.put('/:courseId/modules/:moduleId', auth, async (req, res) => {
  try {
    const { title, description, order, isPublished } = req.body;
    const { courseId, moduleId } = req.params;
    
    const course = await Course.findById(courseId);
    
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }
    
    // Check if user is the course instructor
    if (course.instructor.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'Not authorized' });
    }
    
    // Find the module
    const moduleIndex = course.modules.findIndex(m => m._id.toString() === moduleId);
    
    if (moduleIndex === -1) {
      return res.status(404).json({ message: 'Module not found' });
    }
    
    // Update module fields
    if (title) course.modules[moduleIndex].title = title;
    if (description !== undefined) course.modules[moduleIndex].description = description;
    if (order !== undefined) course.modules[moduleIndex].order = order;
    if (isPublished !== undefined) course.modules[moduleIndex].isPublished = isPublished;
    
    await course.save();
    
    res.json(course.modules[moduleIndex]);
  } catch (error) {
    console.error('Update module error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete a module
router.delete('/:courseId/modules/:moduleId', auth, async (req, res) => {
  try {
    const { courseId, moduleId } = req.params;
    
    const course = await Course.findById(courseId);
    
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }
    
    // Check if user is the course instructor
    if (course.instructor.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'Not authorized' });
    }
    
    // Find and remove the module
    const moduleIndex = course.modules.findIndex(m => m._id.toString() === moduleId);
    
    if (moduleIndex === -1) {
      return res.status(404).json({ message: 'Module not found' });
    }
    
    course.modules.splice(moduleIndex, 1);
    await course.save();
    
    res.json({ message: 'Module deleted successfully' });
  } catch (error) {
    console.error('Delete module error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Reorder modules
router.put('/:courseId/modules/reorder', auth, async (req, res) => {
  try {
    const { moduleOrders } = req.body;
    const { courseId } = req.params;
    
    if (!moduleOrders || !Array.isArray(moduleOrders)) {
      return res.status(400).json({ message: 'Invalid module order data' });
    }
    
    const course = await Course.findById(courseId);
    
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }
    
    // Check if user is the course instructor
    if (course.instructor.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'Not authorized' });
    }
    
    // Update module orders
    moduleOrders.forEach(item => {
      const module = course.modules.id(item.id);
      if (module) {
        module.order = item.order;
      }
    });
    
    await course.save();
    
    // Return modules sorted by new order
    const sortedModules = course.modules.sort((a, b) => a.order - b.order);
    res.json(sortedModules);
  } catch (error) {
    console.error('Reorder modules error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Reorder lessons within a module
router.put('/:courseId/modules/:moduleId/lessons/reorder', auth, async (req, res) => {
  try {
    const { lessonOrders } = req.body;
    const { courseId, moduleId } = req.params;
    
    if (!lessonOrders || !Array.isArray(lessonOrders)) {
      return res.status(400).json({ message: 'Invalid lesson order data' });
    }
    
    const course = await Course.findById(courseId);
    
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }
    
    // Check if user is the course instructor
    if (course.instructor.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'Not authorized' });
    }
    
    // Find the module
    const module = course.modules.id(moduleId);
    
    if (!module) {
      return res.status(404).json({ message: 'Module not found' });
    }
    
    // Update lesson orders
    lessonOrders.forEach(item => {
      const lesson = module.lessons.id(item.id);
      if (lesson) {
        lesson.order = item.order;
      }
    });
    
    await course.save();
    
    // Return lessons sorted by new order
    const sortedLessons = module.lessons.sort((a, b) => a.order - b.order);
    res.json(sortedLessons);
  } catch (error) {
    console.error('Reorder lessons error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Move a lesson between modules
router.post('/:courseId/modules/:sourceModuleId/lessons/:lessonId/move', auth, async (req, res) => {
  try {
    const { targetModuleId, newOrder } = req.body;
    const { courseId, sourceModuleId, lessonId } = req.params;
    
    // Validate required fields
    if (!targetModuleId) {
      return res.status(400).json({ message: 'Target module ID is required' });
    }
    
    const course = await Course.findById(courseId);
    
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }
    
    // Check if user is the course instructor
    if (course.instructor.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'Not authorized' });
    }
    
    // Find source and target modules
    const sourceModule = course.modules.id(sourceModuleId);
    const targetModule = course.modules.id(targetModuleId);
    
    if (!sourceModule) {
      return res.status(404).json({ message: 'Source module not found' });
    }
    
    if (!targetModule) {
      return res.status(404).json({ message: 'Target module not found' });
    }
    
    // Find the lesson to move
    const lessonIndex = sourceModule.lessons.findIndex(l => l._id.toString() === lessonId);
    
    if (lessonIndex === -1) {
      return res.status(404).json({ message: 'Lesson not found' });
    }
    
    // Remove the lesson from source module
    const [movedLesson] = sourceModule.lessons.splice(lessonIndex, 1);
    
    // Insert the lesson into target module at the specified order
    if (newOrder !== undefined && newOrder >= 0 && newOrder <= targetModule.lessons.length) {
      targetModule.lessons.splice(newOrder, 0, movedLesson);
    } else {
      // If no valid order is provided, add to the end
      targetModule.lessons.push(movedLesson);
    }
    
    // Update order for all lessons in both modules
    sourceModule.lessons.forEach((lesson, index) => {
      lesson.order = index;
    });
    
    targetModule.lessons.forEach((lesson, index) => {
      lesson.order = index;
    });
    
    await course.save();
    
    res.json({
      message: 'Lesson moved successfully',
      sourceModule: {
        _id: sourceModule._id,
        lessons: sourceModule.lessons.sort((a, b) => a.order - b.order)
      },
      targetModule: {
        _id: targetModule._id,
        lessons: targetModule.lessons.sort((a, b) => a.order - b.order)
      }
    });
  } catch (error) {
    console.error('Move lesson error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// LESSON MANAGEMENT ROUTES

// Get all lessons for a module
router.get('/:courseId/modules/:moduleId/lessons', auth, async (req, res) => {
  try {
    const { courseId, moduleId } = req.params;
    
    const course = await Course.findById(courseId);
    
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }
    
    // Check if user is the course instructor or an admin
    if (course.instructor.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(401).json({ message: 'Not authorized' });
    }
    
    // Find the module
    const module = course.modules.id(moduleId);
    
    if (!module) {
      return res.status(404).json({ message: 'Module not found' });
    }
    
    // Return lessons sorted by order
    const lessons = module.lessons.sort((a, b) => a.order - b.order);
    res.json(lessons);
  } catch (error) {
    console.error('Get lessons error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Create a new lesson in a module
router.post('/:courseId/modules/:moduleId/lessons', auth, async (req, res) => {
  try {
    const { courseId, moduleId } = req.params;
    const { 
      title, 
      description, 
      content, 
      status, 
      visibility, 
      visibleFrom, 
      visibleUntil 
    } = req.body;

    // Find the course
    const course = await Course.findById(courseId);
    
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }
    
    // Check if user is the course instructor
    if (course.instructor.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'Not authorized' });
    }
    
    // Find the module
    const module = course.modules.id(moduleId);
    
    if (!module) {
      return res.status(404).json({ message: 'Module not found' });
    }
    
    // Get the highest order in the module's lessons
    const highestOrder = module.lessons.length > 0 
      ? Math.max(...module.lessons.map(lesson => lesson.order))
      : 0;
    
    // Create a new lesson
    const newLesson = {
      title,
      description: description || '',
      content: content || '',
      order: highestOrder + 1,
      status: status || 'draft',
      visibility: visibility || 'enrolled',
      createdAt: Date.now(),
      lastUpdatedAt: Date.now()
    };
    
    // Add date fields if visibility is scheduled
    if (visibility === 'scheduled') {
      if (visibleFrom) newLesson.visibleFrom = new Date(visibleFrom);
      if (visibleUntil) newLesson.visibleUntil = new Date(visibleUntil);
    }
    
    // Add the lesson to the module
    module.lessons.push(newLesson);
    
    // Update lastUpdatedAt for module
    module.lastUpdatedAt = Date.now();
    
    await course.save();
    
    res.status(201).json({
      message: 'Lesson created successfully',
      lesson: module.lessons[module.lessons.length - 1]
    });
  } catch (error) {
    console.error('Error creating lesson:', error);
    res.status(500).json({ message: error.message || 'Failed to create lesson' });
  }
});

// Update a lesson
router.put('/:courseId/modules/:moduleId/lessons/:lessonId', auth, async (req, res) => {
  try {
    const { courseId, moduleId, lessonId } = req.params;
    const { 
      title, 
      description, 
      content, 
      status, 
      visibility, 
      visibleFrom, 
      visibleUntil 
    } = req.body;

    // Find the course
    const course = await Course.findById(courseId);
    
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }
    
    // Check if user is the course instructor
    if (course.instructor.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'Not authorized' });
    }
    
    // Find the module
    const module = course.modules.id(moduleId);
    
    if (!module) {
      return res.status(404).json({ message: 'Module not found' });
    }
    
    // Find the lesson
    const lesson = module.lessons.id(lessonId);
    
    if (!lesson) {
      return res.status(404).json({ message: 'Lesson not found' });
    }
    
    // Update lesson fields
    if (title) lesson.title = title;
    if (description !== undefined) lesson.description = description;
    
    // Handle rich text content - store as HTML
    if (content !== undefined) {
      // You could add HTML sanitization here if needed
      lesson.content = content;
    }
    
    if (status) lesson.status = status;
    if (visibility) lesson.visibility = visibility;
    
    // Handle date fields
    if (visibility === 'scheduled') {
      if (visibleFrom) lesson.visibleFrom = new Date(visibleFrom);
      if (visibleUntil) lesson.visibleUntil = new Date(visibleUntil);
    } else {
      lesson.visibleFrom = null;
      lesson.visibleUntil = null;
    }
    
    // Update lastUpdatedAt
    lesson.lastUpdatedAt = Date.now();
    
    await course.save();
    
    res.json({ 
      message: 'Lesson updated successfully',
      lesson
    });
  } catch (error) {
    console.error('Error updating lesson:', error);
    res.status(500).json({ message: error.message || 'Failed to update lesson' });
  }
});

// Delete a lesson
router.delete('/:courseId/modules/:moduleId/lessons/:lessonId', auth, async (req, res) => {
  try {
    const { courseId, moduleId, lessonId } = req.params;
    
    const course = await Course.findById(courseId);
    
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }
    
    // Check if user is the course instructor
    if (course.instructor.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'Not authorized' });
    }
    
    // Find the module
    const module = course.modules.id(moduleId);
    
    if (!module) {
      return res.status(404).json({ message: 'Module not found' });
    }
    
    // Find and remove the lesson
    const lessonIndex = module.lessons.findIndex(l => l._id.toString() === lessonId);
    
    if (lessonIndex === -1) {
      return res.status(404).json({ message: 'Lesson not found' });
    }
    
    module.lessons.splice(lessonIndex, 1);
    await course.save();
    
    res.json({ message: 'Lesson deleted successfully' });
  } catch (error) {
    console.error('Delete lesson error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Reorder lessons within a module
router.put('/:courseId/modules/:moduleId/lessons/reorder', auth, async (req, res) => {
  try {
    const { lessonOrders } = req.body;
    const { courseId, moduleId } = req.params;
    
    if (!lessonOrders || !Array.isArray(lessonOrders)) {
      return res.status(400).json({ message: 'Invalid lesson order data' });
    }
    
    const course = await Course.findById(courseId);
    
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }
    
    // Check if user is the course instructor
    if (course.instructor.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'Not authorized' });
    }
    
    // Find the module
    const module = course.modules.id(moduleId);
    
    if (!module) {
      return res.status(404).json({ message: 'Module not found' });
    }
    
    // Update lesson orders
    lessonOrders.forEach(item => {
      const lesson = module.lessons.id(item.id);
      if (lesson) {
        lesson.order = item.order;
      }
    });
    
    await course.save();
    
    // Return lessons sorted by new order
    const sortedLessons = module.lessons.sort((a, b) => a.order - b.order);
    res.json(sortedLessons);
  } catch (error) {
    console.error('Reorder lessons error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// RESOURCE MANAGEMENT ROUTES

// Add a resource to a lesson
router.post('/:courseId/modules/:moduleId/lessons/:lessonId/resources', auth, async (req, res) => {
  try {
    const { title, type, url, description } = req.body;
    const { courseId, moduleId, lessonId } = req.params;
    
    // Validate required fields
    if (!title || !url) {
      return res.status(400).json({ message: 'Resource title and URL are required' });
    }
    
    const course = await Course.findById(courseId);
    
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }
    
    // Check if user is the course instructor
    if (course.instructor.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'Not authorized' });
    }
    
    // Find the module and lesson
    const module = course.modules.id(moduleId);
    
    if (!module) {
      return res.status(404).json({ message: 'Module not found' });
    }
    
    const lesson = module.lessons.id(lessonId);
    
    if (!lesson) {
      return res.status(404).json({ message: 'Lesson not found' });
    }
    
    // Create new resource
    const newResource = {
      title,
      type: type || 'other',
      url,
      description: description || ''
    };
    
    // Add to lesson
    lesson.resources.push(newResource);
    await course.save();
    
    res.status(201).json(newResource);
  } catch (error) {
    console.error('Add resource error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete a resource
router.delete('/:courseId/modules/:moduleId/lessons/:lessonId/resources/:resourceId', auth, async (req, res) => {
  try {
    const { courseId, moduleId, lessonId, resourceId } = req.params;
    
    const course = await Course.findById(courseId);
    
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }
    
    // Check if user is the course instructor
    if (course.instructor.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'Not authorized' });
    }
    
    // Find the module and lesson
    const module = course.modules.id(moduleId);
    
    if (!module) {
      return res.status(404).json({ message: 'Module not found' });
    }
    
    const lesson = module.lessons.id(lessonId);
    
    if (!lesson) {
      return res.status(404).json({ message: 'Lesson not found' });
    }
    
    // Find and remove the resource
    const resourceIndex = lesson.resources.findIndex(r => r._id.toString() === resourceId);
    
    if (resourceIndex === -1) {
      return res.status(404).json({ message: 'Resource not found' });
    }
    
    lesson.resources.splice(resourceIndex, 1);
    await course.save();
    
    res.json({ message: 'Resource deleted successfully' });
  } catch (error) {
    console.error('Delete resource error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// QUIZ MANAGEMENT ROUTES

// Add a quiz to a lesson
router.post('/:courseId/modules/:moduleId/lessons/:lessonId/quizzes', auth, async (req, res) => {
  try {
    const { title, questions, passingScore } = req.body;
    const { courseId, moduleId, lessonId } = req.params;
    
    // Validate required fields
    if (!title || !questions || !Array.isArray(questions) || questions.length === 0) {
      return res.status(400).json({ message: 'Quiz title and at least one question are required' });
    }
    
    const course = await Course.findById(courseId);
    
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }
    
    // Check if user is the course instructor
    if (course.instructor.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'Not authorized' });
    }
    
    // Find the module and lesson
    const module = course.modules.id(moduleId);
    
    if (!module) {
      return res.status(404).json({ message: 'Module not found' });
    }
    
    const lesson = module.lessons.id(lessonId);
    
    if (!lesson) {
      return res.status(404).json({ message: 'Lesson not found' });
    }
    
    // Create new quiz
    const newQuiz = {
      title,
      questions: questions.map(q => ({
        question: q.question,
        options: q.options,
        explanation: q.explanation || ''
      })),
      passingScore: passingScore || 70
    };
    
    // Add to lesson
    lesson.quizzes.push(newQuiz);
    await course.save();
    
    res.status(201).json(newQuiz);
  } catch (error) {
    console.error('Add quiz error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete a quiz
router.delete('/:courseId/modules/:moduleId/lessons/:lessonId/quizzes/:quizId', auth, async (req, res) => {
  try {
    const { courseId, moduleId, lessonId, quizId } = req.params;
    
    const course = await Course.findById(courseId);
    
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }
    
    // Check if user is the course instructor
    if (course.instructor.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'Not authorized' });
    }
    
    // Find the module and lesson
    const module = course.modules.id(moduleId);
    
    if (!module) {
      return res.status(404).json({ message: 'Module not found' });
    }
    
    const lesson = module.lessons.id(lessonId);
    
    if (!lesson) {
      return res.status(404).json({ message: 'Lesson not found' });
    }
    
    // Find and remove the quiz
    const quizIndex = lesson.quizzes.findIndex(q => q._id.toString() === quizId);
    
    if (quizIndex === -1) {
      return res.status(404).json({ message: 'Quiz not found' });
    }
    
    lesson.quizzes.splice(quizIndex, 1);
    await course.save();
    
    res.json({ message: 'Quiz deleted successfully' });
  } catch (error) {
    console.error('Delete quiz error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// MIGRATION ROUTE - Convert legacy lessons to module structure
router.post('/:courseId/migrate-lessons', auth, async (req, res) => {
  try {
    const { courseId } = req.params;
    
    const course = await Course.findById(courseId);
    
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }
    
    // Check if user is the course instructor
    if (course.instructor.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'Not authorized' });
    }
    
    // Check if there are legacy lessons to migrate
    if (!course.lessons || course.lessons.length === 0) {
      return res.status(400).json({ message: 'No legacy lessons to migrate' });
    }
    
    // Create a default module
    const defaultModule = {
      title: 'Module 1',
      description: 'Automatically created from legacy lessons',
      order: 0,
      isPublished: course.published,
      lessons: course.lessons.map((lesson, index) => ({
        title: lesson.title || `Lesson ${index + 1}`,
        content: lesson.content || '',
        videoUrl: lesson.videoUrl || '',
        duration: lesson.duration || 0,
        order: lesson.order || index,
        isPublished: course.published,
        resources: [],
        quizzes: []
      }))
    };
    
    // Add the module and clear legacy lessons
    course.modules.push(defaultModule);
    course.lessons = [];
    
    await course.save();
    
    res.json({ 
      message: 'Legacy lessons successfully migrated to module structure',
      module: defaultModule
    });
  } catch (error) {
    console.error('Migrate lessons error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// MODULE STATUS MANAGEMENT ROUTES

// Update module status
router.put('/:courseId/modules/:moduleId/status', auth, async (req, res) => {
  try {
    const { status, completionRequired } = req.body;
    const { courseId, moduleId } = req.params;
    
    // Validate status
    if (status && !['draft', 'ready', 'published', 'archived'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status value' });
    }
    
    const course = await Course.findById(courseId);
    
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }
    
    // Check if user is the course instructor
    if (course.instructor.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'Not authorized' });
    }
    
    // Find the module
    const module = course.modules.id(moduleId);
    
    if (!module) {
      return res.status(404).json({ message: 'Module not found' });
    }
    
    // Update module status fields
    if (status) {
      module.status = status;
      
      // If publishing, update related fields
      if (status === 'published') {
        module.isPublished = true;
        module.publishedAt = Date.now();
      } else if (status === 'draft' || status === 'archived') {
        module.isPublished = false;
      }
    }
    
    if (completionRequired !== undefined) {
      module.completionRequired = completionRequired;
    }
    
    // Always update the lastUpdatedAt timestamp
    module.lastUpdatedAt = Date.now();
    
    await course.save();
    
    res.json({
      message: 'Module status updated successfully',
      module: {
        _id: module._id,
        title: module.title,
        status: module.status,
        isPublished: module.isPublished,
        publishedAt: module.publishedAt,
        lastUpdatedAt: module.lastUpdatedAt,
        completionRequired: module.completionRequired
      }
    });
  } catch (error) {
    console.error('Update module status error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Bulk update module statuses
router.put('/:courseId/modules/status/bulk', auth, async (req, res) => {
  try {
    const { moduleStatuses } = req.body;
    const { courseId } = req.params;
    
    if (!moduleStatuses || !Array.isArray(moduleStatuses) || moduleStatuses.length === 0) {
      return res.status(400).json({ message: 'Invalid module statuses data' });
    }
    
    const course = await Course.findById(courseId);
    
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }
    
    // Check if user is the course instructor
    if (course.instructor.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'Not authorized' });
    }
    
    // Update each module's status
    const updatedModules = [];
    
    moduleStatuses.forEach(item => {
      if (!item.id || !item.status) return;
      
      const module = course.modules.id(item.id);
      
      if (module) {
        // Validate status
        if (['draft', 'ready', 'published', 'archived'].includes(item.status)) {
          module.status = item.status;
          
          // If publishing, update related fields
          if (item.status === 'published') {
            module.isPublished = true;
            module.publishedAt = Date.now();
          } else if (item.status === 'draft' || item.status === 'archived') {
            module.isPublished = false;
          }
          
          // Update completion required if provided
          if (item.completionRequired !== undefined) {
            module.completionRequired = item.completionRequired;
          }
          
          // Always update the lastUpdatedAt timestamp
          module.lastUpdatedAt = Date.now();
          
          updatedModules.push({
            _id: module._id,
            title: module.title,
            status: module.status,
            isPublished: module.isPublished
          });
        }
      }
    });
    
    await course.save();
    
    res.json({
      message: 'Module statuses updated successfully',
      updatedModules
    });
  } catch (error) {
    console.error('Bulk update module statuses error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// LESSON STATUS MANAGEMENT ROUTES

// Update lesson status
router.put('/:courseId/modules/:moduleId/lessons/:lessonId/status', auth, async (req, res) => {
  try {
    const { status, completionRequired, completionCriteria, estimatedTime } = req.body;
    const { courseId, moduleId, lessonId } = req.params;
    
    // Validate status
    if (status && !['draft', 'ready', 'published', 'archived'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status value' });
    }
    
    // Validate completion criteria
    if (completionCriteria && !['view', 'quiz', 'assignment', 'none'].includes(completionCriteria)) {
      return res.status(400).json({ message: 'Invalid completion criteria value' });
    }
    
    const course = await Course.findById(courseId);
    
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }
    
    // Check if user is the course instructor
    if (course.instructor.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'Not authorized' });
    }
    
    // Find the module and lesson
    const module = course.modules.id(moduleId);
    
    if (!module) {
      return res.status(404).json({ message: 'Module not found' });
    }
    
    const lesson = module.lessons.id(lessonId);
    
    if (!lesson) {
      return res.status(404).json({ message: 'Lesson not found' });
    }
    
    // Update lesson status fields
    if (status) {
      lesson.status = status;
      
      // If publishing, update related fields
      if (status === 'published') {
        lesson.isPublished = true;
        lesson.publishedAt = Date.now();
      } else if (status === 'draft' || status === 'archived') {
        lesson.isPublished = false;
      }
    }
    
    if (completionRequired !== undefined) {
      lesson.completionRequired = completionRequired;
    }
    
    if (completionCriteria) {
      lesson.completionCriteria = completionCriteria;
    }
    
    if (estimatedTime !== undefined && estimatedTime >= 0) {
      lesson.estimatedTime = estimatedTime;
    }
    
    // Always update the lastUpdatedAt timestamp
    lesson.lastUpdatedAt = Date.now();
    
    await course.save();
    
    res.json({
      message: 'Lesson status updated successfully',
      lesson: {
        _id: lesson._id,
        title: lesson.title,
        status: lesson.status,
        isPublished: lesson.isPublished,
        publishedAt: lesson.publishedAt,
        lastUpdatedAt: lesson.lastUpdatedAt,
        completionRequired: lesson.completionRequired,
        completionCriteria: lesson.completionCriteria,
        estimatedTime: lesson.estimatedTime
      }
    });
  } catch (error) {
    console.error('Update lesson status error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Bulk update lesson statuses within a module
router.put('/:courseId/modules/:moduleId/lessons/status/bulk', auth, async (req, res) => {
  try {
    const { lessonStatuses } = req.body;
    const { courseId, moduleId } = req.params;
    
    if (!lessonStatuses || !Array.isArray(lessonStatuses) || lessonStatuses.length === 0) {
      return res.status(400).json({ message: 'Invalid lesson statuses data' });
    }
    
    const course = await Course.findById(courseId);
    
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }
    
    // Check if user is the course instructor
    if (course.instructor.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'Not authorized' });
    }
    
    // Find the module
    const module = course.modules.id(moduleId);
    
    if (!module) {
      return res.status(404).json({ message: 'Module not found' });
    }
    
    // Update each lesson's status
    const updatedLessons = [];
    
    lessonStatuses.forEach(item => {
      if (!item.id || !item.status) return;
      
      const lesson = module.lessons.id(item.id);
      
      if (lesson) {
        // Validate status
        if (['draft', 'ready', 'published', 'archived'].includes(item.status)) {
          lesson.status = item.status;
          
          // If publishing, update related fields
          if (item.status === 'published') {
            lesson.isPublished = true;
            lesson.publishedAt = Date.now();
          } else if (item.status === 'draft' || item.status === 'archived') {
            lesson.isPublished = false;
          }
          
          // Update other fields if provided
          if (item.completionRequired !== undefined) {
            lesson.completionRequired = item.completionRequired;
          }
          
          if (item.completionCriteria && ['view', 'quiz', 'assignment', 'none'].includes(item.completionCriteria)) {
            lesson.completionCriteria = item.completionCriteria;
          }
          
          if (item.estimatedTime !== undefined && item.estimatedTime >= 0) {
            lesson.estimatedTime = item.estimatedTime;
          }
          
          // Always update the lastUpdatedAt timestamp
          lesson.lastUpdatedAt = Date.now();
          
          updatedLessons.push({
            _id: lesson._id,
            title: lesson.title,
            status: lesson.status,
            isPublished: lesson.isPublished
          });
        }
      }
    });
    
    await course.save();
    
    res.json({
      message: 'Lesson statuses updated successfully',
      updatedLessons
    });
  } catch (error) {
    console.error('Bulk update lesson statuses error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get module status summary
router.get('/:courseId/modules/status/summary', auth, async (req, res) => {
  try {
    const { courseId } = req.params;
    
    const course = await Course.findById(courseId);
    
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }
    
    // Check if user is the course instructor or an admin
    if (course.instructor.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(401).json({ message: 'Not authorized' });
    }
    
    // Calculate summary statistics
    const modulesCount = course.modules.length;
    const publishedModulesCount = course.modules.filter(m => m.isPublished).length;
    const draftModulesCount = course.modules.filter(m => m.status === 'draft').length;
    const readyModulesCount = course.modules.filter(m => m.status === 'ready').length;
    const archivedModulesCount = course.modules.filter(m => m.status === 'archived').length;
    
    // Calculate lesson statistics
    let lessonsCount = 0;
    let publishedLessonsCount = 0;
    let draftLessonsCount = 0;
    let readyLessonsCount = 0;
    let archivedLessonsCount = 0;
    
    course.modules.forEach(module => {
      lessonsCount += module.lessons.length;
      publishedLessonsCount += module.lessons.filter(l => l.isPublished).length;
      draftLessonsCount += module.lessons.filter(l => l.status === 'draft').length;
      readyLessonsCount += module.lessons.filter(l => l.status === 'ready').length;
      archivedLessonsCount += module.lessons.filter(l => l.status === 'archived').length;
    });
    
    // Calculate estimated course duration
    let totalEstimatedTime = 0;
    course.modules.forEach(module => {
      module.lessons.forEach(lesson => {
        totalEstimatedTime += lesson.estimatedTime || 0;
      });
    });
    
    res.json({
      modules: {
        total: modulesCount,
        published: publishedModulesCount,
        draft: draftModulesCount,
        ready: readyModulesCount,
        archived: archivedModulesCount
      },
      lessons: {
        total: lessonsCount,
        published: publishedLessonsCount,
        draft: draftLessonsCount,
        ready: readyLessonsCount,
        archived: archivedLessonsCount
      },
      estimatedDuration: totalEstimatedTime
    });
  } catch (error) {
    console.error('Get status summary error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// MODULE VISIBILITY MANAGEMENT ROUTES

// Update module visibility
router.put('/:courseId/modules/:moduleId/visibility', auth, async (req, res) => {
  try {
    const { visibility, visibleFrom, visibleUntil, prerequisiteModules } = req.body;
    const { courseId, moduleId } = req.params;
    
    // Validate visibility
    if (visibility && !['public', 'enrolled', 'scheduled', 'restricted'].includes(visibility)) {
      return res.status(400).json({ message: 'Invalid visibility value' });
    }
    
    const course = await Course.findById(courseId);
    
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }
    
    // Check if user is the course instructor
    if (course.instructor.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'Not authorized' });
    }
    
    // Find the module
    const module = course.modules.id(moduleId);
    
    if (!module) {
      return res.status(404).json({ message: 'Module not found' });
    }
    
    // Update module visibility fields
    if (visibility) {
      module.visibility = visibility;
    }
    
    // Update date fields if provided and valid
    if (visibleFrom) {
      module.visibleFrom = new Date(visibleFrom);
    }
    
    if (visibleUntil) {
      module.visibleUntil = new Date(visibleUntil);
    }
    
    // Update prerequisite modules if provided
    if (prerequisiteModules && Array.isArray(prerequisiteModules)) {
      // Validate that all prerequisite modules exist
      const validPrerequisites = prerequisiteModules.filter(prereqId => {
        // Don't allow a module to be its own prerequisite
        if (prereqId === moduleId) return false;
        
        // Check if the prerequisite module exists in this course
        return course.modules.some(m => m._id.toString() === prereqId);
      });
      
      module.prerequisiteModules = validPrerequisites;
    }
    
    // Always update the lastUpdatedAt timestamp
    module.lastUpdatedAt = Date.now();
    
    await course.save();
    
    res.json({
      message: 'Module visibility updated successfully',
      module: {
        _id: module._id,
        title: module.title,
        visibility: module.visibility,
        visibleFrom: module.visibleFrom,
        visibleUntil: module.visibleUntil,
        prerequisiteModules: module.prerequisiteModules
      }
    });
  } catch (error) {
    console.error('Update module visibility error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// LESSON VISIBILITY MANAGEMENT ROUTES

// Update lesson visibility
router.put('/:courseId/modules/:moduleId/lessons/:lessonId/visibility', auth, async (req, res) => {
  try {
    const { visibility, visibleFrom, visibleUntil, prerequisiteLessons } = req.body;
    const { courseId, moduleId, lessonId } = req.params;
    
    // Validate visibility
    if (visibility && !['inherit', 'public', 'enrolled', 'scheduled', 'restricted'].includes(visibility)) {
      return res.status(400).json({ message: 'Invalid visibility value' });
    }
    
    const course = await Course.findById(courseId);
    
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }
    
    // Check if user is the course instructor
    if (course.instructor.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'Not authorized' });
    }
    
    // Find the module and lesson
    const module = course.modules.id(moduleId);
    
    if (!module) {
      return res.status(404).json({ message: 'Module not found' });
    }
    
    const lesson = module.lessons.id(lessonId);
    
    if (!lesson) {
      return res.status(404).json({ message: 'Lesson not found' });
    }
    
    // Update lesson visibility fields
    if (visibility) {
      lesson.visibility = visibility;
    }
    
    // Update date fields if provided and valid
    if (visibleFrom) {
      lesson.visibleFrom = new Date(visibleFrom);
    }
    
    if (visibleUntil) {
      lesson.visibleUntil = new Date(visibleUntil);
    }
    
    // Update prerequisite lessons if provided
    if (prerequisiteLessons && Array.isArray(prerequisiteLessons)) {
      // Validate that all prerequisite lessons exist
      const validPrerequisites = prerequisiteLessons.filter(prereqId => {
        // Don't allow a lesson to be its own prerequisite
        if (prereqId === lessonId) return false;
        
        // Check if the prerequisite lesson exists in this module or other modules in this course
        let lessonExists = false;
        
        // Check current module
        if (module.lessons.some(l => l._id.toString() === prereqId)) {
          lessonExists = true;
        } else {
          // Check other modules
          course.modules.forEach(m => {
            if (m.lessons.some(l => l._id.toString() === prereqId)) {
              lessonExists = true;
            }
          });
        }
        
        return lessonExists;
      });
      
      lesson.prerequisiteLessons = validPrerequisites;
    }
    
    // Always update the lastUpdatedAt timestamp
    lesson.lastUpdatedAt = Date.now();
    
    await course.save();
    
    res.json({
      message: 'Lesson visibility updated successfully',
      lesson: {
        _id: lesson._id,
        title: lesson.title,
        visibility: lesson.visibility,
        visibleFrom: lesson.visibleFrom,
        visibleUntil: lesson.visibleUntil,
        prerequisiteLessons: lesson.prerequisiteLessons
      }
    });
  } catch (error) {
    console.error('Update lesson visibility error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get visibility status for a student
router.get('/:courseId/visibility-status', auth, async (req, res) => {
  try {
    const { courseId } = req.params;
    
    const course = await Course.findById(courseId);
    
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }
    
    // Check if user is enrolled in the course or is the instructor
    const isInstructor = course.instructor.toString() === req.user._id.toString();
    const isEnrolled = course.students.some(student => student.user.toString() === req.user._id.toString());
    
    if (!isInstructor && !isEnrolled) {
      return res.status(401).json({ message: 'Not authorized' });
    }
    
    // For instructors, return all content as visible
    if (isInstructor) {
      const moduleVisibility = course.modules.map(module => ({
        moduleId: module._id,
        isVisible: true,
        lessons: module.lessons.map(lesson => ({
          lessonId: lesson._id,
          isVisible: true
        }))
      }));
      
      return res.json({ moduleVisibility });
    }
    
    // For students, calculate visibility based on rules
    const now = new Date();
    const studentProgress = course.students.find(student => 
      student.user.toString() === req.user._id.toString()
    ).progress || [];
    
    const moduleVisibility = course.modules.map(module => {
      // Check module visibility
      let isModuleVisible = false;
      
      // Check basic visibility rules
      switch (module.visibility) {
        case 'public':
          isModuleVisible = true;
          break;
        case 'enrolled':
          isModuleVisible = true;
          break;
        case 'scheduled':
          isModuleVisible = (!module.visibleFrom || now >= new Date(module.visibleFrom)) && 
                           (!module.visibleUntil || now <= new Date(module.visibleUntil));
          break;
        case 'restricted':
          // Check if prerequisites are completed
          if (module.prerequisiteModules && module.prerequisiteModules.length > 0) {
            const allPrerequisitesCompleted = module.prerequisiteModules.every(prereqId => {
              const moduleProgress = studentProgress.find(p => 
                p.moduleId && p.moduleId.toString() === prereqId.toString()
              );
              return moduleProgress && moduleProgress.completed;
            });
            
            isModuleVisible = allPrerequisitesCompleted;
          } else {
            isModuleVisible = false;
          }
          break;
        default:
          isModuleVisible = false;
      }
      
      // Calculate lesson visibility
      const lessonVisibility = module.lessons.map(lesson => {
        let isLessonVisible = false;
        
        // If module is not visible, lessons are not visible
        if (!isModuleVisible) {
          return { lessonId: lesson._id, isVisible: false };
        }
        
        // Check lesson visibility based on its settings
        if (lesson.visibility === 'inherit') {
          // Inherit from module
          isLessonVisible = isModuleVisible;
        } else {
          // Apply lesson-specific rules
          switch (lesson.visibility) {
            case 'public':
              isLessonVisible = true;
              break;
            case 'enrolled':
              isLessonVisible = true;
              break;
            case 'scheduled':
              isLessonVisible = (!lesson.visibleFrom || now >= new Date(lesson.visibleFrom)) && 
                               (!lesson.visibleUntil || now <= new Date(lesson.visibleUntil));
              break;
            case 'restricted':
              // Check if prerequisites are completed
              if (lesson.prerequisiteLessons && lesson.prerequisiteLessons.length > 0) {
                const allPrerequisitesCompleted = lesson.prerequisiteLessons.every(prereqId => {
                  const lessonProgress = studentProgress.find(p => 
                    p.lessonId && p.lessonId.toString() === prereqId.toString()
                  );
                  return lessonProgress && lessonProgress.completed;
                });
                
                isLessonVisible = allPrerequisitesCompleted;
              } else {
                isLessonVisible = false;
              }
              break;
            default:
              isLessonVisible = false;
          }
        }
        
        return { lessonId: lesson._id, isVisible: isLessonVisible };
      });
      
      return {
        moduleId: module._id,
        isVisible: isModuleVisible,
        lessons: lessonVisibility
      };
    });
    
    res.json({ moduleVisibility });
  } catch (error) {
    console.error('Get visibility status error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// QUIZ MANAGEMENT ROUTES
// ... rest of your code remains the same ...