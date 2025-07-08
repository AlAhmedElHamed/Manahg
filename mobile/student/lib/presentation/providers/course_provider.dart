import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:equatable/equatable.dart';
import '../../data/models/models.dart';
import '../../data/services/course_service.dart';
import '../../core/services/network_service.dart';
import '../../core/utils/logger.dart';
import '../../core/di/injection_container.dart' as di;

// ==================== PROVIDERS ====================

/// Network service provider
final networkServiceProvider = Provider<NetworkService>((ref) {
  return di.sl<NetworkService>();
});

/// Course service provider
final courseServiceProvider = Provider<CourseService>((ref) {
  final networkService = ref.read(networkServiceProvider);
  return CourseService(networkService);
});

/// Course provider
final courseProvider = StateNotifierProvider<CourseNotifier, CourseState>((ref) {
  final courseService = ref.read(courseServiceProvider);
  return CourseNotifier(courseService);
});

/// Featured courses provider
final featuredCoursesProvider = FutureProvider<List<CourseModel>>((ref) async {
  final courseService = ref.read(courseServiceProvider);
  return courseService.getFeaturedCourses();
});

/// Recommended courses provider
final recommendedCoursesProvider = FutureProvider<List<CourseModel>>((ref) async {
  final courseService = ref.read(courseServiceProvider);
  return courseService.getRecommendedCourses();
});

/// Continue learning courses provider
final continueLearningProvider = FutureProvider<List<CourseModel>>((ref) async {
  final courseService = ref.read(courseServiceProvider);
  return courseService.getContinueLearning();
});

/// Enrolled courses provider
final enrolledCoursesProvider = FutureProvider<List<CourseModel>>((ref) async {
  final courseService = ref.read(courseServiceProvider);
  return courseService.getEnrolledCourses();
});

/// Course details provider
final courseDetailsProvider = FutureProvider.family<CourseModel, String>((ref, courseId) async {
  final courseService = ref.read(courseServiceProvider);
  return courseService.getCourseDetails(courseId);
});

/// Course content provider
final courseContentProvider = FutureProvider.family<List<CourseSectionModel>, String>((ref, courseId) async {
  final courseService = ref.read(courseServiceProvider);
  return courseService.getCourseContent(courseId);
});

/// Course categories provider
final courseCategoriesProvider = FutureProvider<List<Map<String, dynamic>>>((ref) async {
  final courseService = ref.read(courseServiceProvider);
  return courseService.getCategories();
});

/// Dashboard overview provider
final dashboardOverviewProvider = FutureProvider<Map<String, dynamic>>((ref) async {
  final courseService = ref.read(courseServiceProvider);
  return courseService.getDashboardOverview();
});

/// Bookmarks provider
final bookmarksProvider = FutureProvider<List<Map<String, dynamic>>>((ref) async {
  final courseService = ref.read(courseServiceProvider);
  return courseService.getBookmarks();
});

// ==================== STATE CLASSES ====================

/// Course state
class CourseState extends Equatable {
  final bool isLoading;
  final String? error;
  final List<CourseModel> courses;
  final List<CourseModel> searchResults;
  final Map<String, CourseModel> courseDetails;
  final Map<String, List<CourseSectionModel>> courseContent;
  final List<Map<String, dynamic>> categories;
  final CourseFilters filters;
  final CoursePagination pagination;
  final Map<String, dynamic>? dashboardData;
  final List<Map<String, dynamic>> bookmarks;

  const CourseState({
    this.isLoading = false,
    this.error,
    this.courses = const [],
    this.searchResults = const [],
    this.courseDetails = const {},
    this.courseContent = const {},
    this.categories = const [],
    this.filters = const CourseFilters(),
    this.pagination = const CoursePagination(),
    this.dashboardData,
    this.bookmarks = const [],
  });

