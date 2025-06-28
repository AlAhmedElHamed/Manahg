/**
 * CAPTCHA Verification Middleware
 * 
 * This middleware verifies reCAPTCHA tokens to prevent bot submissions.
 */

const axios = require('axios');

/**
 * Verify reCAPTCHA token
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next middleware function
 */
const verifyCaptcha = async (req, res, next) => {
  try {
    const { captchaToken } = req.body;
    
    // Skip verification in test environment
    if (process.env.NODE_ENV === 'test') {
      return next();
    }
    
    // Check if token exists
    if (!captchaToken) {
      return res.status(400).json({
        success: false,
        message: 'CAPTCHA verification failed. Please try again.'
      });
    }
    
    // Verify token with Google reCAPTCHA API
    const response = await axios.post(
      'https://www.google.com/recaptcha/api/siteverify',
      null,
      {
        params: {
          secret: process.env.RECAPTCHA_SECRET_KEY,
          response: captchaToken
        }
      }
    );
    
    // Check verification result
    if (!response.data.success) {
      console.warn('CAPTCHA verification failed:', response.data);
      return res.status(400).json({
        success: false,
        message: 'CAPTCHA verification failed. Please try again.'
      });
    }
    
    // If score-based reCAPTCHA is used (v3), check score
    if (response.data.score !== undefined && response.data.score < 0.5) {
      console.warn('CAPTCHA score too low:', response.data.score);
      return res.status(400).json({
        success: false,
        message: 'CAPTCHA verification failed. Please try again.'
      });
    }
    
    // CAPTCHA verification successful
    next();
  } catch (error) {
    console.error('Error verifying CAPTCHA:', error);
    return res.status(500).json({
      success: false,
      message: 'Error verifying CAPTCHA. Please try again later.'
    });
  }
};

module.exports = verifyCaptcha;
