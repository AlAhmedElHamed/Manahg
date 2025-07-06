import 'package:dio/dio.dart';
import '../models/models.dart';
import '../../core/services/network_service.dart';
import '../../core/utils/app_logger.dart';

/// Service for handling course-related API calls
class CourseService {
  final NetworkService _networkService;
  final AppLogger _logger = AppLogger();

  CourseService(this._networkService);

  // ==================== COURSE CATALOG ====================

  /// Get course catalog with filtering and pagination
  Future<Map<String, dynamic>> getCourses({
    int page = 1,
    int limit = 20,
    String? search,
    String? category,
    CourseLevel? level,
    String? sortBy = 'createdAt',
    String? sortOrder = 'desc',
  }) async {
    try {
      final queryParams = {
        'page': page,
        'limit': limit,
        if (search != null && search.isNotEmpty) 'search': search,
        if (category != null && category.isNotEmpty) 'category': category,
        if (level != null) 'level': level.value,
        'sortBy': sortBy,
        'sortOrder': sortOrder,
      };

      final response = await _networkService.get(
        '/api/courses',
        queryParameters: queryParams,
      );

      return response.data;
    } catch (e) {
      _logger.error('Error fetching courses: $e');
      rethrow;
    }
  }

  /// Get course details by ID
  Future<CourseModel> getCourseDetails(String courseId) async {
    try {
      final response = await _networkService.get('/api/courses/$courseId');
      return CourseModel.fromJson(response.data['data']);
    } catch (e) {
      _logger.error('Error fetching course details: $e');
      rethrow;
    }
  }

  /// Get featured courses
  Future<List<CourseModel>> getFeaturedCourses({int limit = 10}) async {
    try {
      final response = await _networkService.get(
        '/api/courses/featured',
        queryParameters: {'limit': limit},
      );

      final List<dynamic> coursesData = response.data['data'];
      return coursesData.map((json) => CourseModel.fromJson(json)).toList();
    } catch (e) {
      _logger.error('Error fetching featured courses: $e');
      rethrow;
    }
  }

  /// Get recommended courses for student
  Future<List<CourseModel>> getRecommendedCourses({int limit = 10}) async {
    try {
      final response = await _networkService.get(
        '/api/student/dashboard/recommendations',
        queryParameters: {
          'type': 'courses',
          'limit': limit,
        },
      );

      final List<dynamic> coursesData = response.data['data']['courses'];
      return coursesData.map((json) => CourseModel.fromJson(json)).toList();
    } catch (e) {
      _logger.error('Error fetching recommended courses: $e');
      rethrow;
    }
  }

  // ==================== STUDENT DASHBOARD ====================

  /// Get student dashboard overview
  Future<Map<String, dynamic>> getDashboardOverview({
    String timeRange = '30d',
  }) async {
    try {
      final response = await _networkService.get(
        '/api/student/dashboard/overview',
        queryParameters: {'timeRange': timeRange},
      );

      return response.data['data'];
    } catch (e) {
      _logger.error('Error fetching dashboard overview: $e');
      rethrow;
    }
  }

  /// Get continue learning courses
  Future<List<CourseModel>> getContinueLearning({int limit = 5}) async {
    try {
      final response = await _networkService.get(
        '/api/student/dashboard/continue-learning',
        queryParameters: {'limit': limit},
      );

      final List<dynamic> coursesData = response.data['data'];
      return coursesData.map((json) => CourseModel.fromJson(json)).toList();
    } catch (e) {
      _logger.error('Error fetching continue learning courses: $e');
      rethrow;
    }
  }

  /// Get enrolled courses
  Future<List<CourseModel>> getEnrolledCourses({
    int page = 1,
    int limit = 20,
    String? status,
  }) async {
    try {
      final queryParams = {
        'page': page,
        'limit': limit,
        if (status != null) 'status': status,
      };

      final response = await _networkService.get(
        '/api/student/courses/enrolled',
        queryParameters: queryParams,
      );

      final List<dynamic> coursesData = response.data['data']['courses'];
      return coursesData.map((json) => CourseModel.fromJson(json)).toList();
    } catch (e) {
      _logger.error('Error fetching enrolled courses: $e');
      rethrow;
    }
  }

  // ==================== COURSE ENROLLMENT ====================

  /// Enroll in a course
  Future<Map<String, dynamic>> enrollInCourse(String courseId) async {
    try {
      final response = await _networkService.post(
        '/api/student/courses/enroll',
        data: {'courseId': courseId},
      );

      return response.data;
    } catch (e) {
      _logger.error('Error enrolling in course: $e');
      rethrow;
    }
  }

  /// Unenroll from a course
  Future<Map<String, dynamic>> unenrollFromCourse(String courseId) async {
    try {
      final response = await _networkService.delete(
        '/api/student/courses/enroll/$courseId',
      );

      return response.data;
    } catch (e) {
      _logger.error('Error unenrolling from course: $e');
      rethrow;
    }
  }

  // ==================== COURSE CONTENT ====================

  /// Get course content (lessons, sections)
  Future<List<CourseSectionModel>> getCourseContent(String courseId) async {
    try {
      final response = await _networkService.get(
        '/api/courses/$courseId/content',
      );

      final List<dynamic> sectionsData = response.data['data']['sections'];
      return sectionsData.map((json) => CourseSectionModel.fromJson(json)).toList();
    } catch (e) {
      _logger.error('Error fetching course content: $e');
      rethrow;
    }
  }

