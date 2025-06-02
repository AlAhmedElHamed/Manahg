const Certificate = require('../models/certificate.model');
const User = require('../models/user.model');
const Course = require('../models/course.model');
const blockchainService = require('../services/blockchainVerification.service');

/**
 * Certificate Verification Controller
 * 
 * Handles blockchain verification of certificates
 */

/**
 * Verify a certificate
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
exports.verifyCertificate = async (req, res) => {
  try {
    const { certificateId } = req.params;
    
    const verificationResult = await blockchainService.verifyCertificate(certificateId);
    
    return res.status(200).json(verificationResult);
  } catch (error) {
    console.error('Error verifying certificate:', error);
    return res.status(500).json({ message: 'Failed to verify certificate' });
  }
};

/**
 * Register a certificate on the blockchain
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
exports.registerCertificateOnBlockchain = async (req, res) => {
  try {
    const { certificateId } = req.params;
    const { recipientAddress } = req.body;
    
    // Check if user is authorized (admin or instructor)
    if (!req.user.roles.includes('admin') && !req.user.roles.includes('instructor')) {
      return res.status(403).json({ message: 'You are not authorized to register certificates on the blockchain' });
    }
    
    // Find certificate
    const certificate = await Certificate.findOne({ certificateId });
    
    if (!certificate) {
      return res.status(404).json({ message: 'Certificate not found' });
    }
    
    // Check if user is the instructor of the course
    const course = await Course.findById(certificate.courseId);
    
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }
    
    if (!req.user.roles.includes('admin') && course.instructor.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'You are not authorized to register this certificate' });
    }
    
    // Register certificate on blockchain
    const updatedCertificate = await blockchainService.registerCertificateOnBlockchain(
      certificateId, 
      recipientAddress
    );
    
    return res.status(200).json({
      message: 'Certificate registered on blockchain successfully',
      certificate: {
        id: updatedCertificate.certificateId,
        blockchainVerified: updatedCertificate.blockchainVerified,
        blockchainData: updatedCertificate.blockchainData,
        verificationUrl: updatedCertificate.verificationUrl
      }
    });
  } catch (error) {
    console.error('Error registering certificate on blockchain:', error);
    return res.status(500).json({ message: 'Failed to register certificate on blockchain' });
  }
};

/**
 * Revoke a certificate
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
exports.revokeCertificate = async (req, res) => {
  try {
    const { certificateId } = req.params;
    const { reason } = req.body;
    
    // Check if user is authorized (admin or instructor)
    if (!req.user.roles.includes('admin') && !req.user.roles.includes('instructor')) {
      return res.status(403).json({ message: 'You are not authorized to revoke certificates' });
    }
    
    // Find certificate
    const certificate = await Certificate.findOne({ certificateId });
    
    if (!certificate) {
      return res.status(404).json({ message: 'Certificate not found' });
    }
    
    // Check if user is the instructor of the course
    const course = await Course.findById(certificate.courseId);
    
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }
    
    if (!req.user.roles.includes('admin') && course.instructor.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'You are not authorized to revoke this certificate' });
    }
    
    // Revoke certificate
    const updatedCertificate = await blockchainService.revokeCertificate(certificateId);
    
    // Add revocation reason to metadata
    if (!updatedCertificate.metadata) {
      updatedCertificate.metadata = {};
    }
    
    updatedCertificate.metadata.revocationReason = reason || 'Certificate revoked by issuer';
    updatedCertificate.metadata.revokedBy = req.user._id;
    updatedCertificate.metadata.revokedAt = new Date();
    
    await updatedCertificate.save();
    
    return res.status(200).json({
      message: 'Certificate revoked successfully',
      certificate: {
        id: updatedCertificate.certificateId,
        status: updatedCertificate.status,
        metadata: {
          revocationReason: updatedCertificate.metadata.revocationReason,
          revokedAt: updatedCertificate.metadata.revokedAt
        }
      }
    });
  } catch (error) {
    console.error('Error revoking certificate:', error);
    return res.status(500).json({ message: 'Failed to revoke certificate' });
  }
};

/**
 * Batch register certificates on blockchain
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
exports.batchRegisterCertificates = async (req, res) => {
  try {
    const { certificateIds } = req.body;
    
    // Check if user is authorized (admin only)
    if (!req.user.roles.includes('admin')) {
      return res.status(403).json({ message: 'You are not authorized to batch register certificates' });
    }
    
    if (!certificateIds || !Array.isArray(certificateIds) || certificateIds.length === 0) {
      return res.status(400).json({ message: 'Certificate IDs array is required' });
    }
    
    // Batch register certificates
    const results = await blockchainService.batchRegisterCertificates(certificateIds);
    
    return res.status(200).json({
      message: 'Batch registration completed',
      results
    });
  } catch (error) {
    console.error('Error batch registering certificates:', error);
    return res.status(500).json({ message: 'Failed to batch register certificates' });
  }
};

/**
 * Get blockchain verification status of a certificate
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
exports.getBlockchainStatus = async (req, res) => {
  try {
    const { certificateId } = req.params;
    
    // Find certificate
    const certificate = await Certificate.findOne({ certificateId });
    
    if (!certificate) {
      return res.status(404).json({ message: 'Certificate not found' });
    }
    
    // Check if user is authorized (certificate owner, admin, or instructor)
    const isOwner = certificate.userId.toString() === req.user._id.toString();
    const isAdmin = req.user.roles.includes('admin');
    
    let isInstructor = false;
    if (req.user.roles.includes('instructor')) {
      const course = await Course.findById(certificate.courseId);
      isInstructor = course && course.instructor.toString() === req.user._id.toString();
    }
    
    if (!isOwner && !isAdmin && !isInstructor) {
      return res.status(403).json({ message: 'You are not authorized to view this certificate status' });
    }
    
    return res.status(200).json({
      certificateId: certificate.certificateId,
      blockchainVerified: certificate.blockchainVerified,
      status: certificate.status,
      blockchainData: certificate.blockchainVerified ? certificate.blockchainData : null,
      verificationUrl: certificate.verificationUrl
    });
  } catch (error) {
    console.error('Error getting blockchain status:', error);
    return res.status(500).json({ message: 'Failed to get blockchain status' });
  }
};
