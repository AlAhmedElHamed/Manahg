import 'dart:convert';
import 'dart:io';

import '../../core/network/api_client.dart';
import '../../core/services/storage_service.dart';
import '../models/quiz_model.dart';

/// Repository for handling quiz data operations
class QuizRepository {
  final ApiClient _apiClient;
  final StorageService _localStorage;
  
  static const String _quizzesKey = 'cached_quizzes';
  static const String _attemptsKey = 'cached_quiz_attempts';
  static const String _draftsKey = 'quiz_drafts';

  QuizRepository({
    required ApiClient apiClient,
    required StorageService localStorage,
  }) : _apiClient = apiClient,
       _localStorage = localStorage;

  /// Get quizzes for a specific course
  Future<List<QuizModel>> getQuizzesByCourse(String courseId) async {
    try {
      // Try to get from cache first
      final cachedData = await _localStorage.getString('${_quizzesKey}_course_$courseId');
      if (cachedData != null) {
        final List<dynamic> jsonList = json.decode(cachedData);
        final quizzes = jsonList.map((json) => QuizModel.fromJson(json)).toList();
        
        // Return cached data and fetch fresh data in background
        _fetchAndCacheQuizzesByCourse(courseId);
        return quizzes;
      }
      
      // Fetch from API
      return await _fetchAndCacheQuizzesByCourse(courseId);
    } catch (e) {
      // Try to return cached data on error
      final cachedData = await _localStorage.getString('${_quizzesKey}_course_$courseId');
      if (cachedData != null) {
        final List<dynamic> jsonList = json.decode(cachedData);
        return jsonList.map((json) => QuizModel.fromJson(json)).toList();
      }
      rethrow;
    }
  }

  /// Get quizzes for a specific lesson
  Future<List<QuizModel>> getQuizzesByLesson(String lessonId) async {
    try {
      // Try to get from cache first
      final cachedData = await _localStorage.getString('${_quizzesKey}_lesson_$lessonId');
      if (cachedData != null) {
        final List<dynamic> jsonList = json.decode(cachedData);
        final quizzes = jsonList.map((json) => QuizModel.fromJson(json)).toList();
        
        // Return cached data and fetch fresh data in background
        _fetchAndCacheQuizzesByLesson(lessonId);
        return quizzes;
      }
      
      // Fetch from API
      return await _fetchAndCacheQuizzesByLesson(lessonId);
    } catch (e) {
      // Try to return cached data on error
      final cachedData = await _localStorage.getString('${_quizzesKey}_lesson_$lessonId');
      if (cachedData != null) {
        final List<dynamic> jsonList = json.decode(cachedData);
        return jsonList.map((json) => QuizModel.fromJson(json)).toList();
      }
      rethrow;
    }
  }

  /// Get a specific quiz by ID
  Future<QuizModel> getQuiz(String quizId) async {
    try {
      // Try to get from cache first
      final cachedData = await _localStorage.getString('${_quizzesKey}_$quizId');
      if (cachedData != null) {
        final quiz = QuizModel.fromJson(json.decode(cachedData));
        
        // Return cached data and fetch fresh data in background
        _fetchAndCacheQuiz(quizId);
        return quiz;
      }
      
      // Fetch from API
      return await _fetchAndCacheQuiz(quizId);
    } catch (e) {
      // Try to return cached data on error
      final cachedData = await _localStorage.getString('${_quizzesKey}_$quizId');
      if (cachedData != null) {
        return QuizModel.fromJson(json.decode(cachedData));
      }
      rethrow;
    }
  }

  /// Start a new quiz attempt
  Future<QuizAttemptModel> startQuizAttempt(String quizId) async {
    final response = await _apiClient.post<Map<String, dynamic>>(
      '/quizzes/$quizId/attempts',
      data: {
        'started_at': DateTime.now().toIso8601String(),
      },
    );
    
    final attempt = QuizAttemptModel.fromJson(response.data);
    
    // Cache the attempt
    await _cacheQuizAttempt(attempt);
    
    return attempt;
  }

  /// Submit answers for a quiz attempt
  Future<QuizAttemptModel> submitQuizAnswers(
    String attemptId,
    Map<String, dynamic> answers,
  ) async {
    final response = await _apiClient.put<Map<String, dynamic>>(
      '/quiz-attempts/$attemptId/answers',
      data: {
        'answers': answers,
        'submitted_at': DateTime.now().toIso8601String(),
      },
    );
    
    final attempt = QuizAttemptModel.fromJson(response.data);
    
    // Update cached attempt
    await _cacheQuizAttempt(attempt);
    
    return attempt;
  }

