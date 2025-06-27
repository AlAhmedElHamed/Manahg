import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../../widgets/common/custom_button.dart';
import '../../widgets/common/loading_overlay.dart';
import '../../routes/app_router.dart';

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
    with TickerProviderStateMixin {
  late TabController _tabController;
  bool _isLoading = true;
  CourseDetailData? _courseData;
  
  @override
  void initState() {
    super.initState();
    _tabController = TabController(length: 4, vsync: this);
    _loadCourseData();
  }
  
  @override
  void dispose() {
    _tabController.dispose();
    super.dispose();
  }
  
  Future<void> _loadCourseData() async {
    // Simulate loading course data
    await Future.delayed(const Duration(seconds: 1));
    
    if (mounted) {
      setState(() {
        _courseData = _getMockCourseData();
        _isLoading = false;
      });
    }
  }
  
  CourseDetailData _getMockCourseData() {
    return CourseDetailData(
      id: widget.courseId,
      title: 'Advanced Flutter Development',
      description: 'Master advanced Flutter concepts including state management, animations, and performance optimization.',
      instructor: 'John Doe',
      price: 99.99,
      originalPrice: 149.99,
      rating: 4.8,
      reviewCount: 234,
      studentCount: 1250,
      duration: '12 hours',
      lessonCount: 45,
      level: 'Advanced',
      language: 'English',
      lastUpdated: DateTime.now().subtract(const Duration(days: 7)),
      category: 'Mobile Development',
      tags: ['Flutter', 'Dart', 'Mobile', 'Cross-platform'],
      thumbnail: 'https://via.placeholder.com/400x200',
      previewVideo: 'https://example.com/preview.mp4',
      isPublished: true,
      enrollmentCount: 1250,
      completionRate: 78.5,
      averageRating: 4.8,
      lessons: _getMockLessons(),
      students: _getMockStudents(),
      reviews: _getMockReviews(),
      analytics: _getMockAnalytics(),
    );
  }
  
  List<LessonData> _getMockLessons() {
    return [
      LessonData(
        id: '1',
        title: 'Introduction to Advanced Flutter',
        duration: '15 min',
        type: LessonType.video,
        isCompleted: true,
        order: 1,
      ),
      LessonData(
        id: '2',
        title: 'State Management Deep Dive',
        duration: '25 min',
        type: LessonType.video,
        isCompleted: false,
        order: 2,
      ),
      LessonData(
        id: '3',
        title: 'Custom Animations',
        duration: '30 min',
        type: LessonType.video,
        isCompleted: false,
        order: 3,
      ),
      LessonData(
        id: '4',
        title: 'Performance Quiz',
        duration: '10 min',
        type: LessonType.quiz,
        isCompleted: false,
        order: 4,
      ),
    ];
  }
  
  List<StudentData> _getMockStudents() {
    return [
      StudentData(
        id: '1',
        name: 'Alice Johnson',
        email: 'alice@example.com',
        avatar: 'https://via.placeholder.com/50',
        enrolledDate: DateTime.now().subtract(const Duration(days: 30)),
        progress: 85.0,
        lastActivity: DateTime.now().subtract(const Duration(hours: 2)),
        status: StudentStatus.active,
      ),
      StudentData(
        id: '2',
        name: 'Bob Smith',
        email: 'bob@example.com',
        avatar: 'https://via.placeholder.com/50',
        enrolledDate: DateTime.now().subtract(const Duration(days: 15)),
        progress: 45.0,
        lastActivity: DateTime.now().subtract(const Duration(days: 1)),
        status: StudentStatus.active,
      ),
    ];
  }
  
  List<ReviewData> _getMockReviews() {
    return [
      ReviewData(
        id: '1',
        studentName: 'Alice Johnson',
        studentAvatar: 'https://via.placeholder.com/50',
        rating: 5,
        comment: 'Excellent course! Very detailed and well-structured.',
        date: DateTime.now().subtract(const Duration(days: 5)),
      ),
      ReviewData(
        id: '2',
        studentName: 'Bob Smith',
        studentAvatar: 'https://via.placeholder.com/50',
        rating: 4,
        comment: 'Good content, but could use more practical examples.',
        date: DateTime.now().subtract(const Duration(days: 10)),
      ),
    ];
  }
  
  CourseAnalyticsData _getMockAnalytics() {
    return CourseAnalyticsData(
      totalViews: 5420,
      completionRate: 78.5,
      averageWatchTime: 85.2,
      dropOffPoints: [15, 35, 60],
      engagementScore: 8.7,
      revenueGenerated: 124750.0,
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: LoadingOverlay(
        isLoading: _isLoading,
        child: _courseData == null
            ? const Center(child: Text('Course not found'))
            : _buildContent(),
      ),
    );
  }
  
  Widget _buildContent() {
    return NestedScrollView(
      headerSliverBuilder: (context, innerBoxIsScrolled) {
        return [
          _buildSliverAppBar(),
          _buildSliverTabBar(),
        ];
      },
      body: TabBarView(
        controller: _tabController,
        children: [
          _buildOverviewTab(),
          _buildLessonsTab(),
          _buildStudentsTab(),
          _buildAnalyticsTab(),
        ],
      ),
    );
  }
  
  Widget _buildSliverAppBar() {
    return SliverAppBar(
      expandedHeight: 300,
      pinned: true,
      flexibleSpace: FlexibleSpaceBar(
        title: Text(
          _courseData!.title,
          style: const TextStyle(
            fontSize: 16,
            fontWeight: FontWeight.bold,
          ),
        ),
        background: Stack(
          fit: StackFit.expand,
          children: [
            Container(
              decoration: BoxDecoration(
                gradient: LinearGradient(
                  begin: Alignment.topCenter,
                  end: Alignment.bottomCenter,
                  colors: [
                    Theme.of(context).colorScheme.primary,
                    Theme.of(context).colorScheme.primary.withOpacity(0.8),
                  ],
                ),
              ),
            ),
            Positioned(
              bottom: 16,
              left: 16,
              right: 16,
              child: _buildCourseInfo(),
            ),
          ],
        ),
      ),
      actions: [
        IconButton(
          onPressed: _shareCourse,
          icon: const Icon(Icons.share),
        ),
        PopupMenuButton<String>(
          onSelected: _handleMenuAction,
          itemBuilder: (context) => [
            const PopupMenuItem(
              value: 'enrollment',
              child: ListTile(
                leading: Icon(Icons.group_add),
                title: Text('Manage Enrollments'),
                contentPadding: EdgeInsets.zero,
              ),
            ),
            const PopupMenuItem(
              value: 'edit',
              child: ListTile(
                leading: Icon(Icons.edit),
                title: Text('Edit Course'),
                contentPadding: EdgeInsets.zero,
              ),
            ),
            const PopupMenuItem(
              value: 'duplicate',
              child: ListTile(
                leading: Icon(Icons.copy),
                title: Text('Duplicate'),
                contentPadding: EdgeInsets.zero,
              ),
            ),
            const PopupMenuItem(
              value: 'archive',
              child: ListTile(
                leading: Icon(Icons.archive),
                title: Text('Archive'),
                contentPadding: EdgeInsets.zero,
              ),
            ),
            const PopupMenuItem(
              value: 'delete',
              child: ListTile(
                leading: Icon(Icons.delete, color: Colors.red),
                title: Text('Delete', style: TextStyle(color: Colors.red)),
                contentPadding: EdgeInsets.zero,
              ),
            ),
          ],
        ),
      ],
    );
  }
  
  Widget _buildCourseInfo() {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      mainAxisSize: MainAxisSize.min,
      children: [
        Row(
          children: [
            Container(
              padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
              decoration: BoxDecoration(
                color: Colors.white.withOpacity(0.2),
                borderRadius: BorderRadius.circular(12),
              ),
              child: Text(
                _courseData!.level,
                style: const TextStyle(
                  color: Colors.white,
                  fontSize: 12,
                  fontWeight: FontWeight.w600,
                ),
              ),
            ),
            const SizedBox(width: 8),
            Container(
              padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
              decoration: BoxDecoration(
                color: Colors.white.withOpacity(0.2),
                borderRadius: BorderRadius.circular(12),
              ),
              child: Text(
                _courseData!.category,
                style: const TextStyle(
                  color: Colors.white,
                  fontSize: 12,
                  fontWeight: FontWeight.w600,
                ),
              ),
            ),
          ],
        ),
        const SizedBox(height: 8),
        Row(
          children: [
            const Icon(
              Icons.star,
              color: Colors.amber,
              size: 16,
            ),
            const SizedBox(width: 4),
            Text(
              '${_courseData!.rating} (${_courseData!.reviewCount} reviews)',
              style: const TextStyle(
                color: Colors.white,
                fontSize: 14,
              ),
            ),
            const SizedBox(width: 16),
            const Icon(
              Icons.people,
              color: Colors.white,
              size: 16,
            ),
            const SizedBox(width: 4),
            Text(
              '${_courseData!.studentCount} students',
              style: const TextStyle(
                color: Colors.white,
                fontSize: 14,
              ),
            ),
          ],
        ),
      ],
    );
  }
  
  Widget _buildSliverTabBar() {
    return SliverPersistentHeader(
      pinned: true,
      delegate: _SliverTabBarDelegate(
        TabBar(
          controller: _tabController,
          tabs: const [
            Tab(text: 'Overview'),
            Tab(text: 'Lessons'),
            Tab(text: 'Students'),
            Tab(text: 'Analytics'),
          ],
        ),
      ),
    );
  }
  
  Widget _buildOverviewTab() {
    return SingleChildScrollView(
      padding: const EdgeInsets.all(16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          _buildDescriptionSection(),
          const SizedBox(height: 24),
          _buildStatsSection(),
          const SizedBox(height: 24),
          _buildTagsSection(),
          const SizedBox(height: 24),
          _buildRecentReviewsSection(),
        ],
      ),
    );
  }
  
  Widget _buildDescriptionSection() {
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              'Description',
              style: Theme.of(context).textTheme.titleMedium?.copyWith(
                fontWeight: FontWeight.bold,
              ),
            ),
            const SizedBox(height: 12),
            Text(
              _courseData!.description,
              style: Theme.of(context).textTheme.bodyMedium,
            ),
          ],
        ),
      ),
    );
  }
  
  Widget _buildStatsSection() {
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              'Course Statistics',
              style: Theme.of(context).textTheme.titleMedium?.copyWith(
                fontWeight: FontWeight.bold,
              ),
            ),
            const SizedBox(height: 16),
            Row(
              children: [
                Expanded(
                  child: _buildStatItem(
                    'Duration',
                    _courseData!.duration,
                    Icons.access_time,
                  ),
                ),
                Expanded(
                  child: _buildStatItem(
                    'Lessons',
                    '${_courseData!.lessonCount}',
                    Icons.play_lesson,
                  ),
                ),
              ],
            ),
            const SizedBox(height: 16),
            Row(
              children: [
                Expanded(
                  child: _buildStatItem(
                    'Language',
                    _courseData!.language,
                    Icons.language,
                  ),
                ),
                Expanded(
                  child: _buildStatItem(
                    'Completion',
                    '${_courseData!.completionRate.toStringAsFixed(1)}%',
                    Icons.check_circle,
                  ),
                ),
              ],
            ),
          ],
        ),
      ),
    );
  }
  
  Widget _buildStatItem(String label, String value, IconData icon) {
    return Column(
      children: [
        Icon(
          icon,
          size: 32,
          color: Theme.of(context).colorScheme.primary,
        ),
        const SizedBox(height: 8),
        Text(
          value,
          style: Theme.of(context).textTheme.titleMedium?.copyWith(
            fontWeight: FontWeight.bold,
          ),
        ),
        const SizedBox(height: 4),
        Text(
          label,
          style: Theme.of(context).textTheme.bodySmall?.copyWith(
            color: Theme.of(context).colorScheme.onSurface.withOpacity(0.7),
          ),
        ),
      ],
    );
  }
  
  Widget _buildTagsSection() {
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              'Tags',
              style: Theme.of(context).textTheme.titleMedium?.copyWith(
                fontWeight: FontWeight.bold,
              ),
            ),
            const SizedBox(height: 12),
            Wrap(
              spacing: 8,
              runSpacing: 8,
              children: _courseData!.tags.map((tag) {
                return Chip(
                  label: Text(tag),
                  backgroundColor: Theme.of(context).colorScheme.primary.withOpacity(0.1),
                );
              }).toList(),
            ),
          ],
        ),
      ),
    );
  }
  
  Widget _buildRecentReviewsSection() {
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Text(
                  'Recent Reviews',
                  style: Theme.of(context).textTheme.titleMedium?.copyWith(
                    fontWeight: FontWeight.bold,
                  ),
                ),
                TextButton(
                  onPressed: () {
                    _tabController.animateTo(3); // Go to analytics tab
                  },
                  child: const Text('View All'),
                ),
              ],
            ),
            const SizedBox(height: 12),
            ...(_courseData!.reviews.take(2).map((review) {
              return Padding(
                padding: const EdgeInsets.only(bottom: 12),
                child: _buildReviewItem(review),
              );
            }).toList()),
          ],
        ),
      ),
    );
  }
  
  Widget _buildReviewItem(ReviewData review) {
    return Row(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        CircleAvatar(
          radius: 20,
          backgroundColor: Theme.of(context).colorScheme.primary.withOpacity(0.1),
          child: Text(
            review.studentName[0],
            style: TextStyle(
              color: Theme.of(context).colorScheme.primary,
              fontWeight: FontWeight.bold,
            ),
          ),
        ),
        const SizedBox(width: 12),
        Expanded(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                children: [
                  Text(
                    review.studentName,
                    style: Theme.of(context).textTheme.titleSmall?.copyWith(
                      fontWeight: FontWeight.w600,
                    ),
                  ),
                  const SizedBox(width: 8),
                  Row(
                    children: List.generate(5, (index) {
                      return Icon(
                        index < review.rating ? Icons.star : Icons.star_border,
                        size: 16,
                        color: Colors.amber,
                      );
                    }),
                  ),
                ],
              ),
              const SizedBox(height: 4),
              Text(
                review.comment,
                style: Theme.of(context).textTheme.bodyMedium,
              ),
              const SizedBox(height: 4),
              Text(
                _formatDate(review.date),
                style: Theme.of(context).textTheme.bodySmall?.copyWith(
                  color: Theme.of(context).colorScheme.onSurface.withOpacity(0.7),
                ),
              ),
            ],
          ),
        ),
      ],
    );
  }
  
  Widget _buildLessonsTab() {
    return ListView.builder(
      padding: const EdgeInsets.all(16),
      itemCount: _courseData!.lessons.length,
      itemBuilder: (context, index) {
        final lesson = _courseData!.lessons[index];
        return Card(
          margin: const EdgeInsets.only(bottom: 8),
          child: ListTile(
            leading: CircleAvatar(
              backgroundColor: lesson.isCompleted
                  ? Colors.green
                  : Theme.of(context).colorScheme.primary.withOpacity(0.1),
              child: Icon(
                lesson.isCompleted
                    ? Icons.check
                    : _getLessonIcon(lesson.type),
                color: lesson.isCompleted
                    ? Colors.white
                    : Theme.of(context).colorScheme.primary,
              ),
            ),
            title: Text(lesson.title),
            subtitle: Text(lesson.duration),
            trailing: IconButton(
              onPressed: () => _editLesson(lesson),
              icon: const Icon(Icons.edit),
            ),
            onTap: () => _viewLesson(lesson),
          ),
        );
      },
    );
  }
  
  Widget _buildStudentsTab() {
    return ListView.builder(
      padding: const EdgeInsets.all(16),
      itemCount: _courseData!.students.length,
      itemBuilder: (context, index) {
        final student = _courseData!.students[index];
        return Card(
          margin: const EdgeInsets.only(bottom: 8),
          child: ListTile(
            leading: CircleAvatar(
              backgroundColor: Theme.of(context).colorScheme.primary.withOpacity(0.1),
              child: Text(
                student.name[0],
                style: TextStyle(
                  color: Theme.of(context).colorScheme.primary,
                  fontWeight: FontWeight.bold,
                ),
              ),
            ),
            title: Text(student.name),
            subtitle: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(student.email),
                const SizedBox(height: 4),
                LinearProgressIndicator(
                  value: student.progress / 100,
                  backgroundColor: Theme.of(context).colorScheme.outline.withOpacity(0.2),
                ),
                const SizedBox(height: 2),
                Text(
                  '${student.progress.toStringAsFixed(0)}% complete',
                  style: Theme.of(context).textTheme.bodySmall,
                ),
              ],
            ),
            trailing: IconButton(
              onPressed: () => _viewStudent(student),
              icon: const Icon(Icons.arrow_forward_ios),
            ),
            isThreeLine: true,
          ),
        );
      },
    );
  }
  
  Widget _buildAnalyticsTab() {
    return SingleChildScrollView(
      padding: const EdgeInsets.all(16),
      child: Column(
        children: [
          _buildAnalyticsCard(
            'Total Views',
            '${_courseData!.analytics.totalViews}',
            Icons.visibility,
            Colors.blue,
          ),
          const SizedBox(height: 16),
          _buildAnalyticsCard(
            'Completion Rate',
            '${_courseData!.analytics.completionRate.toStringAsFixed(1)}%',
            Icons.check_circle,
            Colors.green,
          ),
          const SizedBox(height: 16),
          _buildAnalyticsCard(
            'Engagement Score',
            '${_courseData!.analytics.engagementScore}/10',
            Icons.favorite,
            Colors.red,
          ),
          const SizedBox(height: 16),
          _buildAnalyticsCard(
            'Revenue Generated',
            '\$${_courseData!.analytics.revenueGenerated.toStringAsFixed(0)}',
            Icons.attach_money,
            Colors.orange,
          ),
        ],
      ),
    );
  }
  
  Widget _buildAnalyticsCard(String title, String value, IconData icon, Color color) {
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Row(
          children: [
            Container(
              padding: const EdgeInsets.all(12),
              decoration: BoxDecoration(
                color: color.withOpacity(0.1),
                borderRadius: BorderRadius.circular(8),
              ),
              child: Icon(
                icon,
                color: color,
                size: 24,
              ),
            ),
            const SizedBox(width: 16),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    title,
                    style: Theme.of(context).textTheme.bodyMedium?.copyWith(
                      color: Theme.of(context).colorScheme.onSurface.withOpacity(0.7),
                    ),
                  ),
                  const SizedBox(height: 4),
                  Text(
                    value,
                    style: Theme.of(context).textTheme.headlineSmall?.copyWith(
                      fontWeight: FontWeight.bold,
                      color: color,
                    ),
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
  
  IconData _getLessonIcon(LessonType type) {
    switch (type) {
      case LessonType.video:
        return Icons.play_circle;
      case LessonType.quiz:
        return Icons.quiz;
      case LessonType.assignment:
        return Icons.assignment;
      case LessonType.reading:
        return Icons.article;
    }
  }
  
  String _formatDate(DateTime date) {
    final now = DateTime.now();
    final difference = now.difference(date).inDays;
    
    if (difference == 0) {
      return 'Today';
    } else if (difference == 1) {
      return 'Yesterday';
    } else if (difference < 7) {
      return '$difference days ago';
    } else {
      return '${date.day}/${date.month}/${date.year}';
    }
  }
  
  void _shareCourse() {
    // TODO: Implement course sharing
    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(content: Text('Course sharing feature coming soon')),
    );
  }
  
  void _handleMenuAction(String action) {
    switch (action) {
      case 'enrollment':
        context.push('${AppRoutes.enrollmentManagement}?courseId=${widget.courseId}');
        break;
      case 'edit':
        context.push('/courses/${widget.courseId}/edit');
        break;
      case 'duplicate':
        _duplicateCourse();
        break;
      case 'archive':
        _archiveCourse();
        break;
      case 'delete':
        _deleteCourse();
        break;
    }
  }
  
  void _duplicateCourse() {
    // TODO: Implement course duplication
    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(content: Text('Course duplication feature coming soon')),
    );
  }
  
  void _archiveCourse() {
    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('Archive Course'),
        content: const Text('Are you sure you want to archive this course?'),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context),
            child: const Text('Cancel'),
          ),
          TextButton(
            onPressed: () {
              Navigator.pop(context);
              // TODO: Implement archive logic
              ScaffoldMessenger.of(context).showSnackBar(
                const SnackBar(content: Text('Course archived successfully')),
              );
            },
            child: const Text('Archive'),
          ),
        ],
      ),
    );
  }
  
  void _deleteCourse() {
    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('Delete Course'),
        content: const Text(
          'Are you sure you want to delete this course? This action cannot be undone.',
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context),
            child: const Text('Cancel'),
          ),
          TextButton(
            onPressed: () {
              Navigator.pop(context);
              context.pop(); // Go back to courses list
              // TODO: Implement delete logic
              ScaffoldMessenger.of(context).showSnackBar(
                const SnackBar(content: Text('Course deleted successfully')),
              );
            },
            style: TextButton.styleFrom(foregroundColor: Colors.red),
            child: const Text('Delete'),
          ),
        ],
      ),
    );
  }
  
  void _editLesson(LessonData lesson) {
    // TODO: Navigate to lesson edit page
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(content: Text('Edit lesson: ${lesson.title}')),
    );
  }
  
  void _viewLesson(LessonData lesson) {
    // TODO: Navigate to lesson view page
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(content: Text('View lesson: ${lesson.title}')),
    );
  }
  
  void _viewStudent(StudentData student) {
    // TODO: Navigate to student detail page
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(content: Text('View student: ${student.name}')),
    );
  }
}

