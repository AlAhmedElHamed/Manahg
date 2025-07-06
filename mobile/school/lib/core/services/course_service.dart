import '../network/api_client.dart';
import '../errors/exceptions.dart';
import '../../data/models/course_models.dart';

class CourseService {
  final ApiClient _apiClient;
  
  CourseService(this._apiClient);
  
  // Get all courses for the school
  Future<List<Course>> getCourses({
    int page = 1,
    int limit = 20,
    String? search,
    String? category,
    String? status,
  }) async {
    try {
      final queryParams = <String, dynamic>{
        'page': page,
        'limit': limit,
        if (search != null && search.isNotEmpty) 'search': search,
        if (category != null && category.isNotEmpty) 'category': category,
        if (status != null && status.isNotEmpty) 'status': status,
      };
      
      final response = await _apiClient.get('/courses', queryParams: queryParams);
      
      if (response.statusCode == 200) {
        final List<dynamic> coursesJson = response.data['courses'] ?? [];
        return coursesJson.map((json) => Course.fromJson(json)).toList();
      } else {
        throw ServerException('Failed to fetch courses');
      }
    } catch (e) {
      if (e is AppException) {
        rethrow;
      }
      throw ServerException('Failed to fetch courses: ${e.toString()}');
    }
  }
  
  // Get course by ID
  Future<Course> getCourseById(String courseId) async {
    try {
      final response = await _apiClient.get('/courses/$courseId');
      
      if (response.statusCode == 200) {
        return Course.fromJson(response.data['course']);
      } else {
        throw ServerException('Course not found');
      }
    } catch (e) {
      if (e is AppException) {
        rethrow;
      }
      throw ServerException('Failed to fetch course: ${e.toString()}');
    }
  }
  
  // Create new course
  Future<Course> createCourse(Map<String, dynamic> courseData) async {
    try {
      final response = await _apiClient.post('/courses', data: courseData);
      
      if (response.statusCode == 201) {
        return Course.fromJson(response.data['course']);
      } else {
        throw ServerException('Failed to create course');
      }
    } catch (e) {
      if (e is AppException) {
        rethrow;
      }
      throw ServerException('Failed to create course: ${e.toString()}');
    }
  }
  
  // Update course
  Future<Course> updateCourse(String courseId, Map<String, dynamic> courseData) async {
    try {
      final response = await _apiClient.put('/courses/$courseId', data: courseData);
      
      if (response.statusCode == 200) {
        return Course.fromJson(response.data['course']);
      } else {
        throw ServerException('Failed to update course');
      }
    } catch (e) {
      if (e is AppException) {
        rethrow;
      }
      throw ServerException('Failed to update course: ${e.toString()}');
    }
  }
  
  // Delete course
  Future<void> deleteCourse(String courseId) async {
    try {
      final response = await _apiClient.delete('/courses/$courseId');
      
      if (response.statusCode != 200) {
        throw ServerException('Failed to delete course');
      }
    } catch (e) {
      if (e is AppException) {
        rethrow;
      }
      throw ServerException('Failed to delete course: ${e.toString()}');
    }
  }
  
  // Get course analytics
  Future<CourseAnalytics> getCourseAnalytics(String courseId) async {
    try {
      final response = await _apiClient.get('/courses/$courseId/analytics');
      
      if (response.statusCode == 200) {
        return CourseAnalytics.fromJson(response.data);
      } else {
        throw ServerException('Failed to fetch course analytics');
      }
    } catch (e) {
      if (e is AppException) {
        rethrow;
      }
      throw ServerException('Failed to fetch course analytics: ${e.toString()}');
    }
  }
}