  /// Complete a quiz attempt
  Future<QuizAttemptModel> completeQuizAttempt(String attemptId) async {
    final response = await _apiClient.post<Map<String, dynamic>>(
      '/quiz-attempts/$attemptId/complete',
      data: {
        'completed_at': DateTime.now().toIso8601String(),
      },
    );
    
    final attempt = QuizAttemptModel.fromJson(response.data);
    
    // Update cached attempt
    await _cacheQuizAttempt(attempt);
    
    // Clear any draft for this quiz
    await clearQuizDraft(attempt.quizId);
    
    return attempt;
  }

  /// Get quiz attempts for a user
  Future<List<QuizAttemptModel>> getUserQuizAttempts(String userId) async {
    try {
      // Try to get from cache first
      final cachedData = await _localStorage.getString('${_attemptsKey}_user_$userId');
      if (cachedData != null) {
        final List<dynamic> jsonList = json.decode(cachedData);
        final attempts = jsonList.map((json) => QuizAttemptModel.fromJson(json)).toList();
        
        // Return cached data and fetch fresh data in background
        _fetchAndCacheUserQuizAttempts(userId);
        return attempts;
      }
      
      // Fetch from API
      return await _fetchAndCacheUserQuizAttempts(userId);
    } catch (e) {
      // Try to return cached data on error
      final cachedData = await _localStorage.getString('${_attemptsKey}_user_$userId');
      if (cachedData != null) {
        final List<dynamic> jsonList = json.decode(cachedData);
        return jsonList.map((json) => QuizAttemptModel.fromJson(json)).toList();
      }
      rethrow;
    }
  }

  /// Get attempts for a specific quiz
  Future<List<QuizAttemptModel>> getQuizAttempts(String quizId) async {
    try {
      // Try to get from cache first
      final cachedData = await _localStorage.getString('${_attemptsKey}_quiz_$quizId');
      if (cachedData != null) {
        final List<dynamic> jsonList = json.decode(cachedData);
        final attempts = jsonList.map((json) => QuizAttemptModel.fromJson(json)).toList();
        
        // Return cached data and fetch fresh data in background
        _fetchAndCacheQuizAttempts(quizId);
        return attempts;
      }
      
      // Fetch from API
      return await _fetchAndCacheQuizAttempts(quizId);
    } catch (e) {
      // Try to return cached data on error
      final cachedData = await _localStorage.getString('${_attemptsKey}_quiz_$quizId');
      if (cachedData != null) {
        final List<dynamic> jsonList = json.decode(cachedData);
        return jsonList.map((json) => QuizAttemptModel.fromJson(json)).toList();
      }
      rethrow;
    }
  }

  /// Get a specific quiz attempt
  Future<QuizAttemptModel> getQuizAttempt(String attemptId) async {
    try {
      // Try to get from cache first
      final cachedData = await _localStorage.getString('${_attemptsKey}_$attemptId');
      if (cachedData != null) {
        final attempt = QuizAttemptModel.fromJson(json.decode(cachedData));
        
        // Return cached data and fetch fresh data in background
        _fetchAndCacheQuizAttempt(attemptId);
        return attempt;
      }
      
      // Fetch from API
      return await _fetchAndCacheQuizAttempt(attemptId);
    } catch (e) {
      // Try to return cached data on error
      final cachedData = await _localStorage.getString('${_attemptsKey}_$attemptId');
      if (cachedData != null) {
        return QuizAttemptModel.fromJson(json.decode(cachedData));
      }
      rethrow;
    }
  }

  /// Save quiz draft locally
  Future<void> saveQuizDraft(String quizId, Map<String, dynamic> draftData) async {
    await _localStorage.setString(
      '${_draftsKey}_$quizId',
      json.encode(draftData),
    );
  }

  /// Get quiz draft
  Future<Map<String, dynamic>?> getQuizDraft(String quizId) async {
    final draftData = await _localStorage.getString('${_draftsKey}_$quizId');
    if (draftData != null) {
      return Map<String, dynamic>.from(json.decode(draftData));
    }
    return null;
  }

  /// Clear quiz draft
  Future<void> clearQuizDraft(String quizId) async {
    await _localStorage.remove('${_draftsKey}_$quizId');
  }

