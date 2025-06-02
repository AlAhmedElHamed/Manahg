const FeedbackTemplate = require('../models/feedbackTemplate.model');
const User = require('../models/user.model');
const Course = require('../models/course.model');
const mongoose = require('mongoose');

/**
 * Create a new feedback template
 */
exports.createTemplate = async (req, res) => {
  try {
    const { 
      title, 
      description, 
      category, 
      template, 
      variables, 
      tags, 
      courseId, 
      isGlobal 
    } = req.body;
    
    const userId = req.user._id;
    
    // Validate input
    if (!title || !template) {
      return res.status(400).json({ message: 'Title and template are required' });
    }
    
    // Check if user exists
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    // If courseId is provided, check if the course exists and user has access
    if (courseId) {
      const course = await Course.findOne({ _id: courseId, instructor: userId });
      if (!course) {
        return res.status(404).json({ message: 'Course not found or you do not have permission' });
      }
    }
    
    // Create feedback template
    const feedbackTemplate = new FeedbackTemplate({
      userId,
      title,
      description,
      category,
      template,
      variables,
      tags,
      courseId,
      isGlobal: isGlobal && req.user.role === 'admin' // Only admins can create global templates
    });
    
    await feedbackTemplate.save();
    
    res.status(201).json(feedbackTemplate);
  } catch (error) {
    console.error('Error creating feedback template:', error);
    res.status(500).json({ message: 'Failed to create feedback template', error: error.message });
  }
};

/**
 * Get all feedback templates for user
 */
exports.getAllTemplates = async (req, res) => {
  try {
    const userId = req.user._id;
    const { category, courseId, search, page = 1, limit = 10 } = req.query;
    
    // Build query
    const query = {
      $or: [
        { userId },
        { isGlobal: true }
      ]
    };
    
    if (category) {
      query.category = category;
    }
    
    if (courseId) {
      query.$or = [
        { courseId },
        { courseId: { $exists: false } },
        { courseId: null }
      ];
    }
    
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { tags: { $regex: search, $options: 'i' } }
      ];
    }
    
    // Calculate pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    // Get templates
    const templates = await FeedbackTemplate.find(query)
      .sort({ updatedAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));
    
    // Get total count
    const totalCount = await FeedbackTemplate.countDocuments(query);
    
    res.status(200).json({
      templates,
      totalPages: Math.ceil(totalCount / parseInt(limit)),
      currentPage: parseInt(page),
      totalCount
    });
  } catch (error) {
    console.error('Error fetching feedback templates:', error);
    res.status(500).json({ message: 'Failed to fetch feedback templates', error: error.message });
  }
};

/**
 * Get a feedback template by ID
 */
exports.getTemplateById = async (req, res) => {
  try {
    const templateId = req.params.id;
    const userId = req.user._id;
    
    // Find template
    const template = await FeedbackTemplate.findOne({
      _id: templateId,
      $or: [
        { userId },
        { isGlobal: true }
      ]
    });
    
    if (!template) {
      return res.status(404).json({ message: 'Feedback template not found' });
    }
    
    res.status(200).json(template);
  } catch (error) {
    console.error('Error fetching feedback template:', error);
    res.status(500).json({ message: 'Failed to fetch feedback template', error: error.message });
  }
};

/**
 * Update a feedback template
 */
