/**
 * Email service for sending notifications and communications
 */
const nodemailer = require('nodemailer');
const fs = require('fs');
const path = require('path');
const handlebars = require('handlebars');
const logger = require('../utils/logger');

// Email configuration
let transporter;

// Initialize email transporter based on environment
const initializeTransporter = () => {
  if (process.env.NODE_ENV === 'production') {
    // Production email configuration
    transporter = nodemailer.createTransport({
      host: process.env.EMAIL_HOST,
      port: process.env.EMAIL_PORT,
      secure: process.env.EMAIL_SECURE === 'true',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASSWORD
      }
    });
  } else {
    // Development email configuration (can use services like Ethereal or Mailhog)
    transporter = nodemailer.createTransport({
      host: process.env.DEV_EMAIL_HOST || 'smtp.ethereal.email',
      port: process.env.DEV_EMAIL_PORT || 587,
      secure: false,
      auth: {
        user: process.env.DEV_EMAIL_USER || 'ethereal_user',
        pass: process.env.DEV_EMAIL_PASS || 'ethereal_pass'
      }
    });
  }
  
  // Verify connection configuration
  transporter.verify((error) => {
    if (error) {
      logger.error('Email configuration error:', error);
    } else {
      logger.info('Email service is ready to send messages');
    }
  });
};

// Initialize the email service
initializeTransporter();

/**
 * Load email template from file
 * @param {string} templateName - Name of the template file (without extension)
 * @returns {function} - Compiled Handlebars template
 */
const loadTemplate = (templateName) => {
  try {
    const templatePath = path.join(__dirname, '../templates/email', `${templateName}.html`);
    const templateSource = fs.readFileSync(templatePath, 'utf8');
    return handlebars.compile(templateSource);
  } catch (error) {
    logger.error(`Error loading email template ${templateName}:`, error);
    // Return a simple template as fallback
    return handlebars.compile('<p>{{message}}</p>');
  }
};

/**
 * Send an email
 * @param {Object} options - Email options
 * @param {string} options.to - Recipient email
 * @param {string} options.subject - Email subject
 * @param {string} options.template - Template name (without extension)
 * @param {Object} options.context - Data to be passed to the template
 * @param {Array} options.attachments - Email attachments
 * @returns {Promise<Object>} - Nodemailer send response
 */
exports.sendEmail = async (options) => {
  try {
    const { to, subject, template, context, attachments } = options;
    
    // Load the requested template
    const compiledTemplate = loadTemplate(template);
    const html = compiledTemplate(context);
    
    // Configure email data
    const mailOptions = {
      from: process.env.EMAIL_FROM || '"Course Funnels" <noreply@coursefunnels.com>',
      to,
      subject,
      html,
      attachments: attachments || []
    };
    
    // Send the email
    const info = await transporter.sendMail(mailOptions);
    logger.info(`Email sent: ${info.messageId}`);
    return info;
  } catch (error) {
    logger.error('Error sending email:', error);
    throw error;
  }
};

/**
 * Send a welcome email to a new user
 * @param {Object} user - User object
 * @returns {Promise<Object>} - Nodemailer send response
 */
exports.sendWelcomeEmail = async (user) => {
  return exports.sendEmail({
    to: user.email,
    subject: 'Welcome to Course Funnels!',
    template: 'welcome',
    context: {
      name: user.firstName || user.username,
      loginUrl: process.env.FRONTEND_URL + '/login',
      supportEmail: process.env.SUPPORT_EMAIL || 'support@coursefunnels.com'
    }
  });
};

/**
 * Send password reset email
 * @param {Object} user - User object
 * @param {string} resetToken - Password reset token
 * @returns {Promise<Object>} - Nodemailer send response
 */
exports.sendPasswordResetEmail = async (user, resetToken) => {
  const resetUrl = `${process.env.FRONTEND_URL}/reset-password/${resetToken}`;
  
  return exports.sendEmail({
    to: user.email,
    subject: 'Password Reset Request',
    template: 'password-reset',
    context: {
      name: user.firstName || user.username,
      resetUrl,
      expiryTime: '1 hour', // Token expiry time
      supportEmail: process.env.SUPPORT_EMAIL || 'support@coursefunnels.com'
    }
  });
};

/**
 * Send course enrollment confirmation
 * @param {Object} enrollment - Enrollment object with populated user and course
 * @returns {Promise<Object>} - Nodemailer send response
 */
exports.sendEnrollmentConfirmation = async (enrollment) => {
  const { user, course } = enrollment;
  
  return exports.sendEmail({
    to: user.email,
    subject: `Enrollment Confirmation: ${course.title}`,
    template: 'enrollment',
    context: {
      name: user.firstName || user.username,
      courseName: course.title,
      courseUrl: `${process.env.FRONTEND_URL}/courses/${course.slug}`,
      instructorName: course.instructor ? (course.instructor.firstName + ' ' + course.instructor.lastName) : 'Our Instructor',
      supportEmail: process.env.SUPPORT_EMAIL || 'support@coursefunnels.com'
    }
  });
};

/**
 * Send teacher invitation email
 * @param {Object} invitation - Teacher invitation object
 * @param {string} acceptUrl - URL to accept invitation
 * @returns {Promise<Object>} - Nodemailer send response
 */
exports.sendTeacherInvitationEmail = async (invitation, acceptUrl) => {
  return exports.sendEmail({
    to: invitation.email,
    subject: 'Invitation to Teach on Course Funnels',
    template: 'teacher-invitation',
    context: {
      name: invitation.name || 'Instructor',
      inviterName: invitation.invitedBy ? (invitation.invitedBy.firstName + ' ' + invitation.invitedBy.lastName) : 'Course Funnels',
      acceptUrl,
      schoolName: invitation.school ? invitation.school.name : 'Course Funnels',
      expiryDays: 7, // Invitation expiry in days
      supportEmail: process.env.SUPPORT_EMAIL || 'support@coursefunnels.com'
    }
  });
};

/**
 * Send certificate email with attachment
 * @param {Object} options - Certificate email options
 * @param {Object} options.user - User object
 * @param {Object} options.course - Course object
 * @param {string} options.certificatePath - Path to the certificate file
 * @returns {Promise<Object>} - Nodemailer send response
 */
exports.sendCertificateEmail = async (options) => {
  const { user, course, certificatePath } = options;
  
  return exports.sendEmail({
    to: user.email,
    subject: `Your Certificate for ${course.title}`,
    template: 'certificate',
    context: {
      name: user.firstName || user.username,
      courseName: course.title,
      courseUrl: `${process.env.FRONTEND_URL}/courses/${course.slug}`,
      supportEmail: process.env.SUPPORT_EMAIL || 'support@coursefunnels.com'
    },
    attachments: [
      {
        filename: `${course.slug}-certificate.pdf`,
        path: certificatePath
      }
    ]
  });
};
