import 'dart:async';
import 'dart:convert';
import 'dart:io';

import '../../config/app_config.dart';
import '../../data/models/assignment_model.dart';
import '../errors/exceptions.dart';
import '../utils/logger.dart';
import 'package:logger/logger.dart';
import '../network/api_client.dart';
import '../services/storage_service.dart';
import '../di/injection_container.dart' as di;

/// Service for handling assignment operations
class AssignmentService {
  static final AssignmentService _instance = AssignmentService._internal();
  factory AssignmentService() => _instance;
  AssignmentService._internal();

  final ApiClient apiClient = di.sl<ApiClient>();
  final StorageService localStorage = di.sl<StorageService>();
  final Logger _logger = Logger('AssignmentService');

  static const String _assignmentsKey = 'cached_assignments';
  static const String _submissionsKey = 'assignment_submissions';

  /// Get assignments for a specific course
  Future<List<AssignmentModel>> getCourseAssignments(String courseId) async {
    try {
      _logger.info('Fetching assignments for course: $courseId');
      
      final response = await apiClient.get<Map<String, dynamic>>(
        '/courses/$courseId/assignments',
      );
      
      final List<dynamic> assignmentsJson = response.data['data'] ?? [];
      final assignments = assignmentsJson
          .map((json) => AssignmentModel.fromJson(json as Map<String, dynamic>))
          .toList();
      
      // Cache assignments locally
      await _cacheAssignments(courseId, assignments);
      
      _logger.info('Successfully fetched ${assignments.length} assignments');
      return assignments;
    } catch (e) {
      _logger.error('Failed to fetch course assignments: $e');
      
      // Try to return cached assignments
      final cachedAssignments = await _getCachedAssignments(courseId);
      if (cachedAssignments.isNotEmpty) {
        _logger.info('Returning ${cachedAssignments.length} cached assignments');
        return cachedAssignments;
      }
      
      throw NetworkException('Failed to fetch assignments: $e');
    }
  }

  /// Get assignments for a specific lesson
  Future<List<AssignmentModel>> getLessonAssignments(String lessonId) async {
    try {
      _logger.info('Fetching assignments for lesson: $lessonId');
      
      final response = await apiClient.get<Map<String, dynamic>>(
        '/lessons/$lessonId/assignments',
      );
      
      final List<dynamic> assignmentsJson = response.data['data'] ?? [];
      final assignments = assignmentsJson
          .map((json) => AssignmentModel.fromJson(json as Map<String, dynamic>))
          .toList();
      
      _logger.info('Successfully fetched ${assignments.length} lesson assignments');
      return assignments;
    } catch (e) {
      _logger.error('Failed to fetch lesson assignments: $e');
      throw NetworkException('Failed to fetch lesson assignments: $e');
    }
  }

  /// Get a specific assignment by ID
  Future<AssignmentModel> getAssignment(String assignmentId) async {
    try {
      _logger.info('Fetching assignment: $assignmentId');
      
      final response = await apiClient.get<Map<String, dynamic>>('/assignments/$assignmentId');
      
      final assignmentJson = response.data['data'] as Map<String, dynamic>;
      final assignment = AssignmentModel.fromJson(assignmentJson);
      
      _logger.info('Successfully fetched assignment: ${assignment.title}');
      return assignment;
    } catch (e) {
      _logger.error('Failed to fetch assignment: $e');
      throw NetworkException('Failed to fetch assignment: $e');
    }
  }

  /// Start an assignment submission
  Future<AssignmentSubmissionModel> startAssignmentSubmission(String assignmentId) async {
    try {
      _logger.info('Starting assignment submission for: $assignmentId');
      
      final response = await apiClient.post<Map<String, dynamic>>(
        '/assignments/$assignmentId/submissions',
        data: {
          'started_at': DateTime.now().toIso8601String(),
        },
      );
      
      final submissionJson = response.data['data'] as Map<String, dynamic>;
      final submission = AssignmentSubmissionModel.fromJson(submissionJson);
      
      // Cache the submission locally
      await _cacheAssignmentSubmission(submission);
      
      _logger.info('Successfully started assignment submission: ${submission.id}');
      return submission;
    } catch (e) {
      _logger.error('Failed to start assignment submission: $e');
      throw NetworkException('Failed to start assignment submission: $e');
    }
  }

