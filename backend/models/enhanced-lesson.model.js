const mongoose = require('mongoose');
const Schema = mongoose.Schema;

/**
 * Enhanced Lesson Schema with Multi-Provider Video Support
 * This schema extends the original lesson model with comprehensive video hosting options
 * supporting YouTube, Vimeo, Wistia, and self-hosted videos with provider-specific settings.
 */
const EnhancedLessonSchema = new Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    trim: true
  },
  content: {
    type: String
  },
  module: {
    type: Schema.Types.ObjectId,
    ref: 'Module',
    required: true
  },
  course: {
    type: Schema.Types.ObjectId,
    ref: 'Course',
    required: true
  },
  order: {
    type: Number,
    default: 0
  },
  duration: {
    type: Number,
    default: 0
  },
  // Legacy field for backward compatibility
  videoUrl: {
    type: String
  },
  // Enhanced video object with multi-provider support
  video: {
    provider: {
      type: String,
      enum: ['youtube', 'vimeo', 'wistia', 'self-hosted', 'other'],
      default: 'youtube'
    },
    videoId: String,  // Platform-specific ID
    videoUrl: String, // Full URL to video
    embedCode: String,
    thumbnailUrl: String,
    duration: Number,
    providerSettings: {
      // YouTube specific
      playlist: String,
      startTime: Number,
      endTime: Number,
      controls: {
        type: Boolean,
        default: true
      },
      showRelated: {
        type: Boolean,
        default: false
      },
      
      // Vimeo specific
      color: String,
      portrait: {
        type: Boolean,
        default: true
      },
      title: {
        type: Boolean,
        default: true
      },
      byline: {
        type: Boolean,
        default: true
      },
      speed: {
        type: Boolean,
        default: true
      },
      
      // Wistia specific
      email: {
        type: Boolean,
        default: false
      },
      volumeControl: {
        type: Boolean,
        default: true
      },
      fullscreenButton: {
        type: Boolean,
        default: true
      },
      playerColor: String,
      
      // Self-hosted specific
      quality: {
        type: String,
        enum: ['auto', '240p', '360p', '480p', '720p', '1080p', '4k'],
        default: 'auto'
      },
      autoplay: {
        type: Boolean,
        default: false
      },
      loop: {
        type: Boolean,
        default: false
      },
      muted: {
        type: Boolean,
        default: false
      },
      preload: {
        type: String,
        enum: ['auto', 'metadata', 'none'],
        default: 'metadata'
      }
    },
    analytics: {
      views: {
        type: Number,
        default: 0
      },
      uniqueViews: {
        type: Number,
        default: 0
      },
      averageWatchTime: {
        type: Number,
        default: 0
      },
      completionRate: {
        type: Number,
        default: 0
      },
      engagementData: {
        type: Map,
        of: mongoose.Schema.Types.Mixed
      },
      lastUpdated: {
        type: Date,
        default: Date.now
      }
    },
    accessControl: {
      restrictedTo: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'SubscriptionTier'
      }],
      password: String,
      expiresAt: Date
    }
  },
  attachments: [{
    name: String,
    url: String,
    type: String
  }],
  isPublished: {
    type: Boolean,
    default: false
  },
  createdBy: {
    type: Schema.Types.ObjectId,
    ref: 'User'
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Update the updatedAt field before saving
EnhancedLessonSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Helper method to set video from URL
EnhancedLessonSchema.methods.setVideoFromUrl = function(url) {
  // Reset video object
  this.video = {
    videoUrl: url,
    analytics: {
      views: 0,
      uniqueViews: 0,
      averageWatchTime: 0,
      completionRate: 0
    }
  };
  
  // Detect provider and set appropriate values
  if (url.includes('youtube.com') || url.includes('youtu.be')) {
    this.video.provider = 'youtube';
    // Extract YouTube video ID
    let videoId = '';
    if (url.includes('youtube.com/watch?v=')) {
      videoId = url.split('v=')[1];
      const ampersandPosition = videoId.indexOf('&');
      if (ampersandPosition !== -1) {
        videoId = videoId.substring(0, ampersandPosition);
      }
    } else if (url.includes('youtu.be/')) {
      videoId = url.split('youtu.be/')[1];
      const questionMarkPosition = videoId.indexOf('?');
      if (questionMarkPosition !== -1) {
        videoId = videoId.substring(0, questionMarkPosition);
      }
    }
    this.video.videoId = videoId;
    this.video.thumbnailUrl = `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;
    
  } else if (url.includes('vimeo.com')) {
    this.video.provider = 'vimeo';
    // Extract Vimeo video ID
    const vimeoRegex = /vimeo\.com\/(?:channels\/(?:\w+\/)?|groups\/(?:[^\/]*)\/videos\/|)(\d+)(?:|\/\?)/;
    const match = url.match(vimeoRegex);
    if (match && match[1]) {
      this.video.videoId = match[1];
    }
    
  } else if (url.includes('wistia.com')) {
    this.video.provider = 'wistia';
    // Extract Wistia video ID
    const wistiaRegex = /wistia\.com\/medias\/([a-zA-Z0-9]+)/;
    const match = url.match(wistiaRegex);
    if (match && match[1]) {
      this.video.videoId = match[1];
    }
    
  } else {
    this.video.provider = 'self-hosted';
  }
  
  // For backward compatibility
  this.videoUrl = url;
  
  return this;
};

// Helper method to get embed code
EnhancedLessonSchema.methods.getEmbedCode = function() {
  const { provider, videoId, videoUrl, providerSettings } = this.video;
  
  switch (provider) {
    case 'youtube':
      let youtubeParams = '?rel=0&modestbranding=1';
      if (providerSettings) {
        if (providerSettings.startTime) youtubeParams += `&start=${providerSettings.startTime}`;
        if (providerSettings.endTime) youtubeParams += `&end=${providerSettings.endTime}`;
        if (providerSettings.controls === false) youtubeParams += '&controls=0';
        if (providerSettings.showRelated) youtubeParams += '&rel=1';
      }
      return `<iframe width="100%" height="100%" src="https://www.youtube.com/embed/${videoId}${youtubeParams}" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>`;
      
    case 'vimeo':
      let vimeoParams = '?dnt=1';
      if (providerSettings) {
        if (providerSettings.color) vimeoParams += `&color=${providerSettings.color.replace('#', '')}`;
        if (providerSettings.portrait === false) vimeoParams += '&portrait=0';
        if (providerSettings.title === false) vimeoParams += '&title=0';
        if (providerSettings.byline === false) vimeoParams += '&byline=0';
        if (providerSettings.speed === false) vimeoParams += '&speed=0';
      }
      return `<iframe src="https://player.vimeo.com/video/${videoId}${vimeoParams}" width="100%" height="100%" frameborder="0" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen></iframe>`;
      
    case 'wistia':
      let wistiaParams = '';
      if (providerSettings) {
        if (providerSettings.email) wistiaParams += '&email=true';
        if (providerSettings.volumeControl === false) wistiaParams += '&volumeControl=false';
        if (providerSettings.fullscreenButton === false) wistiaParams += '&fullscreenButton=false';
        if (providerSettings.playerColor) wistiaParams += `&playerColor=${providerSettings.playerColor.replace('#', '')}`;
      }
      return `<iframe src="https://fast.wistia.net/embed/iframe/${videoId}${wistiaParams}" width="100%" height="100%" frameborder="0" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen></iframe>`;
      
    case 'self-hosted':
      let attributes = 'controls';
      if (providerSettings) {
        if (providerSettings.autoplay) attributes += ' autoplay';
        if (providerSettings.loop) attributes += ' loop';
        if (providerSettings.muted) attributes += ' muted';
        if (providerSettings.preload) attributes += ` preload="${providerSettings.preload}"`;
      }
      return `<video width="100%" height="100%" ${attributes}>
        <source src="${videoUrl}" type="video/mp4">
        Your browser does not support the video tag.
      </video>`;
      
    default:
      return `<a href="${videoUrl}" target="_blank">View Video</a>`;
  }
};

// Helper method to track video view
EnhancedLessonSchema.methods.trackView = async function(userId, watchTime, completed = false) {
  if (!this.video.analytics) {
    this.video.analytics = {
      views: 0,
      uniqueViews: 0,
      averageWatchTime: 0,
      completionRate: 0,
      engagementData: {}
    };
  }
  
  // Increment views
  this.video.analytics.views += 1;
  
  // Track unique views (simplified - in production, would use a separate collection)
  const uniqueViewKey = `user_${userId}`;
  if (!this.video.analytics.engagementData) {
    this.video.analytics.engagementData = {};
  }
  
  if (!this.video.analytics.engagementData[uniqueViewKey]) {
    this.video.analytics.engagementData[uniqueViewKey] = {
      views: 0,
      totalWatchTime: 0,
      lastViewed: new Date(),
      completed: false
    };
    this.video.analytics.uniqueViews += 1;
  }
  
  // Update user engagement data
  this.video.analytics.engagementData[uniqueViewKey].views += 1;
  this.video.analytics.engagementData[uniqueViewKey].totalWatchTime += watchTime;
  this.video.analytics.engagementData[uniqueViewKey].lastViewed = new Date();
  
  if (completed && !this.video.analytics.engagementData[uniqueViewKey].completed) {
    this.video.analytics.engagementData[uniqueViewKey].completed = true;
  }
  
  // Update average watch time
  const totalWatchTime = Object.values(this.video.analytics.engagementData)
    .reduce((sum, data) => sum + data.totalWatchTime, 0);
  this.video.analytics.averageWatchTime = totalWatchTime / this.video.analytics.uniqueViews;
  
  // Update completion rate
  const completedCount = Object.values(this.video.analytics.engagementData)
    .filter(data => data.completed).length;
  this.video.analytics.completionRate = (completedCount / this.video.analytics.uniqueViews) * 100;
  
  // Update last updated timestamp
  this.video.analytics.lastUpdated = new Date();
  
  return this.save();
};

module.exports = mongoose.model('EnhancedLesson', EnhancedLessonSchema);
