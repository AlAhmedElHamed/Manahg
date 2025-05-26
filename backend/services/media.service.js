const fs = require('fs');
const path = require('path');
const { promisify } = require('util');
const { v4: uuidv4 } = require('uuid');
const mongoose = require('mongoose');

// Promisify fs functions
const mkdir = promisify(fs.mkdir);
const unlink = promisify(fs.unlink);
const exists = promisify(fs.exists);

// Media storage configuration
const MEDIA_DIR = path.join(__dirname, '../uploads/media');
const ALLOWED_IMAGE_TYPES = [
  'image/jpeg',
  'image/png',
  'image/gif',
  'image/svg+xml',
  'image/webp'
];
const ALLOWED_VIDEO_TYPES = [
  'video/mp4',
  'video/webm',
  'video/ogg'
];
const ALLOWED_AUDIO_TYPES = [
  'audio/mpeg',
  'audio/ogg',
  'audio/wav',
  'audio/webm'
];

const MAX_IMAGE_SIZE = 10 * 1024 * 1024; // 10MB
const MAX_VIDEO_SIZE = 500 * 1024 * 1024; // 500MB
const MAX_AUDIO_SIZE = 100 * 1024 * 1024; // 100MB

// Ensure upload directory exists
const ensureDirectoryExists = async () => {
  try {
    if (!await exists(MEDIA_DIR)) {
      await mkdir(MEDIA_DIR, { recursive: true });
    }
  } catch (error) {
    console.error('Error creating media upload directory:', error);
    throw new Error('Failed to create media upload directory');
  }
};

// Validate media file
const validateMediaFile = (file) => {
  if (!file) {
    throw new Error('No media file provided');
  }

  // Check file type
  const isImage = ALLOWED_IMAGE_TYPES.includes(file.mimetype);
  const isVideo = ALLOWED_VIDEO_TYPES.includes(file.mimetype);
  const isAudio = ALLOWED_AUDIO_TYPES.includes(file.mimetype);

  if (!isImage && !isVideo && !isAudio) {
    throw new Error(`Invalid file type. Allowed types: JPEG, PNG, GIF, SVG, WEBP, MP4, WEBM, OGG, MP3, WAV`);
  }

  // Check file size based on type
  if (isImage && file.size > MAX_IMAGE_SIZE) {
    throw new Error(`Image too large. Maximum size: ${MAX_IMAGE_SIZE / (1024 * 1024)}MB`);
  }

  if (isVideo && file.size > MAX_VIDEO_SIZE) {
    throw new Error(`Video too large. Maximum size: ${MAX_VIDEO_SIZE / (1024 * 1024)}MB`);
  }

  if (isAudio && file.size > MAX_AUDIO_SIZE) {
    throw new Error(`Audio too large. Maximum size: ${MAX_AUDIO_SIZE / (1024 * 1024)}MB`);
  }

  return {
    isImage,
    isVideo,
    isAudio
  };
};

// Get media type
const getMediaType = (mimetype) => {
  if (ALLOWED_IMAGE_TYPES.includes(mimetype)) {
    return 'image';
  } else if (ALLOWED_VIDEO_TYPES.includes(mimetype)) {
    return 'video';
  } else if (ALLOWED_AUDIO_TYPES.includes(mimetype)) {
    return 'audio';
  } else {
    return 'unknown';
  }
};

// Save media file
const saveMediaFile = async (file) => {
  await ensureDirectoryExists();

  const fileExtension = path.extname(file.originalname).toLowerCase();
  const fileName = `${uuidv4()}${fileExtension}`;
  const filePath = path.join(MEDIA_DIR, fileName);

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
        mediaType: getMediaType(file.mimetype)
      });
    });
    
    writeStream.on('error', (err) => {
      reject(new Error(`Failed to save media file: ${err.message}`));
    });
  });
};

// Process media file (validate and save)
const processMediaFile = async (file, userId, metadata = {}) => {
  try {
    const validation = validateMediaFile(file);
    
    const mediaData = await saveMediaFile(file);
    
    return {
      ...mediaData,
      userId,
      mediaUrl: `/uploads/media/${mediaData.fileName}`,
      metadata: {
        ...metadata,
        uploadedAt: new Date()
      }
    };
  } catch (error) {
    console.error('Media processing error:', error);
    throw error;
  }
};

// Delete media file
const deleteMediaFile = async (fileName) => {
  try {
    const mediaPath = path.join(MEDIA_DIR, fileName);
    
    if (await exists(mediaPath)) {
      await unlink(mediaPath);
    }
    
    return true;
  } catch (error) {
    console.error('Error deleting media file:', error);
    throw new Error('Failed to delete media file');
  }
};

module.exports = {
  validateMediaFile,
  processMediaFile,
  deleteMediaFile,
  MEDIA_DIR,
  getMediaType
};
