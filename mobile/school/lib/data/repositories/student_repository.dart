import '../models/student_models.dart';
import '../services/student_service.dart';
import '../../core/errors/exceptions.dart';

/// Repository for managing student-related data operations
class StudentRepository {
  final StudentService _studentService;
  
  StudentRepository(this._studentService);
  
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
      return await _studentService.getStudents(
        searchQuery: searchQuery,
        status: status,
        courseId: courseId,
        enrollmentStatus: enrollmentStatus,
        page: page,
        limit: limit,
      );
    } catch (e) {
      throw ServerException('Failed to fetch students: ${e.toString()}');
    }
  }
  
  /// Get a specific student by ID
  Future<StudentData> getStudentById(String studentId) async {
    try {
      return await _studentService.getStudentById(studentId);
    } catch (e) {
      throw ServerException('Failed to fetch student: ${e.toString()}');
    }
  }
  
  /// Create a new student
  Future<StudentData> createStudent(StudentData studentData) async {
    try {
      return await _studentService.createStudent(studentData);
    } catch (e) {
      throw ServerException('Failed to create student: ${e.toString()}');
    }
  }
  
  /// Update an existing student
  Future<StudentData> updateStudent(String studentId, StudentData studentData) async {
    try {
      return await _studentService.updateStudent(studentId, studentData);
    } catch (e) {
      throw ServerException('Failed to update student: ${e.toString()}');
    }
  }
  
  /// Delete a student
  Future<void> deleteStudent(String studentId) async {
    try {
      await _studentService.deleteStudent(studentId);
    } catch (e) {
      throw ServerException('Failed to delete student: ${e.toString()}');
    }
  }
  
  /// Enroll a student in a course
  Future<void> enrollStudent(String studentId, String courseId) async {
    try {
      await _studentService.enrollStudent(studentId, courseId);
    } catch (e) {
      throw ServerException('Failed to enroll student: ${e.toString()}');
    }
  }
  
  /// Unenroll a student from a course
  Future<void> unenrollStudent(String studentId, String courseId) async {
    try {
      await _studentService.unenrollStudent(studentId, courseId);
    } catch (e) {
      throw ServerException('Failed to unenroll student: ${e.toString()}');
    }
  }
  
  /// Get student progress for a specific course
  Future<StudentProgressData> getStudentProgress(String studentId, String courseId) async {
    try {
      return await _studentService.getStudentProgress(studentId, courseId);
    } catch (e) {
      throw ServerException('Failed to fetch student progress: ${e.toString()}');
    }
  }
  
  /// Get all courses a student is enrolled in
  Future<List<CourseData>> getStudentCourses(String studentId) async {
    try {
      return await _studentService.getStudentCourses(studentId);
    } catch (e) {
      throw ServerException('Failed to fetch student courses: ${e.toString()}');
    }
  }
  
  /// Get student assignments
  Future<List<AssignmentData>> getStudentAssignments(String studentId, {
    String? courseId,
    String? status,
  }) async {
    try {
      return await _studentService.getStudentAssignments(
        studentId,
        courseId: courseId,
        status: status,
      );
    } catch (e) {
      throw ServerException('Failed to fetch student assignments: ${e.toString()}');
    }
  }
  
  /// Get student quiz attempts
  Future<List<QuizAttemptData>> getStudentQuizAttempts(String studentId, {
    String? courseId,
    String? quizId,
  }) async {
    try {
      return await _studentService.getStudentQuizAttempts(
        studentId,
        courseId: courseId,
        quizId: quizId,
      );
    } catch (e) {
      throw ServerException('Failed to fetch student quiz attempts: ${e.toString()}');
    }
  }
  
  /// Get student certificates
  Future<List<CertificateData>> getStudentCertificates(String studentId) async {
    try {
      return await _studentService.getStudentCertificates(studentId);
    } catch (e) {
      throw ServerException('Failed to fetch student certificates: ${e.toString()}');
    }
  }
  
  /// Send message to student
  Future<void> sendMessageToStudent(String studentId, String message, {
    String? subject,
    List<String>? attachments,
  }) async {
    try {
      await _studentService.sendMessageToStudent(
        studentId,
        message,
        subject: subject,
        attachments: attachments,
      );
    } catch (e) {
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
      return await _studentService.getStudentActivity(
        studentId,
        courseId: courseId,
        startDate: startDate,
        endDate: endDate,
        page: page,
        limit: limit,
      );
    } catch (e) {
      throw ServerException('Failed to fetch student activity: ${e.toString()}');
    }
  }
  
  /// Update student status
  Future<void> updateStudentStatus(String studentId, String status) async {
    try {
      await _studentService.updateStudentStatus(studentId, status);
    } catch (e) {
      throw ServerException('Failed to update student status: ${e.toString()}');
    }
  }
  
  /// Bulk enroll students
  Future<void> bulkEnrollStudents(List<String> studentIds, String courseId) async {
    try {
      await _studentService.bulkEnrollStudents(studentIds, courseId);
    } catch (e) {
      throw ServerException('Failed to bulk enroll students: ${e.toString()}');
    }
  }
  
  /// Bulk unenroll students
  Future<void> bulkUnenrollStudents(List<String> studentIds, String courseId) async {
    try {
      await _studentService.bulkUnenrollStudents(studentIds, courseId);
    } catch (e) {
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
      return await _studentService.exportStudentData(
        studentIds: studentIds,
        courseId: courseId,
        format: format,
      );
    } catch (e) {
      throw ServerException('Failed to export student data: ${e.toString()}');
    }
  }
  
  /// Import students from file
  Future<List<StudentData>> importStudents(String filePath) async {
    try {
      return await _studentService.importStudents(filePath);
    } catch (e) {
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
      return await _studentService.getStudentStats(
        courseId: courseId,
        startDate: startDate,
        endDate: endDate,
      );
    } catch (e) {
      throw ServerException('Failed to fetch student statistics: ${e.toString()}');
    }
  }
}