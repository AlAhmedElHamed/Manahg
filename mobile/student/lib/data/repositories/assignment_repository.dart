import 'dart:convert';
import 'dart:io';

import '../../core/network/api_client.dart';
import '../../core/services/storage_service.dart';
import '../models/assignment_model.dart';

/// Repository for handling assignment data operations
class AssignmentRepository {
  final ApiClient _apiClient;
  final StorageService _localStorage;
  
  static const String _assignmentsKey = 'cached_assignments';
  static const String _submissionsKey = 'cached_assignment_submissions';
  static const String _draftsKey = 'assignment_drafts';

  AssignmentRepository({
    required ApiClient apiClient,
    required StorageService localStorage,
  }) : _apiClient = apiClient,
       _localStorage = localStorage;

  /// Get assignments for a specific course
  Future<List<AssignmentModel>> getAssignmentsByCourse(String courseId) async {
    try {
      // Try to get from cache first
      final cachedData = await _localStorage.getString('${_assignmentsKey}_course_$courseId');
      if (cachedData != null) {
        final List<dynamic> jsonList = json.decode(cachedData);
        final assignments = jsonList.map((json) => AssignmentModel.fromJson(json)).toList();
        
        // Return cached data and fetch fresh data in background
        _fetchAndCacheAssignmentsByCourse(courseId);
        return assignments;
      }
      
      // Fetch from API
      return await _fetchAndCacheAssignmentsByCourse(courseId);
    } catch (e) {
      // Try to return cached data on error
      final cachedData = await _localStorage.getString('${_assignmentsKey}_course_$courseId');
      if (cachedData != null) {
        final List<dynamic> jsonList = json.decode(cachedData);
        return jsonList.map((json) => AssignmentModel.fromJson(json)).toList();
      }
      rethrow;
    }
  }

  /// Get assignments for a specific lesson
  Future<List<AssignmentModel>> getAssignmentsByLesson(String lessonId) async {
    try {
      // Try to get from cache first
      final cachedData = await _localStorage.getString('${_assignmentsKey}_lesson_$lessonId');
      if (cachedData != null) {
        final List<dynamic> jsonList = json.decode(cachedData);
        final assignments = jsonList.map((json) => AssignmentModel.fromJson(json)).toList();
        
        // Return cached data and fetch fresh data in background
        _fetchAndCacheAssignmentsByLesson(lessonId);
        return assignments;
      }
      
      // Fetch from API
      return await _fetchAndCacheAssignmentsByLesson(lessonId);
    } catch (e) {
      // Try to return cached data on error
      final cachedData = await _localStorage.getString('${_assignmentsKey}_lesson_$lessonId');
      if (cachedData != null) {
        final List<dynamic> jsonList = json.decode(cachedData);
        return jsonList.map((json) => AssignmentModel.fromJson(json)).toList();
      }
      rethrow;
    }
  }

  /// Get a specific assignment by ID
  Future<AssignmentModel> getAssignment(String assignmentId) async {
    try {
      // Try to get from cache first
      final cachedData = await _localStorage.getString('${_assignmentsKey}_$assignmentId');
      if (cachedData != null) {
        final assignment = AssignmentModel.fromJson(json.decode(cachedData));
        
        // Return cached data and fetch fresh data in background
        _fetchAndCacheAssignment(assignmentId);
        return assignment;
      }
      
      // Fetch from API
      return await _fetchAndCacheAssignment(assignmentId);
    } catch (e) {
      // Try to return cached data on error
      final cachedData = await _localStorage.getString('${_assignmentsKey}_$assignmentId');
      if (cachedData != null) {
        return AssignmentModel.fromJson(json.decode(cachedData));
      }
      rethrow;
    }
  }

  /// Start a new assignment submission
  Future<AssignmentSubmissionModel> startAssignmentSubmission(String assignmentId) async {
    final response = await _apiClient.post<Map<String, dynamic>>(
      '/assignments/$assignmentId/submissions',
      data: {
        'started_at': DateTime.now().toIso8601String(),
      },
    );
    
    final submission = AssignmentSubmissionModel.fromJson(response.data);
    
    // Cache the submission
    await _cacheAssignmentSubmission(submission);
    
    return submission;
  }

  /// Submit answers for an assignment
  Future<AssignmentSubmissionModel> submitAssignmentAnswers(
    String submissionId,
    Map<String, dynamic> answers,
  ) async {
    final response = await _apiClient.put<Map<String, dynamic>>(
      '/assignment-submissions/$submissionId/answers',
      data: {
        'answers': answers,
        'submitted_at': DateTime.now().toIso8601String(),
      },
    );
    
    final submission = AssignmentSubmissionModel.fromJson(response.data);
    
    // Update cached submission
    await _cacheAssignmentSubmission(submission);
    
    return submission;
  }

