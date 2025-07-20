const Certificate = require('../models/certificate.model');
const User = require('../models/user.model');
const Course = require('../models/course.model');
const { generateCertificateId } = require('../utils/certificateUtils');
const certificateService = require('../services/certificate.service');
const blockchainVerificationService = require('../services/blockchainVerification.service');
const { sendEmail } = require('../utils/emailService');
const fs = require('fs');
const path = require('path');
const csv = require('csv-parser');
const { v4: uuidv4 } = require('uuid');
const config = require('../config/config');


/**
 * Batch Certificate Controller
 * 
 * Handles batch certificate generation and distribution
 */

/**
 * Generate certificates in batch from CSV file
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
exports.generateBatchCertificates = async (req, res) => {
  try {
    const { courseId } = req.params;
    
    // Check if course exists
    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }
    
    // Check if user is authorized (instructor of the course or admin)
    const isInstructor = course.instructorId.toString() === req.user._id.toString();
    const isAdmin = req.user.roles.includes('admin');
    
    if (!isInstructor && !isAdmin) {
      return res.status(403).json({ message: 'You are not authorized to generate certificates for this course' });
    }
    
    // Check if file was uploaded
    if (!req.file) {
      return res.status(400).json({ message: 'CSV file is required' });
    }
    
    // Parse CSV file
    const results = [];
    const errors = [];
    const batchId = uuidv4();
    
    // Create a read stream from the uploaded file
    const stream = fs.createReadStream(req.file.path)
      .pipe(csv())
      .on('data', (data) => results.push(data))
      .on('end', async () => {
        // Remove the temporary file
        fs.unlinkSync(req.file.path);
        
        // Process each row in the CSV
        const certificatePromises = results.map(async (row) => {
          try {
            // Validate required fields
            if (!row.email || !row.name) {
              errors.push({ row, error: 'Email and name are required' });
              return null;
            }
            
            // Find user by email
            let user = await User.findOne({ email: row.email });
            
            // If user doesn't exist, create a new user
            if (!user) {
              user = new User({
                email: row.email,
                name: row.name,
                password: uuidv4(), // Generate a random password
                roles: ['student'],
                isVerified: true
              });
              
              await user.save();
            }
            
            // Generate certificate
            const certificateId = generateCertificateId();
            const completionDate = row.completionDate ? new Date(row.completionDate) : new Date();
            const grade = row.grade || 'Pass';
            
            // Create certificate
            const certificate = new Certificate({
              certificateId,
              userId: user._id,
              courseId: course._id,
              title: row.title || `${course.title} Certificate`,
              recipientName: row.name,
              issuerName: req.user.name,
              issuerTitle: row.issuerTitle || 'Instructor',
              issueDate: new Date(),
              completionDate,
              grade,
              expirationDate: row.expirationDate ? new Date(row.expirationDate) : null,
              batchId
            });
            
            // Save certificate
            await certificate.save();
            
            // Generate certificate PDF
            const pdfBuffer = await certificateService.generateCertificatePdf(certificate);
            
            // Save PDF path to certificate
            certificate.pdfPath = `/certificates/${certificateId}.pdf`;
            await certificate.save();
            
            // Prepare email data for certificate notification
            const emailData = {
              to: user.email,
              subject: `Your Certificate for ${course.title}`,
              template: 'certificate-issued',
              context: {
                name: user.name,
                courseName: course.title,
                certificateUrl: `${config.server.frontendURL}/certificates/${certificateId}`
              }
            };
            
            await sendEmail(emailData);
            
            return certificate;
          } catch (error) {
            errors.push({ row, error: error.message });
            return null;
          }
        });
        
        // Wait for all certificates to be generated
        const certificates = await Promise.all(certificatePromises);
        const validCertificates = certificates.filter(cert => cert !== null);
        
        return res.status(200).json({
          message: 'Batch certificate generation completed',
          batchId,
          totalProcessed: results.length,
          successCount: validCertificates.length,
          errorCount: errors.length,
          errors
        });
      });
  } catch (error) {
    console.error('Error generating batch certificates:', error);
    return res.status(500).json({ message: error.message || 'Failed to generate batch certificates' });
  }
};

/**
 * Get batch certificate generation status
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
exports.getBatchStatus = async (req, res) => {
  try {
    const { batchId } = req.params;
    
    // Count certificates in the batch
    const totalCertificates = await Certificate.countDocuments({ batchId });
    
    // Count certificates with blockchain verification
    const verifiedCertificates = await Certificate.countDocuments({ 
      batchId, 
      blockchainVerified: true 
    });
    
    return res.status(200).json({
      batchId,
      totalCertificates,
      verifiedCertificates,
      status: totalCertificates === verifiedCertificates ? 'completed' : 'in-progress',
      completionPercentage: totalCertificates > 0 ? Math.round((verifiedCertificates / totalCertificates) * 100) : 0
    });
  } catch (error) {
    console.error('Error getting batch status:', error);
    return res.status(500).json({ message: error.message || 'Failed to get batch status' });
  }
};

/**
 * Verify batch certificates on blockchain
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
exports.verifyBatchOnBlockchain = async (req, res) => {
  try {
    const { batchId } = req.params;
    
    // Find all certificates in the batch
    const certificates = await Certificate.find({ batchId, blockchainVerified: false });
    
    if (certificates.length === 0) {
      return res.status(404).json({ message: 'No unverified certificates found in this batch' });
    }
    
    // Start blockchain verification process
    res.status(202).json({
      message: 'Batch verification process started',
      batchId,
      certificateCount: certificates.length
    });
    
    // Process certificates asynchronously
    certificates.forEach(async (certificate) => {
      try {
        // Verify certificate on blockchain
        await blockchainVerificationService.verifyCertificateOnBlockchain(certificate.certificateId);
      } catch (error) {
        console.error(`Error verifying certificate ${certificate.certificateId}:`, error);
      }
    });
  } catch (error) {
    console.error('Error verifying batch on blockchain:', error);
    return res.status(500).json({ message: error.message || 'Failed to verify batch on blockchain' });
  }
};

/**
 * Get certificates in a batch
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
exports.getBatchCertificates = async (req, res) => {
  try {
    const { batchId } = req.params;
    const { page = 1, limit = 20 } = req.query;
    
    // Parse pagination parameters
    const parsedPage = parseInt(page);
    const parsedLimit = parseInt(limit);
    
    // Find certificates in the batch with pagination
    const certificates = await Certificate.find({ batchId })
      .skip((parsedPage - 1) * parsedLimit)
      .limit(parsedLimit)
      .populate('userId', 'name email')
      .populate('courseId', 'title');
    
    // Count total certificates in the batch
    const totalCertificates = await Certificate.countDocuments({ batchId });
    
    return res.status(200).json({
      certificates,
      pagination: {
        totalCount: totalCertificates,
        totalPages: Math.ceil(totalCertificates / parsedLimit),
        currentPage: parsedPage,
        hasNextPage: parsedPage < Math.ceil(totalCertificates / parsedLimit),
        hasPrevPage: parsedPage > 1
      }
    });
  } catch (error) {
    console.error('Error getting batch certificates:', error);
    return res.status(500).json({ message: error.message || 'Failed to get batch certificates' });
  }
};

/**
 * Delete a batch of certificates
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
exports.deleteBatch = async (req, res) => {
  try {
    const { batchId } = req.params;
    
    // Find certificates in the batch
    const certificates = await Certificate.find({ batchId });
    
    if (certificates.length === 0) {
      return res.status(404).json({ message: 'Batch not found' });
    }
    
    // Check if user is authorized (instructor of the course or admin)
    const courseId = certificates[0].courseId;
    const course = await Course.findById(courseId);
    
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }
    
    const isInstructor = course.instructorId.toString() === req.user._id.toString();
    const isAdmin = req.user.roles.includes('admin');
    
    if (!isInstructor && !isAdmin) {
      return res.status(403).json({ message: 'You are not authorized to delete certificates for this course' });
    }
    
    // Delete certificates
    await Certificate.deleteMany({ batchId });
    
    return res.status(200).json({
      message: 'Batch deleted successfully',
      batchId,
      certificateCount: certificates.length
    });
  } catch (error) {
    console.error('Error deleting batch:', error);
    return res.status(500).json({ message: error.message || 'Failed to delete batch' });
  }
};
