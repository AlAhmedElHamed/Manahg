import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../data/models/models.dart';
import '../../../core/theme/app_theme.dart';
import '../../../core/utils/app_logger.dart';

class LessonContentWidget extends ConsumerStatefulWidget {
  final LessonModel lesson;
  final bool isFullscreen;
  final VoidCallback? onFullscreenToggle;
  final Function(String lessonId, double progress)? onProgressUpdate;

  const LessonContentWidget({
    super.key,
    required this.lesson,
    this.isFullscreen = false,
    this.onFullscreenToggle,
    this.onProgressUpdate,
  });

  @override
  ConsumerState<LessonContentWidget> createState() => _LessonContentWidgetState();
}

class _LessonContentWidgetState extends ConsumerState<LessonContentWidget> {
  final AppLogger _logger = AppLogger();
  bool _isPlaying = false;
  double _currentPosition = 0.0;
  double _duration = 100.0; // Mock duration in seconds
  bool _showControls = true;

  @override
  void initState() {
    super.initState();
    _initializeContent();
  }

  void _initializeContent() {
    // Initialize content based on lesson type
    switch (widget.lesson.type) {
      case LessonType.video:
        _initializeVideoPlayer();
        break;
      case LessonType.text:
        // Text content is ready immediately
        break;
      case LessonType.quiz:
        _initializeQuiz();
        break;
      case LessonType.assignment:
        _initializeAssignment();
        break;
      case LessonType.live:
        _initializeLiveSession();
        break;
    }
  }

  void _initializeVideoPlayer() {
    // TODO: Initialize actual video player (e.g., video_player package)
    // For now, we'll simulate video player functionality
    _duration = widget.lesson.duration * 60.0; // Convert minutes to seconds
  }

  void _initializeQuiz() {
    // TODO: Load quiz data
  }

  void _initializeAssignment() {
    // TODO: Load assignment data
  }

  void _initializeLiveSession() {
    // TODO: Initialize live session connection
  }

  @override
  Widget build(BuildContext context) {
    return Container(
      width: double.infinity,
      height: widget.isFullscreen 
          ? MediaQuery.of(context).size.height
          : 250,
      color: Colors.black,
      child: _buildContentByType(),
    );
  }

  Widget _buildContentByType() {
    switch (widget.lesson.type) {
      case LessonType.video:
        return _buildVideoPlayer();
      case LessonType.text:
        return _buildTextContent();
      case LessonType.quiz:
        return _buildQuizContent();
      case LessonType.assignment:
        return _buildAssignmentContent();
      case LessonType.live:
        return _buildLiveContent();
    }
  }

  Widget _buildVideoPlayer() {
    return Stack(
      children: [
        // Video placeholder (replace with actual video player)
        Container(
          width: double.infinity,
          height: double.infinity,
          decoration: BoxDecoration(
            gradient: LinearGradient(
              begin: Alignment.topCenter,
              end: Alignment.bottomCenter,
              colors: [
                Colors.grey[800]!,
                Colors.grey[900]!,
              ],
            ),
          ),
          child: widget.lesson.thumbnailUrl.isNotEmpty
              ? Image.network(
                  widget.lesson.thumbnailUrl,
                  fit: BoxFit.cover,
                  errorBuilder: (context, error, stackTrace) {
                    return _buildVideoPlaceholder();
                  },
                )
              : _buildVideoPlaceholder(),
        ),
        
        // Video controls overlay
        if (_showControls) _buildVideoControls(),
        
        // Loading indicator
        if (!_isPlaying && _currentPosition == 0)
          const Center(
            child: CircularProgressIndicator(
              color: Colors.white,
            ),
          ),
      ],
    );
  }

