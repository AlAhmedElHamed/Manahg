const Certificate = require('../models/certificate.model');
const QuizAttempt = require('../models/quizAttempt.model');
const Quiz = require('../models/quiz.model');
const Course = require('../models/course.model');
const mongoose = require('mongoose');
const { ObjectId } = mongoose.Types;
const path = require('path');
const fs = require('fs');
const { createCanvas, loadImage, registerFont } = require('canvas');
const PDFDocument = require('pdfkit');

/**
 * Generate a certificate for a quiz attempt
 */
exports.generateCertificate = async (req, res) => {
  try {
    const { attemptId } = req.params;
    
    // Find the attempt
    const attempt = await QuizAttempt.findById(attemptId)
      .populate('userId', 'firstName lastName email')
      .populate('quizId');
    
    if (!attempt) {
      return res.status(404).json({ message: 'Quiz attempt not found' });
    }
    
    // Validate that the attempt is completed and passed
    if (attempt.status !== 'completed' || !attempt.passed) {
      return res.status(403).json({ message: 'Certificate can only be generated for passed quiz attempts' });
    }
    
    // Find the quiz
    const quiz = await Quiz.findById(attempt.quizId);
    
    if (!quiz) {
      return res.status(404).json({ message: 'Quiz not found' });
    }
    
    // Validate that certificates are enabled for this quiz
    if (!quiz.certificate || !quiz.certificate.enabled) {
      return res.status(403).json({ message: 'Certificates are not enabled for this quiz' });
    }
    
    // Check if a certificate already exists
    let certificate = await Certificate.findOne({
      userId: attempt.userId._id,
      quizId: quiz._id,
      quizAttemptId: attempt._id
    });
    
    if (!certificate) {
      // Create a new certificate
      certificate = new Certificate({
        userId: attempt.userId._id,
        courseId: quiz.courseId,
        quizId: quiz._id,
        quizAttemptId: attempt._id,
        title: quiz.certificate.title || 'Certificate of Completion',
        recipientName: `${attempt.userId.firstName} ${attempt.userId.lastName}`,
        issuerName: quiz.certificate.issuerName || 'Course Instructor',
        issuerTitle: quiz.certificate.issuerTitle || 'Instructor',
        message: quiz.certificate.message || `This is to certify that ${attempt.userId.firstName} ${attempt.userId.lastName} has successfully completed the quiz "${quiz.title}"`,
        templateUsed: quiz.certificate.template || 'default',
        certificateUrl: `/certificates/${attempt._id}`,
        status: 'active'
      });
      
      await certificate.save();
      
      // Update attempt with certificate info
      attempt.certificateIssued = true;
      attempt.certificateUrl = certificate.certificateUrl;
      await attempt.save();
    }
    
    // Generate the certificate image and PDF
    await generateCertificateFiles(certificate, quiz, attempt);
    
    return res.status(200).json({
      message: 'Certificate generated successfully',
      certificate
    });
    
  } catch (error) {
    console.error('Error generating certificate:', error);
    return res.status(500).json({ message: 'Failed to generate certificate', error: error.message });
  }
};

/**
 * Get a certificate by ID
 */
exports.getCertificate = async (req, res) => {
  try {
    const { certificateId } = req.params;
    
    const certificate = await Certificate.findById(certificateId);
    
    if (!certificate) {
      return res.status(404).json({ message: 'Certificate not found' });
    }
    
    // Check if user is the certificate owner or the course instructor
    const isOwner = certificate.userId.toString() === req.user._id.toString();
    
    if (!isOwner) {
      const course = await Course.findById(certificate.courseId);
      const isInstructor = course && course.instructor.toString() === req.user._id.toString();
      
      if (!isInstructor) {
        return res.status(403).json({ message: 'You do not have permission to view this certificate' });
      }
    }
    
    return res.status(200).json(certificate);
    
  } catch (error) {
    console.error('Error getting certificate:', error);
    return res.status(500).json({ message: 'Failed to get certificate', error: error.message });
  }
};

/**
 * Get all certificates for a user
 */
exports.getUserCertificates = async (req, res) => {
  try {
    const certificates = await Certificate.find({ userId: req.user._id })
      .populate('courseId', 'title')
      .populate('quizId', 'title');
    
    return res.status(200).json(certificates);
    
  } catch (error) {
    console.error('Error getting user certificates:', error);
    return res.status(500).json({ message: 'Failed to get certificates', error: error.message });
  }
};

/**
 * Get all certificates for a course (instructor only)
 */
