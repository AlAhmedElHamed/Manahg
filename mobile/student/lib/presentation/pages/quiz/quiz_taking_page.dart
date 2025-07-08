import 'dart:async';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../../data/models/quiz_model.dart';
import '../../../core/services/quiz_service.dart';
import '../../../core/services/analytics_service.dart';
import '../../../core/di/injection_container.dart';
import '../../widgets/common/loading_widget.dart';
import '../../themes/app_theme.dart';

/// Page for taking a quiz
class QuizTakingPage extends ConsumerStatefulWidget {
  final String quizId;
  final String? attemptId;

  const QuizTakingPage({
    super.key,
    required this.quizId,
    this.attemptId,
  });

  @override
  ConsumerState<QuizTakingPage> createState() => _QuizTakingPageState();
}

class _QuizTakingPageState extends ConsumerState<QuizTakingPage> {
  final QuizService _quizService = getIt<QuizService>();
  final AnalyticsService _analyticsService = getIt<AnalyticsService>();
  
  QuizModel? _quiz;
  QuizAttemptModel? _attempt;
  int _currentQuestionIndex = 0;
  Map<String, List<String>> _selectedAnswers = {};
  Timer? _timer;
  int _timeRemaining = 0;
  bool _isLoading = true;
  bool _isSubmitting = false;
  bool _showResults = false;

  @override
  void initState() {
    super.initState();
    _loadQuizData();
  }

  @override
  void dispose() {
    _timer?.cancel();
    super.dispose();
  }