exports.updateTemplate = async (req, res) => {
  try {
    const templateId = req.params.id;
    const userId = req.user._id;
    const { 
      title, 
      description, 
      category, 
      template, 
      variables, 
      tags, 
      courseId, 
      isGlobal 
    } = req.body;
    
    // Find template
    const feedbackTemplate = await FeedbackTemplate.findOne({ _id: templateId, userId });
    
    if (!feedbackTemplate) {
      return res.status(404).json({ message: 'Feedback template not found or you do not have permission to update it' });
    }
    
    // If courseId is provided, check if the course exists and user has access
    if (courseId && courseId !== feedbackTemplate.courseId?.toString()) {
      const course = await Course.findOne({ _id: courseId, instructor: userId });
      if (!course) {
        return res.status(404).json({ message: 'Course not found or you do not have permission' });
      }
    }
    
    // Update fields
    if (title) feedbackTemplate.title = title;
    if (description !== undefined) feedbackTemplate.description = description;
    if (category) feedbackTemplate.category = category;
    if (template) feedbackTemplate.template = template;
    if (variables) feedbackTemplate.variables = variables;
    if (tags) feedbackTemplate.tags = tags;
    if (courseId !== undefined) feedbackTemplate.courseId = courseId || null;
    
    // Only admins can update global status
    if (isGlobal !== undefined && req.user.role === 'admin') {
      feedbackTemplate.isGlobal = isGlobal;
    }
    
    await feedbackTemplate.save();
    
    res.status(200).json(feedbackTemplate);
  } catch (error) {
    console.error('Error updating feedback template:', error);
    res.status(500).json({ message: 'Failed to update feedback template', error: error.message });
  }
};

/**
 * Delete a feedback template
 */
exports.deleteTemplate = async (req, res) => {
  try {
    const templateId = req.params.id;
    const userId = req.user._id;
    
    // Find and delete template
    const result = await FeedbackTemplate.findOneAndDelete({ 
      _id: templateId, 
      userId,
      isGlobal: { $ne: true } // Non-admins can't delete global templates
    });
    
    if (!result) {
      // Check if it's a global template that an admin is trying to delete
      if (req.user.role === 'admin') {
        const globalTemplate = await FeedbackTemplate.findOneAndDelete({ 
          _id: templateId, 
          isGlobal: true 
        });
        
        if (!globalTemplate) {
          return res.status(404).json({ message: 'Feedback template not found' });
        }
      } else {
        return res.status(404).json({ message: 'Feedback template not found or you do not have permission to delete it' });
      }
    }
    
    res.status(200).json({ message: 'Feedback template deleted successfully' });
  } catch (error) {
    console.error('Error deleting feedback template:', error);
    res.status(500).json({ message: 'Failed to delete feedback template', error: error.message });
  }
};

/**
 * Apply a feedback template
 */
exports.applyTemplate = async (req, res) => {
  try {
    const templateId = req.params.id;
    const userId = req.user._id;
    const { variables } = req.body;
    
    // Find template
    const template = await FeedbackTemplate.findOne({
      _id: templateId,
      $or: [
        { userId },
        { isGlobal: true }
      ]
    });
    
    if (!template) {
      return res.status(404).json({ message: 'Feedback template not found' });
    }
    
    // Apply variables to template
    let processedTemplate = template.template;
    
    if (variables && Object.keys(variables).length > 0) {
      // Replace variables in the template
      for (const [key, value] of Object.entries(variables)) {
        const regex = new RegExp(`\\{\\{\\s*${key}\\s*\\}\\}`, 'g');
        processedTemplate = processedTemplate.replace(regex, value);
      }
    }
    
    // Replace any remaining variables with their default values or empty string
    if (template.variables && template.variables.length > 0) {
      template.variables.forEach(variable => {
        const regex = new RegExp(`\\{\\{\\s*${variable.name}\\s*\\}\\}`, 'g');
        processedTemplate = processedTemplate.replace(regex, variable.defaultValue || '');
      });
    }
    
    // Update usage statistics
    template.usageCount += 1;
    template.lastUsed = new Date();
    await template.save();
    
    res.status(200).json({
      originalTemplate: template.template,
      processedTemplate,
      variables: variables || {}
    });
  } catch (error) {
    console.error('Error applying feedback template:', error);
    res.status(500).json({ message: 'Failed to apply feedback template', error: error.message });
  }
};

/**
 * Generate personalized feedback using AI
 */