  CourseState copyWith({
    bool? isLoading,
    String? error,
    List<CourseModel>? courses,
    List<CourseModel>? searchResults,
    Map<String, CourseModel>? courseDetails,
    Map<String, List<CourseSectionModel>>? courseContent,
    List<Map<String, dynamic>>? categories,
    CourseFilters? filters,
    CoursePagination? pagination,
    Map<String, dynamic>? dashboardData,
    List<Map<String, dynamic>>? bookmarks,
  }) {
    return CourseState(
      isLoading: isLoading ?? this.isLoading,
      error: error,
      courses: courses ?? this.courses,
      searchResults: searchResults ?? this.searchResults,
      courseDetails: courseDetails ?? this.courseDetails,
      courseContent: courseContent ?? this.courseContent,
      categories: categories ?? this.categories,
      filters: filters ?? this.filters,
      pagination: pagination ?? this.pagination,
      dashboardData: dashboardData ?? this.dashboardData,
      bookmarks: bookmarks ?? this.bookmarks,
    );
  }

  @override
  List<Object?> get props => [
        isLoading,
        error,
        courses,
        searchResults,
        courseDetails,
        courseContent,
        categories,
        filters,
        pagination,
        dashboardData,
        bookmarks,
      ];
}

/// Course filters
class CourseFilters extends Equatable {
  final String? search;
  final String? category;
  final CourseLevel? level;
  final double? minPrice;
  final double? maxPrice;
  final double? minRating;
  final String sortBy;
  final String sortOrder;

  const CourseFilters({
    this.search,
    this.category,
    this.level,
    this.minPrice,
    this.maxPrice,
    this.minRating,
    this.sortBy = 'createdAt',
    this.sortOrder = 'desc',
  });

  CourseFilters copyWith({
    String? search,
    String? category,
    CourseLevel? level,
    double? minPrice,
    double? maxPrice,
    double? minRating,
    String? sortBy,
    String? sortOrder,
  }) {
    return CourseFilters(
      search: search ?? this.search,
      category: category ?? this.category,
      level: level ?? this.level,
      minPrice: minPrice ?? this.minPrice,
      maxPrice: maxPrice ?? this.maxPrice,
      minRating: minRating ?? this.minRating,
      sortBy: sortBy ?? this.sortBy,
      sortOrder: sortOrder ?? this.sortOrder,
    );
  }

  @override
  List<Object?> get props => [
        search,
        category,
        level,
        minPrice,
        maxPrice,
        minRating,
        sortBy,
        sortOrder,
      ];
}

/// Course pagination
class CoursePagination extends Equatable {
  final int currentPage;
  final int totalPages;
  final int totalItems;
  final bool hasNext;
  final bool hasPrev;
  final int limit;

  const CoursePagination({
    this.currentPage = 1,
    this.totalPages = 1,
    this.totalItems = 0,
    this.hasNext = false,
    this.hasPrev = false,
    this.limit = 20,
  });

  CoursePagination copyWith({
    int? currentPage,
    int? totalPages,
    int? totalItems,
    bool? hasNext,
    bool? hasPrev,
    int? limit,
  }) {
    return CoursePagination(
      currentPage: currentPage ?? this.currentPage,
      totalPages: totalPages ?? this.totalPages,
      totalItems: totalItems ?? this.totalItems,
      hasNext: hasNext ?? this.hasNext,
      hasPrev: hasPrev ?? this.hasPrev,
      limit: limit ?? this.limit,
    );
  }

  @override
  List<Object?> get props => [
        currentPage,
        totalPages,
        totalItems,
        hasNext,
        hasPrev,
        limit,
      ];
}

// ==================== STATE NOTIFIER ====================

/// Course state notifier
class CourseNotifier extends StateNotifier<CourseState> {
  final CourseService _courseService;
  final AppLogger _logger = AppLogger();

  CourseNotifier(this._courseService) : super(const CourseState());

  // ==================== COURSE CATALOG ====================

