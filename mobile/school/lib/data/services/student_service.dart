import '../../core/network/api_client.dart';
import '../models/student_models.dart';
import '../../core/errors/exceptions.dart';

/// Service for handling student-related API calls
class StudentService {
  final ApiClient _apiClient;
  
  StudentService(this._apiClient);
  
  /// Get all students with optional filters
  Future<List<StudentData>> getStudents({
    String? searchQuery,
    String? status,
    String? courseId,
    String? enrollmentStatus,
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
      if (status != null && status.isNotEmpty) {
        queryParams['status'] = status;
      }
      if (courseId != null && courseId.isNotEmpty) {
        queryParams['courseId'] = courseId;
      }
      if (enrollmentStatus != null && enrollmentStatus.isNotEmpty) {
        queryParams['enrollmentStatus'] = enrollmentStatus;
      }
      
      final response = await _apiClient.get('/students', queryParams: queryParams);
      
      if (response['success'] == true && response['data'] != null) {
        final List<dynamic> studentsJson = response['data']['students'] ?? [];
        return studentsJson.map((json) => StudentData.fromJson(json)).toList();
      }
      
      throw ServerException('Invalid response format');
    } catch (e) {
      if (e is ServerException) rethrow;
      throw ServerException('Failed to fetch students: ${e.toString()}');
    }
  }
  
  /// Get a specific student by ID
  Future<StudentData> getStudentById(String studentId) async {
    try {
      final response = await _apiClient.get('/students/$studentId');
      
      if (response['success'] == true && response['data'] != null) {
        return StudentData.fromJson(response['data']);
      }
      
      throw ServerException('Student not found');
    } catch (e) {
      if (e is ServerException) rethrow;
      throw ServerException('Failed to fetch student: ${e.toString()}');
    }
  }
  
  /// Create a new student
  Future<StudentData> createStudent(StudentData studentData) async {
    try {
      final response = await _apiClient.post('/students', data: studentData.toJson());
      
      if (response['success'] == true && response['data'] != null) {
        return StudentData.fromJson(response['data']);
      }
      
      throw ServerException('Failed to create student');
    } catch (e) {
      if (e is ServerException) rethrow;
      throw ServerException('Failed to create student: ${e.toString()}');
    }
  }
  
  /// Update an existing student
  Future<StudentData> updateStudent(String studentId, StudentData studentData) async {
    try {
      final response = await _apiClient.put('/students/$studentId', data: studentData.toJson());
      
      if (response['success'] == true && response['data'] != null) {
        return StudentData.fromJson(response['data']);
      }
      
      throw ServerException('Failed to update student');
    } catch (e) {
      if (e is ServerException) rethrow;
      throw ServerException('Failed to update student: ${e.toString()}');
    }
  }
  
  /// Delete a student
  Future<void> deleteStudent(String studentId) async {
    try {
      final response = await _apiClient.delete('/students/$studentId');
      
      if (response['success'] != true) {
        throw ServerException('Failed to delete student');
      }
    } catch (e) {
      if (e is ServerException) rethrow;
      throw ServerException('Failed to delete student: ${e.toString()}');
    }
  }
  
  /// Enroll a student in a course
  Future<void> enrollStudent(String studentId, String courseId) async {
    try {
      final response = await _apiClient.post('/students/$studentId/enroll', data: {
        'courseId': courseId,
      });
      
      if (response['success'] != true) {
        throw ServerException('Failed to enroll student');
      }
    } catch (e) {
      if (e is ServerException) rethrow;
      throw ServerException('Failed to enroll student: ${e.toString()}');
    }
  }
  
  /// Unenroll a student from a course
  Future<void> unenrollStudent(String studentId, String courseId) async {
    try {
      final response = await _apiClient.post('/students/$studentId/unenroll', data: {
        'courseId': courseId,
      });
      
      if (response['success'] != true) {
        throw ServerException('Failed to unenroll student');
      }
    } catch (e) {
      if (e is ServerException) rethrow;
      throw ServerException('Failed to unenroll student: ${e.toString()}');
    }
  }
  
  /// Get student progress for a specific course
  Future<StudentProgressData> getStudentProgress(String studentId, String courseId) async {
    try {
      final response = await _apiClient.get('/students/$studentId/progress/$courseId');
      
      if (response['success'] == true && response['data'] != null) {
        return StudentProgressData.fromJson(response['data']);
      }
      
      throw ServerException('Failed to fetch student progress');
    } catch (e) {
      if (e is ServerException) rethrow;
      throw ServerException('Failed to fetch student progress: ${e.toString()}');
    }
  }
  
