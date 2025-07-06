import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../../data/models/models.dart';
import '../providers/course_provider.dart';
import '../providers/auth_provider.dart';
import '../widgets/common/loading_widget.dart';
import '../widgets/common/error_widget.dart';
import '../widgets/course/course_content_widget.dart';
import '../widgets/course/course_info_widget.dart';
import '../widgets/course/course_enrollment_widget.dart';
import '../../core/theme/app_theme.dart';
import '../../core/utils/app_logger.dart';

class CourseDetailPage extends ConsumerStatefulWidget {
  final String courseId;

  const CourseDetailPage({
    super.key,
    required this.courseId,
  });

  @override
  ConsumerState<CourseDetailPage> createState() => _CourseDetailPageState();
}

class _CourseDetailPageState extends ConsumerState<CourseDetailPage>
    with SingleTickerProviderStateMixin {
  late TabController _tabController;
  final AppLogger _logger = AppLogger();
  bool _isBookmarked = false;

  @override
  void initState() {
    super.initState();
    _tabController = TabController(length: 3, vsync: this);
    
    // Load course details and content
    WidgetsBinding.instance.addPostFrameCallback((_) {
      _loadCourseData();
    });
  }

  @override
  void dispose() {
    _tabController.dispose();
    super.dispose();
  }

  Future<void> _loadCourseData() async {
    final courseNotifier = ref.read(courseProvider.notifier);
    await Future.wait([
      courseNotifier.loadCourseDetails(widget.courseId),
      courseNotifier.loadCourseContent(widget.courseId),
    ]);
  }

  @override
  Widget build(BuildContext context) {
    final courseState = ref.watch(courseProvider);
    final course = courseState.courseDetails[widget.courseId];
    final sections = courseState.courseContent[widget.courseId] ?? [];
    final isAuthenticated = ref.watch(isAuthenticatedProvider);

    if (courseState.isLoading && course == null) {
      return const Scaffold(
        body: LoadingWidget(),
      );
    }

    if (courseState.error != null && course == null) {
      return Scaffold(
        appBar: AppBar(
          title: const Text('Course Details'),
        ),
        body: CustomErrorWidget(
          message: courseState.error!,
          onRetry: _loadCourseData,
        ),
      );
    }

    if (course == null) {
      return Scaffold(
        appBar: AppBar(
          title: const Text('Course Details'),
        ),
        body: const Center(
          child: Text('Course not found'),
        ),
      );
    }

    return Scaffold(
      body: CustomScrollView(
        slivers: [
          _buildSliverAppBar(course),
          SliverToBoxAdapter(
            child: _buildCourseHeader(course),
          ),
          SliverToBoxAdapter(
            child: _buildTabBar(),
          ),
          SliverFillRemaining(
            child: TabBarView(
              controller: _tabController,
              children: [
                _buildOverviewTab(course),
                _buildContentTab(course, sections),
                _buildReviewsTab(course),
              ],
            ),
          ),
        ],
      ),
      bottomNavigationBar: isAuthenticated
          ? _buildBottomActionBar(course)
          : _buildLoginPrompt(),
    );
  }

  Widget _buildSliverAppBar(CourseModel course) {
    return SliverAppBar(
      expandedHeight: 250,
      pinned: true,
      flexibleSpace: FlexibleSpaceBar(
        background: Stack(
          fit: StackFit.expand,
          children: [
            // Course thumbnail
            if (course.thumbnailUrl != null)
              Image.network(
                course.thumbnailUrl!,
                fit: BoxFit.cover,
                errorBuilder: (context, error, stackTrace) {
                  return Container(
                    color: AppTheme.primaryColor.withOpacity(0.1),
                    child: const Icon(
                      Icons.play_circle_outline,
                      size: 64,
                      color: AppTheme.primaryColor,
                    ),
                  );
                },
              )
            else
              Container(
                color: AppTheme.primaryColor.withOpacity(0.1),
                child: const Icon(
                  Icons.play_circle_outline,
                  size: 64,
                  color: AppTheme.primaryColor,
                ),
              ),
            // Gradient overlay
            Container(
              decoration: BoxDecoration(
                gradient: LinearGradient(
                  begin: Alignment.topCenter,
                  end: Alignment.bottomCenter,
                  colors: [
                    Colors.transparent,
                    Colors.black.withOpacity(0.7),
                  ],
                ),
              ),
            ),
            // Play button for preview
            if (course.previewVideoUrl != null)
              Positioned(
                bottom: 20,
                right: 20,
                child: FloatingActionButton(
                  heroTag: 'preview',
                  onPressed: () => _playPreview(course.previewVideoUrl!),
                  backgroundColor: AppTheme.primaryColor,
                  child: const Icon(Icons.play_arrow, color: Colors.white),
                ),
              ),
          ],
        ),
      ),
      actions: [
        IconButton(
          icon: Icon(
            _isBookmarked ? Icons.bookmark : Icons.bookmark_border,
            color: Colors.white,
          ),
          onPressed: _toggleBookmark,
        ),
        IconButton(
          icon: const Icon(Icons.share, color: Colors.white),
          onPressed: () => _shareCourse(course),
        ),
      ],
    );
  }

  Widget _buildCourseHeader(CourseModel course) {
    return Padding(
      padding: const EdgeInsets.all(16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          // Course title
          Text(
            course.title,
            style: Theme.of(context).textTheme.headlineSmall?.copyWith(
              fontWeight: FontWeight.bold,
            ),
          ),
          const SizedBox(height: 8),
          
          // Instructor info
          Row(
            children: [
              CircleAvatar(
                radius: 16,
                backgroundImage: course.instructorAvatar != null
                    ? NetworkImage(course.instructorAvatar!)
                    : null,
                child: course.instructorAvatar == null
                    ? Text(course.instructorName[0].toUpperCase())
                    : null,
              ),
              const SizedBox(width: 8),
              Text(
                course.instructorName,
                style: Theme.of(context).textTheme.bodyMedium?.copyWith(
                  color: AppTheme.primaryColor,
                  fontWeight: FontWeight.w500,
                ),
              ),
            ],
          ),
          const SizedBox(height: 12),
          
          // Course stats
          Row(
            children: [
              _buildStatChip(
                icon: Icons.star,
                label: '${course.rating.toStringAsFixed(1)} (${course.reviewCount})',
                color: Colors.amber,
              ),
              const SizedBox(width: 8),
              _buildStatChip(
                icon: Icons.people,
                label: '${course.enrollmentCount} students',
                color: AppTheme.primaryColor,
              ),
              const SizedBox(width: 8),
              _buildStatChip(
                icon: Icons.access_time,
                label: course.formattedDuration,
                color: Colors.grey[600]!,
              ),
            ],
          ),
          const SizedBox(height: 12),
          
          // Level and categories
          Row(
            children: [
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                decoration: BoxDecoration(
                  color: _getLevelColor(course.level).withOpacity(0.1),
                  borderRadius: BorderRadius.circular(12),
                  border: Border.all(color: _getLevelColor(course.level)),
                ),
                child: Text(
                  course.level.value.toUpperCase(),
                  style: TextStyle(
                    color: _getLevelColor(course.level),
                    fontSize: 12,
                    fontWeight: FontWeight.w600,
                  ),
                ),
              ),
              const SizedBox(width: 8),
              if (course.categories.isNotEmpty)
                Container(
                  padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                  decoration: BoxDecoration(
                    color: AppTheme.primaryColor.withOpacity(0.1),
                    borderRadius: BorderRadius.circular(12),
                  ),
                  child: Text(
                    course.categories.first,
                    style: const TextStyle(
                      color: AppTheme.primaryColor,
                      fontSize: 12,
                      fontWeight: FontWeight.w500,
                    ),
                  ),
                ),
            ],
          ),
          
          // Progress bar for enrolled students
          if (course.isEnrolled && course.progress != null) ..[
            const SizedBox(height: 16),
            _buildProgressSection(course.progress!),
          ],
        ],
      ),
    );
  }

  Widget _buildStatChip({
    required IconData icon,
    required String label,
    required Color color,
  }) {
    return Row(
      mainAxisSize: MainAxisSize.min,
      children: [
        Icon(icon, size: 16, color: color),
        const SizedBox(width: 4),
        Text(
          label,
          style: TextStyle(
            color: color,
            fontSize: 12,
            fontWeight: FontWeight.w500,
          ),
        ),
      ],
    );
  }

  Widget _buildProgressSection(CourseProgress progress) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            Text(
              'Your Progress',
              style: Theme.of(context).textTheme.titleMedium?.copyWith(
                fontWeight: FontWeight.w600,
              ),
            ),
            Text(
              '${progress.completionPercentage.toStringAsFixed(0)}%',
              style: Theme.of(context).textTheme.titleMedium?.copyWith(
                color: AppTheme.primaryColor,
                fontWeight: FontWeight.bold,
              ),
            ),
          ],
        ),
        const SizedBox(height: 8),
        LinearProgressIndicator(
          value: progress.completionPercentage / 100,
          backgroundColor: Colors.grey[300],
          valueColor: const AlwaysStoppedAnimation<Color>(AppTheme.primaryColor),
        ),
        const SizedBox(height: 8),
        Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            Text(
              '${progress.completedLessons}/${progress.totalLessons} lessons',
              style: Theme.of(context).textTheme.bodySmall,
            ),
            Text(
              progress.formattedWatchedDuration,
              style: Theme.of(context).textTheme.bodySmall,
            ),
          ],
        ),
      ],
    );
  }

  Widget _buildTabBar() {
    return Container(
      decoration: BoxDecoration(
        border: Border(
          bottom: BorderSide(color: Colors.grey[300]!),
        ),
      ),
      child: TabBar(
        controller: _tabController,
        labelColor: AppTheme.primaryColor,
        unselectedLabelColor: Colors.grey[600],
        indicatorColor: AppTheme.primaryColor,
        tabs: const [
          Tab(text: 'Overview'),
          Tab(text: 'Content'),
          Tab(text: 'Reviews'),
        ],
      ),
    );
  }

  Widget _buildOverviewTab(CourseModel course) {
    return SingleChildScrollView(
      padding: const EdgeInsets.all(16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          // Description
          _buildSection(
            title: 'About this course',
            child: Text(
              course.description,
              style: Theme.of(context).textTheme.bodyMedium,
            ),
          ),
          
          // Learning objectives
          if (course.learningObjectives.isNotEmpty)
            _buildSection(
              title: 'What you\'ll learn',
              child: Column(
                children: course.learningObjectives
                    .map((objective) => _buildListItem(objective))
                    .toList(),
              ),
            ),
          
          // Prerequisites
          if (course.prerequisites.isNotEmpty)
            _buildSection(
              title: 'Prerequisites',
              child: Column(
                children: course.prerequisites
                    .map((prerequisite) => _buildListItem(prerequisite))
                    .toList(),
              ),
            ),
          
          // Target audience
          if (course.targetAudience.isNotEmpty)
            _buildSection(
              title: 'Who this course is for',
              child: Column(
                children: course.targetAudience
                    .map((audience) => _buildListItem(audience))
                    .toList(),
              ),
            ),
          
          // Requirements
          if (course.requirements.technical.isNotEmpty ||
              course.requirements.software.isNotEmpty ||
              course.requirements.hardware.isNotEmpty ||
              course.requirements.skills.isNotEmpty)
            _buildSection(
              title: 'Requirements',
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  if (course.requirements.technical.isNotEmpty) ..[
                    Text(
                      'Technical:',
                      style: Theme.of(context).textTheme.titleSmall,
                    ),
                    ...course.requirements.technical
                        .map((req) => _buildListItem(req)),
                    const SizedBox(height: 8),
                  ],
                  if (course.requirements.software.isNotEmpty) ..[
                    Text(
                      'Software:',
                      style: Theme.of(context).textTheme.titleSmall,
                    ),
                    ...course.requirements.software
                        .map((req) => _buildListItem(req)),
                    const SizedBox(height: 8),
                  ],
                  if (course.requirements.hardware.isNotEmpty) ..[
                    Text(
                      'Hardware:',
                      style: Theme.of(context).textTheme.titleSmall,
                    ),
                    ...course.requirements.hardware
                        .map((req) => _buildListItem(req)),
                    const SizedBox(height: 8),
                  ],
                  if (course.requirements.skills.isNotEmpty) ..[
                    Text(
                      'Skills:',
                      style: Theme.of(context).textTheme.titleSmall,
                    ),
                    ...course.requirements.skills
                        .map((req) => _buildListItem(req)),
                  ],
                ],
              ),
            ),
        ],
      ),
    );
  }

  Widget _buildContentTab(CourseModel course, List<CourseSectionModel> sections) {
    if (sections.isEmpty) {
      return const Center(
        child: Text('No content available'),
      );
    }

    return CourseContentWidget(
      course: course,
      sections: sections,
      onLessonTap: (lesson) => _navigateToLesson(course, lesson),
    );
  }

  Widget _buildReviewsTab(CourseModel course) {
    return const Center(
      child: Text('Reviews coming soon'),
    );
  }

  Widget _buildSection({
    required String title,
    required Widget child,
  }) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(
          title,
          style: Theme.of(context).textTheme.titleMedium?.copyWith(
            fontWeight: FontWeight.bold,
          ),
        ),
        const SizedBox(height: 12),
        child,
        const SizedBox(height: 24),
      ],
    );
  }

  Widget _buildListItem(String text) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 8),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const Icon(
            Icons.check_circle,
            size: 16,
            color: AppTheme.primaryColor,
          ),
          const SizedBox(width: 8),
          Expanded(
            child: Text(
              text,
              style: Theme.of(context).textTheme.bodyMedium,
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildBottomActionBar(CourseModel course) {
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: Colors.white,
        boxShadow: [
          BoxShadow(
            color: Colors.black.withOpacity(0.1),
            blurRadius: 4,
            offset: const Offset(0, -2),
          ),
        ],
      ),
      child: Row(
        children: [
          // Price section
          if (!course.isFree) ..[
            Column(
              mainAxisSize: MainAxisSize.min,
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                if (course.hasDiscount)
                  Text(
                    '\$${course.price.toStringAsFixed(2)}',
                    style: Theme.of(context).textTheme.bodySmall?.copyWith(
                      decoration: TextDecoration.lineThrough,
                      color: Colors.grey[600],
                    ),
                  ),
                Text(
                  course.isFree
                      ? 'Free'
                      : '\$${course.effectivePrice.toStringAsFixed(2)}',
                  style: Theme.of(context).textTheme.titleLarge?.copyWith(
                    fontWeight: FontWeight.bold,
                    color: AppTheme.primaryColor,
                  ),
                ),
              ],
            ),
            const SizedBox(width: 16),
          ],
          
          // Action button
          Expanded(
            child: CourseEnrollmentWidget(
              course: course,
              onEnrollmentChanged: () => _loadCourseData(),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildLoginPrompt() {
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: Colors.white,
        boxShadow: [
          BoxShadow(
            color: Colors.black.withOpacity(0.1),
            blurRadius: 4,
            offset: const Offset(0, -2),
          ),
        ],
      ),
      child: ElevatedButton(
        onPressed: () => context.push('/login'),
        style: ElevatedButton.styleFrom(
          backgroundColor: AppTheme.primaryColor,
          foregroundColor: Colors.white,
          minimumSize: const Size(double.infinity, 48),
        ),
        child: const Text('Login to Enroll'),
      ),
    );
  }

  Color _getLevelColor(CourseLevel level) {
    switch (level) {
      case CourseLevel.beginner:
        return Colors.green;
      case CourseLevel.intermediate:
        return Colors.orange;
      case CourseLevel.advanced:
        return Colors.red;
      case CourseLevel.expert:
        return Colors.purple;
    }
  }

  void _playPreview(String videoUrl) {
    // TODO: Implement video preview player
    _logger.info('Playing preview: $videoUrl');
    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(
        content: Text('Video preview coming soon'),
      ),
    );
  }

  void _toggleBookmark() async {
    final courseNotifier = ref.read(courseProvider.notifier);
    final course = ref.read(courseProvider).courseDetails[widget.courseId];
    
    if (course == null) return;
    
    if (_isBookmarked) {
      // TODO: Remove bookmark
      setState(() {
        _isBookmarked = false;
      });
    } else {
      final success = await courseNotifier.addBookmark(
        type: 'course',
        itemId: course.id,
        title: course.title,
        description: course.shortDescription,
      );
      
      if (success) {
        setState(() {
          _isBookmarked = true;
        });
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(
            content: Text('Course bookmarked'),
          ),
        );
      }
    }
  }

  void _shareCourse(CourseModel course) {
    // TODO: Implement course sharing
    _logger.info('Sharing course: ${course.title}');
    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(
        content: Text('Sharing coming soon'),
      ),
    );
  }

  void _navigateToLesson(CourseModel course, LessonModel lesson) {
    if (!course.isEnrolled) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
          content: Text('Please enroll in the course to access lessons'),
        ),
      );
      return;
    }

    // Navigate to lesson player
    context.push('/course/${course.id}/lesson/${lesson.id}');
  }
}