  /// Submit text content for an assignment
  Future<AssignmentSubmissionModel> submitTextContent(
    String submissionId,
    String textContent,
  ) async {
    final response = await _apiClient.put<Map<String, dynamic>>(
      '/assignment-submissions/$submissionId/text',
      data: {
        'text_submission': textContent,
        'submitted_at': DateTime.now().toIso8601String(),
      },
    );
    
    final submission = AssignmentSubmissionModel.fromJson(response.data);
    
    // Update cached submission
    await _cacheAssignmentSubmission(submission);
    
    return submission;
  }

  /// Upload a file for an assignment submission
  Future<String> uploadAssignmentFile(
    String submissionId,
    File file, {
    Function(double)? onProgress,
  }) async {
    final formData = FormData.fromMap({
      'file': await MultipartFile.fromFile(
        file.path,
        filename: file.path.split('/').last,
      ),
    });
    
    final response = await _apiClient.post<Map<String, dynamic>>(
      '/assignment-submissions/$submissionId/files',
      data: formData,
      onSendProgress: onProgress != null
          ? (sent, total) => onProgress(sent / total)
          : null,
    );
    
    return response.data['file_url'] as String;
  }

  /// Complete an assignment submission
  Future<AssignmentSubmissionModel> completeAssignmentSubmission(String submissionId) async {
    final response = await _apiClient.post<Map<String, dynamic>>(
      '/assignment-submissions/$submissionId/complete',
      data: {
        'completed_at': DateTime.now().toIso8601String(),
      },
    );
    
    final submission = AssignmentSubmissionModel.fromJson(response.data);
    
    // Update cached submission
    await _cacheAssignmentSubmission(submission);
    
    return submission;
  }

  /// Get assignment submissions for a user
  Future<List<AssignmentSubmissionModel>> getUserAssignmentSubmissions(String userId) async {
    try {
      // Try to get from cache first
      final cachedData = await _localStorage.getString('${_submissionsKey}_user_$userId');
      if (cachedData != null) {
        final List<dynamic> jsonList = json.decode(cachedData);
        final submissions = jsonList.map((json) => AssignmentSubmissionModel.fromJson(json)).toList();
        
        // Return cached data and fetch fresh data in background
        _fetchAndCacheUserAssignmentSubmissions(userId);
        return submissions;
      }
      
      // Fetch from API
      return await _fetchAndCacheUserAssignmentSubmissions(userId);
    } catch (e) {
      // Try to return cached data on error
      final cachedData = await _localStorage.getString('${_submissionsKey}_user_$userId');
      if (cachedData != null) {
        final List<dynamic> jsonList = json.decode(cachedData);
        return jsonList.map((json) => AssignmentSubmissionModel.fromJson(json)).toList();
      }
      rethrow;
    }
  }

  /// Get submissions for a specific assignment
  Future<List<AssignmentSubmissionModel>> getAssignmentSubmissions(String assignmentId) async {
    try {
      // Try to get from cache first
      final cachedData = await _localStorage.getString('${_submissionsKey}_assignment_$assignmentId');
      if (cachedData != null) {
        final List<dynamic> jsonList = json.decode(cachedData);
        final submissions = jsonList.map((json) => AssignmentSubmissionModel.fromJson(json)).toList();
        
        // Return cached data and fetch fresh data in background
        _fetchAndCacheAssignmentSubmissions(assignmentId);
        return submissions;
      }
      
      // Fetch from API
      return await _fetchAndCacheAssignmentSubmissions(assignmentId);
    } catch (e) {
      // Try to return cached data on error
      final cachedData = await _localStorage.getString('${_submissionsKey}_assignment_$assignmentId');
      if (cachedData != null) {
        final List<dynamic> jsonList = json.decode(cachedData);
        return jsonList.map((json) => AssignmentSubmissionModel.fromJson(json)).toList();
      }
      rethrow;
    }
  }

  /// Get a specific assignment submission
  Future<AssignmentSubmissionModel> getAssignmentSubmission(String submissionId) async {
    try {
      // Try to get from cache first
      final cachedData = await _localStorage.getString('${_submissionsKey}_$submissionId');
      if (cachedData != null) {
        final submission = AssignmentSubmissionModel.fromJson(json.decode(cachedData));
        
        // Return cached data and fetch fresh data in background
        _fetchAndCacheAssignmentSubmission(submissionId);
        return submission;
      }
      
      // Fetch from API
      return await _fetchAndCacheAssignmentSubmission(submissionId);
    } catch (e) {
      // Try to return cached data on error
      final cachedData = await _localStorage.getString('${_submissionsKey}_$submissionId');
      if (cachedData != null) {
        return AssignmentSubmissionModel.fromJson(json.decode(cachedData));
      }
      rethrow;
    }
  }

  /// Save assignment draft locally
  Future<void> saveAssignmentDraft(String assignmentId, Map<String, dynamic> draftData) async {
    await _localStorage.setString(
      '${_draftsKey}_$assignmentId',
      json.encode(draftData),
    );
  }