  /// Load courses with filters and pagination
  Future<void> loadCourses({
    bool refresh = false,
    CourseFilters? filters,
    int? page,
  }) async {
    try {
      if (refresh || state.courses.isEmpty) {
        state = state.copyWith(isLoading: true, error: null);
      }

      final currentFilters = filters ?? state.filters;
      final currentPage = page ?? state.pagination.currentPage;

      final response = await _courseService.getCourses(
        page: currentPage,
        limit: state.pagination.limit,
        search: currentFilters.search,
        category: currentFilters.category,
        level: currentFilters.level,
        sortBy: currentFilters.sortBy,
        sortOrder: currentFilters.sortOrder,
      );

      final List<dynamic> coursesData = response['data']['courses'];
      final courses = coursesData.map((json) => CourseModel.fromJson(json)).toList();

      final pagination = CoursePagination(
        currentPage: response['data']['pagination']['currentPage'],
        totalPages: response['data']['pagination']['totalPages'],
        totalItems: response['data']['pagination']['totalItems'],
        hasNext: response['data']['pagination']['hasNext'],
        hasPrev: response['data']['pagination']['hasPrev'],
        limit: state.pagination.limit,
      );

      state = state.copyWith(
        isLoading: false,
        courses: refresh || currentPage == 1 ? courses : [...state.courses, ...courses],
        filters: currentFilters,
        pagination: pagination,
      );
    } catch (e) {
      _logger.error('Error loading courses: $e');
      state = state.copyWith(
        isLoading: false,
        error: 'Failed to load courses: ${e.toString()}',
      );
    }
  }

  /// Search courses
  Future<void> searchCourses({
    required String query,
    List<String>? categories,
    List<CourseLevel>? levels,
    double? minPrice,
    double? maxPrice,
    double? minRating,
    bool refresh = true,
  }) async {
    try {
      if (refresh) {
        state = state.copyWith(isLoading: true, error: null);
      }

      final results = await _courseService.searchCourses(
        query: query,
        categories: categories,
        levels: levels,
        minPrice: minPrice,
        maxPrice: maxPrice,
        minRating: minRating,
      );

      state = state.copyWith(
        isLoading: false,
        searchResults: results,
      );
    } catch (e) {
      _logger.error('Error searching courses: $e');
      state = state.copyWith(
        isLoading: false,
        error: 'Failed to search courses: ${e.toString()}',
      );
    }
  }

  /// Load course details
  Future<void> loadCourseDetails(String courseId) async {
    try {
      // Check if already loaded
      if (state.courseDetails.containsKey(courseId)) {
        return;
      }

      state = state.copyWith(isLoading: true, error: null);

      final course = await _courseService.getCourseDetails(courseId);
      final updatedDetails = Map<String, CourseModel>.from(state.courseDetails);
      updatedDetails[courseId] = course;

      state = state.copyWith(
        isLoading: false,
        courseDetails: updatedDetails,
      );
    } catch (e) {
      _logger.error('Error loading course details: $e');
      state = state.copyWith(
        isLoading: false,
        error: 'Failed to load course details: ${e.toString()}',
      );
    }
  }

  /// Load course content
  Future<void> loadCourseContent(String courseId) async {
    try {
      // Check if already loaded
      if (state.courseContent.containsKey(courseId)) {
        return;
      }

      state = state.copyWith(isLoading: true, error: null);

      final content = await _courseService.getCourseContent(courseId);
      final updatedContent = Map<String, List<CourseSectionModel>>.from(state.courseContent);
      updatedContent[courseId] = content;

      state = state.copyWith(
        isLoading: false,
        courseContent: updatedContent,
      );
    } catch (e) {
      _logger.error('Error loading course content: $e');
      state = state.copyWith(
        isLoading: false,
        error: 'Failed to load course content: ${e.toString()}',
      );
    }
  }

  // ==================== COURSE ENROLLMENT ====================

