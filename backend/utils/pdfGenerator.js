/**
 * PDF Generation Utility for CourseFunnels
 * Provides functions for generating various PDF documents like certificates, reports, and invoices
 */

const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');
const config = require('../config/config');

/**
 * Generate a certificate PDF
 * @param {Object} certificateData - Certificate data
 * @param {string} outputPath - Path to save the PDF file
 * @returns {Promise<string>} Path to the generated PDF
 */
async function generateCertificate(certificateData, outputPath) {
  return new Promise((resolve, reject) => {
    try {
      const {
        studentName,
        courseName,
        completionDate,
        certificateId,
        instructorName,
        schoolName,
        logoUrl
      } = certificateData;

      // Create a new PDF document
      const doc = new PDFDocument({
        size: 'A4',
        layout: 'landscape',
        margins: { top: 50, bottom: 50, left: 50, right: 50 }
      });

      // Pipe the PDF to the output file
      const stream = fs.createWriteStream(outputPath);
      doc.pipe(stream);

      // Set up the document
      doc.font('Helvetica');

      // Add certificate border
      doc.rect(30, 30, doc.page.width - 60, doc.page.height - 60)
        .lineWidth(3)
        .stroke('#1f77b4');

      // Add inner decorative border
      doc.rect(45, 45, doc.page.width - 90, doc.page.height - 90)
        .lineWidth(1)
        .stroke('#1f77b4');

      // Add logo if provided
      if (logoUrl) {
        try {
          doc.image(logoUrl, doc.page.width / 2 - 50, 60, { width: 100 });
        } catch (err) {
          console.warn('Could not load logo image:', err.message);
        }
      }

      // Add certificate title
      doc.fontSize(30)
        .fillColor('#1f77b4')
        .font('Helvetica-Bold')
        .text('CERTIFICATE OF COMPLETION', { align: 'center' })
        .moveDown(0.5);

      // Add certificate text
      doc.fontSize(14)
        .fillColor('#444444')
        .font('Helvetica')
        .text('This is to certify that', { align: 'center' })
        .moveDown(0.5);

      // Add student name
      doc.fontSize(28)
        .fillColor('#000000')
        .font('Helvetica-Bold')
        .text(studentName, { align: 'center' })
        .moveDown(0.5);

      // Add completion text
      doc.fontSize(14)
        .fillColor('#444444')
        .font('Helvetica')
        .text('has successfully completed the course', { align: 'center' })
        .moveDown(0.5);

      // Add course name
      doc.fontSize(22)
        .fillColor('#1f77b4')
        .font('Helvetica-Bold')
        .text(courseName, { align: 'center' })
        .moveDown(0.5);

      // Add school name if provided
      if (schoolName) {
        doc.fontSize(14)
          .fillColor('#444444')
          .font('Helvetica')
          .text(`offered by ${schoolName}`, { align: 'center' })
          .moveDown(1);
      }

      // Add completion date
      const formattedDate = new Date(completionDate).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });

      doc.fontSize(14)
        .fillColor('#444444')
        .text(`Completed on: ${formattedDate}`, { align: 'center' })
        .moveDown(0.5);

      // Add certificate ID
      doc.fontSize(12)
        .fillColor('#666666')
        .text(`Certificate ID: ${certificateId}`, { align: 'center' })
        .moveDown(2);

      // Add signature line and instructor name if provided
      const signatureY = doc.y + 20;
      doc.moveTo(doc.page.width / 2 - 100, signatureY)
        .lineTo(doc.page.width / 2 + 100, signatureY)
        .stroke('#444444');

      if (instructorName) {
        doc.fontSize(14)
          .fillColor('#444444')
          .text(instructorName, doc.page.width / 2 - 100, signatureY + 10, {
            width: 200,
            align: 'center'
          })
          .fontSize(12)
          .text('Instructor', {
            width: 200,
            align: 'center'
          });
      }

      // Add verification text
      doc.fontSize(10)
        .fillColor('#888888')
        .text(
          `This certificate can be verified at ${config.server.env === 'production' ? 
            'https://coursefunnels.com/verify-certificate' : 
            'http://localhost:3000/verify-certificate'}`,
          { align: 'center' }
        );

      // Finalize the PDF
      doc.end();

      // Return the path when the stream is closed
      stream.on('finish', () => {
        resolve(outputPath);
      });

      stream.on('error', (err) => {
        reject(err);
      });
    } catch (error) {
      reject(error);
    }
  });
}