exports.getCourseCertificates = async (req, res) => {
  try {
    const { courseId } = req.params;
    
    // Validate instructor access
    const course = await Course.findOne({ 
      _id: courseId,
      instructor: req.user._id
    });
    
    if (!course) {
      return res.status(403).json({ message: 'You do not have permission to view these certificates' });
    }
    
    const certificates = await Certificate.find({ courseId })
      .populate('userId', 'firstName lastName email')
      .populate('quizId', 'title');
    
    return res.status(200).json(certificates);
    
  } catch (error) {
    console.error('Error getting course certificates:', error);
    return res.status(500).json({ message: 'Failed to get certificates', error: error.message });
  }
};

/**
 * Verify a certificate by certificate ID
 */
exports.verifyCertificate = async (req, res) => {
  try {
    const { certificateId } = req.params;
    
    const certificate = await Certificate.findOne({ certificateId })
      .populate('userId', 'firstName lastName')
      .populate('courseId', 'title')
      .populate('quizId', 'title');
    
    if (!certificate) {
      return res.status(404).json({ 
        verified: false,
        message: 'Certificate not found' 
      });
    }
    
    if (certificate.status !== 'active') {
      return res.status(200).json({ 
        verified: false,
        message: `Certificate is ${certificate.status}`,
        certificate: {
          certificateId: certificate.certificateId,
          status: certificate.status,
          issueDate: certificate.issueDate
        }
      });
    }
    
    // Check if certificate is expired
    if (certificate.expiryDate && new Date() > new Date(certificate.expiryDate)) {
      return res.status(200).json({ 
        verified: false,
        message: 'Certificate has expired',
        certificate: {
          certificateId: certificate.certificateId,
          recipientName: certificate.recipientName,
          title: certificate.title,
          issueDate: certificate.issueDate,
          expiryDate: certificate.expiryDate,
          status: 'expired'
        }
      });
    }
    
    return res.status(200).json({ 
      verified: true,
      message: 'Certificate is valid',
      certificate: {
        certificateId: certificate.certificateId,
        recipientName: certificate.recipientName,
        title: certificate.title,
        courseName: certificate.courseId.title,
        quizName: certificate.quizId ? certificate.quizId.title : null,
        issuerName: certificate.issuerName,
        issuerTitle: certificate.issuerTitle,
        issueDate: certificate.issueDate,
        expiryDate: certificate.expiryDate,
        status: certificate.status
      }
    });
    
  } catch (error) {
    console.error('Error verifying certificate:', error);
    return res.status(500).json({ 
      verified: false,
      message: 'Failed to verify certificate', 
      error: error.message 
    });
  }
};

/**
 * Revoke a certificate (instructor only)
 */
exports.revokeCertificate = async (req, res) => {
  try {
    const { certificateId } = req.params;
    
    const certificate = await Certificate.findById(certificateId);
    
    if (!certificate) {
      return res.status(404).json({ message: 'Certificate not found' });
    }
    
    // Validate instructor access
    const course = await Course.findOne({ 
      _id: certificate.courseId,
      instructor: req.user._id
    });
    
    if (!course) {
      return res.status(403).json({ message: 'You do not have permission to revoke this certificate' });
    }
    
    // Update certificate status
    certificate.status = 'revoked';
    await certificate.save();
    
    return res.status(200).json({
      message: 'Certificate revoked successfully',
      certificate
    });
    
  } catch (error) {
    console.error('Error revoking certificate:', error);
    return res.status(500).json({ message: 'Failed to revoke certificate', error: error.message });
  }
};

/**
 * Download certificate as PDF
 */
