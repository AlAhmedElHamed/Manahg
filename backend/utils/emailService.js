/**
 * Email Service for Manahg
 * Provides email sending functionality for the application
 */

const nodemailer = require('nodemailer');
const { renderTemplate, getCommonEmailData } = require('./emailUtils');
const config = require('../config/config');
const logger = require('./logger');

// Create a mock transporter for development/testing during rebranding
const mockTransporter = {
  sendMail: (mailOptions) => {
    logger.info(`[MOCK EMAIL] Would send email to ${mailOptions.to} with subject: ${mailOptions.subject}`);
    return Promise.resolve({ messageId: `mock-${Date.now()}` });
  }
};

// Get email transport configuration
const getTransporter = () => {
  // During rebranding QA, use mock transporter to avoid actual email sending
  if (process.env.NODE_ENV !== 'production') {
    return mockTransporter;
  }

  // In production, use actual SMTP configuration
  return nodemailer.createTransport({
    host: config.email.host,
    port: config.email.port,
    secure: config.email.secure,
    auth: {
      user: config.email.user,
      pass: config.email.password
    }
  });
};

/**
 * Send an email using a template
 * @param {Object} options - Email options
 * @param {string} options.to - Recipient email
 * @param {string} options.subject - Email subject
 * @param {string} options.templateName - Name of the template file without extension
 * @param {Object} options.templateData - Data to render in the template
 * @param {Object} [options.user] - User object for common data
 * @returns {Promise} Email sending result
 */
const sendTemplateEmail = async (options) => {
  try {
    const { to, subject, templateName, templateData, user } = options;
    
    // Combine common data with template-specific data
    const commonData = getCommonEmailData(user);
    const data = { ...commonData, ...templateData };
    
    // Render the template
    const html = renderTemplate(templateName, data);
    
    // Send the email
    const transporter = getTransporter();
    const result = await transporter.sendMail({
      from: config.email.from || '"Manahg" <no-reply@manahg.com>',
      to,
      subject,
      html
    });
    
    logger.info(`Email sent to ${to}: ${result.messageId}`);
    return result;
  } catch (error) {
    logger.error(`Error sending email: ${error.message}`, { error });
    throw error;
  }
};

/**
 * Send a simple email without a template
 * @param {Object} options - Email options
 * @param {string} options.to - Recipient email
 * @param {string} options.subject - Email subject
 * @param {string} options.text - Plain text content
 * @param {string} [options.html] - HTML content (optional)
 * @returns {Promise} Email sending result
 */
const sendEmail = async (options) => {
  try {
    const { to, subject, text, html } = options;
    
    // Send the email
    const transporter = getTransporter();
    const result = await transporter.sendMail({
      from: config.email.from || '"Manahg" <no-reply@manahg.com>',
      to,
      subject,
      text,
      html: html || text
    });
    
    logger.info(`Email sent to ${to}: ${result.messageId}`);
    return result;
  } catch (error) {
    logger.error(`Error sending email: ${error.message}`, { error });
    throw error;
  }
};

module.exports = {
  sendEmail,
  sendTemplateEmail
};
