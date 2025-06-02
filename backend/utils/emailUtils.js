/**
 * Email Utility Functions for CourseFunnels
 * Provides helper methods for email template rendering and sending
 */

const handlebars = require('handlebars');
const fs = require('fs');
const path = require('path');
const config = require('../config/config');

// Register handlebars helpers
handlebars.registerHelper('formatDate', function(date, format) {
  if (!date) return '';
  const d = new Date(date);
  return d.toLocaleDateString();
});

handlebars.registerHelper('ifEquals', function(arg1, arg2, options) {
  return (arg1 == arg2) ? options.fn(this) : options.inverse(this);
});

/**
 * Load and compile an email template
 * @param {string} templateName - Name of the template file without extension
 * @returns {Function} Compiled handlebars template
 */
function loadTemplate(templateName) {
  try {
    const templatePath = path.join(__dirname, '..', 'templates', 'emails', `${templateName}.hbs`);
    const templateSource = fs.readFileSync(templatePath, 'utf8');
    return handlebars.compile(templateSource);
  } catch (error) {
    console.error(`Error loading email template ${templateName}:`, error);
    throw error;
  }
}

/**
 * Render an email template with data
 * @param {string} templateName - Name of the template file without extension
 * @param {Object} data - Data to render in the template
 * @returns {string} Rendered HTML content
 */
function renderTemplate(templateName, data) {
  const template = loadTemplate(templateName);
  return template(data);
}

/**
 * Generate common email data used across templates
 * @param {Object} user - User object
 * @returns {Object} Common email data
 */
function getCommonEmailData(user) {
  return {
    platformName: 'CourseFunnels',
    supportEmail: config.email.from || 'support@coursefunnels.com',
    year: new Date().getFullYear(),
    baseUrl: process.env.FRONTEND_URL || 'https://coursefunnels.com',
    user: user || {}
  };
}

/**
 * Generate unsubscribe link with token
 * @param {string} email - User email
 * @param {string} type - Email type
 * @returns {string} Unsubscribe link
 */
function generateUnsubscribeLink(email, type) {
  // Simple token generation for demo purposes
  // In production, use a proper signed token
  const token = Buffer.from(`${email}:${type}:${Date.now()}`).toString('base64');
  const baseUrl = process.env.FRONTEND_URL || 'https://coursefunnels.com';
  return `${baseUrl}/unsubscribe?token=${token}`;
}

module.exports = {
  renderTemplate,
  getCommonEmailData,
  generateUnsubscribeLink
};