  /// Submit assignment answers
  Future<AssignmentSubmissionModel> submitAssignmentAnswers(
    String submissionId,
    Map<String, dynamic> answers,
  ) async {
    try {
      _logger.info('Submitting assignment answers for: $submissionId');
      
      final response = await apiClient.put(
        '/assignment-submissions/$submissionId/answers',
        data: {
          'answers': answers,
          'submitted_at': DateTime.now().toIso8601String(),
        },
      );
      
      final submissionJson = response.data['data'] as Map<String, dynamic>;
      final submission = AssignmentSubmissionModel.fromJson(submissionJson);
      
      // Update cached submission
      await _cacheAssignmentSubmission(submission);
      
      _logger.info('Successfully submitted assignment answers');
      return submission;
    } catch (e) {
      _logger.error('Failed to submit assignment answers: $e');
      throw NetworkException('Failed to submit assignment answers: $e');
    }
  }

  /// Submit text content for assignment
  Future<AssignmentSubmissionModel> submitTextContent(
    String submissionId,
    String textContent,
  ) async {
    try {
      _logger.info('Submitting text content for: $submissionId');
      
      final response = await apiClient.put(
        '/assignment-submissions/$submissionId/text',
        data: {
          'text_submission': textContent,
          'submitted_at': DateTime.now().toIso8601String(),
        },
      );
      
      final submissionJson = response.data['data'] as Map<String, dynamic>;
      final submission = AssignmentSubmissionModel.fromJson(submissionJson);
      
      // Update cached submission
      await _cacheAssignmentSubmission(submission);
      
      _logger.info('Successfully submitted text content');
      return submission;
    } catch (e) {
      _logger.error('Failed to submit text content: $e');
      throw NetworkException('Failed to submit text content: $e');
    }
  }

  /// Upload file for assignment
  Future<String> uploadAssignmentFile(
    String submissionId,
    File file,
    {Function(double)? onProgress}
  ) async {
    try {
      _logger.info('Uploading file for submission: $submissionId');
      
      final formData = FormData.fromMap({
        'file': await MultipartFile.fromFile(
          file.path,
          filename: file.path.split('/').last,
        ),
        'submission_id': submissionId,
      });
      
      final response = await apiClient.post(
        '/assignment-submissions/$submissionId/files',
        data: formData,
        onSendProgress: onProgress != null
            ? (sent, total) => onProgress(sent / total)
            : null,
      );
      
      final fileUrl = response.data['data']['file_url'] as String;
      
      _logger.info('Successfully uploaded assignment file');
      return fileUrl;
    } catch (e) {
      _logger.error('Failed to upload assignment file: $e');
      throw NetworkException('Failed to upload file: $e');
    }
  }

  /// Complete assignment submission
  Future<AssignmentSubmissionModel> completeAssignmentSubmission(String submissionId) async {
    try {
      _logger.info('Completing assignment submission: $submissionId');
      
      final response = await apiClient.put(
        '/assignment-submissions/$submissionId/complete',
        data: {
          'completed_at': DateTime.now().toIso8601String(),
        },
      );
      
      final submissionJson = response.data['data'] as Map<String, dynamic>;
      final submission = AssignmentSubmissionModel.fromJson(submissionJson);
      
      // Update cached submission
      await _cacheAssignmentSubmission(submission);
      
      _logger.info('Successfully completed assignment submission');
      return submission;
    } catch (e) {
      _logger.error('Failed to complete assignment submission: $e');
      throw NetworkException('Failed to complete assignment submission: $e');
    }
  }

  /// Get assignment submissions for a user
  Future<List<AssignmentSubmissionModel>> getUserAssignmentSubmissions(String userId) async {
    try {
      _logger.info('Fetching assignment submissions for user: $userId');
      
      final response = await _networkService.get(
        '/users/$userId/assignment-submissions',
      );
      
      final List<dynamic> submissionsJson = response.data['data'] ?? [];
      final submissions = submissionsJson
          .map((json) => AssignmentSubmissionModel.fromJson(json as Map<String, dynamic>))
          .toList();
      
      _logger.info('Successfully fetched ${submissions.length} assignment submissions');
      return submissions;
    } catch (e) {
      _logger.error('Failed to fetch user assignment submissions: $e');
      throw NetworkException('Failed to fetch assignment submissions: $e');
    }
  }

