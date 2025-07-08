# Multi-Provider Video Hosting Integration

This document outlines the implementation details for CourseFunnels' multi-provider video hosting integration, which allows course creators to use various video hosting platforms based on their subscription tier.

## Supported Video Providers

| Provider | Subscription Tier | Features |
|----------|------------------|----------|
| YouTube | All Tiers | Basic embedding, playlist support, custom player |
| Vimeo | Professional+ | Advanced privacy controls, analytics, review notes |
| Wistia | Enterprise | Detailed engagement analytics, A/B testing, lead generation |
| Self-hosted | All Tiers | CDN integration, adaptive streaming, secure delivery |

## Backend Implementation

### Video Schema

The lesson model has been enhanced with a comprehensive video schema to support multiple providers:

```javascript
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
    controls: Boolean,
    showRelated: Boolean,
    
    // Vimeo specific
    color: String,
    portrait: Boolean,
    title: Boolean,
    byline: Boolean,
    speed: Boolean,
    
    // Wistia specific
    email: Boolean,
    volumeControl: Boolean,
    fullscreenButton: Boolean,
    playerColor: String,
    
    // Self-hosted specific
    quality: String,
    autoplay: Boolean,
    loop: Boolean,
    muted: Boolean,
    preload: String
  },
  analytics: {
    views: Number,
    uniqueViews: Number,
    averageWatchTime: Number,
    completionRate: Number,
    engagementData: Object
  },
  accessControl: {
    restrictedTo: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'SubscriptionTier'
    }],
    password: String,
    expiresAt: Date
  }
}
```

## Provider-Specific Implementations

### YouTube Integration

- **API Integration**: Uses YouTube Data API v3 for video metadata and YouTube Player API for embedding
- **Features**:
  - Custom player with CourseFunnels branding
  - Playlist support for course modules
  - Private/unlisted video support with secure access
  - Analytics integration for view tracking

### Vimeo Integration (Professional Plan)

- **API Integration**: Uses Vimeo API for Pro/Business accounts
- **Features**:
  - Advanced privacy controls and domain restrictions
  - Analytics integration for detailed viewing data
  - Review notes and collaboration features
  - Custom player with CourseFunnels branding

### Wistia Integration (Enterprise Plan)

- **API Integration**: Uses Wistia API for advanced video hosting
- **Features**:
  - Detailed engagement analytics (heatmaps, viewer trends)
  - A/B testing for video content
  - Lead generation forms within videos
  - Advanced customization options

### Self-hosted Video

- **Implementation**:
  - CDN integration for global performance
  - Adaptive bitrate streaming
  - HLS/DASH support for cross-platform compatibility
  - Video compression and optimization pipeline
  - Secure video delivery with token authentication

## Video Provider Management System

The system includes a comprehensive management interface that allows:

1. **Provider Selection**: Based on subscription tier
2. **Automatic Fallback**: If a provider is unavailable
3. **Video Migration**: Tools to move videos between providers
4. **Unified Analytics**: Dashboard showing metrics across all providers
5. **Storage Quota Management**: By subscription plan

## Frontend Components

### Video Player Component

The unified video player component adapts to different providers while maintaining a consistent user experience:

```jsx
import React from 'react';
import YouTubePlayer from './providers/YouTubePlayer';
import VimeoPlayer from './providers/VimeoPlayer';
import WistiaPlayer from './providers/WistiaPlayer';
import SelfHostedPlayer from './providers/SelfHostedPlayer';

const VideoPlayer = ({ videoData, onProgress, onComplete }) => {
  const renderPlayer = () => {
    switch(videoData.provider) {
      case 'youtube':
        return <YouTubePlayer 
          videoId={videoData.videoId} 
          settings={videoData.providerSettings}
          onProgress={onProgress}
          onComplete={onComplete}
        />;
      case 'vimeo':
        return <VimeoPlayer 
          videoId={videoData.videoId} 
          settings={videoData.providerSettings}
          onProgress={onProgress}
          onComplete={onComplete}
        />;
      case 'wistia':
        return <WistiaPlayer 
          videoId={videoData.videoId} 
          settings={videoData.providerSettings}
          onProgress={onProgress}
          onComplete={onComplete}
        />;
      case 'self-hosted':
        return <SelfHostedPlayer 
          videoUrl={videoData.videoUrl} 
          settings={videoData.providerSettings}
          onProgress={onProgress}
          onComplete={onComplete}
        />;
      default:
        return <div>Unsupported video provider</div>;
    }
  };

  return (
    <div className="cf-video-player">
      {renderPlayer()}
    </div>
  );
};

export default VideoPlayer;
```

### Video Upload Component

The upload component handles provider-specific upload flows:

```jsx
import React, { useState } from 'react';
import { useSubscription } from '../../hooks/useSubscription';

const VideoUpload = ({ onVideoUploaded }) => {
  const [provider, setProvider] = useState('youtube');
  const { currentTier } = useSubscription();
  
  // Available providers based on subscription tier
  const availableProviders = getAvailableProviders(currentTier);
  
  return (
    <div className="video-upload-container">
      <div className="provider-selector">
        {availableProviders.map(p => (
          <button 
            key={p.id}
            className={provider === p.id ? 'active' : ''}
            onClick={() => setProvider(p.id)}
          >
            {p.name}
          </button>
        ))}
      </div>
      
      {provider === 'youtube' && <YouTubeUploader onComplete={onVideoUploaded} />}
      {provider === 'vimeo' && <VimeoUploader onComplete={onVideoUploaded} />}
      {provider === 'wistia' && <WistiaUploader onComplete={onVideoUploaded} />}
      {provider === 'self-hosted' && <SelfHostedUploader onComplete={onVideoUploaded} />}
    </div>
  );
};
```

## Analytics Dashboard

The video analytics dashboard provides unified insights across all video providers:

- **Engagement Metrics**: View time, drop-off points, completion rates
- **Student Progress**: Tracking which students have watched which videos
- **Heatmaps**: Visual representation of viewing patterns
- **Export Tools**: Data export for further analysis

## API Endpoints

### Video Management Endpoints

```
GET /api/videos - List all videos
GET /api/videos/:id - Get video details
POST /api/videos - Create new video
PUT /api/videos/:id - Update video
DELETE /api/videos/:id - Delete video

GET /api/videos/:id/analytics - Get video analytics
POST /api/videos/migrate - Migrate video between providers
```

## Implementation Considerations

1. **Rate Limiting**: Be aware of API rate limits for each provider
2. **Webhook Integration**: Set up webhooks for real-time updates
3. **Fallback Mechanisms**: Implement fallbacks if a provider is unavailable
4. **Caching Strategy**: Cache video metadata to reduce API calls
5. **Error Handling**: Robust error handling for provider-specific issues

## Future Enhancements

- **Additional Providers**: Integration with more video platforms
- **AI-Powered Features**: Automatic transcription, content analysis
- **Interactive Video**: Adding quizzes and interactive elements
- **Live Streaming**: Support for live video sessions
