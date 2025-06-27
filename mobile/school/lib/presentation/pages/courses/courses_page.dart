import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../../data/models/course_models.dart';

import '../../providers/auth_provider.dart';
import '../../routes/app_router.dart';
import '../../widgets/common/custom_button.dart';
import '../../widgets/common/custom_text_field.dart';
import '../../widgets/common/loading_overlay.dart';
import '../../widgets/courses/course_card.dart';
import '../../widgets/courses/course_filter_chip.dart';

class CoursesPage extends ConsumerStatefulWidget {
  const CoursesPage({super.key});

  @override
  ConsumerState<CoursesPage> createState() => _CoursesPageState();
}

class _CoursesPageState extends ConsumerState<CoursesPage>
    with TickerProviderStateMixin {
  late TabController _tabController;
  final TextEditingController _searchController = TextEditingController();
  String _searchQuery = '';
  CourseFilter _selectedFilter = CourseFilter.all;
  CourseSortBy _sortBy = CourseSortBy.newest;
  bool _isGridView = false;

  @override
  void initState() {
    super.initState();
    _tabController = TabController(length: 4, vsync: this);
    _loadCourses();
  }

  @override
  void dispose() {
    _tabController.dispose();
    _searchController.dispose();
    super.dispose();
  }

  Future<void> _loadCourses() async {
    try {
      await ref.read(courseProvider.notifier).loadCourses();
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text('Failed to load courses: ${e.toString()}'),
            backgroundColor: Theme.of(context).colorScheme.error,
          ),
        );
      }
    }
  }

  Future<void> _refreshCourses() async {
    await _loadCourses();
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final authState = ref.watch(authProvider);
    
    return Scaffold(
      backgroundColor: theme.colorScheme.surface,
      appBar: _buildAppBar(theme),
      body: Column(
        children: [
          // Search and Filter Section
          _buildSearchAndFilter(theme),
          
          // Tabs
          _buildTabs(theme),
          
          // Course List
          Expanded(
            child: TabBarView(
              controller: _tabController,
              children: [
                _buildCourseList(CourseStatus.all),
                _buildCourseList(CourseStatus.active),
                _buildCourseList(CourseStatus.draft),
                _buildCourseList(CourseStatus.archived),
              ],
            ),
          ),
        ],
      ),
      floatingActionButton: FloatingActionButton.extended(
        onPressed: () => context.pushCreateCourse(),
        icon: const Icon(Icons.add),
        label: const Text('Create Course'),
        backgroundColor: theme.colorScheme.primary,
        foregroundColor: theme.colorScheme.onPrimary,
      ),
    );
  }

  PreferredSizeWidget _buildAppBar(ThemeData theme) {
    return AppBar(
      backgroundColor: theme.colorScheme.primary,
      foregroundColor: theme.colorScheme.onPrimary,
      elevation: 0,
      title: const Text(
        'My Courses',
        style: TextStyle(fontWeight: FontWeight.bold),
      ),
      actions: [
        IconButton(
          icon: Icon(_isGridView ? Icons.view_list : Icons.grid_view),
          onPressed: () {
            setState(() {
              _isGridView = !_isGridView;
            });
          },
        ),
        PopupMenuButton<CourseSortBy>(
          icon: const Icon(Icons.sort),
          onSelected: (CourseSortBy sortBy) {
            setState(() {
              _sortBy = sortBy;
            });
            _loadCourses();
          },
          itemBuilder: (context) => [
            const PopupMenuItem(
              value: CourseSortBy.newest,
              child: Text('Newest First'),
            ),
            const PopupMenuItem(
              value: CourseSortBy.oldest,
              child: Text('Oldest First'),
            ),
            const PopupMenuItem(
              value: CourseSortBy.alphabetical,
              child: Text('A-Z'),
            ),
            const PopupMenuItem(
              value: CourseSortBy.students,
              child: Text('Most Students'),
            ),
          ],
        ),
      ],
    );
  }

  Widget _buildSearchAndFilter(ThemeData theme) {
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: theme.colorScheme.surface,
        boxShadow: [
          BoxShadow(
            color: theme.shadowColor.withOpacity(0.1),
            blurRadius: 4,
            offset: const Offset(0, 2),
          ),
        ],
      ),
      child: Column(
        children: [
          // Search Bar
          SearchTextField(
            controller: _searchController,
            hintText: 'Search courses...',
            onChanged: (value) {
              setState(() {
                _searchQuery = value;
              });
              // TODO: Implement search debouncing
            },
          ),
          
          const SizedBox(height: 12),
          
          // Filter Chips
          SingleChildScrollView(
            scrollDirection: Axis.horizontal,
            child: Row(
              children: CourseFilter.values.map((filter) {
                return Padding(
                  padding: const EdgeInsets.only(right: 8),
                  child: CourseFilterChip(
                    label: filter.label,
                    isSelected: _selectedFilter == filter,
                    onSelected: (selected) {
                      if (selected) {
                        setState(() {
                          _selectedFilter = filter;
                        });
                        _loadCourses();
                      }
                    },
                  ),
                );
              }).toList(),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildTabs(ThemeData theme) {
    return Container(
      color: theme.colorScheme.surface,
      child: TabBar(
        controller: _tabController,
        labelColor: theme.colorScheme.primary,
        unselectedLabelColor: theme.colorScheme.onSurface.withOpacity(0.6),
        indicatorColor: theme.colorScheme.primary,
        tabs: const [
          Tab(text: 'All'),
          Tab(text: 'Active'),
          Tab(text: 'Draft'),
          Tab(text: 'Archived'),
        ],
      ),
    );
  }

  Widget _buildCourseList(CourseStatus status) {
    final courseState = ref.watch(courseProvider);
    
    if (courseState.isLoading) {
      return const Center(
        child: Padding(
          padding: EdgeInsets.all(32.0),
          child: CircularProgressIndicator(),
        ),
      );
    }
    
    if (courseState.error != null) {
      return Center(
        child: Padding(
          padding: const EdgeInsets.all(16.0),
          child: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              Icon(
                Icons.error_outline,
                color: Theme.of(context).colorScheme.error,
                size: 48,
              ),
              const SizedBox(height: 16),
              Text(
                'Failed to load courses',
                style: Theme.of(context).textTheme.titleMedium?.copyWith(
                  color: Theme.of(context).colorScheme.error,
                ),
              ),
              const SizedBox(height: 8),
              Text(
                courseState.error!,
                style: Theme.of(context).textTheme.bodyMedium,
                textAlign: TextAlign.center,
              ),
              const SizedBox(height: 16),
              ElevatedButton(
                onPressed: _loadCourses,
                child: const Text('Retry'),
              ),
            ],
          ),
        ),
      );
    }
    
    // Filter courses by status
    List<Course> courses;
    if (status == CourseStatus.all) {
      courses = courseState.courses;
    } else {
      courses = courseState.courses.where((course) {
        switch (status) {
          case CourseStatus.active:
            return course.status == 'published' || course.status == 'active';
          case CourseStatus.draft:
            return course.status == 'draft';
          case CourseStatus.archived:
            return course.status == 'archived';
          default:
            return true;
        }
      }).toList();
    }
    
    if (courses.isEmpty) {
      return _buildEmptyState(status);
    }

    return RefreshIndicator(
      onRefresh: _refreshCourses,
      child: _isGridView
          ? _buildGridView(courses)
          : _buildListView(courses),
    );
  }

  Widget _buildListView(List<Course> courses) {
    return ListView.builder(
      padding: const EdgeInsets.all(16),
      itemCount: courses.length,
      itemBuilder: (context, index) {
        final course = courses[index];
        return Padding(
          padding: const EdgeInsets.only(bottom: 16),
          child: CourseCard(
            course: _convertToCourseData(course),
            onTap: () => _navigateToCourseDetail(course),
            onEdit: () => _editCourse(course),
            onDelete: () => _deleteCourse(course),
          ),
        );
      },
    );
  }

  Widget _buildGridView(List<Course> courses) {
    return GridView.builder(
      padding: const EdgeInsets.all(16),
      gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
        crossAxisCount: 2,
        crossAxisSpacing: 16,
        mainAxisSpacing: 16,
        childAspectRatio: 0.75,
      ),
      itemCount: courses.length,
      itemBuilder: (context, index) {
        final course = courses[index];
        return CourseCard.grid(
          course: _convertToCourseData(course),
          onTap: () => _navigateToCourseDetail(course),
          onEdit: () => _editCourse(course),
          onDelete: () => _deleteCourse(course),
        );
      },
    );
  }

  Widget _buildEmptyState(CourseStatus status) {
    String title;
    String subtitle;
    IconData icon;

    switch (status) {
      case CourseStatus.all:
        title = 'No courses yet';
        subtitle = 'Create your first course to get started';
        icon = Icons.school_outlined;
        break;
      case CourseStatus.active:
        title = 'No active courses';
        subtitle = 'Publish a course to see it here';
        icon = Icons.play_circle_outline;
        break;
      case CourseStatus.draft:
        title = 'No draft courses';
        subtitle = 'Courses in progress will appear here';
        icon = Icons.edit_outlined;
        break;
      case CourseStatus.archived:
        title = 'No archived courses';
        subtitle = 'Archived courses will appear here';
        icon = Icons.archive_outlined;
        break;
    }

    return Center(
      child: Padding(
        padding: const EdgeInsets.all(32),
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Icon(
              icon,
              size: 80,
              color: Theme.of(context).colorScheme.onSurface.withOpacity(0.3),
            ),
            const SizedBox(height: 24),
            Text(
              title,
              style: Theme.of(context).textTheme.headlineSmall?.copyWith(
                fontWeight: FontWeight.bold,
              ),
              textAlign: TextAlign.center,
            ),
            const SizedBox(height: 8),
            Text(
              subtitle,
              style: Theme.of(context).textTheme.bodyLarge?.copyWith(
                color: Theme.of(context).colorScheme.onSurface.withOpacity(0.6),
              ),
              textAlign: TextAlign.center,
            ),
            if (status == CourseStatus.all) ..[
              const SizedBox(height: 32),
              CustomButton.primary(
                text: 'Create Your First Course',
                icon: Icons.add,
                onPressed: () => context.pushCreateCourse(),
              ),
            ],
          ],
        ),
      ),
    );
  }



  // Convert Course model to CourseData for UI compatibility
  CourseData _convertToCourseData(Course course) {
    return CourseData(
      id: course.id,
      title: course.title,
      description: course.description,
      thumbnail: course.thumbnail,
      status: _mapCourseStatus(course.status),
      studentCount: course.enrolledStudents?.length ?? 0,
      lessonCount: course.lessons?.length ?? 0,
      duration: course.duration ?? 'N/A',
      price: course.price ?? 0.0,
      rating: course.averageRating ?? 0.0,
      createdAt: course.createdAt,
    );
  }
  
  CourseStatus _mapCourseStatus(String status) {
    switch (status.toLowerCase()) {
      case 'published':
      case 'active':
        return CourseStatus.active;
      case 'draft':
        return CourseStatus.draft;
      case 'archived':
        return CourseStatus.archived;
      default:
        return CourseStatus.draft;
    }
  }
  
  void _navigateToCourseDetail(Course course) {
    context.pushCourseDetail(course.id);
  }
  
  void _editCourse(Course course) {
    context.pushEditCourse(course.id);
  }
  
  void _deleteCourse(Course course) {
    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('Delete Course'),
        content: Text('Are you sure you want to delete "${course.title}"?'),
        actions: [
          TextButton(
            onPressed: () => Navigator.of(context).pop(),
            child: const Text('Cancel'),
          ),
          TextButton(
            onPressed: () {
              Navigator.of(context).pop();
              ref.read(courseProvider.notifier).deleteCourse(course.id);
            },
            style: TextButton.styleFrom(
              foregroundColor: Theme.of(context).colorScheme.error,
            ),
            child: const Text('Delete'),
          ),
        ],
      ),
    );
  }
}

