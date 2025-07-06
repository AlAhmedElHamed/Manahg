import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../data/models/models.dart';
import '../providers/course_provider.dart';
import '../providers/auth_provider.dart';
import '../../core/theme/app_theme.dart';
import '../../core/utils/app_logger.dart';
import '../widgets/course/lesson_content_widget.dart';
import '../widgets/course/lesson_navigation_widget.dart';
import '../widgets/course/lesson_notes_widget.dart';

class LessonPlayerPage extends ConsumerStatefulWidget {
  final String courseId;
  final String lessonId;

  const LessonPlayerPage({
    super.key,
    required this.courseId,
    required this.lessonId,
  });

  @override
  ConsumerState<LessonPlayerPage> createState() => _LessonPlayerPageState();
}

class _LessonPlayerPageState extends ConsumerState<LessonPlayerPage>
    with TickerProviderStateMixin {
  final AppLogger _logger = AppLogger();
  late TabController _tabController;
  bool _isFullscreen = false;
  bool _showControls = true;
  
  @override
  void initState() {
    super.initState();
    _tabController = TabController(length: 3, vsync: this);
    _loadLessonData();
  }

  @override
  void dispose() {
    _tabController.dispose();
    super.dispose();
  }

  Future<void> _loadLessonData() async {
    try {
      final courseNotifier = ref.read(courseProvider.notifier);
      await courseNotifier.loadCourseContent(widget.courseId);
    } catch (e) {
      _logger.error('Error loading lesson data: $e');
    }
  }

  @override
  Widget build(BuildContext context) {
    final courseState = ref.watch(courseProvider);
    final currentUser = ref.watch(currentUserProvider);
    
    final course = courseState.courseContent[widget.courseId];
    final lesson = _findLesson(course, widget.lessonId);
    
    if (course == null || lesson == null) {
      return Scaffold(
        appBar: AppBar(
          title: const Text('Lesson'),
          backgroundColor: AppTheme.primaryColor,
          foregroundColor: Colors.white,
        ),
        body: const Center(
          child: CircularProgressIndicator(),
        ),
      );
    }

    return Scaffold(
      backgroundColor: _isFullscreen ? Colors.black : null,
      appBar: _isFullscreen ? null : _buildAppBar(course, lesson),
      body: _isFullscreen
          ? _buildFullscreenContent(lesson)
          : _buildNormalContent(course, lesson),
    );
  }

  PreferredSizeWidget _buildAppBar(CourseModel course, LessonModel lesson) {
    return AppBar(
      title: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            lesson.title,
            style: const TextStyle(fontSize: 16),
            overflow: TextOverflow.ellipsis,
          ),
          Text(
            course.title,
            style: const TextStyle(
              fontSize: 12,
              fontWeight: FontWeight.normal,
              color: Colors.white70,
            ),
            overflow: TextOverflow.ellipsis,
          ),
        ],
      ),
      backgroundColor: AppTheme.primaryColor,
      foregroundColor: Colors.white,
      actions: [
        IconButton(
          icon: const Icon(Icons.bookmark_border),
          onPressed: () => _toggleBookmark(lesson),
        ),
        IconButton(
          icon: const Icon(Icons.share),
          onPressed: () => _shareLesson(lesson),
        ),
        PopupMenuButton<String>(
          onSelected: _handleMenuAction,
          itemBuilder: (context) => [
            const PopupMenuItem(
              value: 'report',
              child: Row(
                children: [
                  Icon(Icons.flag),
                  SizedBox(width: 8),
                  Text('Report Issue'),
                ],
              ),
            ),
            const PopupMenuItem(
              value: 'download',
              child: Row(
                children: [
                  Icon(Icons.download),
                  SizedBox(width: 8),
                  Text('Download for Offline'),
                ],
              ),
            ),
          ],
        ),
      ],
    );
  }

  Widget _buildFullscreenContent(LessonModel lesson) {
    return Stack(
      children: [
        LessonContentWidget(
          lesson: lesson,
          isFullscreen: true,
          onFullscreenToggle: _toggleFullscreen,
          onProgressUpdate: _updateLessonProgress,
        ),
        if (_showControls)
          Positioned(
            top: 40,
            left: 16,
            child: IconButton(
              icon: const Icon(
                Icons.arrow_back,
                color: Colors.white,
                size: 28,
              ),
              onPressed: _toggleFullscreen,
            ),
          ),
      ],
    );
  }

  Widget _buildNormalContent(CourseModel course, LessonModel lesson) {
    return Column(
      children: [
        // Lesson Content (Video/Text)
        LessonContentWidget(
          lesson: lesson,
          isFullscreen: false,
          onFullscreenToggle: _toggleFullscreen,
          onProgressUpdate: _updateLessonProgress,
        ),
        
        // Lesson Navigation
        LessonNavigationWidget(
          course: course,
          currentLesson: lesson,
          onLessonChanged: _navigateToLesson,
        ),
        
        // Tab Content
        Expanded(
          child: Column(
            children: [
              TabBar(
                controller: _tabController,
                labelColor: AppTheme.primaryColor,
                unselectedLabelColor: Colors.grey,
                indicatorColor: AppTheme.primaryColor,
                tabs: const [
                  Tab(text: 'Overview'),
                  Tab(text: 'Notes'),
                  Tab(text: 'Resources'),
                ],
              ),
              Expanded(
                child: TabBarView(
                  controller: _tabController,
                  children: [
                    _buildOverviewTab(lesson),
                    LessonNotesWidget(
                      courseId: widget.courseId,
                      lessonId: widget.lessonId,
                    ),
                    _buildResourcesTab(lesson),
                  ],
                ),
              ),
            ],
          ),
        ),
      ],
    );
  }

  Widget _buildOverviewTab(LessonModel lesson) {
    return SingleChildScrollView(
      padding: const EdgeInsets.all(16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          // Lesson Info
          Row(
            children: [
              Icon(
                _getLessonTypeIcon(lesson.type),
                color: AppTheme.primaryColor,
              ),
              const SizedBox(width: 8),
              Text(
                lesson.type.name.toUpperCase(),
                style: const TextStyle(
                  fontWeight: FontWeight.bold,
                  color: AppTheme.primaryColor,
                ),
              ),
              const Spacer(),
              if (lesson.duration > 0)
                Text(
                  '${lesson.duration} min',
                  style: const TextStyle(color: Colors.grey),
                ),
            ],
          ),
          const SizedBox(height: 16),
          
          // Lesson Description
          if (lesson.description.isNotEmpty) ..[
            const Text(
              'Description',
              style: TextStyle(
                fontSize: 18,
                fontWeight: FontWeight.bold,
              ),
            ),
            const SizedBox(height: 8),
            Text(
              lesson.description,
              style: const TextStyle(height: 1.5),
            ),
            const SizedBox(height: 24),
          ],
          
          // Lesson Content (for text lessons)
          if (lesson.type == LessonType.text && lesson.content.isNotEmpty) ..[
            const Text(
              'Content',
              style: TextStyle(
                fontSize: 18,
                fontWeight: FontWeight.bold,
              ),
            ),
            const SizedBox(height: 8),
            Container(
              width: double.infinity,
              padding: const EdgeInsets.all(16),
              decoration: BoxDecoration(
                color: Colors.grey[50],
                borderRadius: BorderRadius.circular(8),
                border: Border.all(color: Colors.grey[300]!),
              ),
              child: Text(
                lesson.content,
                style: const TextStyle(height: 1.6),
              ),
            ),
            const SizedBox(height: 24),
          ],
          
          // Progress Section
          _buildProgressSection(lesson),
        ],
      ),
    );
  }

  Widget _buildProgressSection(LessonModel lesson) {
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: AppTheme.primaryColor.withOpacity(0.1),
        borderRadius: BorderRadius.circular(8),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const Text(
            'Progress',
            style: TextStyle(
              fontSize: 16,
              fontWeight: FontWeight.bold,
            ),
          ),
          const SizedBox(height: 12),
          Row(
            children: [
              Expanded(
                child: LinearProgressIndicator(
                  value: lesson.isCompleted ? 1.0 : 0.0,
                  backgroundColor: Colors.grey[300],
                  valueColor: const AlwaysStoppedAnimation<Color>(
                    AppTheme.primaryColor,
                  ),
                ),
              ),
              const SizedBox(width: 12),
              Text(
                lesson.isCompleted ? 'Completed' : 'In Progress',
                style: TextStyle(
                  color: lesson.isCompleted ? Colors.green : Colors.orange,
                  fontWeight: FontWeight.w500,
                ),
              ),
            ],
          ),
          if (!lesson.isCompleted) ..[
            const SizedBox(height: 12),
            SizedBox(
              width: double.infinity,
              child: ElevatedButton(
                onPressed: () => _markAsCompleted(lesson),
                style: ElevatedButton.styleFrom(
                  backgroundColor: AppTheme.primaryColor,
                  foregroundColor: Colors.white,
                ),
                child: const Text('Mark as Completed'),
              ),
            ),
          ],
        ],
      ),
    );
  }

  Widget _buildResourcesTab(LessonModel lesson) {
    return SingleChildScrollView(
      padding: const EdgeInsets.all(16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          if (lesson.attachments.isEmpty)
            const Center(
              child: Column(
                mainAxisAlignment: MainAxisAlignment.center,
                children: [
                  Icon(
                    Icons.folder_open,
                    size: 64,
                    color: Colors.grey,
                  ),
                  SizedBox(height: 16),
                  Text(
                    'No resources available for this lesson',
                    style: TextStyle(color: Colors.grey),
                  ),
                ],
              ),
            )
          else
            ...lesson.attachments.map((attachment) => _buildAttachmentItem(attachment)),
        ],
      ),
    );
  }

  Widget _buildAttachmentItem(String attachment) {
    final fileName = attachment.split('/').last;
    final fileExtension = fileName.split('.').last.toLowerCase();
    
    return Card(
      margin: const EdgeInsets.only(bottom: 8),
      child: ListTile(
        leading: Icon(
          _getFileIcon(fileExtension),
          color: AppTheme.primaryColor,
        ),
        title: Text(fileName),
        subtitle: Text('${fileExtension.toUpperCase()} file'),
        trailing: IconButton(
          icon: const Icon(Icons.download),
          onPressed: () => _downloadAttachment(attachment),
        ),
        onTap: () => _openAttachment(attachment),
      ),
    );
  }

  LessonModel? _findLesson(CourseModel? course, String lessonId) {
    if (course == null) return null;
    
    for (final section in course.sections) {
      for (final lesson in section.lessons) {
        if (lesson.id == lessonId) {
          return lesson;
        }
      }
    }
    return null;
  }

  IconData _getLessonTypeIcon(LessonType type) {
    switch (type) {
      case LessonType.video:
        return Icons.play_circle;
      case LessonType.text:
        return Icons.article;
      case LessonType.quiz:
        return Icons.quiz;
      case LessonType.assignment:
        return Icons.assignment;
      case LessonType.live:
        return Icons.live_tv;
    }
  }

  IconData _getFileIcon(String extension) {
    switch (extension) {
      case 'pdf':
        return Icons.picture_as_pdf;
      case 'doc':
      case 'docx':
        return Icons.description;
      case 'ppt':
      case 'pptx':
        return Icons.slideshow;
      case 'xls':
      case 'xlsx':
        return Icons.table_chart;
      case 'zip':
      case 'rar':
        return Icons.archive;
      case 'jpg':
      case 'jpeg':
      case 'png':
      case 'gif':
        return Icons.image;
      default:
        return Icons.insert_drive_file;
    }
  }

  void _toggleFullscreen() {
    setState(() {
      _isFullscreen = !_isFullscreen;
    });
    
    if (_isFullscreen) {
      SystemChrome.setEnabledSystemUIMode(SystemUiMode.immersive);
      SystemChrome.setPreferredOrientations([
        DeviceOrientation.landscapeLeft,
        DeviceOrientation.landscapeRight,
      ]);
    } else {
      SystemChrome.setEnabledSystemUIMode(SystemUiMode.edgeToEdge);
      SystemChrome.setPreferredOrientations([
        DeviceOrientation.portraitUp,
      ]);
    }
  }

  Future<void> _updateLessonProgress(String lessonId, double progress) async {
    try {
      final courseNotifier = ref.read(courseProvider.notifier);
      await courseNotifier.updateLessonProgress(widget.courseId, lessonId, progress);
    } catch (e) {
      _logger.error('Error updating lesson progress: $e');
    }
  }

  Future<void> _markAsCompleted(LessonModel lesson) async {
    try {
      await _updateLessonProgress(lesson.id, 1.0);
      _showSuccessMessage('Lesson marked as completed!');
    } catch (e) {
      _logger.error('Error marking lesson as completed: $e');
      _showErrorMessage('Failed to mark lesson as completed.');
    }
  }

  void _navigateToLesson(String lessonId) {
    Navigator.of(context).pushReplacementNamed(
      '/course/${widget.courseId}/lesson/$lessonId',
    );
  }

  Future<void> _toggleBookmark(LessonModel lesson) async {
    try {
      final courseNotifier = ref.read(courseProvider.notifier);
      await courseNotifier.toggleBookmark(widget.courseId, lesson.id);
      _showSuccessMessage('Bookmark updated!');
    } catch (e) {
      _logger.error('Error toggling bookmark: $e');
      _showErrorMessage('Failed to update bookmark.');
    }
  }

  void _shareLesson(LessonModel lesson) {
    // TODO: Implement lesson sharing
    _showSuccessMessage('Sharing feature coming soon!');
  }

  void _handleMenuAction(String action) {
    switch (action) {
      case 'report':
        _showReportDialog();
        break;
      case 'download':
        _downloadForOffline();
        break;
    }
  }

  void _showReportDialog() {
    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('Report Issue'),
        content: const Text('Report feature coming soon!'),
        actions: [
          TextButton(
            onPressed: () => Navigator.of(context).pop(),
            child: const Text('OK'),
          ),
        ],
      ),
    );
  }

  void _downloadForOffline() {
    _showSuccessMessage('Offline download feature coming soon!');
  }

  void _downloadAttachment(String attachment) {
    _showSuccessMessage('Download started!');
  }

  void _openAttachment(String attachment) {
    _showSuccessMessage('Opening attachment...');
  }

  void _showSuccessMessage(String message) {
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        content: Text(message),
        backgroundColor: Colors.green,
        behavior: SnackBarBehavior.floating,
      ),
    );
  }

  void _showErrorMessage(String message) {
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        content: Text(message),
        backgroundColor: Colors.red,
        behavior: SnackBarBehavior.floating,
      ),
    );
  }
}