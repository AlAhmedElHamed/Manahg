import '../../core/network/api_client.dart';
import '../models/course_models.dart';
import '../../core/errors/exceptions.dart';

/// Service for handling course-related API calls
class CourseService {
  final ApiClient _apiClient;
  
  CourseService(this._apiClient);
  
  /// Get all courses with optional filters
  Future<List<CourseData>> getCourses({
    String? searchQuery,
    String? category,
    String? level,
    String? status,
    int page = 1,
    int limit = 20,
  }) async {
    try {
      final queryParams = <String, dynamic>{
        'page': page,
        'limit': limit,
      };
      
      if (searchQuery != null && searchQuery.isNotEmpty) {
        queryParams['search'] = searchQuery;
      }
      if (category != null && category.isNotEmpty) {
        queryParams['category'] = category;
      }
      if (level != null && level.isNotEmpty) {
        queryParams['level'] = level;
      }
      if (status != null && status.isNotEmpty) {
        queryParams['status'] = status;
      }
      
      final response = await _apiClient.get('/courses', queryParams: queryParams);
      
      if (response['success'] == true && response['data'] != null) {
        final List<dynamic> coursesJson = response['data']['courses'] ?? [];
        return coursesJson.map((json) => CourseData.fromJson(json)).toList();
      }
      
      throw ServerException('Invalid response format');
    } catch (e) {
      if (e is ServerException) rethrow;
      throw ServerException('Failed to fetch courses: ${e.toString()}');
    }
  }
  
  /// Get a specific course by ID
  Future<CourseData> getCourseById(String courseId) async {
    try {
      final response = await _apiClient.get('/courses/$courseId');
      
      if (response['success'] == true && response['data'] != null) {
        return CourseData.fromJson(response['data']);
      }
      
      throw ServerException('Course not found');
    } catch (e) {
      if (e is ServerException) rethrow;
      throw ServerException('Failed to fetch course: ${e.toString()}');
    }
  }
  
  /// Create a new course
  Future<CourseData> createCourse(CourseData courseData) async {
    try {
      final response = await _apiClient.post('/courses', data: courseData.toJson());
      
      if (response['success'] == true && response['data'] != null) {
        return CourseData.fromJson(response['data']);
      }
      
      throw ServerException('Failed to create course');
    } catch (e) {
      if (e is ServerException) rethrow;
      throw ServerException('Failed to create course: ${e.toString()}');
    }
  }
  
  /// Update an existing course
  Future<CourseData> updateCourse(String courseId, CourseData courseData) async {
    try {
      final response = await _apiClient.put('/courses/$courseId', data: courseData.toJson());
      
      if (response['success'] == true && response['data'] != null) {
        return CourseData.fromJson(response['data']);
      }
      
      throw ServerException('Failed to update course');
    } catch (e) {
      if (e is ServerException) rethrow;
      throw ServerException('Failed to update course: ${e.toString()}');
    }
  }
  
  /// Delete a course
  Future<void> deleteCourse(String courseId) async {
    try {
      final response = await _apiClient.delete('/courses/$courseId');
      
      if (response['success'] != true) {
        throw ServerException('Failed to delete course');
      }
    } catch (e) {
      if (e is ServerException) rethrow;
      throw ServerException('Failed to delete course: ${e.toString()}');
    }
  }
  
  /// Archive a course
  Future<void> archiveCourse(String courseId) async {
    try {
      final response = await _apiClient.patch('/courses/$courseId/archive');
      
      if (response['success'] != true) {
        throw ServerException('Failed to archive course');
      }
    } catch (e) {
      if (e is ServerException) rethrow;
      throw ServerException('Failed to archive course: ${e.toString()}');
    }
  }
  
  /// Duplicate a course
  Future<CourseData> duplicateCourse(String courseId) async {
    try {
      final response = await _apiClient.post('/courses/$courseId/duplicate');
      
      if (response['success'] == true && response['data'] != null) {
        return CourseData.fromJson(response['data']);
      }
      
      throw ServerException('Failed to duplicate course');
    } catch (e) {
      if (e is ServerException) rethrow;
      throw ServerException('Failed to duplicate course: ${e.toString()}');
    }
  }
  
  /// Get course analytics
  Future<CourseAnalyticsData> getCourseAnalytics(String courseId) async {
    try {
      final response = await _apiClient.get('/courses/$courseId/analytics');
      
      if (response['success'] == true && response['data'] != null) {
        return CourseAnalyticsData.fromJson(response['data']);
      }
      
      throw ServerException('Failed to fetch course analytics');
    } catch (e) {
      if (e is ServerException) rethrow;
      throw ServerException('Failed to fetch course analytics: ${e.toString()}');
    }
  }
  
  /// Get enrolled students for a course
  Future<List<StudentData>> getCourseStudents(String courseId) async {
    try {
      final response = await _apiClient.get('/courses/$courseId/students');
      
      if (response['success'] == true && response['data'] != null) {
        final List<dynamic> studentsJson = response['data']['students'] ?? [];
        return studentsJson.map((json) => StudentData.fromJson(json)).toList();
      }
      
      throw ServerException('Failed to fetch course students');
    } catch (e) {
      if (e is ServerException) rethrow;
      throw ServerException('Failed to fetch course students: ${e.toString()}');
    }
  }
  