  /// Get lesson details
  Future<CourseLessonModel> getLessonDetails(
    String courseId,
    String lessonId,
  ) async {
    try {
      final response = await _networkService.get(
        '/api/courses/$courseId/lessons/$lessonId',
      );

      return CourseLessonModel.fromJson(response.data['data']);
    } catch (e) {
      _logger.error('Error fetching lesson details: $e');
      rethrow;
    }
  }

  /// Mark lesson as completed
  Future<Map<String, dynamic>> markLessonCompleted(
    String courseId,
    String lessonId, {
    int? watchedDuration,
  }) async {
    try {
      final response = await _networkService.post(
        '/api/student/courses/$courseId/lessons/$lessonId/complete',
        data: {
          if (watchedDuration != null) 'watchedDuration': watchedDuration,
        },
      );

      return response.data;
    } catch (e) {
      _logger.error('Error marking lesson as completed: $e');
      rethrow;
    }
  }

  /// Update lesson progress
  Future<Map<String, dynamic>> updateLessonProgress(
    String courseId,
    String lessonId, {
    required int watchedDuration,
    int? totalDuration,
  }) async {
    try {
      final response = await _networkService.put(
        '/api/student/courses/$courseId/lessons/$lessonId/progress',
        data: {
          'watchedDuration': watchedDuration,
          if (totalDuration != null) 'totalDuration': totalDuration,
        },
      );

      return response.data;
    } catch (e) {
      _logger.error('Error updating lesson progress: $e');
      rethrow;
    }
  }

  // ==================== BOOKMARKS ====================

  /// Get user bookmarks
  Future<List<Map<String, dynamic>>> getBookmarks({
    String type = 'all',
    int page = 1,
    int limit = 20,
  }) async {
    try {
      final response = await _networkService.get(
        '/api/student/courses/bookmarks',
        queryParameters: {
          'type': type,
          'page': page,
          'limit': limit,
        },
      );

      return List<Map<String, dynamic>>.from(response.data['data']['bookmarks']);
    } catch (e) {
      _logger.error('Error fetching bookmarks: $e');
      rethrow;
    }
  }

  /// Add bookmark
  Future<Map<String, dynamic>> addBookmark({
    required String type,
    required String itemId,
    required String title,
    String? description,
  }) async {
    try {
      final response = await _networkService.post(
        '/api/student/courses/bookmarks',
        data: {
          'type': type,
          'itemId': itemId,
          'title': title,
          if (description != null) 'description': description,
        },
      );

      return response.data;
    } catch (e) {
      _logger.error('Error adding bookmark: $e');
      rethrow;
    }
  }

  /// Remove bookmark
  Future<Map<String, dynamic>> removeBookmark(String bookmarkId) async {
    try {
      final response = await _networkService.delete(
        '/api/student/courses/bookmarks/$bookmarkId',
      );

      return response.data;
    } catch (e) {
      _logger.error('Error removing bookmark: $e');
      rethrow;
    }
  }

  // ==================== COURSE SEARCH ====================

  /// Search courses
  Future<List<CourseModel>> searchCourses({
    required String query,
    int page = 1,
    int limit = 20,
    List<String>? categories,
    List<CourseLevel>? levels,
    double? minPrice,
    double? maxPrice,
    double? minRating,
  }) async {
    try {
      final queryParams = {
        'q': query,
        'page': page,
        'limit': limit,
        if (categories != null && categories.isNotEmpty)
          'categories': categories.join(','),
        if (levels != null && levels.isNotEmpty)
          'levels': levels.map((l) => l.value).join(','),
        if (minPrice != null) 'minPrice': minPrice,
        if (maxPrice != null) 'maxPrice': maxPrice,
        if (minRating != null) 'minRating': minRating,
      };

      final response = await _networkService.get(
        '/api/courses/search',
        queryParameters: queryParams,
      );

      final List<dynamic> coursesData = response.data['data']['courses'];
      return coursesData.map((json) => CourseModel.fromJson(json)).toList();
    } catch (e) {
      _logger.error('Error searching courses: $e');
      rethrow;
    }
  }

  // ==================== COURSE CATEGORIES ====================

  /// Get course categories
  Future<List<Map<String, dynamic>>> getCategories() async {
    try {
      final response = await _networkService.get('/api/courses/categories');
      return List<Map<String, dynamic>>.from(response.data['data']);
    } catch (e) {
      _logger.error('Error fetching categories: $e');
      rethrow;
    }
  }

  // ==================== COURSE RATINGS ====================

  /// Rate a course
  Future<Map<String, dynamic>> rateCourse(
    String courseId, {
    required double rating,
    String? review,
  }) async {
    try {
      final response = await _networkService.post(
        '/api/courses/$courseId/rate',
        data: {
          'rating': rating,
          if (review != null && review.isNotEmpty) 'review': review,
        },
      );

      return response.data;
    } catch (e) {
      _logger.error('Error rating course: $e');
      rethrow;
    }
  }

  /// Get course reviews
  Future<List<Map<String, dynamic>>> getCourseReviews(
    String courseId, {
    int page = 1,
    int limit = 20,
  }) async {
    try {
      final response = await _networkService.get(
        '/api/courses/$courseId/reviews',
        queryParameters: {
          'page': page,
          'limit': limit,
        },
      );

      return List<Map<String, dynamic>>.from(response.data['data']['reviews']);
    } catch (e) {
      _logger.error('Error fetching course reviews: $e');
      rethrow;
    }
  }
}