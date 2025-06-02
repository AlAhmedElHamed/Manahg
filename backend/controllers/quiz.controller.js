const Quiz = require('../models/quiz.model');
const Course = require('../models/course.model');
const mongoose = require('mongoose');
const { ObjectId } = mongoose.Types;

/**
 * Create a new quiz
 */
exports.createQuiz = async (req, res) => {
  try {
    const { courseId, moduleId, lessonId, title, description } = req.body;
    
    // Validate course ownership
    const course = await Course.findOne({ 
      _id: courseId,
      instructor: req.user._id
    });
    
    if (!course) {
      return res.status(404).json({ message: 'Course not found or you do not have permission' });
    }
    
    // Create new quiz
    const newQuiz = new Quiz({
      title,
      description,
      courseId,
      moduleId: moduleId || null,
      lessonId: lessonId || null,
      createdBy: req.user._id
    });
    
    await newQuiz.save();
    
    return res.status(201).json({
      message: 'Quiz created successfully',
      quiz: newQuiz
    });
    
  } catch (error) {
    console.error('Error creating quiz:', error);
    return res.status(500).json({ message: 'Failed to create quiz', error: error.message });
  }
};

/**
 * Get all quizzes for a course
 */
exports.getCourseQuizzes = async (req, res) => {
  try {
    const { courseId } = req.params;
    
    // Validate course access
    const course = await Course.findById(courseId);
    
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }
    
    // Check if user is instructor or enrolled in the course
    const isInstructor = course.instructor.toString() === req.user._id.toString();
    const isEnrolled = course.students && course.students.some(student => student.toString() === req.user._id.toString());
    
    if (!isInstructor && !isEnrolled) {
      return res.status(403).json({ message: 'You do not have permission to access this course' });
    }
    
    // Get quizzes
    const quizzes = await Quiz.find({ courseId });
    
    return res.status(200).json(quizzes);
    
  } catch (error) {
    console.error('Error getting course quizzes:', error);
    return res.status(500).json({ message: 'Failed to get quizzes', error: error.message });
  }
};

/**
 * Get quizzes for a specific module
 */
exports.getModuleQuizzes = async (req, res) => {
  try {
    const { courseId, moduleId } = req.params;
    
    // Validate course access
    const course = await Course.findById(courseId);
    
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }
    
    // Check if user is instructor or enrolled in the course
    const isInstructor = course.instructor.toString() === req.user._id.toString();
    const isEnrolled = course.students && course.students.some(student => student.toString() === req.user._id.toString());
    
    if (!isInstructor && !isEnrolled) {
      return res.status(403).json({ message: 'You do not have permission to access this course' });
    }
    
    // Get quizzes for the module
    const quizzes = await Quiz.find({ courseId, moduleId });
    
    return res.status(200).json(quizzes);
    
  } catch (error) {
    console.error('Error getting module quizzes:', error);
    return res.status(500).json({ message: 'Failed to get quizzes', error: error.message });
  }
};

/**
 * Get quizzes for a specific lesson
 */
exports.getLessonQuizzes = async (req, res) => {
  try {
    const { courseId, moduleId, lessonId } = req.params;
    
    // Validate course access
    const course = await Course.findById(courseId);
    
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }
    
    // Check if user is instructor or enrolled in the course
    const isInstructor = course.instructor.toString() === req.user._id.toString();
    const isEnrolled = course.students && course.students.some(student => student.toString() === req.user._id.toString());
    
    if (!isInstructor && !isEnrolled) {
      return res.status(403).json({ message: 'You do not have permission to access this course' });
    }
    
    // Get quizzes for the lesson
    const quizzes = await Quiz.find({ courseId, moduleId, lessonId });
    
    return res.status(200).json(quizzes);
    
  } catch (error) {
    console.error('Error getting lesson quizzes:', error);
    return res.status(500).json({ message: 'Failed to get quizzes', error: error.message });
  }
};

/**
 * Get a specific quiz by ID
 */
