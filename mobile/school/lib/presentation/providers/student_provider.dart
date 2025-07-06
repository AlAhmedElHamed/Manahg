import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../data/models/student_models.dart';
import '../../data/repositories/student_repository.dart';
import '../../core/errors/exceptions.dart';
import '../../core/di/injection_container.dart';

// Student repository provider
final studentRepositoryProvider = Provider<StudentRepository>((ref) {
  return sl<StudentRepository>();
});

// Student state provider
final studentProvider = StateNotifierProvider<StudentNotifier, StudentState>((ref) {
  return StudentNotifier(ref.read(studentRepositoryProvider));
});

// Specific providers for easier access
final studentsProvider = Provider<List<Student>>((ref) {
  return ref.watch(studentProvider).students;
});

final selectedStudentProvider = Provider<Student?>((ref) {
  return ref.watch(studentProvider).selectedStudent;
});

final studentProgressProvider = Provider<List<StudentProgress>>((ref) {
  return ref.watch(studentProvider).studentProgress;
});

final quizAttemptsProvider = Provider<List<QuizAttempt>>((ref) {
  return ref.watch(studentProvider).quizAttempts;
});

final assignmentsProvider = Provider<List<Assignment>>((ref) {
  return ref.watch(studentProvider).assignments;
});

final submissionsProvider = Provider<List<AssignmentSubmission>>((ref) {
  return ref.watch(studentProvider).submissions;
});

final certificatesProvider = Provider<List<Certificate>>((ref) {
  return ref.watch(studentProvider).certificates;
});

final messagesProvider = Provider<List<StudentMessage>>((ref) {
  return ref.watch(studentProvider).messages;
});

final activityLogsProvider = Provider<List<ActivityLog>>((ref) {
  return ref.watch(studentProvider).activityLogs;
});

final studentStatsProvider = Provider<StudentStats?>((ref) {
  return ref.watch(studentProvider).studentStats;
});

final studentLoadingProvider = Provider<bool>((ref) {
  return ref.watch(studentProvider).isLoading;
});

final studentErrorProvider = Provider<String?>((ref) {
  return ref.watch(studentProvider).error;
});

// Student state class
class StudentState {
  final List<Student> students;
  final List<StudentProgress> studentProgress;
  final List<QuizAttempt> quizAttempts;
  final List<Assignment> assignments;
  final List<AssignmentSubmission> submissions;
  final List<Certificate> certificates;
  final List<StudentMessage> messages;
  final List<ActivityLog> activityLogs;
  final StudentStats? studentStats;
  final Student? selectedStudent;
  final bool isLoading;
  final String? error;

  const StudentState({
    this.students = const [],
    this.studentProgress = const [],
    this.quizAttempts = const [],
    this.assignments = const [],
    this.submissions = const [],
    this.certificates = const [],
    this.messages = const [],
    this.activityLogs = const [],
    this.studentStats,
    this.selectedStudent,
    this.isLoading = false,
    this.error,
  });

  StudentState copyWith({
    List<Student>? students,
    List<StudentProgress>? studentProgress,
    List<QuizAttempt>? quizAttempts,
    List<Assignment>? assignments,
    List<AssignmentSubmission>? submissions,
    List<Certificate>? certificates,
    List<StudentMessage>? messages,
    List<ActivityLog>? activityLogs,
    StudentStats? studentStats,
    Student? selectedStudent,
    bool? isLoading,
    String? error,
    bool clearSelectedStudent = false,
    bool clearStudentStats = false,
  }) {
    return StudentState(
      students: students ?? this.students,
      studentProgress: studentProgress ?? this.studentProgress,
      quizAttempts: quizAttempts ?? this.quizAttempts,
      assignments: assignments ?? this.assignments,
      submissions: submissions ?? this.submissions,
      certificates: certificates ?? this.certificates,
      messages: messages ?? this.messages,
      activityLogs: activityLogs ?? this.activityLogs,
      studentStats: clearStudentStats ? null : (studentStats ?? this.studentStats),
      selectedStudent: clearSelectedStudent ? null : (selectedStudent ?? this.selectedStudent),
      isLoading: isLoading ?? this.isLoading,
      error: error,
    );
  }
}

class StudentNotifier extends StateNotifier<StudentState> {
  final StudentRepository _studentRepository;

  StudentNotifier(this._studentRepository) : super(const StudentState());

  // Load students (convenience method for home page)
  Future<void> loadStudents() async {
    await fetchStudents();
  }

  // Fetch students with pagination and filters
  Future<void> fetchStudents({
    int page = 1,
    int limit = 20,
    String? search,
    String? status,
  }) async {
    try {
      state = state.copyWith(isLoading: true, error: null);
      
      final fetchedStudents = await _studentRepository.getStudents(
        page: page,
        limit: limit,
        search: search,
        status: status,
      );
      
      List<Student> updatedStudents;
      if (page == 1) {
        updatedStudents = fetchedStudents;
      } else {
        updatedStudents = [...state.students, ...fetchedStudents];
      }
      
      state = state.copyWith(
        students: updatedStudents,
        isLoading: false,
      );
    } catch (e) {
      state = state.copyWith(
        isLoading: false,
        error: e.toString(),
      );
    }
  }

