import '../models/course_models.dart';
import '../services/course_service.dart';
import '../../core/errors/exceptions.dart';

/// Repository for managing course-related data operations
class CourseRepository {
  final CourseService _courseService;
  
  CourseRepository(this._courseService);
  
  /// Get all courses for the current user/school
  Future<List<CourseData>> getCourses({
    String? searchQuery,
    String? category,
    String? level,
    String? status,
    int page = 1,
    int limit = 20,
  }) async {
    try {
      return await _courseService.getCourses(
        searchQuery: searchQuery,
        category: category,
        level: level,
        status: status,
        page: page,
        limit: limit,
      );
    } catch (e) {
      throw ServerException('Failed to fetch courses: ${e.toString()}');
    }
  }
  
  /// Get a specific course by ID
  Future<CourseData> getCourseById(String courseId) async {
    try {
      return await _courseService.getCourseById(courseId);
    } catch (e) {
      throw ServerException('Failed to fetch course: ${e.toString()}');
    }
  }
  
  /// Create a new course
  Future<CourseData> createCourse(CourseData courseData) async {
    try {
      return await _courseService.createCourse(courseData);
    } catch (e) {
      throw ServerException('Failed to create course: ${e.toString()}');
    }
  }
  
  /// Update an existing course
  Future<CourseData> updateCourse(String courseId, CourseData courseData) async {
    try {
      return await _courseService.updateCourse(courseId, courseData);
    } catch (e) {
      throw ServerException('Failed to update course: ${e.toString()}');
    }
  }
  
  /// Delete a course
  Future<void> deleteCourse(String courseId) async {
    try {
      await _courseService.deleteCourse(courseId);
    } catch (e) {
      throw ServerException('Failed to delete course: ${e.toString()}');
    }
  }
  
  /// Archive a course
  Future<void> archiveCourse(String courseId) async {
    try {
      await _courseService.archiveCourse(courseId);
    } catch (e) {
      throw ServerException('Failed to archive course: ${e.toString()}');
    }
  }
  
  /// Duplicate a course
  Future<CourseData> duplicateCourse(String courseId) async {
    try {
      return await _courseService.duplicateCourse(courseId);
    } catch (e) {
      throw ServerException('Failed to duplicate course: ${e.toString()}');
    }
  }
  
  /// Get course analytics
  Future<CourseAnalyticsData> getCourseAnalytics(String courseId) async {
    try {
      return await _courseService.getCourseAnalytics(courseId);
    } catch (e) {
      throw ServerException('Failed to fetch course analytics: ${e.toString()}');
    }
  }
  
  /// Get enrolled students for a course
  Future<List<StudentData>> getCourseStudents(String courseId) async {
    try {
      return await _courseService.getCourseStudents(courseId);
    } catch (e) {
      throw ServerException('Failed to fetch course students: ${e.toString()}');
    }
  }
  
  /// Get course lessons
  Future<List<LessonData>> getCourseLessons(String courseId) async {
    try {
      return await _courseService.getCourseLessons(courseId);
    } catch (e) {
      throw ServerException('Failed to fetch course lessons: ${e.toString()}');
    }
  }
  
  /// Add a lesson to a course
  Future<LessonData> addLesson(String courseId, LessonData lessonData) async {
    try {
      return await _courseService.addLesson(courseId, lessonData);
    } catch (e) {
      throw ServerException('Failed to add lesson: ${e.toString()}');
    }
  }
  
  /// Update a lesson
  Future<LessonData> updateLesson(String courseId, String lessonId, LessonData lessonData) async {
    try {
      return await _courseService.updateLesson(courseId, lessonId, lessonData);
    } catch (e) {
      throw ServerException('Failed to update lesson: ${e.toString()}');
    }
  }
  
  /// Delete a lesson
  Future<void> deleteLesson(String courseId, String lessonId) async {
    try {
      await _courseService.deleteLesson(courseId, lessonId);
    } catch (e) {
      throw ServerException('Failed to delete lesson: ${e.toString()}');
    }
  }
  
  /// Reorder lessons
  Future<void> reorderLessons(String courseId, List<String> lessonIds) async {
    try {
      await _courseService.reorderLessons(courseId, lessonIds);
    } catch (e) {
      throw ServerException('Failed to reorder lessons: ${e.toString()}');
    }
  }
  
  /// Get course categories
  Future<List<String>> getCourseCategories() async {
    try {
      return await _courseService.getCourseCategories();
    } catch (e) {
      throw ServerException('Failed to fetch course categories: ${e.toString()}');
    }
  }
  
  /// Get course levels
  Future<List<String>> getCourseLevels() async {
    try {
      return await _courseService.getCourseLevels();
    } catch (e) {
      throw ServerException('Failed to fetch course levels: ${e.toString()}');
    }
  }
  
  /// Upload course thumbnail
  Future<String> uploadCourseThumbnail(String courseId, String filePath) async {
    try {
      return await _courseService.uploadCourseThumbnail(courseId, filePath);
    } catch (e) {
      throw ServerException('Failed to upload course thumbnail: ${e.toString()}');
    }
  }
  
  /// Upload course preview video
  Future<String> uploadCoursePreviewVideo(String courseId, String filePath) async {
    try {
      return await _courseService.uploadCoursePreviewVideo(courseId, filePath);
    } catch (e) {
      throw ServerException('Failed to upload course preview video: ${e.toString()}');
    }
  }
}