exports.downloadCertificate = async (req, res) => {
  try {
    const { certificateId } = req.params;
    
    const certificate = await Certificate.findById(certificateId);
    
    if (!certificate) {
      return res.status(404).json({ message: 'Certificate not found' });
    }
    
    // Check if user is the certificate owner or the course instructor
    const isOwner = certificate.userId.toString() === req.user._id.toString();
    
    if (!isOwner) {
      const course = await Course.findById(certificate.courseId);
      const isInstructor = course && course.instructor.toString() === req.user._id.toString();
      
      if (!isInstructor) {
        return res.status(403).json({ message: 'You do not have permission to download this certificate' });
      }
    }
    
    // Check if PDF exists, if not generate it
    if (!certificate.pdfUrl) {
      const quiz = await Quiz.findById(certificate.quizId);
      const attempt = await QuizAttempt.findById(certificate.quizAttemptId);
      
      await generateCertificateFiles(certificate, quiz, attempt);
      
      // Reload certificate to get updated URLs
      await certificate.save();
    }
    
    // Send the PDF file
    const pdfPath = path.join(__dirname, '..', 'public', certificate.pdfUrl);
    
    if (!fs.existsSync(pdfPath)) {
      return res.status(404).json({ message: 'Certificate PDF not found' });
    }
    
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="certificate-${certificate.certificateId}.pdf"`);
    
    const fileStream = fs.createReadStream(pdfPath);
    fileStream.pipe(res);
    
  } catch (error) {
    console.error('Error downloading certificate:', error);
    return res.status(500).json({ message: 'Failed to download certificate', error: error.message });
  }
};

/**
 * Helper function to generate certificate image and PDF
 */
async function generateCertificateFiles(certificate, quiz, attempt) {
  try {
    // Create directories if they don't exist
    const certificatesDir = path.join(__dirname, '..', 'public', 'certificates');
    if (!fs.existsSync(certificatesDir)) {
      fs.mkdirSync(certificatesDir, { recursive: true });
    }
    
    // Set up canvas
    const width = 1200;
    const height = 900;
    const canvas = createCanvas(width, height);
    const context = canvas.getContext('2d');
    
    // Load template based on certificate template setting
    let templatePath;
    switch (certificate.templateUsed) {
      case 'professional':
        templatePath = path.join(__dirname, '..', 'templates', 'certificate-professional.png');
        break;
      case 'academic':
        templatePath = path.join(__dirname, '..', 'templates', 'certificate-academic.png');
        break;
      case 'creative':
        templatePath = path.join(__dirname, '..', 'templates', 'certificate-creative.png');
        break;
      case 'custom':
        templatePath = quiz.certificate.customTemplate;
        break;
      default:
        templatePath = path.join(__dirname, '..', 'templates', 'certificate-default.png');
    }
    
    // Load template image
    const template = await loadImage(templatePath);
    context.drawImage(template, 0, 0, width, height);
    
    // Set up text styling
    context.textAlign = 'center';
    context.fillStyle = '#000000';
    
    // Draw certificate title
    context.font = 'bold 40px Arial';
    context.fillText(certificate.title, width / 2, 200);
    
    // Draw recipient name
    context.font = 'bold 30px Arial';
    context.fillText(certificate.recipientName, width / 2, 300);
    
    // Draw message
    context.font = '20px Arial';
    const message = certificate.message;
    const words = message.split(' ');
    let line = '';
    let y = 400;
    
    for (let i = 0; i < words.length; i++) {
      const testLine = line + words[i] + ' ';
      const metrics = context.measureText(testLine);
      const testWidth = metrics.width;
      
      if (testWidth > width - 200 && i > 0) {
        context.fillText(line, width / 2, y);
        line = words[i] + ' ';
        y += 30;
      } else {
        line = testLine;
      }
    }
    context.fillText(line, width / 2, y);
    
    // Draw certificate ID
    context.font = '16px Arial';
    context.fillText(`Certificate ID: ${certificate.certificateId}`, width / 2, height - 150);
    
    // Draw issue date
    const issueDate = new Date(certificate.issueDate).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
    context.fillText(`Issued on: ${issueDate}`, width / 2, height - 120);
    
    // Draw issuer information
    context.font = 'bold 20px Arial';
    context.fillText(certificate.issuerName, width / 2, height - 80);
    
    context.font = '18px Arial';
    context.fillText(certificate.issuerTitle, width / 2, height - 50);
    
    // Save the image
    const imageFileName = `certificate-${certificate._id}.png`;
    const imagePath = path.join(certificatesDir, imageFileName);
    const imageStream = fs.createWriteStream(imagePath);
    const imageBuffer = canvas.toBuffer('image/png');
    imageStream.write(imageBuffer);
    imageStream.end();
    
    // Create PDF
    const pdfFileName = `certificate-${certificate._id}.pdf`;
    const pdfPath = path.join(certificatesDir, pdfFileName);
    const doc = new PDFDocument({
      size: [width, height],
      margin: 0
    });
    
    const pdfStream = fs.createWriteStream(pdfPath);
    doc.pipe(pdfStream);
    
    // Add the certificate image to the PDF
    doc.image(imageBuffer, 0, 0, { width, height });
    
    // Finalize the PDF
    doc.end();
    
    // Update certificate with file URLs
    certificate.imageUrl = `/certificates/${imageFileName}`;
    certificate.pdfUrl = `/certificates/${pdfFileName}`;
    
    return true;
  } catch (error) {
    console.error('Error generating certificate files:', error);
    throw error;
  }
}
