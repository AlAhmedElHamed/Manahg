import 'dart:async';
import 'dart:convert';

import '../../config/app_config.dart';
import '../../data/models/quiz_model.dart';
import '../errors/exceptions.dart';
import '../utils/logger.dart';
import 'package:logger/logger.dart';
import '../network/api_client.dart';
import 'storage_service.dart';
import '../di/injection_container.dart' as di;

/// Service for handling quiz operations
class QuizService {
  static final QuizService _instance = QuizService._internal();
  factory QuizService() => _instance;
  QuizService._internal();

  final ApiClient _apiClient = di.sl<ApiClient>();
  final StorageService _storageService = di.sl<StorageService>();
  final Logger _logger = Logger('QuizService');

  static const String _quizzesKey = 'cached_quizzes';
  static const String _attemptsKey = 'quiz_attempts';

  /// Get quizzes for a specific course
  Future<List<QuizModel>> getCourseQuizzes(String courseId) async {
    try {
      _logger.info('Fetching quizzes for course: $courseId');
      
      final response = await _apiClient.get(
        '/courses/$courseId/quizzes',
      );
      
      final List<dynamic> quizzesJson = response.data['data'] ?? [];
      final quizzes = quizzesJson
          .map((json) => QuizModel.fromJson(json as Map<String, dynamic>))
          .toList();
      
      // Cache quizzes locally
      await _cacheQuizzes(courseId, quizzes);
      
      _logger.info('Successfully fetched ${quizzes.length} quizzes');
      return quizzes;
    } catch (e) {
      _logger.error('Failed to fetch course quizzes: $e');
      
      // Try to return cached quizzes
      final cachedQuizzes = await _getCachedQuizzes(courseId);
      if (cachedQuizzes.isNotEmpty) {
        _logger.info('Returning ${cachedQuizzes.length} cached quizzes');
        return cachedQuizzes;
      }
      
      throw NetworkException('Failed to fetch quizzes: $e');
    }
  }

  /// Get quizzes for a specific lesson
  Future<List<QuizModel>> getLessonQuizzes(String lessonId) async {
    try {
      _logger.info('Fetching quizzes for lesson: $lessonId');
      
      final response = await _apiClient.get(
        '/lessons/$lessonId/quizzes',
      );
      
      final List<dynamic> quizzesJson = response.data['data'] ?? [];
      final quizzes = quizzesJson
          .map((json) => QuizModel.fromJson(json as Map<String, dynamic>))
          .toList();
      
      _logger.info('Successfully fetched ${quizzes.length} lesson quizzes');
      return quizzes;
    } catch (e) {
      _logger.error('Failed to fetch lesson quizzes: $e');
      throw NetworkException('Failed to fetch lesson quizzes: $e');
    }
  }

  /// Get a specific quiz by ID
  Future<QuizModel> getQuiz(String quizId) async {
    try {
      _logger.info('Fetching quiz: $quizId');
      
      final response = await _apiClient.get('/quizzes/$quizId');
      
      final quizJson = response.data['data'] as Map<String, dynamic>;
      final quiz = QuizModel.fromJson(quizJson);
      
      _logger.info('Successfully fetched quiz: ${quiz.title}');
      return quiz;
    } catch (e) {
      _logger.error('Failed to fetch quiz: $e');
      throw NetworkException('Failed to fetch quiz: $e');
    }
  }

  /// Start a quiz attempt
  Future<QuizAttemptModel> startQuizAttempt(String quizId) async {
    try {
      _logger.info('Starting quiz attempt for quiz: $quizId');
      
      final response = await _apiClient.post(
        '/quizzes/$quizId/attempts',
        data: {
          'started_at': DateTime.now().toIso8601String(),
        },
      );
      
      final attemptJson = response.data['data'] as Map<String, dynamic>;
      final attempt = QuizAttemptModel.fromJson(attemptJson);
      
      // Cache the attempt locally
      await _cacheQuizAttempt(attempt);
      
      _logger.info('Successfully started quiz attempt: ${attempt.id}');
      return attempt;
    } catch (e) {
      _logger.error('Failed to start quiz attempt: $e');
      throw NetworkException('Failed to start quiz attempt: $e');
    }
  }

  /// Submit quiz responses
  Future<QuizAttemptModel> submitQuizResponses(
    String attemptId,
    List<QuizResponseModel> responses,
  ) async {
    try {
      _logger.info('Submitting quiz responses for attempt: $attemptId');
      
      final response = await _apiClient.put(
        '/quiz-attempts/$attemptId/responses',
        data: {
          'responses': responses.map((r) => r.toJson()).toList(),
          'submitted_at': DateTime.now().toIso8601String(),
        },
      );
      
      final attemptJson = response.data['data'] as Map<String, dynamic>;
      final attempt = QuizAttemptModel.fromJson(attemptJson);
      
      // Update cached attempt
      await _cacheQuizAttempt(attempt);
      
      _logger.info('Successfully submitted quiz responses');
      return attempt;
    } catch (e) {
      _logger.error('Failed to submit quiz responses: $e');
      throw NetworkException('Failed to submit quiz responses: $e');
    }
  }

  /// Complete quiz attempt
  Future<QuizAttemptModel> completeQuizAttempt(String attemptId) async {
    try {
      _logger.info('Completing quiz attempt: $attemptId');
      
      final response = await _apiClient.put(
        '/quiz-attempts/$attemptId/complete',
        data: {
          'completed_at': DateTime.now().toIso8601String(),
        },
      );
      
      final attemptJson = response.data['data'] as Map<String, dynamic>;
      final attempt = QuizAttemptModel.fromJson(attemptJson);
      
      // Update cached attempt
      await _cacheQuizAttempt(attempt);
      
      _logger.info('Successfully completed quiz attempt');
      return attempt;
    } catch (e) {
      _logger.error('Failed to complete quiz attempt: $e');
      throw NetworkException('Failed to complete quiz attempt: $e');
    }
  }

