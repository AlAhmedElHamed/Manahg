const fs = require('fs');
const path = require('path');
const { promisify } = require('util');
const { v4: uuidv4 } = require('uuid');

// Promisify fs functions
const mkdir = promisify(fs.mkdir);
const unlink = promisify(fs.unlink);
const exists = promisify(fs.exists);

// Document storage configuration
const DOCUMENTS_DIR = path.join(__dirname, '../uploads/documents');
const ALLOWED_MIME_TYPES = [
  // PDF
  'application/pdf',
  // Word documents
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  // Excel documents
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  // PowerPoint documents
  'application/vnd.ms-powerpoint',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  // Text files
  'text/plain',
  // CSV files
  'text/csv',
  // Zip files
  'application/zip',
  'application/x-zip-compressed',
  // Images
  'image/jpeg',
  'image/png',
  'image/gif',
  'image/svg+xml'
];
const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50MB

// Ensure upload directory exists
const ensureDirectoryExists = async () => {
  try {
    if (!await exists(DOCUMENTS_DIR)) {
      await mkdir(DOCUMENTS_DIR, { recursive: true });
    }
  } catch (error) {
    console.error('Error creating document upload directory:', error);
    throw new Error('Failed to create document upload directory');
  }
};

// Validate document file
const validateDocument = (file) => {
  if (!file) {
    throw new Error('No document file provided');
  }

  if (!ALLOWED_MIME_TYPES.includes(file.mimetype)) {
    throw new Error(`Invalid file type. Allowed types: PDF, Word, Excel, PowerPoint, Text, CSV, ZIP, and Images`);
  }

  if (file.size > MAX_FILE_SIZE) {
    throw new Error(`File too large. Maximum size: ${MAX_FILE_SIZE / (1024 * 1024)}MB`);
  }

  return true;
};

// Get file type category
const getFileTypeCategory = (mimetype) => {
  if (mimetype === 'application/pdf') {
    return 'pdf';
  } else if (mimetype.includes('word') || mimetype === 'application/msword') {
    return 'document';
  } else if (mimetype.includes('excel') || mimetype === 'application/vnd.ms-excel') {
    return 'spreadsheet';
  } else if (mimetype.includes('powerpoint') || mimetype === 'application/vnd.ms-powerpoint') {
    return 'presentation';
  } else if (mimetype === 'text/plain' || mimetype === 'text/csv') {
    return 'text';
  } else if (mimetype.includes('zip')) {
    return 'archive';
  } else if (mimetype.includes('image')) {
    return 'image';
  } else {
    return 'other';
  }
};

// Save document file
const saveDocument = async (file) => {
  await ensureDirectoryExists();

  const fileExtension = path.extname(file.originalname).toLowerCase();
  const fileName = `${uuidv4()}${fileExtension}`;
  const filePath = path.join(DOCUMENTS_DIR, fileName);

  // Create a writable stream and pipe the file buffer to it
  return new Promise((resolve, reject) => {
    const writeStream = fs.createWriteStream(filePath);
    writeStream.write(file.buffer);
    writeStream.end();
    
    writeStream.on('finish', () => {
      resolve({
        fileName,
        filePath,
        originalName: file.originalname,
        mimeType: file.mimetype,
        size: file.size,
        fileType: getFileTypeCategory(file.mimetype)
      });
    });
    
    writeStream.on('error', (err) => {
      reject(new Error(`Failed to save document: ${err.message}`));
    });
  });
};

// Process document (validate and save)
const processDocument = async (file) => {
  try {
    validateDocument(file);
    
    const documentData = await saveDocument(file);
    
    return {
      ...documentData,
      documentUrl: `/uploads/documents/${documentData.fileName}`
    };
  } catch (error) {
    console.error('Document processing error:', error);
    throw error;
  }
};

// Delete document
const deleteDocument = async (fileName) => {
  try {
    const documentPath = path.join(DOCUMENTS_DIR, fileName);
    
    if (await exists(documentPath)) {
      await unlink(documentPath);
    }
    
    return true;
  } catch (error) {
    console.error('Error deleting document:', error);
    throw new Error('Failed to delete document file');
  }
};

module.exports = {
  validateDocument,
  processDocument,
  deleteDocument,
  DOCUMENTS_DIR
};
