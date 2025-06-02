const jwt = require('jsonwebtoken');
const { Course, Lesson } = require('../models');
const { isEnrolled } = require('../services/enrollmentService');
const config = require('../config');

/**
 * Video Access Controller
 * 
 * Handles authentication and access control for private/unlisted videos
 */

/**
 * Generate an access token for a private/unlisted video
 */
exports.generateAccessToken = async (req, res) => {
  try {
    const { videoId, provider, userId, courseId } = req.body;
    
    if (!videoId || !provider || !userId) {
      return res.status(400).json({ 
        success: false, 
        message: 'Missing required parameters' 
      });
    }
    
    // Verify user has access to this course/video
    const hasAccess = await verifyUserAccess(videoId, provider, userId, courseId);
    
    if (!hasAccess) {
      return res.status(403).json({ 
        success: false, 
        message: 'You do not have access to this video' 
      });
    }
    
    // Generate JWT token with video access information
    // Token expires in 1 hour (3600 seconds)
    const expiresIn = 3600;
    const token = jwt.sign(
      { 
        videoId,
        provider,
        userId,
        courseId,
        type: 'video-access'
      },
      config.jwtSecret,
      { expiresIn }
    );
    
    return res.status(200).json({
      success: true,
      token,
      expiresIn
    });
  } catch (error) {
    console.error('Error generating video access token:', error);
    return res.status(500).json({ 
      success: false, 
      message: 'Failed to generate access token' 
    });
  }
};

/**
 * Verify if a user has access to a specific video
 */
exports.verifyAccess = async (req, res) => {
  try {
    const { videoId, provider, userId, courseId } = req.body;
    
    if (!videoId || !provider || !userId) {
      return res.status(400).json({ 
        success: false, 
        message: 'Missing required parameters' 
      });
    }
    
    const hasAccess = await verifyUserAccess(videoId, provider, userId, courseId);
    
    return res.status(200).json({
      success: true,
      hasAccess
    });
  } catch (error) {
    console.error('Error verifying video access:', error);
    return res.status(500).json({ 
      success: false, 
      message: 'Failed to verify access' 
    });
  }
};

/**
 * Proxy endpoint for secure YouTube embeds
 * This acts as a middleware between the client and YouTube
 */
exports.secureYouTubeEmbed = async (req, res) => {
  try {
    const { videoId } = req.params;
    const { token } = req.query;
    
    if (!videoId || !token) {
      return res.status(400).json({ 
        success: false, 
        message: 'Missing required parameters' 
      });
    }
    
    // Verify token
    let decoded;
    try {
      decoded = jwt.verify(token, config.jwtSecret);
    } catch (err) {
      return res.status(401).json({ 
        success: false, 
        message: 'Invalid or expired token' 
      });
    }
    
    // Check if token is for the requested video
    if (decoded.videoId !== videoId || decoded.provider !== 'youtube') {
      return res.status(403).json({ 
        success: false, 
        message: 'Token does not match requested video' 
      });
    }
    
    // At this point, access is verified
    // In a real implementation, we would use the YouTube Data API
    // to fetch the private/unlisted video and stream it to the client
    // For now, we'll redirect to a YouTube embed with our custom parameters
    
    // Create a secure embed URL
    const embedUrl = `https://www.youtube.com/embed/${videoId}?origin=${req.headers.origin}&enablejsapi=1`;
    
    // Return an HTML page with the embedded video
    res.send(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Secure Video Player</title>
          <style>
            body, html { margin: 0; padding: 0; height: 100%; overflow: hidden; }
            iframe { width: 100%; height: 100%; border: 0; }
          </style>
        </head>
        <body>
          <iframe 
            src="${embedUrl}" 
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
            allowfullscreen>
          </iframe>
        </body>
      </html>
    `);
  } catch (error) {
    console.error('Error serving secure YouTube embed:', error);
    return res.status(500).json({ 
      success: false, 
      message: 'Failed to serve secure video' 
    });
  }
};

/**
 * Helper function to verify if a user has access to a video
 */
async function verifyUserAccess(videoId, provider, userId, courseId) {
  try {
    // If no courseId provided, we need to find which course this video belongs to
    if (!courseId) {
      // Find lesson containing this video
      const lesson = await Lesson.findOne({
        'video.videoId': videoId,
        'video.provider': provider
      });
      
      if (!lesson) {
        return false;
      }
      
      courseId = lesson.courseId;
    }
    
    // Check if user is enrolled in the course
    const enrolled = await isEnrolled(userId, courseId);
    if (!enrolled) {
      return false;
    }
    
    // Check if the video has specific access restrictions
    const lesson = await Lesson.findOne({
      'video.videoId': videoId,
      'video.provider': provider,
      courseId
    });
    
    if (!lesson) {
      return false;
    }
    
    // If the video has access control restrictions
    if (lesson.video.accessControl && lesson.video.accessControl.restrictedTo && 
        lesson.video.accessControl.restrictedTo.length > 0) {
      
      // Get user's subscription tier
      const course = await Course.findById(courseId).populate('enrollments');
      const enrollment = course.enrollments.find(e => e.userId.toString() === userId);
      
      if (!enrollment || !enrollment.subscriptionTier) {
        return false;
      }
      
      // Check if user's subscription tier is in the allowed tiers
      return lesson.video.accessControl.restrictedTo.some(
        tier => tier.toString() === enrollment.subscriptionTier.toString()
      );
    }
    
    // If no specific restrictions, enrolled users have access
    return true;
  } catch (error) {
    console.error('Error verifying user access:', error);
    return false;
  }
}