  /// Enroll in course
  Future<bool> enrollInCourse(String courseId) async {
    try {
      state = state.copyWith(isLoading: true, error: null);

      await _courseService.enrollInCourse(courseId);

      // Update course enrollment status if loaded
      if (state.courseDetails.containsKey(courseId)) {
        final updatedDetails = Map<String, CourseModel>.from(state.courseDetails);
        final course = updatedDetails[courseId]!;
        updatedDetails[courseId] = course.copyWith(
          isEnrolled: true,
          enrolledAt: DateTime.now(),
        );
        state = state.copyWith(courseDetails: updatedDetails);
      }

      state = state.copyWith(isLoading: false);
      return true;
    } catch (e) {
      _logger.error('Error enrolling in course: $e');
      state = state.copyWith(
        isLoading: false,
        error: 'Failed to enroll in course: ${e.toString()}',
      );
      return false;
    }
  }

  /// Unenroll from course
  Future<bool> unenrollFromCourse(String courseId) async {
    try {
      state = state.copyWith(isLoading: true, error: null);

      await _courseService.unenrollFromCourse(courseId);

      // Update course enrollment status if loaded
      if (state.courseDetails.containsKey(courseId)) {
        final updatedDetails = Map<String, CourseModel>.from(state.courseDetails);
        final course = updatedDetails[courseId]!;
        updatedDetails[courseId] = course.copyWith(
          isEnrolled: false,
          enrolledAt: null,
        );
        state = state.copyWith(courseDetails: updatedDetails);
      }

      state = state.copyWith(isLoading: false);
      return true;
    } catch (e) {
      _logger.error('Error unenrolling from course: $e');
      state = state.copyWith(
        isLoading: false,
        error: 'Failed to unenroll from course: ${e.toString()}',
      );
      return false;
    }
  }

  // ==================== LESSON PROGRESS ====================

  /// Mark lesson as completed
  Future<bool> markLessonCompleted(
    String courseId,
    String lessonId, {
    int? watchedDuration,
  }) async {
    try {
      await _courseService.markLessonCompleted(
        courseId,
        lessonId,
        watchedDuration: watchedDuration,
      );

      // Update lesson completion status if content is loaded
      if (state.courseContent.containsKey(courseId)) {
        final updatedContent = Map<String, List<CourseSectionModel>>.from(state.courseContent);
        final sections = List<CourseSectionModel>.from(updatedContent[courseId]!);
        
        for (int i = 0; i < sections.length; i++) {
          final section = sections[i];
          final lessons = List<LessonModel>.from(section.lessons);
          
          for (int j = 0; j < lessons.length; j++) {
            if (lessons[j].id == lessonId) {
              lessons[j] = lessons[j].copyWith(
                isCompleted: true,
                completedAt: DateTime.now(),
                watchedDuration: watchedDuration,
              );
              break;
            }
          }
          
          sections[i] = CourseSectionModel(
            id: section.id,
            title: section.title,
            description: section.description,
            order: section.order,
            lessons: lessons,
            duration: section.duration,
            isLocked: section.isLocked,
          );
        }
        
        updatedContent[courseId] = sections;
        state = state.copyWith(courseContent: updatedContent);
      }

      return true;
    } catch (e) {
      _logger.error('Error marking lesson as completed: $e');
      state = state.copyWith(
        error: 'Failed to mark lesson as completed: ${e.toString()}',
      );
      return false;
    }
  }

  /// Update lesson progress
  Future<bool> updateLessonProgress(
    String courseId,
    String lessonId, {
    required int watchedDuration,
    int? totalDuration,
  }) async {
    try {
      await _courseService.updateLessonProgress(
        courseId,
        lessonId,
        watchedDuration: watchedDuration,
        totalDuration: totalDuration,
      );

      // Update lesson progress if content is loaded
      if (state.courseContent.containsKey(courseId)) {
        final updatedContent = Map<String, List<CourseSectionModel>>.from(state.courseContent);
        final sections = List<CourseSectionModel>.from(updatedContent[courseId]!);
        
        for (int i = 0; i < sections.length; i++) {
          final section = sections[i];
          final lessons = List<LessonModel>.from(section.lessons);
          
          for (int j = 0; j < lessons.length; j++) {
            if (lessons[j].id == lessonId) {
              lessons[j] = lessons[j].copyWith(
                watchedDuration: watchedDuration,
                lastWatchedAt: DateTime.now(),
              );
              break;
            }
          }
          
          sections[i] = CourseSectionModel(
            id: section.id,
            title: section.title,
            description: section.description,
            order: section.order,
            lessons: lessons,
            duration: section.duration,
            isLocked: section.isLocked,
          );
        }
        
        updatedContent[courseId] = sections;
        state = state.copyWith(courseContent: updatedContent);
      }

      return true;
    } catch (e) {
      _logger.error('Error updating lesson progress: $e');
      return false;
    }
  }

