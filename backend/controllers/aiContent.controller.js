const AIContent = require('../models/aiContent.model');
const User = require('../models/user.model');
const Course = require('../models/course.model');
const Lesson = require('../models/lesson.model');
const Quiz = require('../models/quiz.model');
const Assignment = require('../models/assignment.model');
const axios = require('axios');
const mongoose = require('mongoose');

// OpenAI API configuration
const OPENAI_API_KEY = process.env.OPENAI_API_KEY;
const OPENAI_API_URL = 'https://api.openai.com/v1/chat/completions';

/**
 * Generate AI content
 */
exports.generateContent = async (req, res) => {
  try {
    const { 
      title, 
      type, 
      originalContent, 
      prompt, 
      parameters = {}, 
      metadata = {} 
    } = req.body;
    
    const userId = req.user._id;
    
    // Validate input
    if (!title || !type || !prompt) {
      return res.status(400).json({ message: 'Title, type, and prompt are required' });
    }
    
    // Check if user exists
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    // Prepare prompt for AI
    let fullPrompt = prompt;
    
    // Add original content if provided
    if (originalContent) {
      fullPrompt += `\n\nOriginal Content:\n${originalContent}`;
    }
    
    // Add metadata context if provided
    if (metadata) {
      let contextInfo = '';
      
      if (metadata.targetAudience) {
        contextInfo += `\nTarget Audience: ${metadata.targetAudience}`;
      }
      
      if (metadata.difficultyLevel) {
        contextInfo += `\nDifficulty Level: ${metadata.difficultyLevel}`;
      }
      
      if (metadata.keywords && metadata.keywords.length > 0) {
        contextInfo += `\nKeywords: ${metadata.keywords.join(', ')}`;
      }
      
      if (contextInfo) {
        fullPrompt += `\n\nAdditional Context:${contextInfo}`;
      }
    }
    
    // Set default parameters
    const model = parameters.model || 'gpt-4';
    const temperature = parameters.temperature || 0.7;
    const maxTokens = parameters.maxTokens || 1000;
    
    // Call OpenAI API
    try {
      if (!OPENAI_API_KEY) {
        return res.status(500).json({ message: 'OpenAI API key is not configured' });
      }
      
      const openAIResponse = await axios.post(
        OPENAI_API_URL,
        {
          model: model,
          messages: [
            { role: 'system', content: 'You are an expert educational content creator and editor. Your task is to create high-quality educational content or improve existing content based on the prompt provided.' },
            { role: 'user', content: fullPrompt }
          ],
          temperature: temperature,
          max_tokens: maxTokens
        },
        {
          headers: {
            'Authorization': `Bearer ${OPENAI_API_KEY}`,
            'Content-Type': 'application/json'
          }
        }
      );
      
      // Extract generated content
      const generatedContent = openAIResponse.data.choices[0].message.content;
      
      // Create AI content record
      const aiContent = new AIContent({
        userId,
        title,
        type,
        originalContent,
        generatedContent,
        prompt,
        parameters: {
          model,
          temperature,
          maxTokens,
          additionalParams: parameters.additionalParams
        },
        metadata,
        status: 'draft'
      });
      
      await aiContent.save();
      
      res.status(201).json(aiContent);
    } catch (apiError) {
      console.error('OpenAI API error:', apiError.response?.data || apiError.message);
      
      // Create a placeholder for failed generation
      if (apiError.response?.status === 429) {
        return res.status(429).json({ message: 'API rate limit exceeded. Please try again later.' });
      }
      
      return res.status(500).json({ 
        message: 'Failed to generate content with AI', 
        error: apiError.response?.data?.error?.message || apiError.message 
      });
    }
  } catch (error) {
    console.error('Error generating AI content:', error);
    res.status(500).json({ message: 'Failed to generate content', error: error.message });
  }
};

/**
 * Improve existing content with AI
 */