  Future<void> _loadQuizData() async {
    try {
      setState(() => _isLoading = true);
      
      // Load quiz details
      _quiz = await _quizService.getQuiz(widget.quizId);
      
      // Start or resume attempt
      if (widget.attemptId != null) {
        _attempt = await _quizService.getQuizAttempt(widget.attemptId!);
        // Load saved responses
        final savedResponses = await _quizService.getLocalQuizResponses(widget.attemptId!);
        for (final response in savedResponses) {
          _selectedAnswers[response.questionId] = response.selectedAnswerIds;
        }
      } else {
        _attempt = await _quizService.startQuizAttempt(widget.quizId);
      }
      
      // Start timer if quiz has time limit
      if (_quiz!.hasTimeLimit && _attempt!.status == AttemptStatus.inProgress) {
        _startTimer();
      }
      
      // Log analytics
      await _analyticsService.logEvent(
        AnalyticsEvents.quizStarted,
        parameters: {
          AnalyticsParameters.quizId: widget.quizId,
          AnalyticsParameters.courseId: _quiz!.courseId,
        },
      );
      
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('Failed to load quiz: $e')),
        );
        context.pop();
      }
    } finally {
      if (mounted) {
        setState(() => _isLoading = false);
      }
    }
  }

  void _startTimer() {
    final startTime = _attempt!.startedAt;
    final timeLimit = _quiz!.timeLimit * 60; // Convert minutes to seconds
    final elapsed = DateTime.now().difference(startTime).inSeconds;
    _timeRemaining = timeLimit - elapsed;
    
    if (_timeRemaining <= 0) {
      _submitQuiz();
      return;
    }
    
    _timer = Timer.periodic(const Duration(seconds: 1), (timer) {
      setState(() {
        _timeRemaining--;
        if (_timeRemaining <= 0) {
          timer.cancel();
          _submitQuiz();
        }
      });
    });
  }

  void _selectAnswer(String questionId, String answerId, bool isMultiple) {
    setState(() {
      if (isMultiple) {
        _selectedAnswers[questionId] ??= [];
        if (_selectedAnswers[questionId]!.contains(answerId)) {
          _selectedAnswers[questionId]!.remove(answerId);
        } else {
          _selectedAnswers[questionId]!.add(answerId);
        }
      } else {
        _selectedAnswers[questionId] = [answerId];
      }
    });
    
    // Save response locally
    final response = QuizResponseModel(
      questionId: questionId,
      selectedAnswerIds: _selectedAnswers[questionId] ?? [],
      answeredAt: DateTime.now(),
    );
    _quizService.saveQuizResponseLocally(_attempt!.id, response);
  }

  void _nextQuestion() {
    if (_currentQuestionIndex < _quiz!.questions.length - 1) {
      setState(() => _currentQuestionIndex++);
    }
  }

  void _previousQuestion() {
    if (_currentQuestionIndex > 0) {
      setState(() => _currentQuestionIndex--);
    }
  }

  void _goToQuestion(int index) {
    setState(() => _currentQuestionIndex = index);
  }

  Future<void> _submitQuiz() async {
    if (_isSubmitting) return;
    
    try {
      setState(() => _isSubmitting = true);
      _timer?.cancel();
      
      // Prepare responses
      final responses = <QuizResponseModel>[];
      for (final entry in _selectedAnswers.entries) {
        responses.add(QuizResponseModel(
          questionId: entry.key,
          selectedAnswerIds: entry.value,
          answeredAt: DateTime.now(),
        ));
      }
      
      // Submit responses
      _attempt = await _quizService.submitQuizResponses(_attempt!.id, responses);
      
      // Complete attempt
      _attempt = await _quizService.completeQuizAttempt(_attempt!.id);
      
      // Clear local responses
      await _quizService.clearLocalQuizResponses(_attempt!.id);
      
      // Log analytics
      await _analyticsService.logEvent(
        AnalyticsEvents.quizCompleted,
        parameters: {
          AnalyticsParameters.quizId: widget.quizId,
          AnalyticsParameters.courseId: _quiz!.courseId,
          'score': _attempt!.score,
          'percentage': _attempt!.percentage,
          'passed': _attempt!.isPassed,
        },
      );
      
      setState(() => _showResults = true);
      
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('Failed to submit quiz: $e')),
        );
      }
    } finally {
      if (mounted) {
        setState(() => _isSubmitting = false);
      }
    }
  }

  void _showSubmitConfirmation() {
    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('Submit Quiz'),
        content: const Text('Are you sure you want to submit your quiz? You cannot change your answers after submission.'),
        actions: [
          TextButton(
            onPressed: () => Navigator.of(context).pop(),
            child: const Text('Cancel'),
          ),
          ElevatedButton(
            onPressed: () {
              Navigator.of(context).pop();
              _submitQuiz();
            },
            child: const Text('Submit'),
          ),
        ],
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    if (_isLoading) {
      return const Scaffold(
        body: Center(child: CircularProgressIndicator()),
      );
    }

    if (_showResults) {
      return _buildResultsView();
    }

    return Scaffold(
      appBar: AppBar(
        title: Text(_quiz!.title),
        backgroundColor: AppTheme.primaryColor,
        foregroundColor: Colors.white,
        actions: [
          if (_quiz!.hasTimeLimit)
            Padding(
              padding: const EdgeInsets.all(16),
              child: Center(
                child: Text(
                  _formatTime(_timeRemaining),
                  style: const TextStyle(
                    fontSize: 16,
                    fontWeight: FontWeight.bold,
                  ),
                ),
              ),
            ),
        ],
      ),
      body: Column(
        children: [
          // Progress indicator
          LinearProgressIndicator(
            value: (_currentQuestionIndex + 1) / _quiz!.questions.length,
            backgroundColor: Colors.grey[300],
            valueColor: AlwaysStoppedAnimation<Color>(AppTheme.primaryColor),
          ),
          
          // Question navigation
          Container(
            height: 60,
            padding: const EdgeInsets.symmetric(vertical: 8),
            child: ListView.builder(
              scrollDirection: Axis.horizontal,
              itemCount: _quiz!.questions.length,
              itemBuilder: (context, index) {
                final isAnswered = _selectedAnswers.containsKey(_quiz!.questions[index].id);
                final isCurrent = index == _currentQuestionIndex;
                
                return GestureDetector(
                  onTap: () => _goToQuestion(index),
                  child: Container(
                    width: 40,
                    height: 40,
                    margin: const EdgeInsets.symmetric(horizontal: 4),
                    decoration: BoxDecoration(
                      color: isCurrent
                          ? AppTheme.primaryColor
                          : isAnswered
                              ? Colors.green
                              : Colors.grey[300],
                      borderRadius: BorderRadius.circular(20),
                    ),
                    child: Center(
                      child: Text(
                        '${index + 1}',
                        style: TextStyle(
                          color: isCurrent || isAnswered ? Colors.white : Colors.black,
                          fontWeight: FontWeight.bold,
                        ),
                      ),
                    ),
                  ),
                );
              },
            ),
          ),
          
          // Question content
          Expanded(
            child: _buildQuestionView(),
          ),
          
          // Navigation buttons
          Container(
            padding: const EdgeInsets.all(16),
            child: Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                ElevatedButton(
                  onPressed: _currentQuestionIndex > 0 ? _previousQuestion : null,
                  child: const Text('Previous'),
                ),
                
                if (_currentQuestionIndex < _quiz!.questions.length - 1)
                  ElevatedButton(
                    onPressed: _nextQuestion,
                    child: const Text('Next'),
                  )
                else
                  ElevatedButton(
                    onPressed: _isSubmitting ? null : _showSubmitConfirmation,
                    style: ElevatedButton.styleFrom(
                      backgroundColor: Colors.green,
                      foregroundColor: Colors.white,
                    ),
                    child: _isSubmitting
                        ? const SizedBox(
                            width: 20,
                            height: 20,
                            child: CircularProgressIndicator(
                              strokeWidth: 2,
                              valueColor: AlwaysStoppedAnimation<Color>(Colors.white),
                            ),
                          )
                        : const Text('Submit Quiz'),
                  ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildQuestionView() {
    final question = _quiz!.questions[_currentQuestionIndex];
    final selectedAnswers = _selectedAnswers[question.id] ?? [];
    
    return SingleChildScrollView(
      padding: const EdgeInsets.all(16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          // Question number and points
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Text(
                'Question ${_currentQuestionIndex + 1} of ${_quiz!.questions.length}',
                style: Theme.of(context).textTheme.titleMedium?.copyWith(
                  color: AppTheme.primaryColor,
                  fontWeight: FontWeight.bold,
                ),
              ),
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 4),
                decoration: BoxDecoration(
                  color: AppTheme.primaryColor.withOpacity(0.1),
                  borderRadius: BorderRadius.circular(12),
                ),
                child: Text(
                  '${question.points} pts',
                  style: TextStyle(
                    color: AppTheme.primaryColor,
                    fontWeight: FontWeight.bold,
                  ),
                ),
              ),
            ],
          ),
          
          const SizedBox(height: 16),
          
          // Question text
          Text(
            question.question,
            style: Theme.of(context).textTheme.headlineSmall?.copyWith(
              fontWeight: FontWeight.w600,
            ),
          ),
          
          if (question.explanation?.isNotEmpty == true) ..[
            const SizedBox(height: 8),
            Text(
              question.explanation!,
              style: Theme.of(context).textTheme.bodyMedium?.copyWith(
                color: Colors.grey[600],
              ),
            ),
          ],
          
          // Question image
          if (question.imageUrl?.isNotEmpty == true) ..[
            const SizedBox(height: 16),
            ClipRRect(
              borderRadius: BorderRadius.circular(8),
              child: Image.network(
                question.imageUrl!,
                width: double.infinity,
                fit: BoxFit.cover,
                errorBuilder: (context, error, stackTrace) {
                  return Container(
                    height: 200,
                    color: Colors.grey[300],
                    child: const Center(
                      child: Icon(Icons.error, size: 50),
                    ),
                  );
                },
              ),
            ),
          ],
          
          const SizedBox(height: 24),
          
          // Answer options
          ...question.answers.map((answer) {
            final isSelected = selectedAnswers.contains(answer.id);
            final isMultiple = question.type == QuestionType.multipleChoice;
            
            return GestureDetector(
              onTap: () => _selectAnswer(question.id, answer.id, isMultiple),
              child: Container(
                margin: const EdgeInsets.only(bottom: 12),
                padding: const EdgeInsets.all(16),
                decoration: BoxDecoration(
                  border: Border.all(
                    color: isSelected ? AppTheme.primaryColor : Colors.grey[300]!,
                    width: 2,
                  ),
                  borderRadius: BorderRadius.circular(8),
                  color: isSelected ? AppTheme.primaryColor.withOpacity(0.1) : null,
                ),
                child: Row(
                  children: [
                    Icon(
                      isMultiple
                          ? (isSelected ? Icons.check_box : Icons.check_box_outline_blank)
                          : (isSelected ? Icons.radio_button_checked : Icons.radio_button_unchecked),
                      color: isSelected ? AppTheme.primaryColor : Colors.grey[600],
                    ),
                    const SizedBox(width: 12),
                    Expanded(
                      child: Text(
                        answer.text,
                        style: TextStyle(
                          fontSize: 16,
                          color: isSelected ? AppTheme.primaryColor : null,
                          fontWeight: isSelected ? FontWeight.w600 : null,
                        ),
                      ),
                    ),
                  ],
                ),
              ),
            );
          }).toList(),
        ],
      ),
    );
  }

  Widget _buildResultsView() {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Quiz Results'),
        backgroundColor: AppTheme.primaryColor,
        foregroundColor: Colors.white,
        automaticallyImplyLeading: false,
      ),
      body: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          children: [
            // Results summary
            Card(
              child: Padding(
                padding: const EdgeInsets.all(24),
                child: Column(
                  children: [
                    Icon(
                      _attempt!.isPassed ? Icons.check_circle : Icons.cancel,
                      size: 80,
                      color: _attempt!.isPassed ? Colors.green : Colors.red,
                    ),
                    const SizedBox(height: 16),
                    Text(
                      _attempt!.isPassed ? 'Congratulations!' : 'Keep Trying!',
                      style: Theme.of(context).textTheme.headlineSmall?.copyWith(
                        fontWeight: FontWeight.bold,
                        color: _attempt!.isPassed ? Colors.green : Colors.red,
                      ),
                    ),
                    const SizedBox(height: 8),
                    Text(
                      'You scored ${_attempt!.score} out of ${_attempt!.totalPoints} points',
                      style: Theme.of(context).textTheme.titleMedium,
                    ),
                    const SizedBox(height: 4),
                    Text(
                      '${_attempt!.percentage.toStringAsFixed(1)}%',
                      style: Theme.of(context).textTheme.headlineMedium?.copyWith(
                        fontWeight: FontWeight.bold,
                        color: AppTheme.primaryColor,
                      ),
                    ),
                    const SizedBox(height: 16),
                    Text(
                      'Passing score: ${_quiz!.passingScore}%',
                      style: Theme.of(context).textTheme.bodyMedium?.copyWith(
                        color: Colors.grey[600],
                      ),
                    ),
                  ],
                ),
              ),
            ),
            
            const SizedBox(height: 24),
            
            // Action buttons
            Column(
              children: [
                if (_quiz!.allowReview)
                  SizedBox(
                    width: double.infinity,
                    child: ElevatedButton(
                      onPressed: () {
                        // TODO: Navigate to quiz review page
                      },
                      child: const Text('Review Answers'),
                    ),
                  ),
                
                const SizedBox(height: 12),
                
                SizedBox(
                  width: double.infinity,
                  child: ElevatedButton(
                    onPressed: () => context.pop(),
                    style: ElevatedButton.styleFrom(
                      backgroundColor: AppTheme.primaryColor,
                      foregroundColor: Colors.white,
                    ),
                    child: const Text('Continue Learning'),
                  ),
                ),
              ],
            ),
          ],
        ),
      ),
    );
  }

  String _formatTime(int seconds) {
    final minutes = seconds ~/ 60;
    final remainingSeconds = seconds % 60;
    return '${minutes.toString().padLeft(2, '0')}:${remainingSeconds.toString().padLeft(2, '0')}';
  }
}