  /// Get assignment submission by ID
  Future<AssignmentSubmissionModel> getAssignmentSubmission(String submissionId) async {
    try {
      _logger.info('Fetching assignment submission: $submissionId');
      
      final response = await _networkService.get('/assignment-submissions/$submissionId');
      
      final submissionJson = response.data['data'] as Map<String, dynamic>;
      final submission = AssignmentSubmissionModel.fromJson(submissionJson);
      
      _logger.info('Successfully fetched assignment submission');
      return submission;
    } catch (e) {
      _logger.error('Failed to fetch assignment submission: $e');
      throw NetworkException('Failed to fetch assignment submission: $e');
    }
  }

  /// Save assignment draft locally
  Future<void> saveAssignmentDraft(
    String submissionId,
    Map<String, dynamic> draftData,
  ) async {
    try {
      final key = 'assignment_draft_$submissionId';
      await localStorage.setString(key, jsonEncode(draftData));
      _logger.debug('Saved assignment draft locally: $submissionId');
    } catch (e) {
      _logger.error('Failed to save assignment draft: $e');
    }
  }

  /// Get assignment draft from local storage
  Future<Map<String, dynamic>?> getAssignmentDraft(String submissionId) async {
    try {
      final key = 'assignment_draft_$submissionId';
      final draftJson = await localStorage.getString(key);
      
      if (draftJson != null) {
        return jsonDecode(draftJson) as Map<String, dynamic>;
      }
      
      return null;
    } catch (e) {
      _logger.error('Failed to get assignment draft: $e');
      return null;
    }
  }

  /// Clear assignment draft
  Future<void> clearAssignmentDraft(String submissionId) async {
    try {
      final key = 'assignment_draft_$submissionId';
      await localStorage.remove(key);
      _logger.debug('Cleared assignment draft: $submissionId');
    } catch (e) {
      _logger.error('Failed to clear assignment draft: $e');
    }
  }

  /// Cache assignments locally
  Future<void> _cacheAssignments(String courseId, List<AssignmentModel> assignments) async {
    try {
      final key = '${_assignmentsKey}_$courseId';
      final assignmentsJson = assignments.map((a) => a.toJson()).toList();
      await localStorage.setString(key, jsonEncode(assignmentsJson));
      _logger.debug('Cached ${assignments.length} assignments for course: $courseId');
    } catch (e) {
      _logger.error('Failed to cache assignments: $e');
    }
  }

  /// Get cached assignments
  Future<List<AssignmentModel>> _getCachedAssignments(String courseId) async {
    try {
      final key = '${_assignmentsKey}_$courseId';
      final assignmentsJson = await localStorage.getString(key);
      
      if (assignmentsJson != null) {
        final List<dynamic> assignmentsList = jsonDecode(assignmentsJson);
        return assignmentsList
            .map((json) => AssignmentModel.fromJson(json as Map<String, dynamic>))
            .toList();
      }
      
      return [];
    } catch (e) {
      _logger.error('Failed to get cached assignments: $e');
      return [];
    }
  }

  /// Cache assignment submission
  Future<void> _cacheAssignmentSubmission(AssignmentSubmissionModel submission) async {
    try {
      final key = '${_submissionsKey}_${submission.id}';
      await localStorage.setString(key, jsonEncode(submission.toJson()));
      _logger.debug('Cached assignment submission: ${submission.id}');
    } catch (e) {
      _logger.error('Failed to cache assignment submission: $e');
    }
  }

  /// Clear all cached data
  Future<void> clearCache() async {
    try {
      final keys = await localStorage.getKeys();
      
      for (final key in keys) {
        if (key.startsWith(_assignmentsKey) || 
            key.startsWith(_submissionsKey) ||
            key.startsWith('assignment_draft_')) {
          await localStorage.remove(key);
        }
      }
      
      _logger.info('Cleared all assignment cache data');
    } catch (e) {
      _logger.error('Failed to clear assignment cache: $e');
    }
  }
}