exports.generatePersonalizedFeedback = async (req, res) => {
  try {
    const { 
      studentName, 
      assignmentTitle, 
      score, 
      maxScore, 
      strengths, 
      weaknesses, 
      improvementAreas, 
      tone = 'encouraging',
      length = 'medium'
    } = req.body;
    
    // Validate input
    if (!studentName || !assignmentTitle) {
      return res.status(400).json({ message: 'Student name and assignment title are required' });
    }
    
    // Prepare prompt for AI
    let prompt = `Generate personalized feedback for a student named ${studentName} for their assignment titled "${assignmentTitle}".`;
    
    if (score !== undefined && maxScore !== undefined) {
      const percentage = (score / maxScore) * 100;
      prompt += ` The student received a score of ${score} out of ${maxScore} (${percentage.toFixed(1)}%).`;
    }
    
    if (strengths && strengths.length > 0) {
      prompt += `\n\nStrengths of the submission:`;
      strengths.forEach((strength, index) => {
        prompt += `\n${index + 1}. ${strength}`;
      });
    }
    
    if (weaknesses && weaknesses.length > 0) {
      prompt += `\n\nAreas that need improvement:`;
      weaknesses.forEach((weakness, index) => {
        prompt += `\n${index + 1}. ${weakness}`;
      });
    }
    
    if (improvementAreas && improvementAreas.length > 0) {
      prompt += `\n\nSpecific suggestions for improvement:`;
      improvementAreas.forEach((area, index) => {
        prompt += `\n${index + 1}. ${area}`;
      });
    }
    
    // Add tone and length instructions
    prompt += `\n\nPlease write the feedback in a ${tone} tone and make it ${length} in length.`;
    prompt += `\n\nFormat the feedback as a message directly addressing the student. Include a greeting, specific comments on their work, and encouragement for future improvement.`;
    
    // Call OpenAI API (mock for now)
    // In a real implementation, this would call the OpenAI API
    const mockResponse = {
      feedback: `Dear ${studentName},\n\nThank you for submitting your assignment "${assignmentTitle}". `
    };
    
    if (score !== undefined && maxScore !== undefined) {
      const percentage = (score / maxScore) * 100;
      
      if (percentage >= 90) {
        mockResponse.feedback += `Excellent work on achieving a score of ${score}/${maxScore}! `;
      } else if (percentage >= 80) {
        mockResponse.feedback += `Great job on achieving a score of ${score}/${maxScore}. `;
      } else if (percentage >= 70) {
        mockResponse.feedback += `Good effort on your assignment, resulting in a score of ${score}/${maxScore}. `;
      } else if (percentage >= 60) {
        mockResponse.feedback += `You've earned a score of ${score}/${maxScore} on this assignment. `;
      } else {
        mockResponse.feedback += `Your current score on this assignment is ${score}/${maxScore}. `;
      }
    }
    
    if (strengths && strengths.length > 0) {
      mockResponse.feedback += `\n\nStrengths:\n`;
      strengths.forEach((strength, index) => {
        mockResponse.feedback += `- ${strength}\n`;
      });
    }
    
    if (weaknesses && weaknesses.length > 0) {
      mockResponse.feedback += `\n\nAreas for improvement:\n`;
      weaknesses.forEach((weakness, index) => {
        mockResponse.feedback += `- ${weakness}\n`;
      });
    }
    
    if (improvementAreas && improvementAreas.length > 0) {
      mockResponse.feedback += `\n\nSuggestions:\n`;
      improvementAreas.forEach((area, index) => {
        mockResponse.feedback += `- ${area}\n`;
      });
    }
    
    mockResponse.feedback += `\n\nI look forward to seeing your continued progress in the course.\n\nBest regards,\n${req.user.firstName} ${req.user.lastName}`;
    
    res.status(200).json(mockResponse);
  } catch (error) {
    console.error('Error generating personalized feedback:', error);
    res.status(500).json({ message: 'Failed to generate personalized feedback', error: error.message });
  }
};
