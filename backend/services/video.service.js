const fs = require('fs');
const path = require('path');
const { promisify } = require('util');
const ffmpeg = require('fluent-ffmpeg');
const { v4: uuidv4 } = require('uuid');

// Promisify fs functions
const mkdir = promisify(fs.mkdir);
const unlink = promisify(fs.unlink);
const exists = promisify(fs.exists);

// Video storage configuration
const VIDEOS_DIR = path.join(__dirname, '../uploads/videos');
const THUMBNAILS_DIR = path.join(__dirname, '../uploads/thumbnails');
const ALLOWED_MIME_TYPES = ['video/mp4', 'video/webm', 'video/quicktime', 'video/x-msvideo'];
const MAX_FILE_SIZE = 500 * 1024 * 1024; // 500MB

// Ensure upload directories exist
const ensureDirectoriesExist = async () => {
  try {
    if (!await exists(VIDEOS_DIR)) {
      await mkdir(VIDEOS_DIR, { recursive: true });
    }
    if (!await exists(THUMBNAILS_DIR)) {
      await mkdir(THUMBNAILS_DIR, { recursive: true });
    }
  } catch (error) {
    console.error('Error creating upload directories:', error);
    throw new Error('Failed to create upload directories');
  }
};

// Validate video file
const validateVideo = (file) => {
  if (!file) {
    throw new Error('No video file provided');
  }

  if (!ALLOWED_MIME_TYPES.includes(file.mimetype)) {
    throw new Error(`Invalid file type. Allowed types: ${ALLOWED_MIME_TYPES.join(', ')}`);
  }

  if (file.size > MAX_FILE_SIZE) {
    throw new Error(`File too large. Maximum size: ${MAX_FILE_SIZE / (1024 * 1024)}MB`);
  }

  return true;
};

// Save video file
const saveVideo = async (file) => {
  await ensureDirectoriesExist();

  const fileExtension = path.extname(file.originalname).toLowerCase();
  const fileName = `${uuidv4()}${fileExtension}`;
  const filePath = path.join(VIDEOS_DIR, fileName);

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
        size: file.size
      });
    });
    
    writeStream.on('error', (err) => {
      reject(new Error(`Failed to save video: ${err.message}`));
    });
  });
};

// Generate video thumbnail
const generateThumbnail = async (videoPath, videoId) => {
  const thumbnailFileName = `${videoId}.jpg`;
  const thumbnailPath = path.join(THUMBNAILS_DIR, thumbnailFileName);

  return new Promise((resolve, reject) => {
    ffmpeg(videoPath)
      .screenshots({
        count: 1,
        folder: THUMBNAILS_DIR,
        filename: thumbnailFileName,
        size: '320x240'
      })
      .on('end', () => {
        resolve({
          thumbnailFileName,
          thumbnailPath,
          thumbnailUrl: `/uploads/thumbnails/${thumbnailFileName}`
        });
      })
      .on('error', (err) => {
        console.error('Error generating thumbnail:', err);
        reject(new Error('Failed to generate thumbnail'));
      });
  });
};

// Get video duration
const getVideoDuration = (videoPath) => {
  return new Promise((resolve, reject) => {
    ffmpeg.ffprobe(videoPath, (err, metadata) => {
      if (err) {
        console.error('Error getting video metadata:', err);
        reject(new Error('Failed to get video duration'));
        return;
      }
      
      const durationInSeconds = metadata.format.duration;
      resolve(Math.round(durationInSeconds));
    });
  });
};

// Process video (save, generate thumbnail, get duration)
const processVideo = async (file) => {
  try {
    validateVideo(file);
    
    const videoData = await saveVideo(file);
    const videoId = path.basename(videoData.fileName, path.extname(videoData.fileName));
    
    const thumbnailData = await generateThumbnail(videoData.filePath, videoId);
    const duration = await getVideoDuration(videoData.filePath);
    
    return {
      ...videoData,
      ...thumbnailData,
      duration,
      videoUrl: `/uploads/videos/${videoData.fileName}`
    };
  } catch (error) {
    console.error('Video processing error:', error);
    throw error;
  }
};

// Delete video and its thumbnail
const deleteVideo = async (fileName) => {
  try {
    const videoPath = path.join(VIDEOS_DIR, fileName);
    const videoId = path.basename(fileName, path.extname(fileName));
    const thumbnailPath = path.join(THUMBNAILS_DIR, `${videoId}.jpg`);
    
    if (await exists(videoPath)) {
      await unlink(videoPath);
    }
    
    if (await exists(thumbnailPath)) {
      await unlink(thumbnailPath);
    }
    
    return true;
  } catch (error) {
    console.error('Error deleting video:', error);
    throw new Error('Failed to delete video files');
  }
};

module.exports = {
  validateVideo,
  processVideo,
  deleteVideo,
  VIDEOS_DIR,
  THUMBNAILS_DIR
};