/**
 * Generate a course completion report PDF
 * @param {Object} reportData - Report data
 * @param {string} outputPath - Path to save the PDF file
 * @returns {Promise<string>} Path to the generated PDF
 */
async function generateCompletionReport(reportData, outputPath) {
  return new Promise((resolve, reject) => {
    try {
      const {
        studentName,
        courseName,
        completionDate,
        grade,
        modules,
        timeSpent,
        instructorFeedback
      } = reportData;

      // Create a new PDF document
      const doc = new PDFDocument({
        size: 'A4',
        margins: { top: 50, bottom: 50, left: 50, right: 50 }
      });

      // Pipe the PDF to the output file
      const stream = fs.createWriteStream(outputPath);
      doc.pipe(stream);

      // Set up the document
      doc.font('Helvetica');

      // Add title
      doc.fontSize(24)
        .fillColor('#1f77b4')
        .font('Helvetica-Bold')
        .text('Course Completion Report', { align: 'center' })
        .moveDown(1);

      // Add student and course info
      doc.fontSize(14)
        .fillColor('#444444')
        .font('Helvetica-Bold')
        .text('Student: ')
        .font('Helvetica')
        .text(studentName, { continued: true })
        .moveDown(0.5);

      doc.fontSize(14)
        .fillColor('#444444')
        .font('Helvetica-Bold')
        .text('Course: ')
        .font('Helvetica')
        .text(courseName, { continued: true })
        .moveDown(0.5);

      doc.fontSize(14)
        .fillColor('#444444')
        .font('Helvetica-Bold')
        .text('Completion Date: ')
        .font('Helvetica')
        .text(new Date(completionDate).toLocaleDateString(), { continued: true })
        .moveDown(0.5);

      doc.fontSize(14)
        .fillColor('#444444')
        .font('Helvetica-Bold')
        .text('Final Grade: ')
        .font('Helvetica')
        .text(`${grade}%`, { continued: true })
        .moveDown(1);

      // Add time spent
      if (timeSpent) {
        doc.fontSize(14)
          .fillColor('#444444')
          .font('Helvetica-Bold')
          .text('Total Time Spent: ')
          .font('Helvetica')
          .text(timeSpent, { continued: true })
          .moveDown(1);
      }

      // Add module completion section
      doc.fontSize(16)
        .fillColor('#1f77b4')
        .font('Helvetica-Bold')
        .text('Module Completion', { align: 'left' })
        .moveDown(0.5);

      // Draw table header
      const tableTop = doc.y;
      const tableLeft = 50;
      const columnWidth = (doc.page.width - 100) / 3;
      
      doc.fontSize(12)
        .fillColor('#ffffff')
        .rect(tableLeft, tableTop, doc.page.width - 100, 20)
        .fill('#1f77b4');
      
      doc.fillColor('#ffffff')
        .text('Module Name', tableLeft + 5, tableTop + 5, { width: columnWidth })
        .text('Completion', tableLeft + columnWidth + 5, tableTop + 5, { width: columnWidth })
        .text('Grade', tableLeft + columnWidth * 2 + 5, tableTop + 5, { width: columnWidth });

      // Draw table rows
      let rowY = tableTop + 20;
      
      modules.forEach((module, index) => {
        const fillColor = index % 2 === 0 ? '#f5f5f5' : '#ffffff';
        
        doc.fillColor(fillColor)
          .rect(tableLeft, rowY, doc.page.width - 100, 20)
          .fill();
        
        doc.fillColor('#444444')
          .text(module.name, tableLeft + 5, rowY + 5, { width: columnWidth })
          .text(module.completed ? 'Completed' : 'Incomplete', tableLeft + columnWidth + 5, rowY + 5, { width: columnWidth })
          .text(module.grade ? `${module.grade}%` : 'N/A', tableLeft + columnWidth * 2 + 5, rowY + 5, { width: columnWidth });
        
        rowY += 20;
      });

      // Add border around table
      doc.rect(tableLeft, tableTop, doc.page.width - 100, rowY - tableTop)
        .lineWidth(1)
        .stroke('#cccccc');

      doc.moveDown(2);

      // Add instructor feedback if provided
      if (instructorFeedback) {
        doc.fontSize(16)
          .fillColor('#1f77b4')
          .font('Helvetica-Bold')
          .text('Instructor Feedback', { align: 'left' })
          .moveDown(0.5);
        
        doc.fontSize(12)
          .fillColor('#444444')
          .font('Helvetica')
          .text(instructorFeedback)
          .moveDown(1);
      }

      // Add footer
      const pageCount = doc.bufferedPageRange().count;
      for (let i = 0; i < pageCount; i++) {
        doc.switchToPage(i);
        
        // Add page number
        doc.fontSize(10)
          .fillColor('#888888')
          .text(
            `Page ${i + 1} of ${pageCount}`,
            50,
            doc.page.height - 50,
            { align: 'center' }
          );
      }

      // Finalize the PDF
      doc.end();

      // Return the path when the stream is closed
      stream.on('finish', () => {
        resolve(outputPath);
      });

      stream.on('error', (err) => {
        reject(err);
      });
    } catch (error) {
      reject(error);
    }
  });
}