exports.improveContent = async (req, res) => {
  try {
    const { 
      title, 
      originalContent, 
      improvementType, 
      parameters = {}, 
      metadata = {} 
    } = req.body;
    
    const userId = req.user._id;
    
    // Validate input
    if (!title || !originalContent || !improvementType) {
      return res.status(400).json({ message: 'Title, original content, and improvement type are required' });
    }
    
    // Check if user exists
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    // Prepare prompt based on improvement type
    let prompt = '';
    
    switch (improvementType) {
      case 'grammar':
        prompt = `Improve the grammar and writing style of the following educational content while maintaining its meaning and tone:\n\n${originalContent}`;
        break;
      case 'clarity':
        prompt = `Improve the clarity and readability of the following educational content, making it easier to understand while maintaining its meaning:\n\n${originalContent}`;
        break;
      case 'engagement':
        prompt = `Make the following educational content more engaging and interesting for students while maintaining its educational value:\n\n${originalContent}`;
        break;
      case 'simplify':
        prompt = `Simplify the following educational content to make it more accessible while preserving the key concepts:\n\n${originalContent}`;
        break;
      case 'expand':
        prompt = `Expand on the following educational content to provide more detail and examples while maintaining its focus:\n\n${originalContent}`;
        break;
      default:
        prompt = `Improve the following educational content:\n\n${originalContent}`;
    }
    
    // Add metadata context if provided
    if (metadata) {
      let contextInfo = '';
      
      if (metadata.targetAudience) {
        contextInfo += `\nTarget Audience: ${metadata.targetAudience}`;
      }
      
      if (metadata.difficultyLevel) {
        contextInfo += `\nDifficulty Level: ${metadata.difficultyLevel}`;
      }
      
      if (contextInfo) {
        prompt += `\n\nAdditional Context:${contextInfo}`;
      }
    }
    
    // Set default parameters
    const model = parameters.model || 'gpt-4';
    const temperature = parameters.temperature || 0.7;
    const maxTokens = parameters.maxTokens || 1000;
    
    // Call OpenAI API
    try {
      if (!OPENAI_API_KEY) {
        return res.status(500).json({ message: 'OpenAI API key is not configured' });
      }
      
      const openAIResponse = await axios.post(
        OPENAI_API_URL,
        {
          model: model,
          messages: [
            { role: 'system', content: 'You are an expert educational content editor. Your task is to improve the provided educational content based on the specific improvement type requested.' },
            { role: 'user', content: prompt }
          ],
          temperature: temperature,
          max_tokens: maxTokens
        },
        {
          headers: {
            'Authorization': `Bearer ${OPENAI_API_KEY}`,
            'Content-Type': 'application/json'
          }
        }
      );
      
      // Extract generated content
      const generatedContent = openAIResponse.data.choices[0].message.content;
      
      // Create AI content record
      const aiContent = new AIContent({
        userId,
        title,
        type: 'improvement',
        originalContent,
        generatedContent,
        prompt,
        parameters: {
          model,
          temperature,
          maxTokens,
          additionalParams: { improvementType }
        },
        metadata,
        status: 'draft'
      });
      
      await aiContent.save();
      
      res.status(201).json(aiContent);
    } catch (apiError) {
      console.error('OpenAI API error:', apiError.response?.data || apiError.message);
      
      if (apiError.response?.status === 429) {
        return res.status(429).json({ message: 'API rate limit exceeded. Please try again later.' });
      }
      
      return res.status(500).json({ 
        message: 'Failed to improve content with AI', 
        error: apiError.response?.data?.error?.message || apiError.message 
      });
    }
  } catch (error) {
    console.error('Error improving content with AI:', error);
    res.status(500).json({ message: 'Failed to improve content', error: error.message });
  }
};

/**
 * Generate quiz questions from content
 */
exports.generateQuizQuestions = async (req, res) => {
  try {
    const { 
      title, 
      content, 
      questionCount, 
      questionTypes = ['multiple_choice'], 
      difficultyLevel = 'intermediate',
      parameters = {}, 
      metadata = {} 
    } = req.body;
    
    const userId = req.user._id;
    
    // Validate input
    if (!title || !content || !questionCount) {
      return res.status(400).json({ message: 'Title, content, and question count are required' });
    }
    
    // Check if user exists
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    // Prepare prompt for AI
    let prompt = `Generate ${questionCount} quiz questions based on the following educational content. `;
    
    // Add question types
    if (questionTypes.length > 0) {
      prompt += `Include the following question types: ${questionTypes.join(', ')}. `;
    }
    
    // Add difficulty level
    prompt += `The questions should be at ${difficultyLevel} difficulty level. `;
    
    // Add formatting instructions
    prompt += `Format each question with the question text, options (for multiple choice), and the correct answer. `;
    
    // Add the content
    prompt += `\n\nContent:\n${content}`;
    
    // Set default parameters
    const model = parameters.model || 'gpt-4';
    const temperature = parameters.temperature || 0.7;
    const maxTokens = parameters.maxTokens || 1500;
    
    // Call OpenAI API
    try {
      if (!OPENAI_API_KEY) {
        return res.status(500).json({ message: 'OpenAI API key is not configured' });
      }
      
      const openAIResponse = await axios.post(
        OPENAI_API_URL,
        {
          model: model,
          messages: [
            { role: 'system', content: 'You are an expert educational assessment creator. Your task is to create high-quality quiz questions based on the provided content.' },
            { role: 'user', content: prompt }
          ],
          temperature: temperature,
          max_tokens: maxTokens
        },
        {
          headers: {
            'Authorization': `Bearer ${OPENAI_API_KEY}`,
            'Content-Type': 'application/json'
          }
        }
      );
      
      // Extract generated content
      const generatedContent = openAIResponse.data.choices[0].message.content;
      
      // Create AI content record
      const aiContent = new AIContent({
        userId,
        title,
        type: 'quiz_questions',
        originalContent: content,
        generatedContent,
        prompt,
        parameters: {
          model,
          temperature,
          maxTokens,
          additionalParams: { questionCount, questionTypes, difficultyLevel }
        },
        metadata,
        status: 'draft'
      });
      
      await aiContent.save();
      
      res.status(201).json(aiContent);
    } catch (apiError) {
      console.error('OpenAI API error:', apiError.response?.data || apiError.message);
      
      if (apiError.response?.status === 429) {
        return res.status(429).json({ message: 'API rate limit exceeded. Please try again later.' });
      }
      
      return res.status(500).json({ 
        message: 'Failed to generate quiz questions with AI', 
        error: apiError.response?.data?.error?.message || apiError.message 
      });
    }
  } catch (error) {
    console.error('Error generating quiz questions with AI:', error);
    res.status(500).json({ message: 'Failed to generate quiz questions', error: error.message });
  }
};