  // Fetch student by ID
  Future<void> fetchStudentById(String studentId) async {
    try {
      state = state.copyWith(isLoading: true, error: null);
      
      final student = await _studentRepository.getStudentById(studentId);
      
      state = state.copyWith(
        selectedStudent: student,
        isLoading: false,
      );
    } catch (e) {
      state = state.copyWith(
        isLoading: false,
        error: e.toString(),
      );
    }
  }

  // Create new student
  Future<bool> createStudent(Student student) async {
    try {
      state = state.copyWith(isLoading: true, error: null);
      
      final newStudent = await _studentRepository.createStudent(student);
      
      state = state.copyWith(
        students: [newStudent, ...state.students],
        isLoading: false,
      );
      
      return true;
    } catch (e) {
      state = state.copyWith(
        isLoading: false,
        error: e.toString(),
      );
      return false;
    }
  }

  // Update student
  Future<bool> updateStudent(String studentId, Student student) async {
    try {
      state = state.copyWith(isLoading: true, error: null);
      
      final updatedStudent = await _studentRepository.updateStudent(studentId, student);
      
      final updatedStudents = state.students.map((s) {
        return s.id == studentId ? updatedStudent : s;
      }).toList();
      
      state = state.copyWith(
        students: updatedStudents,
        selectedStudent: state.selectedStudent?.id == studentId ? updatedStudent : state.selectedStudent,
        isLoading: false,
      );
      
      return true;
    } catch (e) {
      state = state.copyWith(
        isLoading: false,
        error: e.toString(),
      );
      return false;
    }
  }

  // Delete student
  Future<bool> deleteStudent(String studentId) async {
    try {
      state = state.copyWith(isLoading: true, error: null);
      
      await _studentRepository.deleteStudent(studentId);
      
      final updatedStudents = state.students.where((s) => s.id != studentId).toList();
      
      state = state.copyWith(
        students: updatedStudents,
        isLoading: false,
        clearSelectedStudent: state.selectedStudent?.id == studentId,
      );
      
      return true;
    } catch (e) {
      state = state.copyWith(
        isLoading: false,
        error: e.toString(),
      );
      return false;
    }
  }

  // Fetch student progress
  Future<void> fetchStudentProgress(String studentId) async {
    try {
      state = state.copyWith(isLoading: true, error: null);
      
      final progress = await _studentRepository.getStudentProgress(studentId);
      
      state = state.copyWith(
        studentProgress: progress,
        isLoading: false,
      );
    } catch (e) {
      state = state.copyWith(
        isLoading: false,
        error: e.toString(),
      );
    }
  }

  // Fetch quiz attempts
  Future<void> fetchQuizAttempts(String studentId) async {
    try {
      state = state.copyWith(isLoading: true, error: null);
      
      final attempts = await _studentRepository.getQuizAttempts(studentId);
      
      state = state.copyWith(
        quizAttempts: attempts,
        isLoading: false,
      );
    } catch (e) {
      state = state.copyWith(
        isLoading: false,
        error: e.toString(),
      );
    }
  }

  // Submit quiz attempt
  Future<bool> submitQuizAttempt(QuizAttempt attempt) async {
    try {
      state = state.copyWith(isLoading: true, error: null);
      
      final submittedAttempt = await _studentRepository.submitQuizAttempt(attempt);
      
      state = state.copyWith(
        quizAttempts: [submittedAttempt, ...state.quizAttempts],
        isLoading: false,
      );
      
      return true;
    } catch (e) {
      state = state.copyWith(
        isLoading: false,
        error: e.toString(),
      );
      return false;
    }
  }

  // Fetch assignments
  Future<void> fetchAssignments(String studentId) async {
    try {
      state = state.copyWith(isLoading: true, error: null);
      
      final assignments = await _studentRepository.getAssignments(studentId);
      
      state = state.copyWith(
        assignments: assignments,
        isLoading: false,
      );
    } catch (e) {
      state = state.copyWith(
        isLoading: false,
        error: e.toString(),
      );
    }
  }

  // Submit assignment
  Future<bool> submitAssignment(AssignmentSubmission submission) async {
    try {
      state = state.copyWith(isLoading: true, error: null);
      
      final submittedAssignment = await _studentRepository.submitAssignment(submission);
      
      state = state.copyWith(
        submissions: [submittedAssignment, ...state.submissions],
        isLoading: false,
      );
      
      return true;
    } catch (e) {
      state = state.copyWith(
        isLoading: false,
        error: e.toString(),
      );
      return false;
    }
  }

  // Fetch assignment submissions
  Future<void> fetchSubmissions(String studentId) async {
    try {
      state = state.copyWith(isLoading: true, error: null);
      
      final submissions = await _studentRepository.getSubmissions(studentId);
      
      state = state.copyWith(
        submissions: submissions,
        isLoading: false,
      );
    } catch (e) {
      state = state.copyWith(
        isLoading: false,
        error: e.toString(),
      );
    }
  }