// Custom SliverPersistentHeaderDelegate for TabBar
class _SliverTabBarDelegate extends SliverPersistentHeaderDelegate {
  final TabBar tabBar;
  
  _SliverTabBarDelegate(this.tabBar);
  
  @override
  double get minExtent => tabBar.preferredSize.height;
  
  @override
  double get maxExtent => tabBar.preferredSize.height;
  
  @override
  Widget build(BuildContext context, double shrinkOffset, bool overlapsContent) {
    return Container(
      color: Theme.of(context).scaffoldBackgroundColor,
      child: tabBar,
    );
  }
  
  @override
  bool shouldRebuild(covariant SliverPersistentHeaderDelegate oldDelegate) {
    return false;
  }
}

// Data models
class CourseDetailData {
  final String id;
  final String title;
  final String description;
  final String instructor;
  final double price;
  final double originalPrice;
  final double rating;
  final int reviewCount;
  final int studentCount;
  final String duration;
  final int lessonCount;
  final String level;
  final String language;
  final DateTime lastUpdated;
  final String category;
  final List<String> tags;
  final String thumbnail;
  final String previewVideo;
  final bool isPublished;
  final int enrollmentCount;
  final double completionRate;
  final double averageRating;
  final List<LessonData> lessons;
  final List<StudentData> students;
  final List<ReviewData> reviews;
  final CourseAnalyticsData analytics;
  
