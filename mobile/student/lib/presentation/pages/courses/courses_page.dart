import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../../data/models/models.dart';
import '../../providers/course_provider.dart';
import '../../widgets/common/loading_widget.dart';

import '../../../core/utils/logger.dart';

/// Courses page for browsing and managing enrolled courses
class CoursesPage extends ConsumerStatefulWidget {
  const CoursesPage({super.key});

  @override
  ConsumerState<CoursesPage> createState() => _CoursesPageState();
}

class _CoursesPageState extends ConsumerState<CoursesPage>
    with SingleTickerProviderStateMixin {
  late TabController _tabController;
  final TextEditingController _searchController = TextEditingController();
  final AppLogger _logger = AppLogger();
  bool _isLoading = false;
  String _searchQuery = '';
  String? _selectedCategory;
  CourseLevel? _selectedLevel;

  @override
  void initState() {
    super.initState();
    _tabController = TabController(length: 3, vsync: this);
    
    // Load initial data
    WidgetsBinding.instance.addPostFrameCallback((_) {
      _loadInitialData();
    });
  }

  Future<void> _loadInitialData() async {
    final courseNotifier = ref.read(courseProvider.notifier);
    await Future.wait([
      courseNotifier.loadCourses(),
      courseNotifier.loadFeaturedCourses(),
      courseNotifier.loadEnrolledCourses(),
      courseNotifier.loadCategories(),
    ]);
  }

  @override
  void dispose() {
    _tabController.dispose();
    _searchController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final courseState = ref.watch(courseProvider);
    final theme = Theme.of(context);

    return LoadingOverlay(
      isLoading: _isLoading || courseState.isLoading,
      child: Scaffold(
        appBar: AppBar(
          title: const Text('Courses'),
          centerTitle: true,
          actions: [
            IconButton(
              onPressed: _showSearchDialog,
              icon: const Icon(Icons.search),
            ),
            IconButton(
              onPressed: _showFilterDialog,
              icon: const Icon(Icons.filter_list),
            ),
          ],
          bottom: TabBar(
            controller: _tabController,
            tabs: const [
              Tab(text: 'All Courses'),
              Tab(text: 'My Courses'),
              Tab(text: 'Completed'),
            ],
          ),
        ),
        body: courseState.error != null
            ? CustomErrorWidget(
                message: courseState.error!,
                onRetry: _loadInitialData,
              )
            : TabBarView(
                controller: _tabController,
                children: [
                  _buildAllCoursesTab(),
                  _buildMyCoursesTab(),
                  _buildCompletedCoursesTab(),
                ],
              ),
      ),
    );
  }

  void _showSearchDialog() {
    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('Search Courses'),
        content: TextField(
          controller: _searchController,
          decoration: const InputDecoration(
            hintText: 'Enter course title, instructor, or keywords...',
            prefixIcon: Icon(Icons.search),
          ),
          autofocus: true,
          onSubmitted: (value) {
            Navigator.of(context).pop();
            _performSearch(value);
          },
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.of(context).pop(),
            child: const Text('Cancel'),
          ),
          ElevatedButton(
            onPressed: () {
              Navigator.of(context).pop();
              _performSearch(_searchController.text);
            },
            child: const Text('Search'),
          ),
        ],
      ),
    );
  }

  void _showFilterDialog() {
    final categories = ref.read(courseCategoriesProvider).value ?? [];
    
    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('Filter Courses'),
        content: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Text('Category:', style: TextStyle(fontWeight: FontWeight.bold)),
            const SizedBox(height: 8),
            DropdownButtonFormField<String>(
              value: _selectedCategory,
              decoration: const InputDecoration(
                hintText: 'Select category',
                border: OutlineInputBorder(),
              ),
              items: [
                const DropdownMenuItem(value: null, child: Text('All Categories')),
                ...categories.map((category) => DropdownMenuItem(
                  value: category['name'],
                  child: Text(category['name']),
                )),
              ],
              onChanged: (value) => setState(() => _selectedCategory = value),
            ),
            const SizedBox(height: 16),
            const Text('Level:', style: TextStyle(fontWeight: FontWeight.bold)),
            const SizedBox(height: 8),
            DropdownButtonFormField<CourseLevel>(
              value: _selectedLevel,
              decoration: const InputDecoration(
                hintText: 'Select level',
                border: OutlineInputBorder(),
              ),
              items: [
                const DropdownMenuItem(value: null, child: Text('All Levels')),
                ...CourseLevel.values.map((level) => DropdownMenuItem(
                  value: level,
                  child: Text(level.value.toUpperCase()),
                )),
              ],
              onChanged: (value) => setState(() => _selectedLevel = value),
            ),
          ],
        ),
        actions: [
          TextButton(
            onPressed: () {
              setState(() {
                _selectedCategory = null;
                _selectedLevel = null;
              });
              Navigator.of(context).pop();
              _applyFilters();
            },
            child: const Text('Clear'),
          ),
          ElevatedButton(
            onPressed: () {
              Navigator.of(context).pop();
              _applyFilters();
            },
            child: const Text('Apply'),
          ),
        ],
      ),
    );
  }

  Future<void> _performSearch(String query) async {
    setState(() {
      _searchQuery = query;
      _isLoading = true;
    });

    try {
      final courseNotifier = ref.read(courseProvider.notifier);
      await courseNotifier.searchCourses(
        query: query,
        category: _selectedCategory,
        level: _selectedLevel,
      );
    } catch (e) {
      _logger.error('Search failed: $e');
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('Search failed: $e')),
        );
      }
    } finally {
      if (mounted) {
        setState(() => _isLoading = false);
      }
    }
  }

  Future<void> _applyFilters() async {
    setState(() => _isLoading = true);

    try {
      final courseNotifier = ref.read(courseProvider.notifier);
      await courseNotifier.loadCourses(
        category: _selectedCategory,
        level: _selectedLevel,
      );
    } catch (e) {
      _logger.error('Filter failed: $e');
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('Filter failed: $e')),
        );
      }
    } finally {
      if (mounted) {
        setState(() => _isLoading = false);
      }
    }
  }

  Widget _buildAllCoursesTab() {
    final courseState = ref.watch(courseProvider);
    final categories = ref.watch(courseCategoriesProvider).value ?? [];
    final featuredCourses = ref.watch(featuredCoursesProvider).value ?? [];
    final allCourses = courseState.courses;

    return RefreshIndicator(
      onRefresh: () async {
        await _loadInitialData();
      },
      child: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          // Search Results Header
          if (_searchQuery.isNotEmpty) ..[
            _buildSearchResultsHeader(),
            const SizedBox(height: 16),
          ],

          // Categories Section
          if (_searchQuery.isEmpty) ..[
            _buildSectionHeader('Categories', onViewAll: () => _showAllCategories()),
            const SizedBox(height: 12),
            _buildCategoriesGrid(categories),
            const SizedBox(height: 24),
          ],

          // Featured Courses
          if (_searchQuery.isEmpty && featuredCourses.isNotEmpty) ..[
            _buildSectionHeader('Featured Courses', onViewAll: () => _showFeaturedCourses()),
            const SizedBox(height: 12),
            _buildFeaturedCourses(featuredCourses),
            const SizedBox(height: 24),
          ],

          // All Courses
          _buildSectionHeader(
            _searchQuery.isNotEmpty ? 'Search Results (${allCourses.length})' : 'All Courses',
          ),
          const SizedBox(height: 12),
          _buildCoursesList(allCourses.map((course) => {
            '_id': course.id,
            'title': course.title,
            'description': course.description,
            'thumbnail': course.thumbnailUrl,
            'instructor': course.instructorName,
            'rating': course.rating,
            'averageRating': course.rating,
            'enrollmentCount': course.enrollmentCount,
            'price': course.price,
            'level': course.level?.value ?? 'Beginner',
            'duration': course.duration,
          }).toList()),
        ],
      ),
    );
  }

  Widget _buildMyCoursesTab() {
    final enrolledCourses = ref.watch(enrolledCoursesProvider).value ?? [];
    final continueLearning = enrolledCourses.where((course) => 
      course.progress != null && course.progress!.completionPercentage < 100
    ).toList();

    // Convert CourseModel list to Map list for _buildEnrolledCourses
    final enrolledCoursesMap = enrolledCourses.map((course) => {
      'id': course.id,
      'title': course.title,
      'description': course.description,
      'thumbnailUrl': course.thumbnailUrl,
      'instructorName': course.instructorName,
      'rating': course.rating,
      'enrollmentCount': course.enrollmentCount,
      'progress': course.progress?.completionPercentage ?? 0.0,
    }).toList();

    return RefreshIndicator(
      onRefresh: () async {
        ref.invalidate(enrolledCoursesProvider);
      },
      child: enrolledCourses.isEmpty
          ? _buildEmptyEnrolledState()
          : ListView(
              padding: const EdgeInsets.all(16),
              children: [
                // Continue Learning Section
                if (continueLearning.isNotEmpty) ..[
                  _buildSectionHeader('Continue Learning'),
                  const SizedBox(height: 12),
                  _buildContinueLearningCards(continueLearning.map((course) => {
                    '_id': course.id,
                    'title': course.title,
                    'progress': {
                      'completionPercentage': course.progress?.completionPercentage ?? 0.0,
                    },
                  }).toList()),
                  const SizedBox(height: 24),
                ],

                // Enrolled Courses
                _buildSectionHeader('Enrolled Courses'),
                const SizedBox(height: 12),
                _buildEnrolledCourses(enrolledCoursesMap),
              ],
            ),
    );
  }

  Widget _buildCompletedCoursesTab() {
    final enrolledCourses = ref.watch(enrolledCoursesProvider).value ?? [];
    final completedCourses = enrolledCourses.where((course) => 
      course.progress != null && course.progress!.completionPercentage >= 100
    ).toList();

    // Convert CourseModel list to Map list for _buildCompletedCoursesList
    final completedCoursesMap = completedCourses.map((course) => {
      'id': course.id,
      'title': course.title,
      'description': course.description,
      'thumbnailUrl': course.thumbnailUrl,
      'instructorName': course.instructorName,
      'rating': course.rating,
      'enrollmentCount': course.enrollmentCount,
      'completedAt': course.progress?.completedAt?.toIso8601String(),
    }).toList();

    return RefreshIndicator(
      onRefresh: () async {
        ref.invalidate(enrolledCoursesProvider);
      },
      child: completedCourses.isEmpty
          ? _buildEmptyCompletedState()
          : ListView(
              padding: const EdgeInsets.all(16),
              children: [
                _buildSectionHeader('Completed Courses'),
                const SizedBox(height: 12),
                _buildCompletedCoursesList(completedCoursesMap),
              ],
            ),
    );
  }

  Widget _buildSectionHeader(String title, {VoidCallback? onViewAll}) {
    return Row(
      mainAxisAlignment: MainAxisAlignment.spaceBetween,
      children: [
        Text(
          title,
          style: Theme.of(context).textTheme.titleLarge?.copyWith(
            fontWeight: FontWeight.bold,
          ),
        ),
        if (onViewAll != null)
          TextButton(
            onPressed: onViewAll,
            child: const Text('View All'),
          ),
      ],
    );
  }

  Widget _buildSearchResultsHeader() {
    return Container(
      padding: const EdgeInsets.all(12),
      decoration: BoxDecoration(
        color: Theme.of(context).colorScheme.primary.withOpacity(0.1),
        borderRadius: BorderRadius.circular(8),
        border: Border.all(color: Theme.of(context).colorScheme.primary.withOpacity(0.3)),
      ),
      child: Row(
        children: [
          Icon(Icons.search, color: Theme.of(context).colorScheme.primary),
          const SizedBox(width: 8),
          Expanded(
            child: Text(
              'Search results for "$_searchQuery"',
              style: TextStyle(
                color: Theme.of(context).colorScheme.primary,
                fontWeight: FontWeight.w500,
              ),
            ),
          ),
          IconButton(
            onPressed: () {
              setState(() {
                _searchQuery = '';
                _searchController.clear();
              });
              _loadInitialData();
            },
            icon: Icon(Icons.close, color: Theme.of(context).colorScheme.primary),
            constraints: const BoxConstraints(),
            padding: EdgeInsets.zero,
          ),
        ],
      ),
    );
  }

  Widget _buildEmptyEnrolledState() {
    return Center(
      child: Padding(
        padding: const EdgeInsets.all(32),
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Icon(
              Icons.school_outlined,
              size: 80,
              color: Colors.grey[400],
            ),
            const SizedBox(height: 16),
            Text(
              'No Enrolled Courses',
              style: Theme.of(context).textTheme.headlineSmall?.copyWith(
                color: Colors.grey[600],
                fontWeight: FontWeight.bold,
              ),
            ),
            const SizedBox(height: 8),
            Text(
              'Start your learning journey by enrolling in courses from the "All Courses" tab.',
              textAlign: TextAlign.center,
              style: Theme.of(context).textTheme.bodyMedium?.copyWith(
                color: Colors.grey[600],
              ),
            ),
            const SizedBox(height: 24),
            ElevatedButton(
              onPressed: () => _tabController.animateTo(0),
              child: const Text('Browse Courses'),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildEmptyCompletedState() {
    return Center(
      child: Padding(
        padding: const EdgeInsets.all(32),
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Icon(
              Icons.emoji_events_outlined,
              size: 80,
              color: Colors.grey[400],
            ),
            const SizedBox(height: 16),
            Text(
              'No Completed Courses',
              style: Theme.of(context).textTheme.headlineSmall?.copyWith(
                color: Colors.grey[600],
                fontWeight: FontWeight.bold,
              ),
            ),
            const SizedBox(height: 8),
            Text(
              'Complete your enrolled courses to see them here and earn certificates.',
              textAlign: TextAlign.center,
              style: Theme.of(context).textTheme.bodyMedium?.copyWith(
                color: Colors.grey[600],
              ),
            ),
            const SizedBox(height: 24),
            ElevatedButton(
              onPressed: () => _tabController.animateTo(1),
              child: const Text('Continue Learning'),
            ),
          ],
        ),
      ),
    );
  }

  void _showAllCategories() {
    // TODO: Navigate to categories page
    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(content: Text('Categories page coming soon!')),
    );
  }

  void _showFeaturedCourses() {
    // TODO: Navigate to featured courses page
    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(content: Text('Featured courses page coming soon!')),
    );
  }

  Widget _buildCategoriesGrid(List<Map<String, dynamic>> categories) {
    final categoryIcons = {
      'Programming': Icons.code,
      'Design': Icons.palette,
      'Business': Icons.business,
      'Marketing': Icons.campaign,
      'Science': Icons.science,
      'Mathematics': Icons.calculate,
      'Language': Icons.language,
      'Arts': Icons.brush,
      'Music': Icons.music_note,
      'Health': Icons.health_and_safety,
    };

    final categoryColors = [
      Colors.blue,
      Colors.purple,
      Colors.green,
      Colors.orange,
      Colors.red,
      Colors.teal,
      Colors.indigo,
      Colors.pink,
      Colors.amber,
      Colors.cyan,
    ];

    return SizedBox(
      height: 100,
      child: ListView.builder(
        scrollDirection: Axis.horizontal,
        itemCount: categories.length,
        itemBuilder: (context, index) {
          final category = categories[index];
          final categoryName = category['name'] as String;
          final icon = categoryIcons[categoryName] ?? Icons.category;
          final color = categoryColors[index % categoryColors.length];
          
          return GestureDetector(
            onTap: () => _filterByCategory(categoryName),
            child: Container(
              width: 80,
              margin: const EdgeInsets.only(right: 12),
              child: Column(
                children: [
                  Container(
                    width: 60,
                    height: 60,
                    decoration: BoxDecoration(
                      color: color.withOpacity(0.1),
                      borderRadius: BorderRadius.circular(16),
                      border: _selectedCategory == categoryName
                          ? Border.all(color: color, width: 2)
                          : null,
                    ),
                    child: Icon(
                      icon,
                      color: color,
                      size: 28,
                    ),
                  ),
                  const SizedBox(height: 8),
                  Text(
                    categoryName,
                    style: Theme.of(context).textTheme.bodySmall?.copyWith(
                      fontWeight: _selectedCategory == categoryName
                          ? FontWeight.bold
                          : FontWeight.normal,
                      color: _selectedCategory == categoryName
                          ? color
                          : null,
                    ),
                    textAlign: TextAlign.center,
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                  ),
                ],
              ),
            ),
          );
        },
      ),
    );
  }

  void _filterByCategory(String categoryName) {
    setState(() {
      _selectedCategory = _selectedCategory == categoryName ? null : categoryName;
    });
    _applyFilters();
  }

  Widget _buildFeaturedCourses(List<Map<String, dynamic>> featuredCourses) {
    return SizedBox(
      height: 200,
      child: ListView.builder(
        scrollDirection: Axis.horizontal,
        itemCount: featuredCourses.length,
        itemBuilder: (context, index) {
          final course = featuredCourses[index];
          return _buildFeaturedCourseCard(course);
        },
      ),
    );
  }

  Widget _buildFeaturedCourseCard(Map<String, dynamic> course) {
    return GestureDetector(
      onTap: () => context.go('/course-detail/${course['_id']}'),
      child: Container(
        width: 280,
        margin: const EdgeInsets.only(right: 16),
        decoration: BoxDecoration(
          color: Colors.white,
          borderRadius: BorderRadius.circular(12),
          boxShadow: [
            BoxShadow(
              color: Colors.grey.withOpacity(0.1),
              spreadRadius: 1,
              blurRadius: 4,
              offset: const Offset(0, 2),
            ),
          ],
        ),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // Course Image
            Container(
              height: 140,
              decoration: BoxDecoration(
                color: Colors.grey[200],
                borderRadius: const BorderRadius.vertical(top: Radius.circular(12)),
                image: course['thumbnail'] != null
                    ? DecorationImage(
                        image: NetworkImage(course['thumbnail']),
                        fit: BoxFit.cover,
                      )
                    : null,
              ),
              child: course['thumbnail'] == null
                  ? const Center(
                      child: Icon(Icons.play_circle_outline, size: 40, color: Colors.grey),
                    )
                  : Stack(
                      children: [
                        if (course['isFeatured'] == true)
                          Positioned(
                            top: 8,
                            left: 8,
                            child: Container(
                              padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                              decoration: BoxDecoration(
                                color: Colors.orange,
                                borderRadius: BorderRadius.circular(12),
                              ),
                              child: const Text(
                                'Featured',
                                style: TextStyle(
                                  color: Colors.white,
                                  fontSize: 12,
                                  fontWeight: FontWeight.bold,
                                ),
                              ),
                            ),
                          ),
                        const Center(
                          child: Icon(
                            Icons.play_circle_outline,
                            size: 40,
                            color: Colors.white,
                          ),
                        ),
                      ],
                    ),
            ),
            Padding(
              padding: const EdgeInsets.all(12),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    course['title'] ?? 'Course Title',
                    style: const TextStyle(
                      fontSize: 16,
                      fontWeight: FontWeight.bold,
                    ),
                    maxLines: 2,
                    overflow: TextOverflow.ellipsis,
                  ),
                  const SizedBox(height: 4),
                  Text(
                    course['instructor']?['name'] ?? course['instructor'] ?? 'Instructor Name',
                    style: TextStyle(
                      fontSize: 14,
                      color: Colors.grey[600],
                    ),
                  ),
                  const SizedBox(height: 8),
                  Row(
                    children: [
                      Icon(Icons.star, size: 16, color: Colors.amber[600]),
                      const SizedBox(width: 4),
                      Text(
                        (course['averageRating'] ?? course['rating'] ?? 4.5).toStringAsFixed(1),
                        style: const TextStyle(fontSize: 14),
                      ),
                      const SizedBox(width: 4),
                      Text(
                        '(${course['totalRatings'] ?? course['enrollmentCount'] ?? 0})',
                        style: TextStyle(
                          fontSize: 12,
                          color: Colors.grey[600],
                        ),
                      ),
                      const Spacer(),
                      if (course['price'] != null && course['price'] > 0)
                        Text(
                          '\$${course['price'].toStringAsFixed(2)}',
                          style: const TextStyle(
                            fontSize: 16,
                            fontWeight: FontWeight.bold,
                            color: Colors.green,
                          ),
                        )
                      else
                        const Text(
                          'Free',
                          style: TextStyle(
                            fontSize: 16,
                            fontWeight: FontWeight.bold,
                            color: Colors.green,
                          ),
                        ),
                    ],
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildContinueLearningCards(List<Map<String, dynamic>> continueLearning) {
    return SizedBox(
      height: 120,
      child: ListView.builder(
        scrollDirection: Axis.horizontal,
        itemCount: continueLearning.length,
        itemBuilder: (context, index) {
          final course = continueLearning[index];
          final progress = course['progress']?['completionPercentage'] ?? 0.0;
          final progressValue = progress / 100.0;
          
          return GestureDetector(
            onTap: () => context.go('/course-detail/${course['_id']}'),
            child: Container(
              width: 280,
              margin: const EdgeInsets.only(right: 16),
              padding: const EdgeInsets.all(16),
              decoration: BoxDecoration(
                gradient: LinearGradient(
                  colors: [
                    Theme.of(context).colorScheme.primary,
                    Theme.of(context).colorScheme.primary.withOpacity(0.7),
                  ],
                ),
                borderRadius: BorderRadius.circular(16),
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    course['title'] ?? 'Course Title',
                    style: const TextStyle(
                      color: Colors.white,
                      fontSize: 16,
                      fontWeight: FontWeight.bold,
                    ),
                    maxLines: 2,
                    overflow: TextOverflow.ellipsis,
                  ),
                  const SizedBox(height: 8),
                  Text(
                    'Progress: ${progress.toInt()}%',
                    style: const TextStyle(
                      color: Colors.white70,
                      fontSize: 14,
                    ),
                  ),
                  const SizedBox(height: 8),
                  LinearProgressIndicator(
                    value: progressValue,
                    backgroundColor: Colors.white30,
                    valueColor: const AlwaysStoppedAnimation<Color>(Colors.white),
                  ),
                ],
              ),
            ),
          );
        },
      ),
    );
  }

  Widget _buildCoursesList(List<Map<String, dynamic>> courses) {
    if (courses.isEmpty) {
      return Center(
        child: Padding(
          padding: const EdgeInsets.all(32),
          child: Column(
            children: [
              Icon(
                Icons.search_off,
                size: 64,
                color: Colors.grey[400],
              ),
              const SizedBox(height: 16),
              Text(
                'No courses found',
                style: Theme.of(context).textTheme.titleLarge?.copyWith(
                  color: Colors.grey[600],
                ),
              ),
              const SizedBox(height: 8),
              Text(
                'Try adjusting your search or filters',
                style: Theme.of(context).textTheme.bodyMedium?.copyWith(
                  color: Colors.grey[600],
                ),
              ),
            ],
          ),
        ),
      );
    }

    return Column(
      children: courses.map((course) => Container(
        margin: const EdgeInsets.only(bottom: 16),
        child: _buildCourseListItem(course),
      )).toList(),
    );
  }

  Widget _buildEnrolledCourses(List<Map<String, dynamic>> enrolledCourses) {
    return Column(
      children: enrolledCourses.map((course) => Container(
        margin: const EdgeInsets.only(bottom: 16),
        child: _buildEnrolledCourseItem(course),
      )).toList(),
    );
  }

  Widget _buildCompletedCoursesList(List<Map<String, dynamic>> completedCourses) {
    return Column(
      children: completedCourses.map((course) => Container(
        margin: const EdgeInsets.only(bottom: 16),
        child: _buildCompletedCourseItem(course),
      )).toList(),
    );
  }

  Widget _buildCourseCard(Map<String, dynamic> course) {
    final title = course['title'] ?? 'Course Title';
    final instructor = course['instructor']?['name'] ?? course['instructor'] ?? 'Instructor Name';
    final rating = (course['averageRating'] ?? course['rating'] ?? 4.5).toDouble();
    final price = course['price'] ?? 0.0;
    final imageUrl = course['thumbnail'];
    final isFeatured = course['isFeatured'] == true;
    final enrollmentCount = course['enrollmentCount'] ?? 0;
    final level = course['level'] ?? 'Beginner';
    
    return GestureDetector(
      onTap: () => context.go('/course-detail/${course['_id']}'),
      child: Container(
        width: 200,
        margin: const EdgeInsets.only(right: 16),
        decoration: BoxDecoration(
          color: Theme.of(context).cardColor,
          borderRadius: BorderRadius.circular(16),
          boxShadow: [
            BoxShadow(
              color: Colors.black.withOpacity(0.1),
              blurRadius: 8,
              offset: const Offset(0, 2),
            ),
          ],
        ),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // Course Image
            Stack(
              children: [
                Container(
                  height: 100,
                  decoration: BoxDecoration(
                    color: Theme.of(context).colorScheme.primary.withOpacity(0.1),
                    borderRadius: const BorderRadius.vertical(top: Radius.circular(16)),
                    image: imageUrl != null
                        ? DecorationImage(
                            image: NetworkImage(imageUrl),
                            fit: BoxFit.cover,
                          )
                        : null,
                  ),
                  child: imageUrl == null
                      ? Center(
                          child: Icon(
                            Icons.play_circle_outline,
                            size: 40,
                            color: Theme.of(context).colorScheme.primary,
                          ),
                        )
                      : const Center(
                          child: Icon(
                            Icons.play_circle_outline,
                            size: 40,
                            color: Colors.white,
                          ),
                        ),
                ),
                if (isFeatured)
                  Positioned(
                    top: 8,
                    left: 8,
                    child: Container(
                      padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                      decoration: BoxDecoration(
                        color: Colors.orange,
                        borderRadius: BorderRadius.circular(12),
                      ),
                      child: const Text(
                        'Featured',
                        style: TextStyle(
                          color: Colors.white,
                          fontSize: 12,
                          fontWeight: FontWeight.bold,
                        ),
                      ),
                    ),
                  ),
              ],
            ),
            
            Padding(
              padding: const EdgeInsets.all(12),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    title,
                    style: Theme.of(context).textTheme.titleSmall?.copyWith(
                      fontWeight: FontWeight.bold,
                    ),
                    maxLines: 2,
                    overflow: TextOverflow.ellipsis,
                  ),
                  const SizedBox(height: 4),
                  Text(
                    instructor,
                    style: Theme.of(context).textTheme.bodySmall?.copyWith(
                      color: Colors.grey[600],
                    ),
                  ),
                  const SizedBox(height: 8),
                  Row(
                    children: [
                      Icon(
                        Icons.star,
                        size: 16,
                        color: Colors.amber[600],
                      ),
                      const SizedBox(width: 2),
                      Text(
                        rating.toStringAsFixed(1),
                        style: Theme.of(context).textTheme.bodySmall,
                      ),
                      const SizedBox(width: 4),
                      Text(
                        '($enrollmentCount)',
                        style: TextStyle(
                          fontSize: 10,
                          color: Colors.grey[600],
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 4),
                  Row(
                    children: [
                      Container(
                        padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
                        decoration: BoxDecoration(
                          color: Theme.of(context).colorScheme.primary.withOpacity(0.1),
                          borderRadius: BorderRadius.circular(8),
                        ),
                        child: Text(
                          level,
                          style: TextStyle(
                            fontSize: 10,
                            color: Theme.of(context).colorScheme.primary,
                            fontWeight: FontWeight.w500,
                          ),
                        ),
                      ),
                      const Spacer(),
                      if (price > 0)
                        Text(
                          '\$${price.toStringAsFixed(2)}',
                          style: Theme.of(context).textTheme.titleSmall?.copyWith(
                            color: Colors.green,
                            fontWeight: FontWeight.bold,
                          ),
                        )
                      else
                        Text(
                          'Free',
                          style: Theme.of(context).textTheme.titleSmall?.copyWith(
                            color: Colors.green,
                            fontWeight: FontWeight.bold,
                          ),
                        ),
                    ],
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildCourseListItem(Map<String, dynamic> course) {
    final title = course['title'] ?? 'Course Title';
    final instructor = course['instructor']?['name'] ?? course['instructor'] ?? 'Instructor Name';
    final rating = (course['averageRating'] ?? course['rating'] ?? 4.5).toDouble();
    final price = course['price'] ?? 0.0;
    final duration = course['duration'] ?? course['totalDuration'] ?? 'N/A';
    final level = course['level'] ?? 'Beginner';
    final enrollmentCount = course['enrollmentCount'] ?? 0;

    return Card(
      child: ListTile(
        leading: Container(
          width: 60,
          height: 60,
          decoration: BoxDecoration(
            color: Theme.of(context).colorScheme.primary.withOpacity(0.1),
            borderRadius: BorderRadius.circular(8),
            image: course['thumbnail'] != null
                ? DecorationImage(
                    image: NetworkImage(course['thumbnail']),
                    fit: BoxFit.cover,
                  )
                : null,
          ),
          child: course['thumbnail'] == null
              ? Icon(
                  Icons.play_circle_outline,
                  color: Theme.of(context).colorScheme.primary,
                )
              : null,
        ),
        title: Text(
          title,
          style: const TextStyle(fontWeight: FontWeight.bold),
          maxLines: 2,
          overflow: TextOverflow.ellipsis,
        ),
        subtitle: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(instructor),
            const SizedBox(height: 4),
            Row(
              children: [
                Icon(
                  Icons.star,
                  size: 16,
                  color: Colors.amber[600],
                ),
                const SizedBox(width: 4),
                Text(rating.toStringAsFixed(1)),
                const SizedBox(width: 4),
                Text(
                  '($enrollmentCount)',
                  style: TextStyle(
                    color: Colors.grey[600],
                    fontSize: 12,
                  ),
                ),
                const SizedBox(width: 16),
                Icon(
                  Icons.signal_cellular_alt,
                  size: 16,
                  color: Colors.grey[600],
                ),
                const SizedBox(width: 4),
                Text(
                  level,
                  style: TextStyle(
                    color: Colors.grey[600],
                    fontSize: 12,
                  ),
                ),
              ],
            ),
          ],
        ),
        trailing: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            if (price > 0)
              Text(
                '\$${price.toStringAsFixed(2)}',
                style: TextStyle(
                  color: Theme.of(context).colorScheme.primary,
                  fontWeight: FontWeight.bold,
                ),
              )
            else
              Text(
                'Free',
                style: TextStyle(
                  color: Colors.green,
                  fontWeight: FontWeight.bold,
                ),
              ),
          ],
        ),
        onTap: () {
          context.go('/course-detail/${course['_id']}');
        },
      ),
    );
  }

  Widget _buildEnrolledCourseItem(Map<String, dynamic> course) {
    final title = course['title'] ?? 'Course Title';
    final instructor = course['instructor']?['name'] ?? course['instructor'] ?? 'Instructor Name';
    final progress = course['progress']?['completionPercentage'] ?? 0.0;
    final progressValue = progress / 100.0;
    final currentLesson = course['progress']?['currentLesson'] ?? 'Lesson 1';
    final nextLesson = course['progress']?['nextLesson'] ?? 'Next lesson';

    return Card(
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                Container(
                  width: 60,
                  height: 60,
                  decoration: BoxDecoration(
                    color: Theme.of(context).colorScheme.primary.withOpacity(0.1),
                    borderRadius: BorderRadius.circular(8),
                    image: course['thumbnail'] != null
                        ? DecorationImage(
                            image: NetworkImage(course['thumbnail']),
                            fit: BoxFit.cover,
                          )
                        : null,
                  ),
                  child: course['thumbnail'] == null
                      ? Icon(
                          Icons.play_circle_outline,
                          color: Theme.of(context).colorScheme.primary,
                        )
                      : null,
                ),
                const SizedBox(width: 16),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        title,
                        style: const TextStyle(fontWeight: FontWeight.bold),
                        maxLines: 2,
                        overflow: TextOverflow.ellipsis,
                      ),
                      Text(
                        instructor,
                        style: TextStyle(color: Colors.grey[600]),
                      ),
                      const SizedBox(height: 8),
                      Text(
                        'Next: $nextLesson',
                        style: TextStyle(
                          color: Theme.of(context).colorScheme.primary,
                          fontSize: 12,
                        ),
                      ),
                    ],
                  ),
                ),
              ],
            ),
            const SizedBox(height: 16),
            Row(
              children: [
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        'Progress: ${progress.toInt()}%',
                        style: const TextStyle(fontSize: 12),
                      ),
                      const SizedBox(height: 4),
                      LinearProgressIndicator(
                        value: progressValue,
                        backgroundColor: Colors.grey[300],
                        valueColor: AlwaysStoppedAnimation<Color>(
                          Theme.of(context).colorScheme.primary,
                        ),
                      ),
                    ],
                  ),
                ),
                const SizedBox(width: 16),
                ElevatedButton(
                  onPressed: () {
                    context.go('/course-detail/${course['_id']}');
                  },
                  child: const Text('Continue'),
                ),
              ],
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildCompletedCourseItem(Map<String, dynamic> course) {
    final title = course['title'] ?? 'Course Title';
    final instructor = course['instructor']?['name'] ?? course['instructor'] ?? 'Instructor Name';
    final completedDate = course['progress']?['completedAt'] ?? course['completedAt'] ?? 'Unknown';
    final certificate = course['progress']?['certificateEarned'] ?? course['certificateEarned'] ?? false;
    final rating = course['userRating'] ?? 0.0;

    return Card(
      child: ListTile(
        leading: Container(
          width: 60,
          height: 60,
          decoration: BoxDecoration(
            color: Colors.green.withOpacity(0.1),
            borderRadius: BorderRadius.circular(8),
            image: course['thumbnail'] != null
                ? DecorationImage(
                    image: NetworkImage(course['thumbnail']),
                    fit: BoxFit.cover,
                  )
                : null,
          ),
          child: course['thumbnail'] == null
              ? const Icon(
                  Icons.check_circle,
                  color: Colors.green,
                )
              : const Positioned(
                  bottom: 4,
                  right: 4,
                  child: Icon(
                    Icons.check_circle,
                    color: Colors.green,
                    size: 20,
                  ),
                ),
        ),
        title: Text(
          title,
          style: const TextStyle(fontWeight: FontWeight.bold),
          maxLines: 2,
          overflow: TextOverflow.ellipsis,
        ),
        subtitle: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(instructor),
            const SizedBox(height: 4),
            Text(
              'Completed on ${_formatDate(completedDate)}',
              style: TextStyle(
                color: Colors.grey[600],
                fontSize: 12,
              ),
            ),
            if (rating > 0) ...[
              const SizedBox(height: 4),
              Row(
                children: [
                  const Text(
                    'Your rating: ',
                    style: TextStyle(fontSize: 12),
                  ),
                  ...List.generate(5, (index) => Icon(
                    index < rating ? Icons.star : Icons.star_border,
                    size: 14,
                    color: Colors.amber[600],
                  )),
                ],
              ),
            ],
          ],
        ),
        trailing: certificate
            ? Column(
                mainAxisAlignment: MainAxisAlignment.center,
                children: [
                  Icon(
                    Icons.workspace_premium,
                    color: Colors.amber[600],
                  ),
                  const Text(
                    'Certificate',
                    style: TextStyle(fontSize: 10),
                  ),
                ],
              )
            : null,
        onTap: () {
          context.go('/course-detail/${course['_id']}');
        },
      ),
    );
  }

  String _formatDate(String dateString) {
    try {
      final date = DateTime.parse(dateString);
      return '${date.day}/${date.month}/${date.year}';
    } catch (e) {
      return dateString;
    }
  }
}