  // Fetch certificates
  Future<void> fetchCertificates(String studentId) async {
    try {
      state = state.copyWith(isLoading: true, error: null);
      
      final certificates = await _studentRepository.getCertificates(studentId);
      
      state = state.copyWith(
        certificates: certificates,
        isLoading: false,
      );
    } catch (e) {
      state = state.copyWith(
        isLoading: false,
        error: e.toString(),
      );
    }
  }

  // Generate certificate
  Future<bool> generateCertificate(String studentId, String courseId) async {
    try {
      state = state.copyWith(isLoading: true, error: null);
      
      final certificate = await _studentRepository.generateCertificate(studentId, courseId);
      
      state = state.copyWith(
        certificates: [certificate, ...state.certificates],
        isLoading: false,
      );
      
      return true;
    } catch (e) {
      state = state.copyWith(
        isLoading: false,
        error: e.toString(),
      );
      return false;
    }
  }

  // Fetch messages
  Future<void> fetchMessages(String studentId) async {
    try {
      state = state.copyWith(isLoading: true, error: null);
      
      final messages = await _studentRepository.getMessages(studentId);
      
      state = state.copyWith(
        messages: messages,
        isLoading: false,
      );
    } catch (e) {
      state = state.copyWith(
        isLoading: false,
        error: e.toString(),
      );
    }
  }

  // Send message
  Future<bool> sendMessage(StudentMessage message) async {
    try {
      state = state.copyWith(isLoading: true, error: null);
      
      final sentMessage = await _studentRepository.sendMessage(message);
      
      state = state.copyWith(
        messages: [sentMessage, ...state.messages],
        isLoading: false,
      );
      
      return true;
    } catch (e) {
      state = state.copyWith(
        isLoading: false,
        error: e.toString(),
      );
      return false;
    }
  }

  // Fetch activity logs
  Future<void> fetchActivityLogs(String studentId) async {
    try {
      state = state.copyWith(isLoading: true, error: null);
      
      final logs = await _studentRepository.getActivityLogs(studentId);
      
      state = state.copyWith(
        activityLogs: logs,
        isLoading: false,
      );
    } catch (e) {
      state = state.copyWith(
        isLoading: false,
        error: e.toString(),
      );
    }
  }

  // Fetch student statistics
  Future<void> fetchStudentStats(String studentId) async {
    try {
      state = state.copyWith(isLoading: true, error: null);
      
      final stats = await _studentRepository.getStudentStats(studentId);
      
      state = state.copyWith(
        studentStats: stats,
        isLoading: false,
      );
    } catch (e) {
      state = state.copyWith(
        isLoading: false,
        error: e.toString(),
      );
    }
  }

  // Load students (alias for fetchStudents)
  Future<void> loadStudents() async {
    await fetchStudents();
  }

  // Enroll student in course
  Future<bool> enrollStudent(String studentId, String courseId) async {
    try {
      state = state.copyWith(isLoading: true, error: null);
      
      await _studentRepository.enrollStudent(studentId, courseId);
      
      // Update the student's enrolled courses in the local state
      final updatedStudents = state.students.map((student) {
        if (student.id == studentId) {
          return student.copyWith(
            enrolledCourses: [...student.enrolledCourses, courseId],
          );
        }
        return student;
      }).toList();
      
      state = state.copyWith(
        students: updatedStudents,
        isLoading: false,
      );
      
      return true;
    } catch (e) {
      state = state.copyWith(
        isLoading: false,
        error: e.toString(),
      );
      return false;
    }
  }

  // Bulk enroll students in course
  Future<bool> bulkEnrollStudents(List<String> studentIds, String courseId) async {
    try {
      state = state.copyWith(isLoading: true, error: null);
      
      await _studentRepository.bulkEnrollStudents(studentIds, courseId);
      
      // Update the students' enrolled courses in the local state
      final updatedStudents = state.students.map((student) {
        if (studentIds.contains(student.id)) {
          return student.copyWith(
            enrolledCourses: [...student.enrolledCourses, courseId],
          );
        }
        return student;
      }).toList();
      
      state = state.copyWith(
        students: updatedStudents,
        isLoading: false,
      );
      
      return true;
    } catch (e) {
      state = state.copyWith(
        isLoading: false,
        error: e.toString(),
      );
      return false;
    }
  }

  // Clear methods
  void clearSelectedStudent() {
    state = state.copyWith(clearSelectedStudent: true);
  }

  void clearStudentStats() {
    state = state.copyWith(clearStudentStats: true);
  }

  void clearStudents() {
    state = state.copyWith(students: []);
  }

  void clearStudentProgress() {
    state = state.copyWith(studentProgress: []);
  }

  void clearQuizAttempts() {
    state = state.copyWith(quizAttempts: []);
  }

  void clearAssignments() {
    state = state.copyWith(assignments: []);
  }

  void clearSubmissions() {
    state = state.copyWith(submissions: []);
  }

  void clearCertificates() {
    state = state.copyWith(certificates: []);
  }

  void clearMessages() {
    state = state.copyWith(messages: []);
  }

  void clearActivityLogs() {
    state = state.copyWith(activityLogs: []);
  }

  void clearError() {
    state = state.copyWith(error: null);
  }
}