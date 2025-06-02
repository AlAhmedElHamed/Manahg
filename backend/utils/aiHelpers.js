/**
 * AI Helper Functions for CourseFunnels
 * Provides utility methods for AI content generation and analysis
 */

const axios = require('axios');
const config = require('../config/config');

/**
 * Generate AI content using OpenAI API
 * @param {string} prompt - Content generation prompt
 * @param {Object} options - Generation options
 * @returns {Promise<Object>} Generated content
 */
async function generateContent(prompt, options = {}) {
  try {
    const apiKey = config.ai.openaiApiKey;
    if (!apiKey) {
      throw new Error('OpenAI API key not configured');
    }

    const defaultOptions = {
      model: config.ai.defaultModel || 'gpt-4',
      temperature: 0.7,
      max_tokens: 1500,
      top_p: 1,
      frequency_penalty: 0,
      presence_penalty: 0
    };

    const requestOptions = { ...defaultOptions, ...options };

    const response = await axios.post(
      'https://api.openai.com/v1/chat/completions',
      {
        model: requestOptions.model,
        messages: [
          { role: 'system', content: 'You are an educational content expert for CourseFunnels.' },
          { role: 'user', content: prompt }
        ],
        temperature: requestOptions.temperature,
        max_tokens: requestOptions.max_tokens,
        top_p: requestOptions.top_p,
        frequency_penalty: requestOptions.frequency_penalty,
        presence_penalty: requestOptions.presence_penalty
      },
      {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`
        }
      }
    );

    return {
      success: true,
      content: response.data.choices[0].message.content,
      model: response.data.model,
      usage: response.data.usage
    };
  } catch (error) {
    console.error('Error generating AI content:', error);
    return {
      success: false,
      error: error.message,
      details: error.response?.data || {}
    };
  }
}

/**
 * Analyze course content for readability and engagement
 * @param {string} content - Course content to analyze
 * @returns {Promise<Object>} Analysis results
 */
async function analyzeContent(content) {
  try {
    const apiKey = config.ai.openaiApiKey;
    if (!apiKey) {
      throw new Error('OpenAI API key not configured');
    }

    const prompt = `
      Analyze the following educational content for:
      1. Readability (grade level)
      2. Engagement factors
      3. Clarity of concepts
      4. Suggestions for improvement
      
      Content to analyze:
      ${content.substring(0, 4000)} // Limit to 4000 chars to avoid token limits
    `;

    const response = await axios.post(
      'https://api.openai.com/v1/chat/completions',
      {
        model: config.ai.defaultModel || 'gpt-4',
        messages: [
          { role: 'system', content: 'You are an educational content analysis expert.' },
          { role: 'user', content: prompt }
        ],
        temperature: 0.3,
        max_tokens: 1000
      },
      {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`
        }
      }
    );

    return {
      success: true,
      analysis: response.data.choices[0].message.content,
      model: response.data.model,
      usage: response.data.usage
    };
  } catch (error) {
    console.error('Error analyzing content:', error);
    return {
      success: false,
      error: error.message,
      details: error.response?.data || {}
    };
  }
}

/**
 * Generate quiz questions from course content
 * @param {string} courseContent - Course content to generate questions from
 * @param {number} numQuestions - Number of questions to generate
 * @param {string} difficulty - Question difficulty (easy, medium, hard)
 * @returns {Promise<Object>} Generated quiz questions
 */
async function generateQuizQuestions(courseContent, numQuestions = 5, difficulty = 'medium') {
  try {
    const apiKey = config.ai.openaiApiKey;
    if (!apiKey) {
      throw new Error('OpenAI API key not configured');
    }

    const prompt = `
      Generate ${numQuestions} ${difficulty} difficulty multiple-choice quiz questions based on the following course content.
      For each question, provide:
      1. The question text
      2. Four possible answers (A, B, C, D)
      3. The correct answer letter
      4. A brief explanation of why the answer is correct
      
      Format the response as a JSON array of question objects.
      
      Course content:
      ${courseContent.substring(0, 4000)}
    `;

    const response = await axios.post(
      'https://api.openai.com/v1/chat/completions',
      {
        model: config.ai.defaultModel || 'gpt-4',
        messages: [
          { role: 'system', content: 'You are an educational assessment expert.' },
          { role: 'user', content: prompt }
        ],
        temperature: 0.7,
        max_tokens: 2000
      },
      {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`
        }
      }
    );

    // Parse the response to extract the JSON
    const content = response.data.choices[0].message.content;
    const jsonMatch = content.match(/\[\s*\{.*\}\s*\]/s);
    
    if (jsonMatch) {
      try {
        const questions = JSON.parse(jsonMatch[0]);
        return {
          success: true,
          questions,
          model: response.data.model,
          usage: response.data.usage
        };
      } catch (parseError) {
        console.error('Error parsing AI-generated questions:', parseError);
        return {
          success: false,
          error: 'Failed to parse AI-generated questions',
          rawContent: content
        };
      }
    } else {
      return {
        success: false,
        error: 'AI response did not contain properly formatted questions',
        rawContent: content
      };
    }
  } catch (error) {
    console.error('Error generating quiz questions:', error);
    return {
      success: false,
      error: error.message,
      details: error.response?.data || {}
    };
  }
}

/**
 * Generate personalized learning recommendations
 * @param {Object} student - Student data including learning history
 * @param {Array} availableCourses - Available courses data
 * @returns {Promise<Object>} Personalized recommendations
 */
async function generateRecommendations(student, availableCourses) {
  try {
    const apiKey = config.ai.openaiApiKey;
    if (!apiKey) {
      throw new Error('OpenAI API key not configured');
    }

    const prompt = `
      Generate personalized learning recommendations for a student based on their profile and available courses.
      
      Student profile:
      ${JSON.stringify(student)}
      
      Available courses:
      ${JSON.stringify(availableCourses.map(c => ({
        id: c.id,
        title: c.title,
        description: c.description,
        topics: c.topics,
        level: c.level,
        prerequisites: c.prerequisites
      })))}
      
      Provide:
      1. Top 3 recommended courses with reasoning
      2. Suggested learning path
      3. Skills that would benefit from improvement
    `;

    const response = await axios.post(
      'https://api.openai.com/v1/chat/completions',
      {
        model: config.ai.defaultModel || 'gpt-4',
        messages: [
          { role: 'system', content: 'You are an educational recommendation expert.' },
          { role: 'user', content: prompt }
        ],
        temperature: 0.5,
        max_tokens: 1500
      },
      {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`
        }
      }
    );

    return {
      success: true,
      recommendations: response.data.choices[0].message.content,
      model: response.data.model,
      usage: response.data.usage
    };
  } catch (error) {
    console.error('Error generating recommendations:', error);
    return {
      success: false,
      error: error.message,
      details: error.response?.data || {}
    };
  }
}

module.exports = {
  generateContent,
  analyzeContent,
  generateQuizQuestions,
  generateRecommendations
};