  /// Clear all cached quiz data
  Future<void> clearCache() async {
    final keys = await _localStorage.getKeys();
    final quizKeys = keys.where((key) => 
        key.startsWith(_quizzesKey) || 
        key.startsWith(_attemptsKey) ||
        key.startsWith(_draftsKey)
    ).toList();
    
    for (final key in quizKeys) {
      await _localStorage.remove(key);
    }
  }

  // Private helper methods

  Future<List<QuizModel>> _fetchAndCacheQuizzesByCourse(String courseId) async {
    final response = await _apiClient.get<Map<String, dynamic>>('/courses/$courseId/quizzes');
    final List<dynamic> jsonList = response.data['quizzes'] ?? [];
    final quizzes = jsonList.map((json) => QuizModel.fromJson(json)).toList();
    
    // Cache the data
    await _localStorage.setString(
      '${_quizzesKey}_course_$courseId',
      json.encode(jsonList),
    );
    
    // Cache individual quizzes
    for (final quiz in quizzes) {
      await _localStorage.setString(
        '${_quizzesKey}_${quiz.id}',
        json.encode(quiz.toJson()),
      );
    }
    
    return quizzes;
  }

  Future<List<QuizModel>> _fetchAndCacheQuizzesByLesson(String lessonId) async {
    final response = await _apiClient.get<Map<String, dynamic>>('/lessons/$lessonId/quizzes');
    final List<dynamic> jsonList = response.data['quizzes'] ?? [];
    final quizzes = jsonList.map((json) => QuizModel.fromJson(json)).toList();
    
    // Cache the data
    await _localStorage.setString(
      '${_quizzesKey}_lesson_$lessonId',
      json.encode(jsonList),
    );
    
    // Cache individual quizzes
    for (final quiz in quizzes) {
      await _localStorage.setString(
        '${_quizzesKey}_${quiz.id}',
        json.encode(quiz.toJson()),
      );
    }
    
    return quizzes;
  }

  Future<QuizModel> _fetchAndCacheQuiz(String quizId) async {
    final response = await _apiClient.get<Map<String, dynamic>>('/quizzes/$quizId');
    final quiz = QuizModel.fromJson(response.data);
    
    // Cache the quiz
    await _localStorage.setString(
      '${_quizzesKey}_$quizId',
      json.encode(quiz.toJson()),
    );
    
    return quiz;
  }

  Future<List<QuizAttemptModel>> _fetchAndCacheUserQuizAttempts(String userId) async {
    final response = await _apiClient.get<Map<String, dynamic>>('/users/$userId/quiz-attempts');
    final List<dynamic> jsonList = response.data['attempts'] ?? [];
    final attempts = jsonList.map((json) => QuizAttemptModel.fromJson(json)).toList();
    
    // Cache the data
    await _localStorage.setString(
      '${_attemptsKey}_user_$userId',
      json.encode(jsonList),
    );
    
    // Cache individual attempts
    for (final attempt in attempts) {
      await _cacheQuizAttempt(attempt);
    }
    
    return attempts;
  }

  Future<List<QuizAttemptModel>> _fetchAndCacheQuizAttempts(String quizId) async {
    final response = await _apiClient.get<Map<String, dynamic>>('/quizzes/$quizId/attempts');
    final List<dynamic> jsonList = response.data['attempts'] ?? [];
    final attempts = jsonList.map((json) => QuizAttemptModel.fromJson(json)).toList();
    
    // Cache the data
    await _localStorage.setString(
      '${_attemptsKey}_quiz_$quizId',
      json.encode(jsonList),
    );
    
    // Cache individual attempts
    for (final attempt in attempts) {
      await _cacheQuizAttempt(attempt);
    }
    
    return attempts;
  }

  Future<QuizAttemptModel> _fetchAndCacheQuizAttempt(String attemptId) async {
    final response = await _apiClient.get<Map<String, dynamic>>('/quiz-attempts/$attemptId');
    final attempt = QuizAttemptModel.fromJson(response.data);
    
    // Cache the attempt
    await _cacheQuizAttempt(attempt);
    
    return attempt;
  }

  Future<void> _cacheQuizAttempt(QuizAttemptModel attempt) async {
    await _localStorage.setString(
      '${_attemptsKey}_${attempt.id}',
      json.encode(attempt.toJson()),
    );
  }
}