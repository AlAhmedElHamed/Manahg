import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../data/models/models.dart';
import '../../themes/app_theme.dart';
import '../../../core/utils/app_logger.dart';

/// Enhanced interactive content widget for comprehensive learning experience
class InteractiveContentWidget extends ConsumerStatefulWidget {
  final LessonModel lesson;
  final Function(double progress)? onProgressUpdate;
  final Function(String bookmarkId)? onBookmarkAdded;
  final Function(String noteId)? onNoteAdded;

  const InteractiveContentWidget({
    super.key,
    required this.lesson,
    this.onProgressUpdate,
    this.onBookmarkAdded,
    this.onNoteAdded,
  });

  @override
  ConsumerState<InteractiveContentWidget> createState() => _InteractiveContentWidgetState();
}

class _InteractiveContentWidgetState extends ConsumerState<InteractiveContentWidget>
    with TickerProviderStateMixin {
  late TabController _tabController;
  final ScrollController _scrollController = ScrollController();
  final TextEditingController _noteController = TextEditingController();
  
  // Video player state
  bool _isPlaying = false;
  bool _showControls = true;
  double _currentPosition = 0.0;
  double _duration = 0.0;
  double _playbackSpeed = 1.0;
  String _quality = 'Auto';
  bool _isFullscreen = false;
  
  // Content state
  double _readingProgress = 0.0;
  List<String> _bookmarks = [];
  List<Map<String, dynamic>> _notes = [];
  bool _isBookmarked = false;
  
  // Interactive elements
  bool _showNoteDialog = false;
  bool _showBookmarkDialog = false;
  
  @override
  void initState() {
    super.initState();
    _tabController = TabController(length: 3, vsync: this);
    _initializeContent();
    _setupScrollListener();
  }

  @override
  void dispose() {
    _tabController.dispose();
    _scrollController.dispose();
    _noteController.dispose();
    super.dispose();
  }

  void _initializeContent() {
    switch (widget.lesson.type) {
      case LessonType.video:
        _duration = widget.lesson.duration * 60.0; // Convert to seconds
        break;
      case LessonType.text:
        _loadTextContent();
        break;
      default:
        break;
    }
  }

  void _setupScrollListener() {
    _scrollController.addListener(() {
      if (widget.lesson.type == LessonType.text) {
        final maxScroll = _scrollController.position.maxScrollExtent;
        final currentScroll = _scrollController.position.pixels;
        final progress = maxScroll > 0 ? (currentScroll / maxScroll).clamp(0.0, 1.0) : 0.0;
        
        if (progress != _readingProgress) {
          setState(() {
            _readingProgress = progress;
          });
          widget.onProgressUpdate?.call(progress);
        }
      }
    });
  }

  void _loadTextContent() {
    // Simulate loading text content
    // In real implementation, this would load from API or local storage
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: Column(
        children: [
          // Content area
          Expanded(
            child: _buildContentArea(),
          ),
          
          // Interactive toolbar
          _buildInteractiveToolbar(),
        ],
      ),
      floatingActionButton: _buildFloatingActions(),
    );
  }

  Widget _buildContentArea() {
    switch (widget.lesson.type) {
      case LessonType.video:
        return _buildVideoContent();
      case LessonType.text:
        return _buildTextContent();
      case LessonType.quiz:
        return _buildQuizContent();
      case LessonType.assignment:
        return _buildAssignmentContent();
      default:
        return _buildDefaultContent();
    }
  }

  Widget _buildVideoContent() {
    return Stack(
      children: [
        // Video player area
        Container(
          width: double.infinity,
          height: _isFullscreen ? MediaQuery.of(context).size.height : 250,
          color: Colors.black,
          child: Stack(
            children: [
              // Video thumbnail/player
              Center(
                child: widget.lesson.thumbnailUrl.isNotEmpty
                    ? Image.network(
                        widget.lesson.thumbnailUrl,
                        fit: BoxFit.cover,
                        width: double.infinity,
                        height: double.infinity,
                      )
                    : Container(
                        color: Colors.grey[800],
                        child: const Icon(
                          Icons.play_circle_filled,
                          size: 80,
                          color: Colors.white,
                        ),
                      ),
              ),
              
              // Video controls overlay
              if (_showControls) _buildVideoControls(),
              
              // Progress indicator
              Positioned(
                bottom: 0,
                left: 0,
                right: 0,
                child: LinearProgressIndicator(
                  value: _duration > 0 ? _currentPosition / _duration : 0,
                  backgroundColor: Colors.white24,
                  valueColor: const AlwaysStoppedAnimation<Color>(AppTheme.primaryColor),
                ),
              ),
            ],
          ),
        ),
        
        // Video info overlay
        if (!_isFullscreen)
          Positioned(
            bottom: 20,
            left: 16,
            right: 16,
            child: _buildVideoInfo(),
          ),
      ],
    );
  }

  Widget _buildVideoControls() {
    return Container(
      color: Colors.black54,
      child: Column(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          // Main play/pause button
          GestureDetector(
            onTap: _togglePlayPause,
            child: Container(
              padding: const EdgeInsets.all(20),
              decoration: const BoxDecoration(
                color: Colors.black54,
                shape: BoxShape.circle,
              ),
              child: Icon(
                _isPlaying ? Icons.pause : Icons.play_arrow,
                size: 50,
                color: Colors.white,
              ),
            ),
          ),
          
          const SizedBox(height: 20),
          
          // Control buttons row
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceEvenly,
            children: [
              IconButton(
                onPressed: () => _seek(_currentPosition - 10),
                icon: const Icon(Icons.replay_10, color: Colors.white),
              ),
              IconButton(
                onPressed: _togglePlayPause,
                icon: Icon(
                  _isPlaying ? Icons.pause : Icons.play_arrow,
                  color: Colors.white,
                ),
              ),
              IconButton(
                onPressed: () => _seek(_currentPosition + 10),
                icon: const Icon(Icons.forward_10, color: Colors.white),
              ),
              IconButton(
                onPressed: _showVideoSettings,
                icon: const Icon(Icons.settings, color: Colors.white),
              ),
              IconButton(
                onPressed: _toggleFullscreen,
                icon: Icon(
                  _isFullscreen ? Icons.fullscreen_exit : Icons.fullscreen,
                  color: Colors.white,
                ),
              ),
            ],
          ),
          
          // Progress slider
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: 20),
            child: Row(
              children: [
                Text(
                  _formatDuration(_currentPosition),
                  style: const TextStyle(color: Colors.white, fontSize: 12),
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
                  style: const TextStyle(color: Colors.white, fontSize: 12),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildVideoInfo() {
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: Colors.black87,
        borderRadius: BorderRadius.circular(12),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        mainAxisSize: MainAxisSize.min,
        children: [
          Text(
            widget.lesson.title,
            style: const TextStyle(
              color: Colors.white,
              fontSize: 16,
              fontWeight: FontWeight.bold,
            ),
          ),
          if (widget.lesson.description.isNotEmpty) ..[
            const SizedBox(height: 8),
            Text(
              widget.lesson.description,
              style: const TextStyle(
                color: Colors.white70,
                fontSize: 14,
              ),
              maxLines: 2,
              overflow: TextOverflow.ellipsis,
            ),
          ],
        ],
      ),
    );
  }

  Widget _buildTextContent() {
    return Column(
      children: [
        // Reading progress indicator
        LinearProgressIndicator(
          value: _readingProgress,
          backgroundColor: Colors.grey[300],
          valueColor: const AlwaysStoppedAnimation<Color>(AppTheme.primaryColor),
        ),
        
        // Content tabs
        TabBar(
          controller: _tabController,
          tabs: const [
            Tab(text: 'Content'),
            Tab(text: 'Notes'),
            Tab(text: 'Resources'),
          ],
        ),
        
        // Tab content
        Expanded(
          child: TabBarView(
            controller: _tabController,
            children: [
              _buildTextContentTab(),
              _buildNotesTab(),
              _buildResourcesTab(),
            ],
          ),
        ),
      ],
    );
  }

  Widget _buildTextContentTab() {
    return SingleChildScrollView(
      controller: _scrollController,
      padding: const EdgeInsets.all(16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          // Lesson title
          Text(
            widget.lesson.title,
            style: Theme.of(context).textTheme.headlineSmall?.copyWith(
              fontWeight: FontWeight.bold,
            ),
          ),
          
          const SizedBox(height: 16),
          
          // Lesson content
          Text(
            widget.lesson.description.isNotEmpty
                ? widget.lesson.description
                : _generateSampleContent(),
            style: Theme.of(context).textTheme.bodyLarge?.copyWith(
              height: 1.6,
            ),
          ),
          
          const SizedBox(height: 24),
          
          // Interactive elements
          _buildInteractiveElements(),
          
          const SizedBox(height: 100), // Extra space for scroll
        ],
      ),
    );
  }

  Widget _buildNotesTab() {
    return Column(
      children: [
        // Notes list
        Expanded(
          child: _notes.isEmpty
              ? const Center(
                  child: Column(
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: [
                      Icon(
                        Icons.note_add,
                        size: 64,
                        color: Colors.grey,
                      ),
                      SizedBox(height: 16),
                      Text(
                        'No notes yet',
                        style: TextStyle(
                          fontSize: 18,
                          color: Colors.grey,
                        ),
                      ),
                      SizedBox(height: 8),
                      Text(
                        'Tap the + button to add your first note',
                        style: TextStyle(
                          color: Colors.grey,
                        ),
                      ),
                    ],
                  ),
                )
              : ListView.builder(
                  padding: const EdgeInsets.all(16),
                  itemCount: _notes.length,
                  itemBuilder: (context, index) {
                    final note = _notes[index];
                    return _buildNoteCard(note, index);
                  },
                ),
        ),
        
        // Add note button
        Container(
          padding: const EdgeInsets.all(16),
          child: SizedBox(
            width: double.infinity,
            child: ElevatedButton.icon(
              onPressed: _showAddNoteDialog,
              icon: const Icon(Icons.add),
              label: const Text('Add Note'),
              style: ElevatedButton.styleFrom(
                backgroundColor: AppTheme.primaryColor,
                foregroundColor: Colors.white,
                padding: const EdgeInsets.symmetric(vertical: 12),
              ),
            ),
          ),
        ),
      ],
    );
  }

  Widget _buildResourcesTab() {
    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        _buildResourceCard(
          'Download PDF',
          'Lesson materials in PDF format',
          Icons.picture_as_pdf,
          Colors.red,
          () => _downloadResource('pdf'),
        ),
        const SizedBox(height: 12),
        _buildResourceCard(
          'Audio Version',
          'Listen to the lesson content',
          Icons.audiotrack,
          Colors.orange,
          () => _downloadResource('audio'),
        ),
        const SizedBox(height: 12),
        _buildResourceCard(
          'Supplementary Links',
          'Additional reading materials',
          Icons.link,
          Colors.blue,
          () => _showSupplementaryLinks(),
        ),
        const SizedBox(height: 12),
        _buildResourceCard(
          'Practice Exercises',
          'Interactive practice questions',
          Icons.quiz,
          Colors.green,
          () => _openPracticeExercises(),
        ),
      ],
    );
  }

  Widget _buildQuizContent() {
    return Center(
      child: Column(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          const Icon(
            Icons.quiz,
            size: 80,
            color: AppTheme.primaryColor,
          ),
          const SizedBox(height: 24),
          Text(
            'Interactive Quiz',
            style: Theme.of(context).textTheme.headlineSmall?.copyWith(
              fontWeight: FontWeight.bold,
            ),
          ),
          const SizedBox(height: 16),
          Text(
            'Test your knowledge with this interactive quiz',
            style: Theme.of(context).textTheme.bodyLarge,
            textAlign: TextAlign.center,
          ),
          const SizedBox(height: 32),
          ElevatedButton(
            onPressed: _startQuiz,
            style: ElevatedButton.styleFrom(
              backgroundColor: AppTheme.primaryColor,
              foregroundColor: Colors.white,
              padding: const EdgeInsets.symmetric(
                horizontal: 32,
                vertical: 16,
              ),
            ),
            child: const Text('Start Quiz'),
          ),
        ],
      ),
    );
  }

  Widget _buildAssignmentContent() {
    return Center(
      child: Column(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          const Icon(
            Icons.assignment,
            size: 80,
            color: AppTheme.primaryColor,
          ),
          const SizedBox(height: 24),
          Text(
            'Assignment',
            style: Theme.of(context).textTheme.headlineSmall?.copyWith(
              fontWeight: FontWeight.bold,
            ),
          ),
          const SizedBox(height: 16),
          Text(
            'Complete this assignment to demonstrate your understanding',
            style: Theme.of(context).textTheme.bodyLarge,
            textAlign: TextAlign.center,
          ),
          const SizedBox(height: 32),
          ElevatedButton(
            onPressed: _openAssignment,
            style: ElevatedButton.styleFrom(
              backgroundColor: AppTheme.primaryColor,
              foregroundColor: Colors.white,
              padding: const EdgeInsets.symmetric(
                horizontal: 32,
                vertical: 16,
              ),
            ),
            child: const Text('Open Assignment'),
          ),
        ],
      ),
    );
  }

  Widget _buildDefaultContent() {
    return const Center(
      child: Column(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          Icon(
            Icons.content_copy,
            size: 80,
            color: Colors.grey,
          ),
          SizedBox(height: 24),
          Text(
            'Content not available',
            style: TextStyle(
              fontSize: 18,
              color: Colors.grey,
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildInteractiveToolbar() {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
      decoration: BoxDecoration(
        color: Theme.of(context).cardColor,
        boxShadow: [
          BoxShadow(
            color: Colors.black.withOpacity(0.1),
            blurRadius: 4,
            offset: const Offset(0, -2),
          ),
        ],
      ),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceEvenly,
        children: [
          _buildToolbarButton(
            Icons.bookmark_border,
            'Bookmark',
            _isBookmarked,
            _toggleBookmark,
          ),
          _buildToolbarButton(
            Icons.note_add,
            'Note',
            false,
            _showAddNoteDialog,
          ),
          _buildToolbarButton(
            Icons.share,
            'Share',
            false,
            _shareContent,
          ),
          _buildToolbarButton(
            Icons.download,
            'Download',
            false,
            _downloadContent,
          ),
        ],
      ),
    );
  }

  Widget _buildToolbarButton(
    IconData icon,
    String label,
    bool isActive,
    VoidCallback onTap,
  ) {
    return GestureDetector(
      onTap: onTap,
      child: Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          Icon(
            icon,
            color: isActive ? AppTheme.primaryColor : Colors.grey[600],
          ),
          const SizedBox(height: 4),
          Text(
            label,
            style: TextStyle(
              fontSize: 12,
              color: isActive ? AppTheme.primaryColor : Colors.grey[600],
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildFloatingActions() {
    return Column(
      mainAxisSize: MainAxisSize.min,
      children: [
        if (widget.lesson.type == LessonType.text)
          FloatingActionButton(
            heroTag: 'scroll_to_top',
            mini: true,
            onPressed: _scrollToTop,
            backgroundColor: AppTheme.primaryColor,
            child: const Icon(Icons.keyboard_arrow_up, color: Colors.white),
          ),
        const SizedBox(height: 8),
        FloatingActionButton(
          heroTag: 'quick_note',
          onPressed: _showQuickNoteDialog,
          backgroundColor: AppTheme.primaryColor,
          child: const Icon(Icons.edit, color: Colors.white),
        ),
      ],
    );
  }

  Widget _buildInteractiveElements() {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        // Key concepts
        _buildKeyConceptsSection(),
        const SizedBox(height: 24),
        
        // Interactive quiz preview
        _buildQuizPreviewSection(),
        const SizedBox(height: 24),
        
        // Related resources
        _buildRelatedResourcesSection(),
      ],
    );
  }

  Widget _buildKeyConceptsSection() {
    final concepts = [
      'Interactive Learning',
      'Progress Tracking',
      'Content Consumption',
      'Note Taking',
    ];

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(
          'Key Concepts',
          style: Theme.of(context).textTheme.titleMedium?.copyWith(
            fontWeight: FontWeight.bold,
          ),
        ),
        const SizedBox(height: 12),
        Wrap(
          spacing: 8,
          runSpacing: 8,
          children: concepts.map((concept) {
            return Chip(
              label: Text(concept),
              backgroundColor: AppTheme.primaryColor.withOpacity(0.1),
              labelStyle: const TextStyle(
                color: AppTheme.primaryColor,
                fontWeight: FontWeight.w500,
              ),
            );
          }).toList(),
        ),
      ],
    );
  }

  Widget _buildQuizPreviewSection() {
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: Colors.blue.withOpacity(0.1),
        borderRadius: BorderRadius.circular(12),
        border: Border.all(color: Colors.blue.withOpacity(0.3)),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              const Icon(Icons.quiz, color: Colors.blue),
              const SizedBox(width: 8),
              Text(
                'Quick Check',
                style: Theme.of(context).textTheme.titleSmall?.copyWith(
                  fontWeight: FontWeight.bold,
                  color: Colors.blue,
                ),
              ),
            ],
          ),
          const SizedBox(height: 8),
          const Text(
            'Test your understanding with a quick quiz',
            style: TextStyle(color: Colors.blue),
          ),
          const SizedBox(height: 12),
          SizedBox(
            width: double.infinity,
            child: ElevatedButton(
              onPressed: _startQuickQuiz,
              style: ElevatedButton.styleFrom(
                backgroundColor: Colors.blue,
                foregroundColor: Colors.white,
              ),
              child: const Text('Start Quick Quiz'),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildRelatedResourcesSection() {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(
          'Related Resources',
          style: Theme.of(context).textTheme.titleMedium?.copyWith(
            fontWeight: FontWeight.bold,
          ),
        ),
        const SizedBox(height: 12),
        _buildResourceLink('Additional Reading', Icons.article),
        _buildResourceLink('Video Tutorial', Icons.play_circle),
        _buildResourceLink('Practice Exercises', Icons.fitness_center),
      ],
    );
  }

  Widget _buildResourceLink(String title, IconData icon) {
    return ListTile(
      leading: Icon(icon, color: AppTheme.primaryColor),
      title: Text(title),
      trailing: const Icon(Icons.arrow_forward_ios, size: 16),
      onTap: () => _openResource(title),
      contentPadding: EdgeInsets.zero,
    );
  }

  Widget _buildNoteCard(Map<String, dynamic> note, int index) {
    return Card(
      margin: const EdgeInsets.only(bottom: 12),
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                Expanded(
                  child: Text(
                    note['content'] ?? '',
                    style: Theme.of(context).textTheme.bodyMedium,
                  ),
                ),
                PopupMenuButton(
                  itemBuilder: (context) => [
                    const PopupMenuItem(
                      value: 'edit',
                      child: Row(
                        children: [
                          Icon(Icons.edit, size: 16),
                          SizedBox(width: 8),
                          Text('Edit'),
                        ],
                      ),
                    ),
                    const PopupMenuItem(
                      value: 'delete',
                      child: Row(
                        children: [
                          Icon(Icons.delete, size: 16, color: Colors.red),
                          SizedBox(width: 8),
                          Text('Delete', style: TextStyle(color: Colors.red)),
                        ],
                      ),
                    ),
                  ],
                  onSelected: (value) {
                    if (value == 'edit') {
                      _editNote(index);
                    } else if (value == 'delete') {
                      _deleteNote(index);
                    }
                  },
                ),
              ],
            ),
            const SizedBox(height: 8),
            Text(
              note['timestamp'] ?? '',
              style: Theme.of(context).textTheme.bodySmall?.copyWith(
                color: Colors.grey[600],
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildResourceCard(
    String title,
    String description,
    IconData icon,
    Color color,
    VoidCallback onTap,
  ) {
    return Card(
      child: ListTile(
        leading: Container(
          padding: const EdgeInsets.all(8),
          decoration: BoxDecoration(
            color: color.withOpacity(0.1),
            borderRadius: BorderRadius.circular(8),
          ),
          child: Icon(icon, color: color),
        ),
        title: Text(title),
        subtitle: Text(description),
        trailing: const Icon(Icons.download),
        onTap: onTap,
      ),
    );
  }

  // Video player methods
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
          }
        });
        
        if (_isPlaying) {
          _startVideoProgress();
        }
        
        // Update progress
        final progress = _duration > 0 ? _currentPosition / _duration : 0;
        widget.onProgressUpdate?.call(progress);
      }
    });
  }

  void _onSeek(double value) {
    setState(() {
      _currentPosition = value;
    });
  }

  void _seek(double position) {
    setState(() {
      _currentPosition = position.clamp(0, _duration);
    });
  }

  void _toggleFullscreen() {
    setState(() {
      _isFullscreen = !_isFullscreen;
    });
  }

  void _showVideoSettings() {
    showModalBottomSheet(
      context: context,
      builder: (context) => Container(
        padding: const EdgeInsets.all(16),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            ListTile(
              leading: const Icon(Icons.speed),
              title: const Text('Playback Speed'),
              subtitle: Text('${_playbackSpeed}x'),
              onTap: _showSpeedOptions,
            ),
            ListTile(
              leading: const Icon(Icons.high_quality),
              title: const Text('Quality'),
              subtitle: Text(_quality),
              onTap: _showQualityOptions,
            ),
            ListTile(
              leading: const Icon(Icons.subtitles),
              title: const Text('Subtitles'),
              subtitle: const Text('Off'),
              onTap: _showSubtitleOptions,
            ),
          ],
        ),
      ),
    );
  }

  void _showSpeedOptions() {
    Navigator.pop(context);
    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('Playback Speed'),
        content: Column(
          mainAxisSize: MainAxisSize.min,
          children: [0.5, 0.75, 1.0, 1.25, 1.5, 2.0].map((speed) {
            return RadioListTile<double>(
              title: Text('${speed}x'),
              value: speed,
              groupValue: _playbackSpeed,
              onChanged: (value) {
                setState(() {
                  _playbackSpeed = value!;
                });
                Navigator.pop(context);
              },
            );
          }).toList(),
        ),
      ),
    );
  }

  void _showQualityOptions() {
    Navigator.pop(context);
    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('Video Quality'),
        content: Column(
          mainAxisSize: MainAxisSize.min,
          children: ['Auto', '1080p', '720p', '480p', '360p'].map((quality) {
            return RadioListTile<String>(
              title: Text(quality),
              value: quality,
              groupValue: _quality,
              onChanged: (value) {
                setState(() {
                  _quality = value!;
                });
                Navigator.pop(context);
              },
            );
          }).toList(),
        ),
      ),
    );
  }

  void _showSubtitleOptions() {
    Navigator.pop(context);
    // Implement subtitle options
  }

  // Content interaction methods
  void _toggleBookmark() {
    setState(() {
      _isBookmarked = !_isBookmarked;
    });
    
    if (_isBookmarked) {
      final bookmarkId = 'bookmark_${DateTime.now().millisecondsSinceEpoch}';
      _bookmarks.add(bookmarkId);
      widget.onBookmarkAdded?.call(bookmarkId);
    }
  }

  void _showAddNoteDialog() {
    _noteController.clear();
    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('Add Note'),
        content: TextField(
          controller: _noteController,
          decoration: const InputDecoration(
            hintText: 'Enter your note...',
            border: OutlineInputBorder(),
          ),
          maxLines: 3,
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context),
            child: const Text('Cancel'),
          ),
          ElevatedButton(
            onPressed: _addNote,
            child: const Text('Add'),
          ),
        ],
      ),
    );
  }

  void _showQuickNoteDialog() {
    _showAddNoteDialog();
  }

  void _addNote() {
    if (_noteController.text.trim().isNotEmpty) {
      final note = {
        'id': 'note_${DateTime.now().millisecondsSinceEpoch}',
        'content': _noteController.text.trim(),
        'timestamp': DateTime.now().toString(),
        'lessonId': widget.lesson.id,
      };
      
      setState(() {
        _notes.add(note);
      });
      
      widget.onNoteAdded?.call(note['id']!);
      Navigator.pop(context);
    }
  }

  void _editNote(int index) {
    _noteController.text = _notes[index]['content'] ?? '';
    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('Edit Note'),
        content: TextField(
          controller: _noteController,
          decoration: const InputDecoration(
            hintText: 'Enter your note...',
            border: OutlineInputBorder(),
          ),
          maxLines: 3,
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context),
            child: const Text('Cancel'),
          ),
          ElevatedButton(
            onPressed: () {
              if (_noteController.text.trim().isNotEmpty) {
                setState(() {
                  _notes[index]['content'] = _noteController.text.trim();
                  _notes[index]['timestamp'] = DateTime.now().toString();
                });
                Navigator.pop(context);
              }
            },
            child: const Text('Save'),
          ),
        ],
      ),
    );
  }

  void _deleteNote(int index) {
    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('Delete Note'),
        content: const Text('Are you sure you want to delete this note?'),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context),
            child: const Text('Cancel'),
          ),
          ElevatedButton(
            onPressed: () {
              setState(() {
                _notes.removeAt(index);
              });
              Navigator.pop(context);
            },
            style: ElevatedButton.styleFrom(
              backgroundColor: Colors.red,
              foregroundColor: Colors.white,
            ),
            child: const Text('Delete'),
          ),
        ],
      ),
    );
  }

  void _shareContent() {
    // Implement content sharing
    AppLogger.info('Sharing content: ${widget.lesson.title}');
  }

  void _downloadContent() {
    // Implement content download
    AppLogger.info('Downloading content: ${widget.lesson.title}');
  }

  void _scrollToTop() {
    _scrollController.animateTo(
      0,
      duration: const Duration(milliseconds: 500),
      curve: Curves.easeInOut,
    );
  }

  void _startQuiz() {
    // Navigate to quiz page
    AppLogger.info('Starting quiz for lesson: ${widget.lesson.id}');
  }

  void _startQuickQuiz() {
    // Start quick quiz
    AppLogger.info('Starting quick quiz for lesson: ${widget.lesson.id}');
  }

  void _openAssignment() {
    // Navigate to assignment page
    AppLogger.info('Opening assignment for lesson: ${widget.lesson.id}');
  }

  void _downloadResource(String type) {
    // Download specific resource
    AppLogger.info('Downloading $type resource for lesson: ${widget.lesson.id}');
  }

  void _showSupplementaryLinks() {
    // Show supplementary links
    AppLogger.info('Showing supplementary links for lesson: ${widget.lesson.id}');
  }

  void _openPracticeExercises() {
    // Open practice exercises
    AppLogger.info('Opening practice exercises for lesson: ${widget.lesson.id}');
  }

  void _openResource(String title) {
    // Open specific resource
    AppLogger.info('Opening resource: $title for lesson: ${widget.lesson.id}');
  }

  String _formatDuration(double seconds) {
    final duration = Duration(seconds: seconds.round());
    final minutes = duration.inMinutes;
    final remainingSeconds = duration.inSeconds % 60;
    return '${minutes.toString().padLeft(2, '0')}:${remainingSeconds.toString().padLeft(2, '0')}';
  }

  String _generateSampleContent() {
    return '''
Welcome to this interactive learning experience! This lesson covers the fundamentals of mobile app development and user experience design.

## Introduction

In today's digital world, mobile applications have become an integral part of our daily lives. From social media to productivity tools, mobile apps provide convenient access to information and services.

## Key Learning Objectives

By the end of this lesson, you will be able to:

1. Understand the principles of mobile app development
2. Identify key components of user experience design
3. Apply best practices for interactive content creation
4. Implement effective learning strategies

## Core Concepts

### User Interface Design

User interface design focuses on creating intuitive and visually appealing interfaces that enhance user interaction. Key principles include:

- **Simplicity**: Keep interfaces clean and uncluttered
- **Consistency**: Maintain consistent design patterns throughout the app
- **Accessibility**: Ensure the app is usable by people with different abilities
- **Feedback**: Provide clear feedback for user actions

### Interactive Elements

Interactive elements are crucial for engaging users and providing a dynamic learning experience. These include:

- Video players with custom controls
- Interactive quizzes and assessments
- Note-taking and bookmarking features
- Progress tracking and analytics

## Practical Applications

The concepts covered in this lesson can be applied to various real-world scenarios:

1. **Educational Apps**: Creating engaging learning experiences
2. **Business Applications**: Improving user productivity and efficiency
3. **Entertainment Platforms**: Enhancing user engagement and retention
4. **Social Networks**: Facilitating meaningful connections and interactions

## Summary

This lesson has provided an overview of interactive content creation and mobile app development principles. Remember to practice these concepts and apply them to your own projects.

## Next Steps

Continue to the next lesson to explore advanced topics in mobile development and user experience design.
''';
  }
}