  CourseDetailData({
    required this.id,
    required this.title,
    required this.description,
    required this.instructor,
    required this.price,
    required this.originalPrice,
    required this.rating,
    required this.reviewCount,
    required this.studentCount,
    required this.duration,
    required this.lessonCount,
    required this.level,
    required this.language,
    required this.lastUpdated,
    required this.category,
    required this.tags,
    required this.thumbnail,
    required this.previewVideo,
    required this.isPublished,
    required this.enrollmentCount,
    required this.completionRate,
    required this.averageRating,
    required this.lessons,
    required this.students,
    required this.reviews,
    required this.analytics,
  });
}

class LessonData {
  final String id;
  final String title;
  final String duration;
  final LessonType type;
  final bool isCompleted;
  final int order;
  
  LessonData({
    required this.id,
    required this.title,
    required this.duration,
    required this.type,
    required this.isCompleted,
    required this.order,
  });
}

enum LessonType { video, quiz, assignment, reading }

class StudentData {
  final String id;
  final String name;
  final String email;
  final String avatar;
  final DateTime enrolledDate;
  final double progress;
  final DateTime lastActivity;
  final StudentStatus status;
  
  StudentData({
    required this.id,
    required this.name,
    required this.email,
    required this.avatar,
    required this.enrolledDate,
    required this.progress,
    required this.lastActivity,
    required this.status,
  });
}

enum StudentStatus { active, inactive, completed, dropped }

class ReviewData {
  final String id;
  final String studentName;
  final String studentAvatar;
  final int rating;
  final String comment;
  final DateTime date;
  
  ReviewData({
    required this.id,
    required this.studentName,
    required this.studentAvatar,
    required this.rating,
    required this.comment,
    required this.date,
  });
}

class CourseAnalyticsData {
  final int totalViews;
  final double completionRate;
  final double averageWatchTime;
  final List<int> dropOffPoints;
  final double engagementScore;
  final double revenueGenerated;
  
  CourseAnalyticsData({
    required this.totalViews,
    required this.completionRate,
    required this.averageWatchTime,
    required this.dropOffPoints,
    required this.engagementScore,
    required this.revenueGenerated,
  });
}