  /// Get assignment draft
  Future<Map<String, dynamic>?> getAssignmentDraft(String assignmentId) async {
    final draftData = await _localStorage.getString('${_draftsKey}_$assignmentId');
    if (draftData != null) {
      return Map<String, dynamic>.from(json.decode(draftData));
    }
    return null;
  }

  /// Clear assignment draft
  Future<void> clearAssignmentDraft(String assignmentId) async {
    await _localStorage.remove('${_draftsKey}_$assignmentId');
  }

  /// Clear all cached assignment data
  Future<void> clearCache() async {
    final keys = await _localStorage.getKeys();
    final assignmentKeys = keys.where((key) => 
        key.startsWith(_assignmentsKey) || 
        key.startsWith(_submissionsKey) ||
        key.startsWith(_draftsKey)
    ).toList();
    
    for (final key in assignmentKeys) {
      await _localStorage.remove(key);
    }
  }

  // Private helper methods

  Future<List<AssignmentModel>> _fetchAndCacheAssignmentsByCourse(String courseId) async {
    final response = await _apiClient.get<Map<String, dynamic>>('/courses/$courseId/assignments');
    final List<dynamic> jsonList = response.data['assignments'] ?? [];
    final assignments = jsonList.map((json) => AssignmentModel.fromJson(json)).toList();
    
    // Cache the data
    await _localStorage.setString(
      '${_assignmentsKey}_course_$courseId',
      json.encode(jsonList),
    );
    
    // Cache individual assignments
    for (final assignment in assignments) {
      await _localStorage.setString(
        '${_assignmentsKey}_${assignment.id}',
        json.encode(assignment.toJson()),
      );
    }
    
    return assignments;
  }

  Future<List<AssignmentModel>> _fetchAndCacheAssignmentsByLesson(String lessonId) async {
    final response = await _apiClient.get<Map<String, dynamic>>('/lessons/$lessonId/assignments');
    final List<dynamic> jsonList = response.data['assignments'] ?? [];
    final assignments = jsonList.map((json) => AssignmentModel.fromJson(json)).toList();
    
    // Cache the data
    await _localStorage.setString(
      '${_assignmentsKey}_lesson_$lessonId',
      json.encode(jsonList),
    );
    
    // Cache individual assignments
    for (final assignment in assignments) {
      await _localStorage.setString(
        '${_assignmentsKey}_${assignment.id}',
        json.encode(assignment.toJson()),
      );
    }
    
    return assignments;
  }

  Future<AssignmentModel> _fetchAndCacheAssignment(String assignmentId) async {
    final response = await _apiClient.get<Map<String, dynamic>>('/assignments/$assignmentId');
    final assignment = AssignmentModel.fromJson(response.data);
    
    // Cache the assignment
    await _localStorage.setString(
      '${_assignmentsKey}_$assignmentId',
      json.encode(assignment.toJson()),
    );
    
    return assignment;
  }

  Future<List<AssignmentSubmissionModel>> _fetchAndCacheUserAssignmentSubmissions(String userId) async {
    final response = await _apiClient.get<Map<String, dynamic>>('/users/$userId/assignment-submissions');
    final List<dynamic> jsonList = response.data['submissions'] ?? [];
    final submissions = jsonList.map((json) => AssignmentSubmissionModel.fromJson(json)).toList();
    
    // Cache the data
    await _localStorage.setString(
      '${_submissionsKey}_user_$userId',
      json.encode(jsonList),
    );
    
    // Cache individual submissions
    for (final submission in submissions) {
      await _cacheAssignmentSubmission(submission);
    }
    
    return submissions;
  }

  Future<List<AssignmentSubmissionModel>> _fetchAndCacheAssignmentSubmissions(String assignmentId) async {
    final response = await _apiClient.get<Map<String, dynamic>>('/assignments/$assignmentId/submissions');
    final List<dynamic> jsonList = response.data['submissions'] ?? [];
    final submissions = jsonList.map((json) => AssignmentSubmissionModel.fromJson(json)).toList();
    
    // Cache the data
    await _localStorage.setString(
      '${_submissionsKey}_assignment_$assignmentId',
      json.encode(jsonList),
    );
    
    // Cache individual submissions
    for (final submission in submissions) {
      await _cacheAssignmentSubmission(submission);
    }
    
    return submissions;
  }

  Future<AssignmentSubmissionModel> _fetchAndCacheAssignmentSubmission(String submissionId) async {
    final response = await _apiClient.get<Map<String, dynamic>>('/assignment-submissions/$submissionId');
    final submission = AssignmentSubmissionModel.fromJson(response.data);
    
    // Cache the submission
    await _cacheAssignmentSubmission(submission);
    
    return submission;
  }

  Future<void> _cacheAssignmentSubmission(AssignmentSubmissionModel submission) async {
    await _localStorage.setString(
      '${_submissionsKey}_${submission.id}',
      json.encode(submission.toJson()),
    );
  }
}