  // ==================== BOOKMARKS ====================

  /// Load bookmarks
  Future<void> loadBookmarks() async {
    try {
      state = state.copyWith(isLoading: true, error: null);

      final bookmarks = await _courseService.getBookmarks();

      state = state.copyWith(
        isLoading: false,
        bookmarks: bookmarks,
      );
    } catch (e) {
      _logger.error('Error loading bookmarks: $e');
      state = state.copyWith(
        isLoading: false,
        error: 'Failed to load bookmarks: ${e.toString()}',
      );
    }
  }

  /// Add bookmark
  Future<bool> addBookmark({
    required String type,
    required String itemId,
    required String title,
    String? description,
  }) async {
    try {
      await _courseService.addBookmark(
        type: type,
        itemId: itemId,
        title: title,
        description: description,
      );

      // Refresh bookmarks
      await loadBookmarks();
      return true;
    } catch (e) {
      _logger.error('Error adding bookmark: $e');
      state = state.copyWith(
        error: 'Failed to add bookmark: ${e.toString()}',
      );
      return false;
    }
  }

  /// Remove bookmark
  Future<bool> removeBookmark(String bookmarkId) async {
    try {
      await _courseService.removeBookmark(bookmarkId);

      // Remove from local state
      final updatedBookmarks = state.bookmarks
          .where((bookmark) => bookmark['id'] != bookmarkId)
          .toList();

      state = state.copyWith(bookmarks: updatedBookmarks);
      return true;
    } catch (e) {
      _logger.error('Error removing bookmark: $e');
      state = state.copyWith(
        error: 'Failed to remove bookmark: ${e.toString()}',
      );
      return false;
    }
  }

  // ==================== FILTERS & SORTING ====================

  /// Update filters
  void updateFilters(CourseFilters filters) {
    state = state.copyWith(filters: filters);
  }

  /// Clear filters
  void clearFilters() {
    state = state.copyWith(filters: const CourseFilters());
  }

  /// Clear error
  void clearError() {
    state = state.copyWith(error: null);
  }

  /// Reset state
  void reset() {
    state = const CourseState();
  }

  // ==================== DASHBOARD ====================

  /// Load dashboard data
  Future<void> loadDashboardData({String timeRange = '30d'}) async {
    try {
      state = state.copyWith(isLoading: true, error: null);

      final dashboardData = await _courseService.getDashboardOverview(
        timeRange: timeRange,
      );

      state = state.copyWith(
        isLoading: false,
        dashboardData: dashboardData,
      );
    } catch (e) {
      _logger.error('Error loading dashboard data: $e');
      state = state.copyWith(
        isLoading: false,
        error: 'Failed to load dashboard data: ${e.toString()}',
      );
    }
  }

  // ==================== CATEGORIES ====================

  /// Load categories
  Future<void> loadCategories() async {
    try {
      if (state.categories.isNotEmpty) return;

      state = state.copyWith(isLoading: true, error: null);

      final categories = await _courseService.getCategories();

      state = state.copyWith(
        isLoading: false,
        categories: categories,
      );
    } catch (e) {
      _logger.error('Error loading categories: $e');
      state = state.copyWith(
        isLoading: false,
        error: 'Failed to load categories: ${e.toString()}',
      );
    }
  }
}