  /// Get quiz attempts for a user
  Future<List<QuizAttemptModel>> getUserQuizAttempts(String userId) async {
    try {
      _logger.info('Fetching quiz attempts for user: $userId');
      
      final response = await _apiClient.get(
        '/users/$userId/quiz-attempts',
      );
      
      final List<dynamic> attemptsJson = response.data['data'] ?? [];
      final attempts = attemptsJson
          .map((json) => QuizAttemptModel.fromJson(json as Map<String, dynamic>))
          .toList();
      
      _logger.info('Successfully fetched ${attempts.length} quiz attempts');
      return attempts;
    } catch (e) {
      _logger.error('Failed to fetch user quiz attempts: $e');
      throw NetworkException('Failed to fetch quiz attempts: $e');
    }
  }

  /// Get quiz attempt by ID
  Future<QuizAttemptModel> getQuizAttempt(String attemptId) async {
    try {
      _logger.info('Fetching quiz attempt: $attemptId');
      
      final response = await _apiClient.get('/quiz-attempts/$attemptId');
      
      final attemptJson = response.data['data'] as Map<String, dynamic>;
      final attempt = QuizAttemptModel.fromJson(attemptJson);
      
      _logger.info('Successfully fetched quiz attempt');
      return attempt;
    } catch (e) {
      _logger.error('Failed to fetch quiz attempt: $e');
      throw NetworkException('Failed to fetch quiz attempt: $e');
    }
  }

  /// Save quiz response locally (for offline support)
  Future<void> saveQuizResponseLocally(
    String attemptId,
    QuizResponseModel response,
  ) async {
    try {
      final key = 'quiz_response_${attemptId}_${response.questionId}';
      await _storageService.setString(key, jsonEncode(response.toJson()));
      _logger.debug('Saved quiz response locally: ${response.questionId}');
    } catch (e) {
      _logger.error('Failed to save quiz response locally: $e');
    }
  }

  /// Get locally saved quiz responses
  Future<List<QuizResponseModel>> getLocalQuizResponses(String attemptId) async {
    try {
      final responses = <QuizResponseModel>[];
      final keys = await _storageService.getKeys();
      
      for (final key in keys) {
        if (key.startsWith('quiz_response_$attemptId')) {
          final responseJson = await _storageService.getString(key);
          if (responseJson != null) {
            final response = QuizResponseModel.fromJson(
              jsonDecode(responseJson) as Map<String, dynamic>,
            );
            responses.add(response);
          }
        }
      }
      
      _logger.debug('Retrieved ${responses.length} local quiz responses');
      return responses;
    } catch (e) {
      _logger.error('Failed to get local quiz responses: $e');
      return [];
    }
  }

  /// Clear local quiz responses for an attempt
  Future<void> clearLocalQuizResponses(String attemptId) async {
    try {
      final keys = await _storageService.getKeys();
      
      for (final key in keys) {
        if (key.startsWith('quiz_response_$attemptId')) {
          await _storageService.remove(key);
        }
      }
      
      _logger.debug('Cleared local quiz responses for attempt: $attemptId');
    } catch (e) {
      _logger.error('Failed to clear local quiz responses: $e');
    }
  }

  /// Cache quizzes locally
  Future<void> _cacheQuizzes(String courseId, List<QuizModel> quizzes) async {
    try {
      final key = '${_quizzesKey}_$courseId';
      final quizzesJson = quizzes.map((q) => q.toJson()).toList();
      await _storageService.setString(key, jsonEncode(quizzesJson));
      _logger.debug('Cached ${quizzes.length} quizzes for course: $courseId');
    } catch (e) {
      _logger.error('Failed to cache quizzes: $e');
    }
  }

  /// Get cached quizzes
  Future<List<QuizModel>> _getCachedQuizzes(String courseId) async {
    try {
      final key = '${_quizzesKey}_$courseId';
      final quizzesJson = await _storageService.getString(key);
      
      if (quizzesJson != null) {
        final List<dynamic> quizzesList = jsonDecode(quizzesJson);
        return quizzesList
            .map((json) => QuizModel.fromJson(json as Map<String, dynamic>))
            .toList();
      }
      
      return [];
    } catch (e) {
      _logger.error('Failed to get cached quizzes: $e');
      return [];
    }
  }

  /// Cache quiz attempt
  Future<void> _cacheQuizAttempt(QuizAttemptModel attempt) async {
    try {
      final key = '${_attemptsKey}_${attempt.id}';
      await _storageService.setString(key, jsonEncode(attempt.toJson()));
      _logger.debug('Cached quiz attempt: ${attempt.id}');
    } catch (e) {
      _logger.error('Failed to cache quiz attempt: $e');
    }
  }

  /// Clear all cached data
  Future<void> clearCache() async {
    try {
      final keys = await _storageService.getKeys();
      
      for (final key in keys) {
        if (key.startsWith(_quizzesKey) || 
            key.startsWith(_attemptsKey) ||
            key.startsWith('quiz_response_')) {
          await _storageService.remove(key);
        }
      }
      
      _logger.info('Cleared all quiz cache data');
    } catch (e) {
      _logger.error('Failed to clear quiz cache: $e');
    }
  }
}