const nodemailer = require('nodemailer');

// Create a test account for development
const createTestAccount = async () => {
  try {
    const testAccount = await nodemailer.createTestAccount();
    console.log('Ethereal Email Test Account:', {
      user: testAccount.user,
      pass: testAccount.pass,
      web: 'https://ethereal.email'
    });
    return {
      host: 'smtp.ethereal.email',
      port: 587,
      secure: false,
      auth: {
        user: testAccount.user,
        pass: testAccount.pass
      }
    };
  } catch (error) {
    console.error('Error creating test email account:', error);
    throw error;
  }
};

// Create transporter with configuration
const createTransporter = async () => {
  // For production, use environment variables
  if (process.env.NODE_ENV === 'production') {
    return nodemailer.createTransport({
      host: process.env.EMAIL_HOST,
      port: process.env.EMAIL_PORT,
      secure: process.env.EMAIL_SECURE === 'true',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
      }
    });
  }
  
  // For development, use Ethereal test account
  const testConfig = await createTestAccount();
  return nodemailer.createTransport(testConfig);
};

// Send email
const sendEmail = async (options) => {
  try {
    const transporter = await createTransporter();
    
    const mailOptions = {
      from: `"CourseFunnels" <${process.env.EMAIL_FROM || 'noreply@coursefunnels.com'}>`,
      to: options.to,
      subject: options.subject,
      text: options.text,
      html: options.html
    };
    
    const info = await transporter.sendMail(mailOptions);
    
    // Log preview URL for Ethereal Email in development
    if (process.env.NODE_ENV !== 'production') {
      console.log('Email Preview URL:', nodemailer.getTestMessageUrl(info));
    }
    
    return info;
  } catch (error) {
    console.error('Error sending email:', error);
    throw error;
  }
};

module.exports = {
  sendEmail
};
