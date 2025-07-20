/**
 * Certificate Service for Manahg
 * Provides methods for certificate generation, validation, and PDF creation
 */

const fs = require('fs');
const path = require('path');
const PDFDocument = require('pdfkit');
const QRCode = require('qrcode');
const config = require('../config/config');

/**
 * Generate a PDF certificate
 * @param {Object} certificate - Certificate data
 * @returns {Promise<Buffer>} PDF buffer
 */
async function generateCertificatePdf(certificate) {
  return new Promise(async (resolve, reject) => {
    try {
      // Create a new PDF document
      const doc = new PDFDocument({
        size: 'A4',
        layout: 'landscape',
        margins: { top: 50, bottom: 50, left: 50, right: 50 }
      });
      
      // Buffer to store PDF
      const buffers = [];
      doc.on('data', buffers.push.bind(buffers));
      doc.on('end', () => {
        const pdfBuffer = Buffer.concat(buffers);
        
        // Save PDF to file system if configured
        if (config.certificates.saveToDisk) {
          const certificatesDir = path.join(__dirname, '../public/certificates');
          
          // Create directory if it doesn't exist
          if (!fs.existsSync(certificatesDir)) {
            fs.mkdirSync(certificatesDir, { recursive: true });
          }
          
          const filePath = path.join(certificatesDir, `${certificate.certificateId}.pdf`);
          fs.writeFileSync(filePath, pdfBuffer);
        }
        
        resolve(pdfBuffer);
      });
      
      // Generate QR code for verification URL
      const verificationUrl = `${config.server.frontendURL}/verify/${certificate.certificateId}`;
      const qrCodeDataUrl = await QRCode.toDataURL(verificationUrl);
      
      // Add certificate content
      addCertificateContent(doc, certificate, qrCodeDataUrl);
      
      // Finalize the PDF
      doc.end();
    } catch (error) {
      console.error('Error generating certificate PDF:', error);
      reject(error);
    }
  });
}

/**
 * Add content to certificate PDF
 * @param {Object} doc - PDF document
 * @param {Object} certificate - Certificate data
 * @param {string} qrCodeDataUrl - QR code data URL
 */
function addCertificateContent(doc, certificate, qrCodeDataUrl) {
  // Add logo
  if (config.certificates.logoPath) {
    try {
      const logoPath = path.join(__dirname, '../public', config.certificates.logoPath);
      if (fs.existsSync(logoPath)) {
        doc.image(logoPath, {
          fit: [150, 150],
          align: 'center'
        });
      }
    } catch (error) {
      console.warn('Could not add logo to certificate:', error);
    }
  }
  
  // Add certificate title
  doc.moveDown(2);
  doc.font('Helvetica-Bold')
    .fontSize(28)
    .text('CERTIFICATE OF COMPLETION', { align: 'center' });
  
  // Add course title
  doc.moveDown(1);
  doc.font('Helvetica')
    .fontSize(20)
    .text(certificate.title, { align: 'center' });
  
  // Add recipient name
  doc.moveDown(2);
  doc.font('Helvetica-Bold')
    .fontSize(24)
    .text(certificate.recipientName, { align: 'center' });
  
  // Add completion text
  doc.moveDown(1);
  doc.font('Helvetica')
    .fontSize(16)
    .text(`has successfully completed the course with a grade of ${certificate.grade}`, { align: 'center' });
  
  // Add completion date
  doc.moveDown(1);
  doc.fontSize(14)
    .text(`Completed on: ${formatDate(certificate.completionDate)}`, { align: 'center' });
  
  // Add issuer information
  doc.moveDown(2);
  doc.fontSize(14)
    .text(`Issued by: ${certificate.issuerName}`, { align: 'center' });
  
  doc.moveDown(0.5);
  doc.fontSize(12)
    .text(`${certificate.issuerTitle}`, { align: 'center' });
  
  // Add certificate ID and verification info
  doc.moveDown(2);
  doc.fontSize(10)
    .text(`Certificate ID: ${certificate.certificateId}`, { align: 'center' });
  
  doc.moveDown(0.5);
  doc.fontSize(10)
    .text(`Verify this certificate at: ${config.server.frontendURL}/verify`, { align: 'center' });
  
  // Add QR code
  doc.moveDown(1);
  doc.image(qrCodeDataUrl, {
    fit: [100, 100],
    align: 'center'
  });
  
  // Add footer
  doc.moveDown(1);
  doc.fontSize(10)
    .text(`© ${new Date().getFullYear()} Manahg. All rights reserved.`, { align: 'center' });
}

/**
 * Format date for display
 * @param {Date} date - Date to format
 * @returns {string} Formatted date
 */
function formatDate(date) {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
}

/**
 * Validate a certificate
 * @param {string} certificateId - Certificate ID
 * @returns {Promise<Object>} Validation result
 */
async function validateCertificate(certificateId) {
  try {
    // This would typically query the database and verify the certificate
    // For now, we'll return a placeholder implementation
    return {
      valid: true,
      message: 'Certificate validation is not fully implemented yet'
    };
  } catch (error) {
    console.error('Error validating certificate:', error);
    return {
      valid: false,
      error: error.message
    };
  }
}

module.exports = {
  generateCertificatePdf,
  validateCertificate
};
