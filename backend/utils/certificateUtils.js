/**
 * Certificate generation utilities for Course Funnels
 */
const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const logger = require('./logger');

/**
 * Generate a certificate PDF for a student
 * @param {Object} options - Certificate generation options
 * @param {string} options.studentName - Full name of the student
 * @param {string} options.courseName - Name of the completed course
 * @param {string} options.completionDate - Date when course was completed
 * @param {string} options.certificateId - Unique ID for this certificate
 * @param {string} options.instructorName - Course instructor name
 * @param {Object} options.template - Certificate template to use
 * @param {string} options.outputPath - Where to save the generated PDF
 * @returns {Promise<string>} Path to the generated certificate
 */
exports.generateCertificate = async (options) => {
  try {
    const {
      studentName,
      courseName,
      completionDate,
      certificateId,
      instructorName,
      template,
      outputPath
    } = options;

    // Create a PDF document
    const doc = new PDFDocument({
      size: 'A4',
      layout: 'landscape',
      margin: 0
    });

    // Set up the output stream
    const finalPath = outputPath || path.join(__dirname, '../temp', `${uuidv4()}.pdf`);
    const stream = fs.createWriteStream(finalPath);
    
    return new Promise((resolve, reject) => {
      // Handle stream events
      stream.on('finish', () => {
        logger.info(`Certificate generated successfully: ${finalPath}`);
        resolve(finalPath);
      });
      
      stream.on('error', (err) => {
        logger.error(`Error generating certificate: ${err.message}`);
        reject(err);
      });

      // Pipe the PDF document to the file
      doc.pipe(stream);
      
      // Use template data or default styling
      const templateData = template || {};
      
      // Add background if template has one
      if (templateData.backgroundImage) {
        doc.image(templateData.backgroundImage, 0, 0, { width: doc.page.width, height: doc.page.height });
      } else {
        // Default styling with border
        doc.rect(20, 20, doc.page.width - 40, doc.page.height - 40)
           .fillAndStroke('#f5f5f5', '#333333');
      }

      // Certificate header
      doc.font('Helvetica-Bold')
         .fontSize(40)
         .fillColor(templateData.headerColor || '#003366')
         .text('CERTIFICATE OF COMPLETION', 0, 100, { align: 'center' });

      // Student name
      doc.font('Helvetica-Bold')
         .fontSize(30)
         .fillColor(templateData.nameColor || '#000000')
         .text(studentName, 0, 200, { align: 'center' });
      
      // Course completion text
      doc.font('Helvetica')
         .fontSize(18)
         .fillColor(templateData.textColor || '#333333')
         .text(`has successfully completed the course`, 0, 250, { align: 'center' })
         .font('Helvetica-Bold')
         .fontSize(24)
         .text(courseName, 0, 280, { align: 'center' })
         .font('Helvetica')
         .fontSize(18)
         .text(`on ${completionDate}`, 0, 320, { align: 'center' });

      // Certificate ID
      doc.font('Helvetica')
         .fontSize(12)
         .text(`Certificate ID: ${certificateId}`, 0, 380, { align: 'center' });

      // Signature section
      doc.font('Helvetica-Italic')
         .fontSize(14)
         .text(instructorName, 150, 430)
         .fontSize(12)
         .text('Instructor', 150, 450);

      // Add logo if template has one
      if (templateData.logo) {
        doc.image(templateData.logo, doc.page.width - 250, 400, { width: 100 });
      }

      // Finalize the PDF
      doc.end();
    });
  } catch (error) {
    logger.error(`Certificate generation failed: ${error.message}`);
    throw error;
  }
};

/**
 * Generate a batch of certificates
 * @param {Array<Object>} studentsList - List of student certificate data
 * @param {Object} templateOptions - Template options for certificates
 * @returns {Promise<Array<string>>} - Paths to generated certificates
 */
exports.generateBatchCertificates = async (studentsList, templateOptions) => {
  try {
    const certificatePaths = [];
    
    for (const student of studentsList) {
      const certificatePath = await exports.generateCertificrate({
        studentName: student.name,
        courseName: student.courseName,
        completionDate: student.completionDate,
        certificateId: student.certificateId || uuidv4(),
        instructorName: student.instructorName,
        template: templateOptions,
        outputPath: student.outputPath
      });
      
      certificatePaths.push(certificatePath);
    }
    
    return certificatePaths;
  } catch (error) {
    logger.error(`Batch certificate generation failed: ${error.message}`);
    throw error;
  }
};

/**
 * Verify a certificate's authenticity
 * @param {string} certificateId - ID of the certificate to verify
 * @returns {Promise<boolean>} Whether the certificate is valid
 */
exports.verifyCertificate = async (certificateId) => {
  // In a real implementation, this would check a database
  // For now, just return true if the ID follows the expected format
  return /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/.test(certificateId);
};