  Widget _buildVideoPlaceholder() {
    return const Center(
      child: Column(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          Icon(
            Icons.play_circle_outline,
            size: 80,
            color: Colors.white70,
          ),
          SizedBox(height: 16),
          Text(
            'Video Player',
            style: TextStyle(
              color: Colors.white70,
              fontSize: 18,
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildVideoControls() {
    return Positioned.fill(
      child: GestureDetector(
        onTap: _toggleControls,
        child: Container(
          decoration: BoxDecoration(
            gradient: LinearGradient(
              begin: Alignment.topCenter,
              end: Alignment.bottomCenter,
              colors: [
                Colors.black.withOpacity(0.3),
                Colors.transparent,
                Colors.black.withOpacity(0.7),
              ],
            ),
          ),
          child: Column(
            children: [
              // Top controls
              Padding(
                padding: const EdgeInsets.all(16),
                child: Row(
                  children: [
                    if (!widget.isFullscreen)
                      Text(
                        widget.lesson.title,
                        style: const TextStyle(
                          color: Colors.white,
                          fontSize: 16,
                          fontWeight: FontWeight.w500,
                        ),
                      ),
                    const Spacer(),
                    IconButton(
                      icon: Icon(
                        widget.isFullscreen 
                            ? Icons.fullscreen_exit 
                            : Icons.fullscreen,
                        color: Colors.white,
                      ),
                      onPressed: widget.onFullscreenToggle,
                    ),
                  ],
                ),
              ),
              
              // Center play button
              Expanded(
                child: Center(
                  child: GestureDetector(
                    onTap: _togglePlayPause,
                    child: Container(
                      padding: const EdgeInsets.all(16),
                      decoration: BoxDecoration(
                        color: Colors.black.withOpacity(0.5),
                        shape: BoxShape.circle,
                      ),
                      child: Icon(
                        _isPlaying ? Icons.pause : Icons.play_arrow,
                        size: 48,
                        color: Colors.white,
                      ),
                    ),
                  ),
                ),
              ),
              
              // Bottom controls
              Padding(
                padding: const EdgeInsets.all(16),
                child: Column(
                  children: [
                    // Progress bar
                    Row(
                      children: [
                        Text(
                          _formatDuration(_currentPosition),
                          style: const TextStyle(
                            color: Colors.white,
                            fontSize: 12,
                          ),
                        ),
                        Expanded(
                          child: Slider(
                            value: _currentPosition,
                            max: _duration,
                            onChanged: _onSeek,
                            activeColor: AppTheme.primaryColor,
                            inactiveColor: Colors.white30,
                          ),
                        ),
                        Text(
                          _formatDuration(_duration),
                          style: const TextStyle(
                            color: Colors.white,
                            fontSize: 12,
                          ),
                        ),
                      ],
                    ),
                    
                    // Control buttons
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceEvenly,
                      children: [
                        IconButton(
                          icon: const Icon(
                            Icons.replay_10,
                            color: Colors.white,
                          ),
                          onPressed: () => _seek(_currentPosition - 10),
                        ),
                        IconButton(
                          icon: Icon(
                            _isPlaying ? Icons.pause : Icons.play_arrow,
                            color: Colors.white,
                            size: 32,
                          ),
                          onPressed: _togglePlayPause,
                        ),
                        IconButton(
                          icon: const Icon(
                            Icons.forward_10,
                            color: Colors.white,
                          ),
                          onPressed: () => _seek(_currentPosition + 10),
                        ),
                        IconButton(
                          icon: const Icon(
                            Icons.settings,
                            color: Colors.white,
                          ),
                          onPressed: _showVideoSettings,
                        ),
                      ],
                    ),
                  ],
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildTextContent() {
    return Container(
      color: Colors.white,
      padding: const EdgeInsets.all(16),
      child: SingleChildScrollView(
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                const Icon(
                  Icons.article,
                  color: AppTheme.primaryColor,
                ),
                const SizedBox(width: 8),
                Text(
                  widget.lesson.title,
                  style: const TextStyle(
                    fontSize: 18,
                    fontWeight: FontWeight.bold,
                    color: AppTheme.primaryColor,
                  ),
                ),
              ],
            ),
            const SizedBox(height: 16),
            Text(
              widget.lesson.content.isNotEmpty 
                  ? widget.lesson.content 
                  : 'Text content will be displayed here.',
              style: const TextStyle(
                fontSize: 16,
                height: 1.6,
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildQuizContent() {
    return Container(
      color: Colors.white,
      padding: const EdgeInsets.all(16),
      child: Column(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          const Icon(
            Icons.quiz,
            size: 64,
            color: AppTheme.primaryColor,
          ),
          const SizedBox(height: 16),
          Text(
            widget.lesson.title,
            style: const TextStyle(
              fontSize: 20,
              fontWeight: FontWeight.bold,
            ),
            textAlign: TextAlign.center,
          ),
          const SizedBox(height: 8),
          const Text(
            'Interactive quiz content',
            style: TextStyle(
              color: Colors.grey,
              fontSize: 16,
            ),
            textAlign: TextAlign.center,
          ),
          const SizedBox(height: 24),
          ElevatedButton(
            onPressed: _startQuiz,
            style: ElevatedButton.styleFrom(
              backgroundColor: AppTheme.primaryColor,
              foregroundColor: Colors.white,
              padding: const EdgeInsets.symmetric(
                horizontal: 32,
                vertical: 12,
              ),
            ),
            child: const Text('Start Quiz'),
          ),
        ],
      ),
    );
  }

  Widget _buildAssignmentContent() {
    return Container(
      color: Colors.white,
      padding: const EdgeInsets.all(16),
      child: Column(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          const Icon(
            Icons.assignment,
            size: 64,
            color: AppTheme.primaryColor,
          ),
          const SizedBox(height: 16),
          Text(
            widget.lesson.title,
            style: const TextStyle(
              fontSize: 20,
              fontWeight: FontWeight.bold,
            ),
            textAlign: TextAlign.center,
          ),
          const SizedBox(height: 8),
          const Text(
            'Assignment submission portal',
            style: TextStyle(
              color: Colors.grey,
              fontSize: 16,
            ),
            textAlign: TextAlign.center,
          ),
          const SizedBox(height: 24),
          ElevatedButton(
            onPressed: _openAssignment,
            style: ElevatedButton.styleFrom(
              backgroundColor: AppTheme.primaryColor,
              foregroundColor: Colors.white,
              padding: const EdgeInsets.symmetric(
                horizontal: 32,
                vertical: 12,
              ),
            ),
            child: const Text('Open Assignment'),
          ),
        ],
      ),
    );
  }

  Widget _buildLiveContent() {
    return Container(
      color: Colors.black,
      child: Column(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          const Icon(
            Icons.live_tv,
            size: 64,
            color: Colors.red,
          ),
          const SizedBox(height: 16),
          Text(
            widget.lesson.title,
            style: const TextStyle(
              fontSize: 20,
              fontWeight: FontWeight.bold,
              color: Colors.white,
            ),
            textAlign: TextAlign.center,
          ),
          const SizedBox(height: 8),
          const Text(
            'Live session',
            style: TextStyle(
              color: Colors.white70,
              fontSize: 16,
            ),
            textAlign: TextAlign.center,
          ),
          const SizedBox(height: 24),
          ElevatedButton(
            onPressed: _joinLiveSession,
            style: ElevatedButton.styleFrom(
              backgroundColor: Colors.red,
              foregroundColor: Colors.white,
              padding: const EdgeInsets.symmetric(
                horizontal: 32,
                vertical: 12,
              ),
            ),
            child: const Text('Join Live Session'),
          ),
        ],
      ),
    );
  }

  void _togglePlayPause() {
    setState(() {
      _isPlaying = !_isPlaying;
    });
    
    if (_isPlaying) {
      _startVideoProgress();
    }
  }

  void _startVideoProgress() {
    // Simulate video progress
    Future.delayed(const Duration(seconds: 1), () {
      if (_isPlaying && mounted) {
        setState(() {
          _currentPosition += 1;
          if (_currentPosition >= _duration) {
            _currentPosition = _duration;
            _isPlaying = false;
            _onVideoCompleted();
          }
        });
        
        // Update progress
        final progress = _currentPosition / _duration;
        widget.onProgressUpdate?.call(widget.lesson.id, progress);
        
        if (_isPlaying) {
          _startVideoProgress();
        }
      }
    });
  }

  void _onVideoCompleted() {
    widget.onProgressUpdate?.call(widget.lesson.id, 1.0);
  }

  void _onSeek(double position) {
    setState(() {
      _currentPosition = position;
    });
    
    final progress = _currentPosition / _duration;
    widget.onProgressUpdate?.call(widget.lesson.id, progress);
  }

  void _seek(double position) {
    final newPosition = position.clamp(0.0, _duration);
    _onSeek(newPosition);
  }

  void _toggleControls() {
    setState(() {
      _showControls = !_showControls;
    });
    
    // Auto-hide controls after 3 seconds
    if (_showControls) {
      Future.delayed(const Duration(seconds: 3), () {
        if (mounted && _isPlaying) {
          setState(() {
            _showControls = false;
          });
        }
      });
    }
  }

  void _showVideoSettings() {
    showModalBottomSheet(
      context: context,
      builder: (context) => Container(
        padding: const EdgeInsets.all(16),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            const Text(
              'Video Settings',
              style: TextStyle(
                fontSize: 18,
                fontWeight: FontWeight.bold,
              ),
            ),
            const SizedBox(height: 16),
            ListTile(
              leading: const Icon(Icons.speed),
              title: const Text('Playback Speed'),
              subtitle: const Text('1.0x'),
              onTap: () {
                Navigator.pop(context);
                _showSpeedOptions();
              },
            ),
            ListTile(
              leading: const Icon(Icons.high_quality),
              title: const Text('Video Quality'),
              subtitle: const Text('Auto'),
              onTap: () {
                Navigator.pop(context);
                _showQualityOptions();
              },
            ),
            ListTile(
              leading: const Icon(Icons.subtitles),
              title: const Text('Subtitles'),
              subtitle: const Text('Off'),
              onTap: () {
                Navigator.pop(context);
                _showSubtitleOptions();
              },
            ),
          ],
        ),
      ),
    );
  }

  void _showSpeedOptions() {
    // TODO: Implement speed selection
  }

  void _showQualityOptions() {
    // TODO: Implement quality selection
  }

  void _showSubtitleOptions() {
    // TODO: Implement subtitle selection
  }

  void _startQuiz() {
    // TODO: Navigate to quiz page
    _logger.info('Starting quiz: ${widget.lesson.id}');
  }

  void _openAssignment() {
    // TODO: Navigate to assignment page
    _logger.info('Opening assignment: ${widget.lesson.id}');
  }

  void _joinLiveSession() {
    // TODO: Join live session
    _logger.info('Joining live session: ${widget.lesson.id}');
  }

  String _formatDuration(double seconds) {
    final duration = Duration(seconds: seconds.round());
    final hours = duration.inHours;
    final minutes = duration.inMinutes.remainder(60);
    final secs = duration.inSeconds.remainder(60);
    
    if (hours > 0) {
      return '${hours.toString().padLeft(2, '0')}:${minutes.toString().padLeft(2, '0')}:${secs.toString().padLeft(2, '0')}';
    } else {
      return '${minutes.toString().padLeft(2, '0')}:${secs.toString().padLeft(2, '0')}';
    }
  }
}