  /// Get all courses a student is enrolled in
  Future<List<CourseData>> getStudentCourses(String studentId) async {
    try {
      final response = await _apiClient.get('/students/$studentId/courses');
      
      if (response['success'] == true && response['data'] != null) {
        final List<dynamic> coursesJson = response['data']['courses'] ?? [];
        return coursesJson.map((json) => CourseData.fromJson(json)).toList();
      }
      
      throw ServerException('Failed to fetch student courses');
    } catch (e) {
      if (e is ServerException) rethrow;
      throw ServerException('Failed to fetch student courses: ${e.toString()}');
    }
  }
  
  /// Get student assignments
  Future<List<AssignmentData>> getStudentAssignments(String studentId, {
    String? courseId,
    String? status,
  }) async {
    try {
      final queryParams = <String, dynamic>{};
      
      if (courseId != null && courseId.isNotEmpty) {
        queryParams['courseId'] = courseId;
      }
      if (status != null && status.isNotEmpty) {
        queryParams['status'] = status;
      }
      
      final response = await _apiClient.get('/students/$studentId/assignments', queryParams: queryParams);
      
      if (response['success'] == true && response['data'] != null) {
        final List<dynamic> assignmentsJson = response['data']['assignments'] ?? [];
        return assignmentsJson.map((json) => AssignmentData.fromJson(json)).toList();
      }
      
      throw ServerException('Failed to fetch student assignments');
    } catch (e) {
      if (e is ServerException) rethrow;
      throw ServerException('Failed to fetch student assignments: ${e.toString()}');
    }
  }
  
  /// Get student quiz attempts
  Future<List<QuizAttemptData>> getStudentQuizAttempts(String studentId, {
    String? courseId,
    String? quizId,
  }) async {
    try {
      final queryParams = <String, dynamic>{};
      
      if (courseId != null && courseId.isNotEmpty) {
        queryParams['courseId'] = courseId;
      }
      if (quizId != null && quizId.isNotEmpty) {
        queryParams['quizId'] = quizId;
      }
      
      final response = await _apiClient.get('/students/$studentId/quiz-attempts', queryParams: queryParams);
      
      if (response['success'] == true && response['data'] != null) {
        final List<dynamic> attemptsJson = response['data']['attempts'] ?? [];
        return attemptsJson.map((json) => QuizAttemptData.fromJson(json)).toList();
      }
      
      throw ServerException('Failed to fetch student quiz attempts');
    } catch (e) {
      if (e is ServerException) rethrow;
      throw ServerException('Failed to fetch student quiz attempts: ${e.toString()}');
    }
  }
  
  /// Get student certificates
  Future<List<CertificateData>> getStudentCertificates(String studentId) async {
    try {
      final response = await _apiClient.get('/students/$studentId/certificates');
      
      if (response['success'] == true && response['data'] != null) {
        final List<dynamic> certificatesJson = response['data']['certificates'] ?? [];
        return certificatesJson.map((json) => CertificateData.fromJson(json)).toList();
      }
      
      throw ServerException('Failed to fetch student certificates');
    } catch (e) {
      if (e is ServerException) rethrow;
      throw ServerException('Failed to fetch student certificates: ${e.toString()}');
    }
  }
  
  /// Send message to student
  Future<void> sendMessageToStudent(String studentId, String message, {
    String? subject,
    List<String>? attachments,
  }) async {
    try {
      final data = {
        'message': message,
      };
      
      if (subject != null && subject.isNotEmpty) {
        data['subject'] = subject;
      }
      if (attachments != null && attachments.isNotEmpty) {
        data['attachments'] = attachments;
      }
      
      final response = await _apiClient.post('/students/$studentId/message', data: data);
      
      if (response['success'] != true) {
        throw ServerException('Failed to send message');
      }
    } catch (e) {
      if (e is ServerException) rethrow;
      throw ServerException('Failed to send message: ${e.toString()}');
    }
  }
  