/**
 * Generate course outline
 */
exports.generateCourseOutline = async (req, res) => {
  try {
    const { 
      title, 
      description, 
      targetAudience, 
      learningObjectives = [], 
      moduleCount, 
      difficultyLevel = 'intermediate',
      parameters = {}, 
      metadata = {} 
    } = req.body;
    
    const userId = req.user._id;
    
    // Validate input
    if (!title || !description || !moduleCount) {
      return res.status(400).json({ message: 'Title, description, and module count are required' });
    }
    
    // Check if user exists
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    // Prepare prompt for AI
    let prompt = `Generate a detailed course outline for a course titled "${title}" with ${moduleCount} modules. `;
    
    // Add description
    prompt += `\n\nCourse Description: ${description}`;
    
    // Add target audience
    if (targetAudience) {
      prompt += `\n\nTarget Audience: ${targetAudience}`;
    }
    
    // Add learning objectives
    if (learningObjectives.length > 0) {
      prompt += `\n\nLearning Objectives:\n`;
      learningObjectives.forEach((objective, index) => {
        prompt += `${index + 1}. ${objective}\n`;
      });
    }
    
    // Add difficulty level
    prompt += `\n\nDifficulty Level: ${difficultyLevel}`;
    
    // Add formatting instructions
    prompt += `\n\nPlease structure the outline with modules and lessons. For each module, include a title, description, and 3-5 lessons. For each lesson, include a title and brief description of the content.`;
    
    // Set default parameters
    const model = parameters.model || 'gpt-4';
    const temperature = parameters.temperature || 0.7;
    const maxTokens = parameters.maxTokens || 2000;
    
    // Call OpenAI API
    try {
      if (!OPENAI_API_KEY) {
        return res.status(500).json({ message: 'OpenAI API key is not configured' });
      }
      
      const openAIResponse = await axios.post(
        OPENAI_API_URL,
        {
          model: model,
          messages: [
            { role: 'system', content: 'You are an expert educational curriculum designer. Your task is to create a comprehensive course outline based on the provided information.' },
            { role: 'user', content: prompt }
          ],
          temperature: temperature,
          max_tokens: maxTokens
        },
        {
          headers: {
            'Authorization': `Bearer ${OPENAI_API_KEY}`,
            'Content-Type': 'application/json'
          }
        }
      );
      
      // Extract generated content
      const generatedContent = openAIResponse.data.choices[0].message.content;
      
      // Create AI content record
      const aiContent = new AIContent({
        userId,
        title,
        type: 'course_outline',
        originalContent: description,
        generatedContent,
        prompt,
        parameters: {
          model,
          temperature,
          maxTokens,
          additionalParams: { moduleCount, difficultyLevel }
        },
        metadata: {
          ...metadata,
          targetAudience,
          difficultyLevel
        },
        status: 'draft'
      });
      
      await aiContent.save();
      
      res.status(201).json(aiContent);
    } catch (apiError) {
      console.error('OpenAI API error:', apiError.response?.data || apiError.message);
      
      if (apiError.response?.status === 429) {
        return res.status(429).json({ message: 'API rate limit exceeded. Please try again later.' });
      }
      
      return res.status(500).json({ 
        message: 'Failed to generate course outline with AI', 
        error: apiError.response?.data?.error?.message || apiError.message 
      });
    }
  } catch (error) {
    console.error('Error generating course outline with AI:', error);
    res.status(500).json({ message: 'Failed to generate course outline', error: error.message });
  }
};

/**
 * Get AI content by ID
 */