// Enums and Data Classes
enum CourseStatus {
  all,
  active,
  draft,
  archived,
}

enum CourseFilter {
  all,
  free,
  paid,
  popular,
  recent,
}

enum CourseSortBy {
  newest,
  oldest,
  alphabetical,
  students,
}

extension CourseFilterExtension on CourseFilter {
  String get label {
    switch (this) {
      case CourseFilter.all:
        return 'All';
      case CourseFilter.free:
        return 'Free';
      case CourseFilter.paid:
        return 'Paid';
      case CourseFilter.popular:
        return 'Popular';
      case CourseFilter.recent:
        return 'Recent';
    }
  }
}

class CourseData {
  final String id;
  final String title;
  final String description;
  final String? thumbnail;
  final CourseStatus status;
  final int studentCount;
  final int lessonCount;
  final String duration;
  final double price;
  final double rating;
  final DateTime createdAt;
  final DateTime? updatedAt;
  final List<String>? tags;
  final String? category;

  const CourseData({
    required this.id,
    required this.title,
    required this.description,
    this.thumbnail,
    required this.status,
    required this.studentCount,
    required this.lessonCount,
    required this.duration,
    required this.price,
    required this.rating,
    required this.createdAt,
    this.updatedAt,
    this.tags,
    this.category,
  });

  bool get isFree => price == 0;
  bool get isPopular => studentCount > 50 || rating > 4.5;
  bool get isRecent => DateTime.now().difference(createdAt).inDays < 30;

  String get statusLabel {
    switch (status) {
      case CourseStatus.active:
        return 'Published';
      case CourseStatus.draft:
        return 'Draft';
      case CourseStatus.archived:
        return 'Archived';
      case CourseStatus.all:
        return '';
    }
  }

  Color get statusColor {
    switch (status) {
      case CourseStatus.active:
        return Colors.green;
      case CourseStatus.draft:
        return Colors.orange;
      case CourseStatus.archived:
        return Colors.grey;
      case CourseStatus.all:
        return Colors.blue;
    }
  }
}