  /// Get student activity log
  Future<List<ActivityData>> getStudentActivity(String studentId, {
    String? courseId,
    DateTime? startDate,
    DateTime? endDate,
    int page = 1,
    int limit = 20,
  }) async {
    try {
      final queryParams = <String, dynamic>{
        'page': page,
        'limit': limit,
      };
      
      if (courseId != null && courseId.isNotEmpty) {
        queryParams['courseId'] = courseId;
      }
      if (startDate != null) {
        queryParams['startDate'] = startDate.toIso8601String();
      }
      if (endDate != null) {
        queryParams['endDate'] = endDate.toIso8601String();
      }
      
      final response = await _apiClient.get('/students/$studentId/activity', queryParams: queryParams);
      
      if (response['success'] == true && response['data'] != null) {
        final List<dynamic> activitiesJson = response['data']['activities'] ?? [];
        return activitiesJson.map((json) => ActivityData.fromJson(json)).toList();
      }
      
      throw ServerException('Failed to fetch student activity');
    } catch (e) {
      if (e is ServerException) rethrow;
      throw ServerException('Failed to fetch student activity: ${e.toString()}');
    }
  }
  
  /// Update student status
  Future<void> updateStudentStatus(String studentId, String status) async {
    try {
      final response = await _apiClient.patch('/students/$studentId/status', data: {
        'status': status,
      });
      
      if (response['success'] != true) {
        throw ServerException('Failed to update student status');
      }
    } catch (e) {
      if (e is ServerException) rethrow;
      throw ServerException('Failed to update student status: ${e.toString()}');
    }
  }
  
  /// Bulk enroll students
  Future<void> bulkEnrollStudents(List<String> studentIds, String courseId) async {
    try {
      final response = await _apiClient.post('/students/bulk-enroll', data: {
        'studentIds': studentIds,
        'courseId': courseId,
      });
      
      if (response['success'] != true) {
        throw ServerException('Failed to bulk enroll students');
      }
    } catch (e) {
      if (e is ServerException) rethrow;
      throw ServerException('Failed to bulk enroll students: ${e.toString()}');
    }
  }
  
  /// Bulk unenroll students
  Future<void> bulkUnenrollStudents(List<String> studentIds, String courseId) async {
    try {
      final response = await _apiClient.post('/students/bulk-unenroll', data: {
        'studentIds': studentIds,
        'courseId': courseId,
      });
      
      if (response['success'] != true) {
        throw ServerException('Failed to bulk unenroll students');
      }
    } catch (e) {
      if (e is ServerException) rethrow;
      throw ServerException('Failed to bulk unenroll students: ${e.toString()}');
    }
  }
  
  /// Export student data
  Future<String> exportStudentData({
    List<String>? studentIds,
    String? courseId,
    String format = 'csv',
  }) async {
    try {
      final data = {
        'format': format,
      };
      
      if (studentIds != null && studentIds.isNotEmpty) {
        data['studentIds'] = studentIds;
      }
      if (courseId != null && courseId.isNotEmpty) {
        data['courseId'] = courseId;
      }
      
      final response = await _apiClient.post('/students/export', data: data);
      
      if (response['success'] == true && response['data'] != null) {
        return response['data']['downloadUrl'] ?? '';
      }
      
      throw ServerException('Failed to export student data');
    } catch (e) {
      if (e is ServerException) rethrow;
      throw ServerException('Failed to export student data: ${e.toString()}');
    }
  }
  
  /// Import students from file
  Future<List<StudentData>> importStudents(String filePath) async {
    try {
      final response = await _apiClient.uploadFile(
        '/students/import',
        filePath,
        fieldName: 'file',
      );
      
      if (response['success'] == true && response['data'] != null) {
        final List<dynamic> studentsJson = response['data']['students'] ?? [];
        return studentsJson.map((json) => StudentData.fromJson(json)).toList();
      }
      
      throw ServerException('Failed to import students');
    } catch (e) {
      if (e is ServerException) rethrow;
      throw ServerException('Failed to import students: ${e.toString()}');
    }
  }
  
  /// Get student statistics
  Future<StudentStatsData> getStudentStats({
    String? courseId,
    DateTime? startDate,
    DateTime? endDate,
  }) async {
    try {
      final queryParams = <String, dynamic>{};
      
      if (courseId != null && courseId.isNotEmpty) {
        queryParams['courseId'] = courseId;
      }
      if (startDate != null) {
        queryParams['startDate'] = startDate.toIso8601String();
      }
      if (endDate != null) {
        queryParams['endDate'] = endDate.toIso8601String();
      }
      
      final response = await _apiClient.get('/students/stats', queryParams: queryParams);
      
      if (response['success'] == true && response['data'] != null) {
        return StudentStatsData.fromJson(response['data']);
      }
      
      throw ServerException('Failed to fetch student statistics');
    } catch (e) {
      if (e is ServerException) rethrow;
      throw ServerException('Failed to fetch student statistics: ${e.toString()}');
    }
  }
}