/**
 * Generate an invoice PDF
 * @param {Object} invoiceData - Invoice data
 * @param {string} outputPath - Path to save the PDF file
 * @returns {Promise<string>} Path to the generated PDF
 */
async function generateInvoice(invoiceData, outputPath) {
  return new Promise((resolve, reject) => {
    try {
      const {
        invoiceNumber,
        date,
        dueDate,
        customer,
        items,
        subtotal,
        tax,
        total,
        notes
      } = invoiceData;

      // Create a new PDF document
      const doc = new PDFDocument({
        size: 'A4',
        margins: { top: 50, bottom: 50, left: 50, right: 50 }
      });

      // Pipe the PDF to the output file
      const stream = fs.createWriteStream(outputPath);
      doc.pipe(stream);

      // Set up the document
      doc.font('Helvetica');

      // Add title
      doc.fontSize(24)
        .fillColor('#1f77b4')
        .font('Helvetica-Bold')
        .text('INVOICE', { align: 'right' })
        .moveDown(0.5);

      // Add invoice number and dates
      doc.fontSize(12)
        .fillColor('#444444')
        .font('Helvetica')
        .text(`Invoice #: ${invoiceNumber}`, { align: 'right' })
        .text(`Date: ${new Date(date).toLocaleDateString()}`, { align: 'right' })
        .text(`Due Date: ${new Date(dueDate).toLocaleDateString()}`, { align: 'right' })
        .moveDown(1);

      // Add company info
      doc.fontSize(14)
        .fillColor('#1f77b4')
        .font('Helvetica-Bold')
        .text('CourseFunnels')
        .fontSize(12)
        .fillColor('#444444')
        .font('Helvetica')
        .text('123 Education Street')
        .text('Learning City, ED 12345')
        .text('support@coursefunnels.com')
        .moveDown(1);

      // Add customer info
      doc.fontSize(14)
        .fillColor('#1f77b4')
        .font('Helvetica-Bold')
        .text('Bill To:')
        .fontSize(12)
        .fillColor('#444444')
        .font('Helvetica')
        .text(customer.name)
        .text(customer.email)
        .text(customer.address || '')
        .moveDown(1);

      // Add items table
      const tableTop = doc.y;
      const tableLeft = 50;
      const descriptionWidth = 250;
      const quantityWidth = 50;
      const priceWidth = 100;
      const amountWidth = 100;
      
      // Table header
      doc.fontSize(12)
        .fillColor('#ffffff')
        .rect(tableLeft, tableTop, doc.page.width - 100, 20)
        .fill('#1f77b4');
      
      doc.fillColor('#ffffff')
        .text('Description', tableLeft + 5, tableTop + 5, { width: descriptionWidth })
        .text('Qty', tableLeft + descriptionWidth + 5, tableTop + 5, { width: quantityWidth })
        .text('Price', tableLeft + descriptionWidth + quantityWidth + 5, tableTop + 5, { width: priceWidth })
        .text('Amount', tableLeft + descriptionWidth + quantityWidth + priceWidth + 5, tableTop + 5, { width: amountWidth });

      // Table rows
      let rowY = tableTop + 20;
      
      items.forEach((item, index) => {
        const fillColor = index % 2 === 0 ? '#f5f5f5' : '#ffffff';
        
        doc.fillColor(fillColor)
          .rect(tableLeft, rowY, doc.page.width - 100, 20)
          .fill();
        
        doc.fillColor('#444444')
          .text(item.description, tableLeft + 5, rowY + 5, { width: descriptionWidth })
          .text(item.quantity.toString(), tableLeft + descriptionWidth + 5, rowY + 5, { width: quantityWidth })
          .text(`$${item.price.toFixed(2)}`, tableLeft + descriptionWidth + quantityWidth + 5, rowY + 5, { width: priceWidth })
          .text(`$${(item.quantity * item.price).toFixed(2)}`, tableLeft + descriptionWidth + quantityWidth + priceWidth + 5, rowY + 5, { width: amountWidth });
        
        rowY += 20;
      });

      // Add border around table
      doc.rect(tableLeft, tableTop, doc.page.width - 100, rowY - tableTop)
        .lineWidth(1)
        .stroke('#cccccc');

      // Add totals
      const totalsLeft = tableLeft + descriptionWidth + quantityWidth;
      rowY += 10;
      
      doc.fontSize(12)
        .fillColor('#444444')
        .font('Helvetica-Bold')
        .text('Subtotal:', totalsLeft, rowY, { width: priceWidth })
        .font('Helvetica')
        .text(`$${subtotal.toFixed(2)}`, totalsLeft + priceWidth, rowY, { width: amountWidth });
      
      rowY += 20;
      
      doc.fontSize(12)
        .fillColor('#444444')
        .font('Helvetica-Bold')
        .text('Tax:', totalsLeft, rowY, { width: priceWidth })
        .font('Helvetica')
        .text(`$${tax.toFixed(2)}`, totalsLeft + priceWidth, rowY, { width: amountWidth });
      
      rowY += 20;
      
      doc.fontSize(14)
        .fillColor('#1f77b4')
        .font('Helvetica-Bold')
        .text('Total:', totalsLeft, rowY, { width: priceWidth })
        .text(`$${total.toFixed(2)}`, totalsLeft + priceWidth, rowY, { width: amountWidth });

      // Add notes if provided
      if (notes) {
        doc.moveDown(2);
        doc.fontSize(12)
          .fillColor('#444444')
          .font('Helvetica-Bold')
          .text('Notes:')
          .font('Helvetica')
          .text(notes);
      }

      // Add payment instructions
      doc.moveDown(2);
      doc.fontSize(12)
        .fillColor('#444444')
        .font('Helvetica-Bold')
        .text('Payment Instructions:')
        .font('Helvetica')
        .text('Please make payment by the due date to the account details provided separately.');

      // Add footer
      doc.fontSize(10)
        .fillColor('#888888')
        .text(
          'Thank you for your business!',
          50,
          doc.page.height - 50,
          { align: 'center' }
        );

      // Finalize the PDF
      doc.end();

      // Return the path when the stream is closed
      stream.on('finish', () => {
        resolve(outputPath);
      });

      stream.on('error', (err) => {
        reject(err);
      });
    } catch (error) {
      reject(error);
    }
  });
}

module.exports = {
  generateCertificate,
  generateCompletionReport,
  generateInvoice
};
