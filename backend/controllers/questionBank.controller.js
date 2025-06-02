const QuestionBank = require('../models/questionBank.model');
const Course = require('../models/course.model');
const mongoose = require('mongoose');
const { ObjectId } = mongoose.Types;

/**
 * Question Bank Controller
 * 
 * Handles CRUD operations for question banks and their questions
 */

/**
 * Create a new question bank
 */
exports.createQuestionBank = async (req, res) => {
  try {
    const { courseId, name, description, category, difficulty, tags } = req.body;
    
    // Validate course ownership
    const course = await Course.findOne({ 
      _id: courseId,
      instructor: req.user._id
    });
    
    if (!course) {
      return res.status(404).json({ message: 'Course not found or you do not have permission' });
    }
    
    // Create new question bank
    const newQuestionBank = new QuestionBank({
      name,
      description,
      courseId,
      category,
      difficulty,
      tags,
      createdBy: req.user._id,
      questions: []
    });
    
    await newQuestionBank.save();
    
    return res.status(201).json({
      message: 'Question bank created successfully',
      questionBank: newQuestionBank
    });
    
  } catch (error) {
    console.error('Error creating question bank:', error);
    return res.status(500).json({ message: 'Failed to create question bank', error: error.message });
  }
};

/**
 * Get all question banks for a course
 */
exports.getCourseQuestionBanks = async (req, res) => {
  try {
    const { courseId } = req.params;
    
    // Validate course access
    const course = await Course.findById(courseId);
    
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }
    
    // Check if user is instructor or enrolled in the course
    const isInstructor = course.instructor.toString() === req.user._id.toString();
    
    if (!isInstructor) {
      return res.status(403).json({ message: 'You do not have permission to access question banks' });
    }
    
    // Get question banks
    const questionBanks = await QuestionBank.find({ courseId });
    
    return res.status(200).json(questionBanks);
    
  } catch (error) {
    console.error('Error getting course question banks:', error);
    return res.status(500).json({ message: 'Failed to get question banks', error: error.message });
  }
};

/**
 * Get a specific question bank by ID
 */
exports.getQuestionBank = async (req, res) => {
  try {
    const { bankId } = req.params;
    
    const questionBank = await QuestionBank.findById(bankId);
    
    if (!questionBank) {
      return res.status(404).json({ message: 'Question bank not found' });
    }
    
    // Validate course access
    const course = await Course.findById(questionBank.courseId);
    
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }
    
    // Check if user is instructor
    const isInstructor = course.instructor.toString() === req.user._id.toString();
    
    if (!isInstructor) {
      return res.status(403).json({ message: 'You do not have permission to access this question bank' });
    }
    
    return res.status(200).json(questionBank);
    
  } catch (error) {
    console.error('Error getting question bank:', error);
    return res.status(500).json({ message: 'Failed to get question bank', error: error.message });
  }
};

/**
 * Update a question bank
 */
exports.updateQuestionBank = async (req, res) => {
  try {
    const { bankId } = req.params;
    const updateData = req.body;
    
    // Find the question bank
    const questionBank = await QuestionBank.findById(bankId);
    
    if (!questionBank) {
      return res.status(404).json({ message: 'Question bank not found' });
    }
    
    // Validate course ownership
    const course = await Course.findOne({ 
      _id: questionBank.courseId,
      instructor: req.user._id
    });
    
    if (!course) {
      return res.status(403).json({ message: 'You do not have permission to update this question bank' });
    }
    
    // Update question bank fields
    Object.keys(updateData).forEach(key => {
      if (key !== '_id' && key !== 'createdBy' && key !== 'courseId' && key !== 'questions') {
        questionBank[key] = updateData[key];
      }
    });
    
    await questionBank.save();
    
    return res.status(200).json({
      message: 'Question bank updated successfully',
      questionBank
    });
    
  } catch (error) {
    console.error('Error updating question bank:', error);
    return res.status(500).json({ message: 'Failed to update question bank', error: error.message });
  }
};

/**
 * Delete a question bank
 */