exports.getQuiz = async (req, res) => {
  try {
    const { quizId } = req.params;
    
    const quiz = await Quiz.findById(quizId);
    
    if (!quiz) {
      return res.status(404).json({ message: 'Quiz not found' });
    }
    
    // Validate course access
    const course = await Course.findById(quiz.courseId);
    
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }
    
    // Check if user is instructor or enrolled in the course
    const isInstructor = course.instructor.toString() === req.user._id.toString();
    const isEnrolled = course.students && course.students.some(student => student.toString() === req.user._id.toString());
    
    if (!isInstructor && !isEnrolled) {
      return res.status(403).json({ message: 'You do not have permission to access this quiz' });
    }
    
    // If user is a student and quiz is not published, deny access
    if (!isInstructor && !quiz.isPublished) {
      return res.status(403).json({ message: 'This quiz is not available yet' });
    }
    
    return res.status(200).json(quiz);
    
  } catch (error) {
    console.error('Error getting quiz:', error);
    return res.status(500).json({ message: 'Failed to get quiz', error: error.message });
  }
};

/**
 * Update a quiz
 */
exports.updateQuiz = async (req, res) => {
  try {
    const { quizId } = req.params;
    const updateData = req.body;
    
    // Find the quiz
    const quiz = await Quiz.findById(quizId);
    
    if (!quiz) {
      return res.status(404).json({ message: 'Quiz not found' });
    }
    
    // Validate course ownership
    const course = await Course.findOne({ 
      _id: quiz.courseId,
      instructor: req.user._id
    });
    
    if (!course) {
      return res.status(403).json({ message: 'You do not have permission to update this quiz' });
    }
    
    // Update quiz fields
    Object.keys(updateData).forEach(key => {
      if (key !== '_id' && key !== 'createdBy' && key !== 'courseId') {
        // Handle nested objects like questionBankSettings
        if (key === 'questionBankSettings' && updateData[key]) {
          quiz.questionBankSettings = {
            ...quiz.questionBankSettings || {},
            ...updateData[key]
          };
        } 
        // Handle question banks array
        else if (key === 'questionBanks' && Array.isArray(updateData[key])) {
          quiz.questionBanks = updateData[key];
        }
        // Handle other fields
        else {
          quiz[key] = updateData[key];
        }
      }
    });
    
    await quiz.save();
    
    return res.status(200).json({
      message: 'Quiz updated successfully',
      quiz
    });
    
  } catch (error) {
    console.error('Error updating quiz:', error);
    return res.status(500).json({ message: 'Failed to update quiz', error: error.message });
  }
};

/**
 * Delete a quiz
 */
exports.deleteQuiz = async (req, res) => {
  try {
    const { quizId } = req.params;
    
    // Find the quiz
    const quiz = await Quiz.findById(quizId);
    
    if (!quiz) {
      return res.status(404).json({ message: 'Quiz not found' });
    }
    
    // Validate course ownership
    const course = await Course.findOne({ 
      _id: quiz.courseId,
      instructor: req.user._id
    });
    
    if (!course) {
      return res.status(403).json({ message: 'You do not have permission to delete this quiz' });
    }
    
    // Delete the quiz
    await Quiz.deleteOne({ _id: quizId });
    
    return res.status(200).json({
      message: 'Quiz deleted successfully'
    });
    
  } catch (error) {
    console.error('Error deleting quiz:', error);
    return res.status(500).json({ message: 'Failed to delete quiz', error: error.message });
  }
};

/**
 * Add a question to a quiz
 */
exports.addQuestion = async (req, res) => {
  try {
    const { quizId } = req.params;
    const questionData = req.body;
    
    // Find the quiz
    const quiz = await Quiz.findById(quizId);
    
    if (!quiz) {
      return res.status(404).json({ message: 'Quiz not found' });
    }
    
    // Validate course ownership
    const course = await Course.findOne({ 
      _id: quiz.courseId,
      instructor: req.user._id
    });
    
    if (!course) {
      return res.status(403).json({ message: 'You do not have permission to update this quiz' });
    }
    
    // Add question to quiz
    quiz.questions.push(questionData);
    
    await quiz.save();
    
    return res.status(200).json({
      message: 'Question added successfully',
      quiz
    });
    
  } catch (error) {
    console.error('Error adding question:', error);
    return res.status(500).json({ message: 'Failed to add question', error: error.message });
  }
};

/**
 * Update a question in a quiz
 */