exports.getAIContent = async (req, res) => {
  try {
    const contentId = req.params.id;
    const userId = req.user._id;
    
    // Find AI content
    const aiContent = await AIContent.findOne({ _id: contentId, userId });
    
    if (!aiContent) {
      return res.status(404).json({ message: 'AI content not found' });
    }
    
    res.status(200).json(aiContent);
  } catch (error) {
    console.error('Error fetching AI content:', error);
    res.status(500).json({ message: 'Failed to fetch AI content', error: error.message });
  }
};

/**
 * Get all AI content for user
 */
exports.getAllAIContent = async (req, res) => {
  try {
    const userId = req.user._id;
    const { type, status, page = 1, limit = 10 } = req.query;
    
    // Build query
    const query = { userId };
    
    if (type) {
      query.type = type;
    }
    
    if (status) {
      query.status = status;
    }
    
    // Calculate pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    // Get AI content
    const aiContent = await AIContent.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));
    
    // Get total count
    const totalCount = await AIContent.countDocuments(query);
    
    res.status(200).json({
      aiContent,
      totalPages: Math.ceil(totalCount / parseInt(limit)),
      currentPage: parseInt(page),
      totalCount
    });
  } catch (error) {
    console.error('Error fetching AI content:', error);
    res.status(500).json({ message: 'Failed to fetch AI content', error: error.message });
  }
};

/**
 * Update AI content
 */
exports.updateAIContent = async (req, res) => {
  try {
    const contentId = req.params.id;
    const userId = req.user._id;
    const { title, status, rating, feedback, generatedContent } = req.body;
    
    // Find AI content
    const aiContent = await AIContent.findOne({ _id: contentId, userId });
    
    if (!aiContent) {
      return res.status(404).json({ message: 'AI content not found' });
    }
    
    // Update fields
    if (title) aiContent.title = title;
    if (status) aiContent.status = status;
    if (rating) aiContent.rating = rating;
    if (feedback) aiContent.feedback = feedback;
    if (generatedContent) aiContent.generatedContent = generatedContent;
    
    // Save changes
    await aiContent.save();
    
    res.status(200).json(aiContent);
  } catch (error) {
    console.error('Error updating AI content:', error);
    res.status(500).json({ message: 'Failed to update AI content', error: error.message });
  }
};

/**
 * Delete AI content
 */
exports.deleteAIContent = async (req, res) => {
  try {
    const contentId = req.params.id;
    const userId = req.user._id;
    
    // Find and delete AI content
    const result = await AIContent.findOneAndDelete({ _id: contentId, userId });
    
    if (!result) {
      return res.status(404).json({ message: 'AI content not found' });
    }
    
    res.status(200).json({ message: 'AI content deleted successfully' });
  } catch (error) {
    console.error('Error deleting AI content:', error);
    res.status(500).json({ message: 'Failed to delete AI content', error: error.message });
  }
};

/**
 * Apply AI content to target (course, lesson, quiz, etc.)
 */
exports.applyAIContent = async (req, res) => {
  try {
    const contentId = req.params.id;
    const userId = req.user._id;
    const { targetType, targetId, field } = req.body;
    
    // Validate input
    if (!targetType || !targetId || !field) {
      return res.status(400).json({ message: 'Target type, target ID, and field are required' });
    }
    
    // Find AI content
    const aiContent = await AIContent.findOne({ _id: contentId, userId });
    
    if (!aiContent) {
      return res.status(404).json({ message: 'AI content not found' });
    }
    
    // Find target
    let target;
    
    switch (targetType) {
      case 'course':
        target = await Course.findOne({ _id: targetId, instructor: userId });
        break;
      case 'lesson':
        target = await Lesson.findById(targetId);
        // Verify ownership through course
        if (target) {
          const course = await Course.findOne({ _id: target.courseId, instructor: userId });
          if (!course) target = null;
        }
        break;
      case 'quiz':
        target = await Quiz.findById(targetId);
        // Verify ownership through course
        if (target) {
          const course = await Course.findOne({ _id: target.courseId, instructor: userId });
          if (!course) target = null;
        }
        break;
      case 'assignment':
        target = await Assignment.findById(targetId);
        // Verify ownership through course
        if (target) {
          const course = await Course.findOne({ _id: target.courseId, instructor: userId });
          if (!course) target = null;
        }
        break;
      default:
        return res.status(400).json({ message: 'Invalid target type' });
    }
    
    if (!target) {
      return res.status(404).json({ message: 'Target not found or you do not have permission' });
    }
    
    // Update target field
    target[field] = aiContent.generatedContent;
    await target.save();
    
    // Update AI content status
    aiContent.status = 'applied';
    aiContent.usageCount += 1;
    await aiContent.save();
    
    res.status(200).json({ 
      message: 'AI content applied successfully',
      target,
      aiContent
    });
  } catch (error) {
    console.error('Error applying AI content:', error);
    res.status(500).json({ message: 'Failed to apply AI content', error: error.message });
  }
};