exports.deleteQuestionBank = async (req, res) => {
  try {
    const { bankId } = req.params;
    
    // Find the question bank
    const questionBank = await QuestionBank.findById(bankId);
    
    if (!questionBank) {
      return res.status(404).json({ message: 'Question bank not found' });
    }
    
    // Validate course ownership
    const course = await Course.findOne({ 
      _id: questionBank.courseId,
      instructor: req.user._id
    });
    
    if (!course) {
      return res.status(403).json({ message: 'You do not have permission to delete this question bank' });
    }
    
    // Delete the question bank
    await QuestionBank.deleteOne({ _id: bankId });
    
    return res.status(200).json({
      message: 'Question bank deleted successfully'
    });
    
  } catch (error) {
    console.error('Error deleting question bank:', error);
    return res.status(500).json({ message: 'Failed to delete question bank', error: error.message });
  }
};

/**
 * Add a question to a question bank
 */
exports.addQuestion = async (req, res) => {
  try {
    const { bankId } = req.params;
    const questionData = req.body;
    
    // Find the question bank
    const questionBank = await QuestionBank.findById(bankId);
    
    if (!questionBank) {
      return res.status(404).json({ message: 'Question bank not found' });
    }
    
    // Validate course ownership
    const course = await Course.findOne({ 
      _id: questionBank.courseId,
      instructor: req.user._id
    });
    
    if (!course) {
      return res.status(403).json({ message: 'You do not have permission to update this question bank' });
    }
    
    // Add question to question bank
    questionBank.questions.push(questionData);
    
    await questionBank.save();
    
    return res.status(200).json({
      message: 'Question added successfully',
      questionBank
    });
    
  } catch (error) {
    console.error('Error adding question:', error);
    return res.status(500).json({ message: 'Failed to add question', error: error.message });
  }
};

/**
 * Update a question in a question bank
 */
exports.updateQuestion = async (req, res) => {
  try {
    const { bankId, questionId } = req.params;
    const questionData = req.body;
    
    // Find the question bank
    const questionBank = await QuestionBank.findById(bankId);
    
    if (!questionBank) {
      return res.status(404).json({ message: 'Question bank not found' });
    }
    
    // Validate course ownership
    const course = await Course.findOne({ 
      _id: questionBank.courseId,
      instructor: req.user._id
    });
    
    if (!course) {
      return res.status(403).json({ message: 'You do not have permission to update this question bank' });
    }
    
    // Find the question index
    const questionIndex = questionBank.questions.findIndex(q => q._id.toString() === questionId);
    
    if (questionIndex === -1) {
      return res.status(404).json({ message: 'Question not found' });
    }
    
    // Update question fields
    Object.keys(questionData).forEach(key => {
      if (key !== '_id') {
        questionBank.questions[questionIndex][key] = questionData[key];
      }
    });
    
    await questionBank.save();
    
    return res.status(200).json({
      message: 'Question updated successfully',
      questionBank
    });
    
  } catch (error) {
    console.error('Error updating question:', error);
    return res.status(500).json({ message: 'Failed to update question', error: error.message });
  }
};

/**
 * Delete a question from a question bank
 */
exports.deleteQuestion = async (req, res) => {
  try {
    const { bankId, questionId } = req.params;
    
    // Find the question bank
    const questionBank = await QuestionBank.findById(bankId);
    
    if (!questionBank) {
      return res.status(404).json({ message: 'Question bank not found' });
    }
    
    // Validate course ownership
    const course = await Course.findOne({ 
      _id: questionBank.courseId,
      instructor: req.user._id
    });
    
    if (!course) {
      return res.status(403).json({ message: 'You do not have permission to update this question bank' });
    }
    
    // Find the question index
    const questionIndex = questionBank.questions.findIndex(q => q._id.toString() === questionId);
    
    if (questionIndex === -1) {
      return res.status(404).json({ message: 'Question not found' });
    }
    
    // Remove the question
    questionBank.questions.splice(questionIndex, 1);
    
    await questionBank.save();
    
    return res.status(200).json({
      message: 'Question deleted successfully',
      questionBank
    });
    
  } catch (error) {
    console.error('Error deleting question:', error);
    return res.status(500).json({ message: 'Failed to delete question', error: error.message });
  }
};