exports.updateQuestion = async (req, res) => {
  try {
    const { quizId, questionId } = req.params;
    const questionData = req.body;
    
    // Find the quiz
    const quiz = await Quiz.findById(quizId);
    
    if (!quiz) {
      return res.status(404).json({ message: 'Quiz not found' });
    }
    
    // Validate course ownership
    const course = await Course.findOne({ 
      _id: quiz.courseId,
      instructor: req.user._id
    });
    
    if (!course) {
      return res.status(403).json({ message: 'You do not have permission to update this quiz' });
    }
    
    // Find the question index
    const questionIndex = quiz.questions.findIndex(q => q._id.toString() === questionId);
    
    if (questionIndex === -1) {
      return res.status(404).json({ message: 'Question not found' });
    }
    
    // Update question fields
    Object.keys(questionData).forEach(key => {
      if (key !== '_id') {
        quiz.questions[questionIndex][key] = questionData[key];
      }
    });
    
    await quiz.save();
    
    return res.status(200).json({
      message: 'Question updated successfully',
      quiz
    });
    
  } catch (error) {
    console.error('Error updating question:', error);
    return res.status(500).json({ message: 'Failed to update question', error: error.message });
  }
};

/**
 * Delete a question from a quiz
 */
exports.deleteQuestion = async (req, res) => {
  try {
    const { quizId, questionId } = req.params;
    
    // Find the quiz
    const quiz = await Quiz.findById(quizId);
    
    if (!quiz) {
      return res.status(404).json({ message: 'Quiz not found' });
    }
    
    // Validate course ownership
    const course = await Course.findOne({ 
      _id: quiz.courseId,
      instructor: req.user._id
    });
    
    if (!course) {
      return res.status(403).json({ message: 'You do not have permission to update this quiz' });
    }
    
    // Find the question index
    const questionIndex = quiz.questions.findIndex(q => q._id.toString() === questionId);
    
    if (questionIndex === -1) {
      return res.status(404).json({ message: 'Question not found' });
    }
    
    // Remove the question
    quiz.questions.splice(questionIndex, 1);
    
    await quiz.save();
    
    return res.status(200).json({
      message: 'Question deleted successfully',
      quiz
    });
    
  } catch (error) {
    console.error('Error deleting question:', error);
    return res.status(500).json({ message: 'Failed to delete question', error: error.message });
  }
};

/**
 * Update quiz status (publish, archive, etc.)
 */
exports.updateQuizStatus = async (req, res) => {
  try {
    const { quizId } = req.params;
    const { status } = req.body;
    
    // Find the quiz
    const quiz = await Quiz.findById(quizId);
    
    if (!quiz) {
      return res.status(404).json({ message: 'Quiz not found' });
    }
    
    // Validate course ownership
    const course = await Course.findOne({ 
      _id: quiz.courseId,
      instructor: req.user._id
    });
    
    if (!course) {
      return res.status(403).json({ message: 'You do not have permission to update this quiz' });
    }
    
    // Update status
    quiz.status = status;
    
    // If publishing, set isPublished to true
    if (status === 'published') {
      quiz.isPublished = true;
    } else if (status === 'archived') {
      quiz.isPublished = false;
    }
    
    await quiz.save();
    
    return res.status(200).json({
      message: 'Quiz status updated successfully',
      quiz
    });
    
  } catch (error) {
    console.error('Error updating quiz status:', error);
    return res.status(500).json({ message: 'Failed to update quiz status', error: error.message });
  }
};

/**
 * Update certificate settings for a quiz
 */
exports.updateCertificateSettings = async (req, res) => {
  try {
    const { quizId } = req.params;
    const certificateSettings = req.body;
    
    // Find the quiz
    const quiz = await Quiz.findById(quizId);
    
    if (!quiz) {
      return res.status(404).json({ message: 'Quiz not found' });
    }
    
    // Validate course ownership
    const course = await Course.findOne({ 
      _id: quiz.courseId,
      instructor: req.user._id
    });
    
    if (!course) {
      return res.status(403).json({ message: 'You do not have permission to update this quiz' });
    }
    
    // Update certificate settings
    quiz.certificate = {
      ...quiz.certificate,
      ...certificateSettings
    };
    
    await quiz.save();
    
    return res.status(200).json({
      message: 'Certificate settings updated successfully',
      quiz
    });
    
  } catch (error) {
    console.error('Error updating certificate settings:', error);
    return res.status(500).json({ message: 'Failed to update certificate settings', error: error.message });
  }
};
