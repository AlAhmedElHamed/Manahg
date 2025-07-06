import '../network/api_client.dart';
import '../errors/exceptions.dart';
import '../../data/models/student_models.dart';

class StudentService {
  final ApiClient _apiClient;
  
  StudentService(this._apiClient);
  
  // Get all students for the school
  Future<List<Student>> getStudents({
    int page = 1,
    int limit = 20,
    String? search,
    String? status,
    String? courseId,
  }) async {
    try {
      final queryParams = <String, dynamic>{
        'page': page,
        'limit': limit,
        if (search != null && search.isNotEmpty) 'search': search,
        if (status != null && status.isNotEmpty) 'status': status,
        if (courseId != null && courseId.isNotEmpty) 'course_id': courseId,
      };
      
      final response = await _apiClient.get('/students', queryParams: queryParams);
      
      if (response.statusCode == 200) {
        final List<dynamic> studentsJson = response.data['students'] ?? [];
        return studentsJson.map((json) => Student.fromJson(json)).toList();
      } else {
        throw ServerException('Failed to fetch students');
      }
    } catch (e) {
      if (e is AppException) {
        rethrow;
      }
      throw ServerException('Failed to fetch students: ${e.toString()}');
    }
  }
  
  // Get student by ID
  Future<Student> getStudentById(String studentId) async {
    try {
      final response = await _apiClient.get('/students/$studentId');
      
      if (response.statusCode == 200) {
        return Student.fromJson(response.data['student']);
      } else {
        throw ServerException('Student not found');
      }
    } catch (e) {
      if (e is AppException) {
        rethrow;
      }
      throw ServerException('Failed to fetch student: ${e.toString()}');
    }
  }
  
  // Create new student
  Future<Student> createStudent(Map<String, dynamic> studentData) async {
    try {
      final response = await _apiClient.post('/students', data: studentData);
      
      if (response.statusCode == 201) {
        return Student.fromJson(response.data['student']);
      } else {
        throw ServerException('Failed to create student');
      }
    } catch (e) {
      if (e is AppException) {
        rethrow;
      }
      throw ServerException('Failed to create student: ${e.toString()}');
    }
  }
  
  // Update student
  Future<Student> updateStudent(String studentId, Map<String, dynamic> studentData) async {
    try {
      final response = await _apiClient.put('/students/$studentId', data: studentData);
      
      if (response.statusCode == 200) {
        return Student.fromJson(response.data['student']);
      } else {
        throw ServerException('Failed to update student');
      }
    } catch (e) {
      if (e is AppException) {
        rethrow;
      }
      throw ServerException('Failed to update student: ${e.toString()}');
    }
  }
  
  // Delete student
  Future<void> deleteStudent(String studentId) async {
    try {
      final response = await _apiClient.delete('/students/$studentId');
      
      if (response.statusCode != 200) {
        throw ServerException('Failed to delete student');
      }
    } catch (e) {
      if (e is AppException) {
        rethrow;
      }
      throw ServerException('Failed to delete student: ${e.toString()}');
    }
  }
  
  // Get student progress
  Future<StudentProgress> getStudentProgress(String studentId, {String? courseId}) async {
    try {
      final queryParams = <String, dynamic>{
        if (courseId != null) 'course_id': courseId,
      };
      
      final response = await _apiClient.get(
        '/students/$studentId/progress',
        queryParams: queryParams,
      );
      
      if (response.statusCode == 200) {
        return StudentProgress.fromJson(response.data);
      } else {
        throw ServerException('Failed to fetch student progress');
      }
    } catch (e) {
      if (e is AppException) {
        rethrow;
      }
      throw ServerException('Failed to fetch student progress: ${e.toString()}');
    }
  }
  
  // Enroll student in course
  Future<void> enrollStudent(String studentId, String courseId) async {
    try {
      final response = await _apiClient.post(
        '/students/$studentId/enroll',
        data: {'course_id': courseId},
      );
      
      if (response.statusCode != 200) {
        throw ServerException('Failed to enroll student');
      }
    } catch (e) {
      if (e is AppException) {
        rethrow;
      }
      throw ServerException('Failed to enroll student: ${e.toString()}');
    }
  }
  
  // Unenroll student from course
  Future<void> unenrollStudent(String studentId, String courseId) async {
    try {
      final response = await _apiClient.delete(
        '/students/$studentId/enroll',
        data: {'course_id': courseId},
      );
      
      if (response.statusCode != 200) {
        throw ServerException('Failed to unenroll student');
      }
    } catch (e) {
      if (e is AppException) {
        rethrow;
      }
      throw ServerException('Failed to unenroll student: ${e.toString()}');
    }
  }
}