  /// Get course lessons
  Future<List<LessonData>> getCourseLessons(String courseId) async {
    try {
      final response = await _apiClient.get('/courses/$courseId/lessons');
      
      if (response['success'] == true && response['data'] != null) {
        final List<dynamic> lessonsJson = response['data']['lessons'] ?? [];
        return lessonsJson.map((json) => LessonData.fromJson(json)).toList();
      }
      
      throw ServerException('Failed to fetch course lessons');
    } catch (e) {
      if (e is ServerException) rethrow;
      throw ServerException('Failed to fetch course lessons: ${e.toString()}');
    }
  }
  
  /// Add a lesson to a course
  Future<LessonData> addLesson(String courseId, LessonData lessonData) async {
    try {
      final response = await _apiClient.post('/courses/$courseId/lessons', data: lessonData.toJson());
      
      if (response['success'] == true && response['data'] != null) {
        return LessonData.fromJson(response['data']);
      }
      
      throw ServerException('Failed to add lesson');
    } catch (e) {
      if (e is ServerException) rethrow;
      throw ServerException('Failed to add lesson: ${e.toString()}');
    }
  }
  
  /// Update a lesson
  Future<LessonData> updateLesson(String courseId, String lessonId, LessonData lessonData) async {
    try {
      final response = await _apiClient.put('/courses/$courseId/lessons/$lessonId', data: lessonData.toJson());
      
      if (response['success'] == true && response['data'] != null) {
        return LessonData.fromJson(response['data']);
      }
      
      throw ServerException('Failed to update lesson');
    } catch (e) {
      if (e is ServerException) rethrow;
      throw ServerException('Failed to update lesson: ${e.toString()}');
    }
  }
  
  /// Delete a lesson
  Future<void> deleteLesson(String courseId, String lessonId) async {
    try {
      final response = await _apiClient.delete('/courses/$courseId/lessons/$lessonId');
      
      if (response['success'] != true) {
        throw ServerException('Failed to delete lesson');
      }
    } catch (e) {
      if (e is ServerException) rethrow;
      throw ServerException('Failed to delete lesson: ${e.toString()}');
    }
  }
  
  /// Reorder lessons
  Future<void> reorderLessons(String courseId, List<String> lessonIds) async {
    try {
      final response = await _apiClient.patch('/courses/$courseId/lessons/reorder', data: {
        'lessonIds': lessonIds,
      });
      
      if (response['success'] != true) {
        throw ServerException('Failed to reorder lessons');
      }
    } catch (e) {
      if (e is ServerException) rethrow;
      throw ServerException('Failed to reorder lessons: ${e.toString()}');
    }
  }
  
  /// Get course categories
  Future<List<String>> getCourseCategories() async {
    try {
      final response = await _apiClient.get('/courses/categories');
      
      if (response['success'] == true && response['data'] != null) {
        final List<dynamic> categoriesJson = response['data']['categories'] ?? [];
        return categoriesJson.cast<String>();
      }
      
      return [];
    } catch (e) {
      // Return default categories if API fails
      return [
        'Programming',
        'Design',
        'Business',
        'Marketing',
        'Photography',
        'Music',
        'Health & Fitness',
        'Language',
        'Personal Development',
        'Academic',
      ];
    }
  }
  
  /// Get course levels
  Future<List<String>> getCourseLevels() async {
    try {
      final response = await _apiClient.get('/courses/levels');
      
      if (response['success'] == true && response['data'] != null) {
        final List<dynamic> levelsJson = response['data']['levels'] ?? [];
        return levelsJson.cast<String>();
      }
      
      return [];
    } catch (e) {
      // Return default levels if API fails
      return [
        'Beginner',
        'Intermediate',
        'Advanced',
        'Expert',
      ];
    }
  }
  
  /// Upload course thumbnail
  Future<String> uploadCourseThumbnail(String courseId, String filePath) async {
    try {
      final response = await _apiClient.uploadFile(
        '/courses/$courseId/thumbnail',
        filePath,
        fieldName: 'thumbnail',
      );
      
      if (response['success'] == true && response['data'] != null) {
        return response['data']['url'] ?? '';
      }
      
      throw ServerException('Failed to upload thumbnail');
    } catch (e) {
      if (e is ServerException) rethrow;
      throw ServerException('Failed to upload thumbnail: ${e.toString()}');
    }
  }
  
  /// Upload course preview video
  Future<String> uploadCoursePreviewVideo(String courseId, String filePath) async {
    try {
      final response = await _apiClient.uploadFile(
        '/courses/$courseId/preview-video',
        filePath,
        fieldName: 'previewVideo',
      );
      
      if (response['success'] == true && response['data'] != null) {
        return response['data']['url'] ?? '';
      }
      
      throw ServerException('Failed to upload preview video');
    } catch (e) {
      if (e is ServerException) rethrow;
      throw ServerException('Failed to upload preview video: ${e.toString()}');
    }
  }
}