const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const User = require('../models/user.model');
const { sendEmail } = require('../config/email');
const auth = require('../middleware/auth.middleware');
const speakeasy = require('speakeasy');
const QRCode = require('qrcode');

// Get security questions list
const SECURITY_QUESTIONS = [
  'What was the name of your first pet?',
  'What is your mother\'s maiden name?',
  'What was the name of your elementary school?',
  'In what city were you born?',
  'What was your childhood nickname?',
  'What is the name of your favorite childhood friend?',
  'What street did you live on in third grade?',
  'What is the middle name of your oldest child?',
  'What is your oldest sibling\'s birthday month and year?',
  'What is the middle name of your youngest child?',
  'What is your oldest cousin\'s first and last name?',
  'What was the name of your first stuffed animal?',
  'In what city or town did your parents meet?'
];

// Get security questions
router.get('/security-questions', (req, res) => {
  res.json({ questions: SECURITY_QUESTIONS });
});

// Setup security questions
router.post('/setup-security-questions', auth, async (req, res) => {
  try {
    const { questions } = req.body;
    
    // Validate questions
    if (!questions || !Array.isArray(questions) || questions.length < 3) {
      return res.status(400).json({ message: 'Please provide at least 3 security questions and answers' });
    }
    
    // Validate each question has both question and answer
    for (const q of questions) {
      if (!q.question || !q.answer) {
        return res.status(400).json({ message: 'Each security question must have both a question and an answer' });
      }
    }
    
    // Hash the answers for security
    const securityQuestions = questions.map(q => ({
      question: q.question,
      answer: bcrypt.hashSync(q.answer.toLowerCase().trim(), 10)
    }));
    
    // Update user
    const user = await User.findById(req.user._id);
    user.securityQuestions = securityQuestions;
    await user.save();
    
    res.json({ message: 'Security questions set up successfully' });
  } catch (error) {
    console.error('Setup security questions error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Setup recovery email
router.post('/setup-recovery-email', auth, async (req, res) => {
  try {
    const { email } = req.body;
    
    // Validate email
    if (!email) {
      return res.status(400).json({ message: 'Please provide a recovery email' });
    }
    
    // Make sure recovery email is different from primary email
    if (email === req.user.email) {
      return res.status(400).json({ message: 'Recovery email must be different from your primary email' });
    }
    
    // Update user
    const user = await User.findById(req.user._id);
    user.recoveryEmail = email;
    await user.save();
    
    res.json({ message: 'Recovery email set up successfully' });
  } catch (error) {
    console.error('Setup recovery email error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Setup recovery phone
router.post('/setup-recovery-phone', auth, async (req, res) => {
  try {
    const { phone } = req.body;
    
    // Validate phone
    if (!phone) {
      return res.status(400).json({ message: 'Please provide a recovery phone number' });
    }
    
    // Update user
    const user = await User.findById(req.user._id);
    user.recoveryPhone = phone;
    await user.save();
    
    res.json({ message: 'Recovery phone set up successfully' });
  } catch (error) {
    console.error('Setup recovery phone error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Setup 2FA
router.post('/setup-2fa', auth, async (req, res) => {
  try {
    const { method } = req.body;
    
    // Validate method
    if (!method || !['email', 'phone', 'app'].includes(method)) {
      return res.status(400).json({ message: 'Please provide a valid 2FA method (email, phone, or app)' });
    }
    
    // Check if user has the required recovery option set up
    const user = await User.findById(req.user._id);
    
    if (method === 'email' && !user.email) {
      return res.status(400).json({ message: 'You need a verified email to use email 2FA' });
    }
    
    if (method === 'phone' && !user.recoveryPhone) {
      return res.status(400).json({ message: 'You need to set up a recovery phone to use phone 2FA' });
    }
    
    // For app method, generate a secret
    let secret = null;
    let qrCodeUrl = null;
    
    if (method === 'app') {
      // Generate a secret
      const secretObj = speakeasy.generateSecret({
        name: `CourseFunnels:${user.email}`
      });
      
      secret = secretObj.base32;
      
      // Generate QR code
      qrCodeUrl = await QRCode.toDataURL(secretObj.otpauth_url);
    }
    
    // Update user
    user.twoFactorEnabled = true;
    user.twoFactorMethod = method;
    if (secret) {
      user.twoFactorSecret = secret;
    }
    await user.save();
    
    res.json({ 
      message: '2FA set up successfully',
      secret,
      qrCodeUrl
    });
  } catch (error) {
    console.error('Setup 2FA error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Verify 2FA app setup
router.post('/verify-2fa-setup', auth, async (req, res) => {
  try {
    const { token } = req.body;
    
    // Validate token
    if (!token) {
      return res.status(400).json({ message: 'Please provide a verification token' });
    }
    
    // Get user
    const user = await User.findById(req.user._id);
    
    // Verify token
    const verified = speakeasy.totp.verify({
      secret: user.twoFactorSecret,
      encoding: 'base32',
      token
    });
    
    if (!verified) {
      return res.status(400).json({ message: 'Invalid verification token' });
    }
    
    res.json({ message: '2FA verification successful' });
  } catch (error) {
    console.error('Verify 2FA setup error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Disable 2FA
router.post('/disable-2fa', auth, async (req, res) => {
  try {
    // Update user
    const user = await User.findById(req.user._id);
    user.twoFactorEnabled = false;
    user.twoFactorSecret = undefined;
    await user.save();
    
    res.json({ message: '2FA disabled successfully' });
  } catch (error) {
    console.error('Disable 2FA error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Account recovery with security questions
router.post('/recover-with-questions', async (req, res) => {
  try {
    const { email, answers } = req.body;
    
    // Validate inputs
    if (!email || !answers || !Array.isArray(answers)) {
      return res.status(400).json({ message: 'Please provide email and security question answers' });
    }
    
    // Find user
    const user = await User.findOne({ email });
    
    // Don't reveal that user doesn't exist for security reasons
    if (!user || !user.securityQuestions || user.securityQuestions.length === 0) {
      return res.status(400).json({ message: 'Invalid recovery attempt' });
    }
    
    // Verify answers
    let correctAnswers = 0;
    
    for (let i = 0; i < Math.min(answers.length, user.securityQuestions.length); i++) {
      const isCorrect = bcrypt.compareSync(
        answers[i].toLowerCase().trim(),
        user.securityQuestions[i].answer
      );
      
      if (isCorrect) {
        correctAnswers++;
      }
    }
    
    // Require at least 2 correct answers
    if (correctAnswers < 2) {
      return res.status(400).json({ message: 'Invalid recovery attempt' });
    }
    
    // Generate reset token
    const resetToken = crypto.randomBytes(32).toString('hex');
    const resetTokenExpires = Date.now() + 60 * 60 * 1000; // 1 hour
    
    // Hash the token for security
    const hashedToken = crypto
      .createHash('sha256')
      .update(resetToken)
      .digest('hex');
    
    // Save to user
    user.resetPasswordToken = hashedToken;
    user.resetPasswordExpires = resetTokenExpires;
    await user.save();
    
    // Create reset URL
    const resetUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/reset-password/${resetToken}`;
    
    // Send email
    await sendEmail({
      to: user.email,
      subject: 'CourseFunnels - Account Recovery',
      text: `You requested account recovery. Please click the following link to reset your password: ${resetUrl}. This link will expire in 1 hour.`,
      html: `
        <div style="max-width: 600px; margin: 0 auto; padding: 20px; font-family: Arial, sans-serif;">
          <h2 style="color: #333; text-align: center;">Account Recovery</h2>
          <p>You requested account recovery for your CourseFunnels account.</p>
          <p>Please click the button below to reset your password:</p>
          <div style="text-align: center; margin: 30px 0;">
            <a href="${resetUrl}" style="background-color: #4CAF50; color: white; padding: 12px 20px; text-decoration: none; border-radius: 4px; font-weight: bold;">Reset Password</a>
          </div>
          <p>If the button doesn't work, you can also click on the link below or copy it to your browser:</p>
          <p><a href="${resetUrl}">${resetUrl}</a></p>
          <p>This link will expire in 1 hour.</p>
          <p>If you didn't request account recovery, please ignore this email or contact support if you have concerns.</p>
          <p>Best regards,<br>The CourseFunnels Team</p>
        </div>
      `
    });
    
    res.json({ message: 'Recovery email sent successfully' });
  } catch (error) {
    console.error('Account recovery error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Account recovery with backup email
router.post('/recover-with-email', async (req, res) => {
  try {
    const { email, recoveryEmail } = req.body;
    
    // Validate inputs
    if (!email || !recoveryEmail) {
      return res.status(400).json({ message: 'Please provide both primary and recovery emails' });
    }
    
    // Find user
    const user = await User.findOne({ 
      email, 
      recoveryEmail: recoveryEmail.toLowerCase().trim() 
    });
    
    // Don't reveal that user doesn't exist for security reasons
    if (!user) {
      return res.status(400).json({ message: 'Invalid recovery attempt' });
    }
    
    // Generate reset token
    const resetToken = crypto.randomBytes(32).toString('hex');
    const resetTokenExpires = Date.now() + 60 * 60 * 1000; // 1 hour
    
    // Hash the token for security
    const hashedToken = crypto
      .createHash('sha256')
      .update(resetToken)
      .digest('hex');
    
    // Save to user
    user.resetPasswordToken = hashedToken;
    user.resetPasswordExpires = resetTokenExpires;
    await user.save();
    
    // Create reset URL
    const resetUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/reset-password/${resetToken}`;
    
    // Send email to both primary and recovery emails
    await Promise.all([
      sendEmail({
        to: user.email,
        subject: 'CourseFunnels - Account Recovery',
        text: `You requested account recovery. Please click the following link to reset your password: ${resetUrl}. This link will expire in 1 hour.`,
        html: `
          <div style="max-width: 600px; margin: 0 auto; padding: 20px; font-family: Arial, sans-serif;">
            <h2 style="color: #333; text-align: center;">Account Recovery</h2>
            <p>You requested account recovery for your CourseFunnels account.</p>
            <p>Please click the button below to reset your password:</p>
            <div style="text-align: center; margin: 30px 0;">
              <a href="${resetUrl}" style="background-color: #4CAF50; color: white; padding: 12px 20px; text-decoration: none; border-radius: 4px; font-weight: bold;">Reset Password</a>
            </div>
            <p>If the button doesn't work, you can also click on the link below or copy it to your browser:</p>
            <p><a href="${resetUrl}">${resetUrl}</a></p>
            <p>This link will expire in 1 hour.</p>
            <p>If you didn't request account recovery, please ignore this email or contact support if you have concerns.</p>
            <p>Best regards,<br>The CourseFunnels Team</p>
          </div>
        `
      }),
      sendEmail({
        to: user.recoveryEmail,
        subject: 'CourseFunnels - Account Recovery',
        text: `You requested account recovery. Please click the following link to reset your password: ${resetUrl}. This link will expire in 1 hour.`,
        html: `
          <div style="max-width: 600px; margin: 0 auto; padding: 20px; font-family: Arial, sans-serif;">
            <h2 style="color: #333; text-align: center;">Account Recovery</h2>
            <p>You requested account recovery for your CourseFunnels account.</p>
            <p>Please click the button below to reset your password:</p>
            <div style="text-align: center; margin: 30px 0;">
              <a href="${resetUrl}" style="background-color: #4CAF50; color: white; padding: 12px 20px; text-decoration: none; border-radius: 4px; font-weight: bold;">Reset Password</a>
            </div>
            <p>If the button doesn't work, you can also click on the link below or copy it to your browser:</p>
            <p><a href="${resetUrl}">${resetUrl}</a></p>
            <p>This link will expire in 1 hour.</p>
            <p>If you didn't request account recovery, please ignore this email or contact support if you have concerns.</p>
            <p>Best regards,<br>The CourseFunnels Team</p>
          </div>
        `
      })
    ]);
    
    res.json({ message: 'Recovery emails sent successfully' });
  } catch (error) {
    console.error('Account recovery error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
