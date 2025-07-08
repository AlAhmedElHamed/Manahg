import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'dart:async';
import 'dart:math';
import '../../../data/models/models.dart';
import '../../themes/app_theme.dart';
import '../../../core/utils/app_logger.dart';

/// Enhanced quiz widget with comprehensive assessment features
class EnhancedQuizWidget extends ConsumerStatefulWidget {
  final QuizModel quiz;
  final Function(QuizResult result)? onQuizCompleted;
  final Function(double progress)? onProgressUpdate;
  final bool allowReview;
  final bool showExplanations;
  final bool enableHints;

  const EnhancedQuizWidget({
    super.key,
    required this.quiz,
    this.onQuizCompleted,
    this.onProgressUpdate,
    this.allowReview = true,
    this.showExplanations = true,
    this.enableHints = true,
  });

  @override
  ConsumerState<EnhancedQuizWidget> createState() => _EnhancedQuizWidgetState();
}

class _EnhancedQuizWidgetState extends ConsumerState<EnhancedQuizWidget>
    with TickerProviderStateMixin {
  late PageController _pageController;
  late AnimationController _timerAnimationController;
  late AnimationController _progressAnimationController;
  
  int _currentQuestionIndex = 0;
  Map<int, dynamic> _answers = {};
  Map<int, bool> _questionFlags = {};
  Map<int, int> _timeSpentPerQuestion = {};
  
  Timer? _timer;
  Timer? _questionTimer;
  int _totalTimeRemaining = 0;
  int _questionTimeSpent = 0;
  
  bool _isQuizStarted = false;
  bool _isQuizCompleted = false;
  bool _isReviewMode = false;
  bool _showResults = false;
  
  QuizResult? _quizResult;
  List<QuestionResult> _questionResults = [];
  
  // UI State
  bool _showHint = false;
  bool _showExplanation = false;
  String? _selectedHint;
  
  @override
  void initState() {
    super.initState();
    _pageController = PageController();
    _timerAnimationController = AnimationController(
      duration: const Duration(seconds: 1),
      vsync: this,
    );
    _progressAnimationController = AnimationController(
      duration: const Duration(milliseconds: 300),
      vsync: this,
    );
    
    _initializeQuiz();
  }

  @override
  void dispose() {
    _pageController.dispose();
    _timerAnimationController.dispose();
    _progressAnimationController.dispose();
    _timer?.cancel();
    _questionTimer?.cancel();
    super.dispose();
  }

  void _initializeQuiz() {
    _totalTimeRemaining = widget.quiz.timeLimit * 60; // Convert to seconds
    _questionResults = List.generate(
      widget.quiz.questions.length,
      (index) => QuestionResult(
        questionId: widget.quiz.questions[index].id,
        isCorrect: false,
        selectedAnswer: null,
        timeSpent: 0,
        hintsUsed: 0,
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    if (!_isQuizStarted) {
      return _buildQuizIntro();
    }
    
    if (_showResults) {
      return _buildResultsView();
    }
    
    return _buildQuizView();
  }

  Widget _buildQuizIntro() {
    return Scaffold(
      body: Container(
        decoration: BoxDecoration(
          gradient: LinearGradient(
            begin: Alignment.topCenter,
            end: Alignment.bottomCenter,
            colors: [
              AppTheme.primaryColor.withOpacity(0.1),
              Colors.white,
            ],
          ),
        ),
        child: SafeArea(
          child: Padding(
            padding: const EdgeInsets.all(24),
            child: Column(
              children: [
                // Header
                Row(
                  children: [
                    IconButton(
                      onPressed: () => Navigator.pop(context),
                      icon: const Icon(Icons.arrow_back),
                    ),
                    Expanded(
                      child: Text(
                        'Quiz Preparation',
                        style: Theme.of(context).textTheme.headlineSmall?.copyWith(
                          fontWeight: FontWeight.bold,
                        ),
                        textAlign: TextAlign.center,
                      ),
                    ),
                    const SizedBox(width: 48),
                  ],
                ),
                
                const SizedBox(height: 32),
                
                // Quiz info card
                Expanded(
                  child: SingleChildScrollView(
                    child: Column(
                      children: [
                        // Quiz title and description
                        Container(
                          width: double.infinity,
                          padding: const EdgeInsets.all(24),
                          decoration: BoxDecoration(
                            color: Colors.white,
                            borderRadius: BorderRadius.circular(16),
                            boxShadow: [
                              BoxShadow(
                                color: Colors.black.withOpacity(0.1),
                                blurRadius: 10,
                                offset: const Offset(0, 4),
                              ),
                            ],
                          ),
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Row(
                                children: [
                                  Container(
                                    padding: const EdgeInsets.all(12),
                                    decoration: BoxDecoration(
                                      color: AppTheme.primaryColor.withOpacity(0.1),
                                      borderRadius: BorderRadius.circular(12),
                                    ),
                                    child: const Icon(
                                      Icons.quiz,
                                      color: AppTheme.primaryColor,
                                      size: 32,
                                    ),
                                  ),
                                  const SizedBox(width: 16),
                                  Expanded(
                                    child: Column(
                                      crossAxisAlignment: CrossAxisAlignment.start,
                                      children: [
                                        Text(
                                          widget.quiz.title,
                                          style: Theme.of(context).textTheme.titleLarge?.copyWith(
                                            fontWeight: FontWeight.bold,
                                          ),
                                        ),
                                        if (widget.quiz.description.isNotEmpty) ..[
                                          const SizedBox(height: 4),
                                          Text(
                                            widget.quiz.description,
                                            style: Theme.of(context).textTheme.bodyMedium?.copyWith(
                                              color: Colors.grey[600],
                                            ),
                                          ),
                                        ],
                                      ],
                                    ),
                                  ),
                                ],
                              ),
                              
                              const SizedBox(height: 24),
                              
                              // Quiz statistics
                              Row(
                                children: [
                                  Expanded(
                                    child: _buildStatCard(
                                      'Questions',
                                      '${widget.quiz.questions.length}',
                                      Icons.help_outline,
                                      Colors.blue,
                                    ),
                                  ),
                                  const SizedBox(width: 12),
                                  Expanded(
                                    child: _buildStatCard(
                                      'Time Limit',
                                      '${widget.quiz.timeLimit} min',
                                      Icons.timer,
                                      Colors.orange,
                                    ),
                                  ),
                                  const SizedBox(width: 12),
                                  Expanded(
                                    child: _buildStatCard(
                                      'Pass Score',
                                      '${widget.quiz.passingScore}%',
                                      Icons.star,
                                      Colors.green,
                                    ),
                                  ),
                                ],
                              ),
                            ],
                          ),
                        ),
                        
                        const SizedBox(height: 24),
                        
                        // Instructions
                        Container(
                          width: double.infinity,
                          padding: const EdgeInsets.all(20),
                          decoration: BoxDecoration(
                            color: Colors.blue.withOpacity(0.1),
                            borderRadius: BorderRadius.circular(12),
                            border: Border.all(color: Colors.blue.withOpacity(0.3)),
                          ),
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Row(
                                children: [
                                  const Icon(Icons.info_outline, color: Colors.blue),
                                  const SizedBox(width: 8),
                                  Text(
                                    'Instructions',
                                    style: Theme.of(context).textTheme.titleMedium?.copyWith(
                                      fontWeight: FontWeight.bold,
                                      color: Colors.blue,
                                    ),
                                  ),
                                ],
                              ),
                              const SizedBox(height: 12),
                              ..._buildInstructionsList(),
                            ],
                          ),
                        ),
                        
                        const SizedBox(height: 24),
                        
                        // Features available
                        Container(
                          width: double.infinity,
                          padding: const EdgeInsets.all(20),
                          decoration: BoxDecoration(
                            color: Colors.green.withOpacity(0.1),
                            borderRadius: BorderRadius.circular(12),
                            border: Border.all(color: Colors.green.withOpacity(0.3)),
                          ),
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Row(
                                children: [
                                  const Icon(Icons.check_circle_outline, color: Colors.green),
                                  const SizedBox(width: 8),
                                  Text(
                                    'Available Features',
                                    style: Theme.of(context).textTheme.titleMedium?.copyWith(
                                      fontWeight: FontWeight.bold,
                                      color: Colors.green,
                                    ),
                                  ),
                                ],
                              ),
                              const SizedBox(height: 12),
                              ..._buildFeaturesList(),
                            ],
                          ),
                        ),
                      ],
                    ),
                  ),
                ),
                
                const SizedBox(height: 24),
                
                // Start button
                SizedBox(
                  width: double.infinity,
                  child: ElevatedButton(
                    onPressed: _startQuiz,
                    style: ElevatedButton.styleFrom(
                      backgroundColor: AppTheme.primaryColor,
                      foregroundColor: Colors.white,
                      padding: const EdgeInsets.symmetric(vertical: 16),
                      shape: RoundedRectangleBorder(
                        borderRadius: BorderRadius.circular(12),
                      ),
                    ),
                    child: Row(
                      mainAxisAlignment: MainAxisAlignment.center,
                      children: [
                        const Icon(Icons.play_arrow),
                        const SizedBox(width: 8),
                        Text(
                          'Start Quiz',
                          style: Theme.of(context).textTheme.titleMedium?.copyWith(
                            color: Colors.white,
                            fontWeight: FontWeight.bold,
                          ),
                        ),
                      ],
                    ),
                  ),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }

  Widget _buildQuizView() {
    return Scaffold(
      body: Column(
        children: [
          // Quiz header with progress and timer
          _buildQuizHeader(),
          
          // Question content
          Expanded(
            child: PageView.builder(
              controller: _pageController,
              onPageChanged: _onPageChanged,
              itemCount: widget.quiz.questions.length,
              itemBuilder: (context, index) {
                return _buildQuestionPage(widget.quiz.questions[index], index);
              },
            ),
          ),
          
          // Navigation and action buttons
          _buildQuizFooter(),
        ],
      ),
    );
  }

  Widget _buildQuizHeader() {
    final progress = ((_currentQuestionIndex + 1) / widget.quiz.questions.length);
    
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: Colors.white,
        boxShadow: [
          BoxShadow(
            color: Colors.black.withOpacity(0.1),
            blurRadius: 4,
            offset: const Offset(0, 2),
          ),
        ],
      ),
      child: SafeArea(
        child: Column(
          children: [
            // Top row with back button and timer
            Row(
              children: [
                IconButton(
                  onPressed: _showExitConfirmation,
                  icon: const Icon(Icons.arrow_back),
                ),
                Expanded(
                  child: Text(
                    widget.quiz.title,
                    style: Theme.of(context).textTheme.titleMedium?.copyWith(
                      fontWeight: FontWeight.bold,
                    ),
                    textAlign: TextAlign.center,
                    overflow: TextOverflow.ellipsis,
                  ),
                ),
                Container(
                  padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
                  decoration: BoxDecoration(
                    color: _getTimerColor().withOpacity(0.1),
                    borderRadius: BorderRadius.circular(20),
                    border: Border.all(color: _getTimerColor()),
                  ),
                  child: Row(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      Icon(
                        Icons.timer,
                        size: 16,
                        color: _getTimerColor(),
                      ),
                      const SizedBox(width: 4),
                      Text(
                        _formatTime(_totalTimeRemaining),
                        style: TextStyle(
                          color: _getTimerColor(),
                          fontWeight: FontWeight.bold,
                          fontSize: 14,
                        ),
                      ),
                    ],
                  ),
                ),
              ],
            ),
            
            const SizedBox(height: 16),
            
            // Progress indicator
            Row(
              children: [
                Text(
                  'Question ${_currentQuestionIndex + 1} of ${widget.quiz.questions.length}',
                  style: Theme.of(context).textTheme.bodyMedium?.copyWith(
                    color: Colors.grey[600],
                  ),
                ),
                const Spacer(),
                Text(
                  '${(progress * 100).round()}% Complete',
                  style: Theme.of(context).textTheme.bodyMedium?.copyWith(
                    color: AppTheme.primaryColor,
                    fontWeight: FontWeight.w500,
                  ),
                ),
              ],
            ),
            
            const SizedBox(height: 8),
            
            // Progress bar
            LinearProgressIndicator(
              value: progress,
              backgroundColor: Colors.grey[300],
              valueColor: AlwaysStoppedAnimation<Color>(
                _getProgressColor(progress),
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildQuestionPage(QuestionModel question, int index) {
    return SingleChildScrollView(
      padding: const EdgeInsets.all(16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          // Question header
          Row(
            children: [
              Container(
                padding: const EdgeInsets.all(8),
                decoration: BoxDecoration(
                  color: AppTheme.primaryColor.withOpacity(0.1),
                  borderRadius: BorderRadius.circular(8),
                ),
                child: Text(
                  'Q${index + 1}',
                  style: const TextStyle(
                    color: AppTheme.primaryColor,
                    fontWeight: FontWeight.bold,
                  ),
                ),
              ),
              const SizedBox(width: 12),
              Expanded(
                child: Row(
                  children: [
                    Container(
                      padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                      decoration: BoxDecoration(
                        color: _getQuestionTypeColor(question.type).withOpacity(0.1),
                        borderRadius: BorderRadius.circular(12),
                      ),
                      child: Text(
                        _getQuestionTypeLabel(question.type),
                        style: TextStyle(
                          color: _getQuestionTypeColor(question.type),
                          fontSize: 12,
                          fontWeight: FontWeight.w500,
                        ),
                      ),
                    ),
                    const Spacer(),
                    if (question.points > 0)
                      Container(
                        padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                        decoration: BoxDecoration(
                          color: Colors.amber.withOpacity(0.1),
                          borderRadius: BorderRadius.circular(12),
                        ),
                        child: Row(
                          mainAxisSize: MainAxisSize.min,
                          children: [
                            const Icon(Icons.star, size: 12, color: Colors.amber),
                            const SizedBox(width: 4),
                            Text(
                              '${question.points} pts',
                              style: const TextStyle(
                                color: Colors.amber,
                                fontSize: 12,
                                fontWeight: FontWeight.w500,
                              ),
                            ),
                          ],
                        ),
                      ),
                  ],
                ),
              ),
              IconButton(
                onPressed: () => _toggleQuestionFlag(index),
                icon: Icon(
                  _questionFlags[index] == true ? Icons.flag : Icons.flag_outlined,
                  color: _questionFlags[index] == true ? Colors.red : Colors.grey,
                ),
              ),
            ],
          ),
          
          const SizedBox(height: 20),
          
          // Question text
          Text(
            question.question,
            style: Theme.of(context).textTheme.titleMedium?.copyWith(
              fontWeight: FontWeight.w500,
              height: 1.4,
            ),
          ),
          
          // Question image if available
          if (question.imageUrl.isNotEmpty) ..[
            const SizedBox(height: 16),
            ClipRRect(
              borderRadius: BorderRadius.circular(12),
              child: Image.network(
                question.imageUrl,
                width: double.infinity,
                height: 200,
                fit: BoxFit.cover,
                errorBuilder: (context, error, stackTrace) {
                  return Container(
                    width: double.infinity,
                    height: 200,
                    decoration: BoxDecoration(
                      color: Colors.grey[300],
                      borderRadius: BorderRadius.circular(12),
                    ),
                    child: const Icon(
                      Icons.image_not_supported,
                      size: 48,
                      color: Colors.grey,
                    ),
                  );
                },
              ),
            ),
          ],
          
          const SizedBox(height: 24),
          
          // Answer options
          _buildAnswerOptions(question, index),
          
          const SizedBox(height: 24),
          
          // Hint and explanation sections
          if (widget.enableHints && question.hint.isNotEmpty)
            _buildHintSection(question),
          
          if (_showExplanation && question.explanation.isNotEmpty)
            _buildExplanationSection(question),
          
          const SizedBox(height: 100), // Extra space for scrolling
        ],
      ),
    );
  }

  Widget _buildAnswerOptions(QuestionModel question, int questionIndex) {
    switch (question.type) {
      case QuestionType.multipleChoice:
        return _buildMultipleChoiceOptions(question, questionIndex);
      case QuestionType.trueFalse:
        return _buildTrueFalseOptions(question, questionIndex);
      case QuestionType.multipleSelect:
        return _buildMultipleSelectOptions(question, questionIndex);
      case QuestionType.shortAnswer:
        return _buildShortAnswerInput(question, questionIndex);
      case QuestionType.essay:
        return _buildEssayInput(question, questionIndex);
      default:
        return _buildMultipleChoiceOptions(question, questionIndex);
    }
  }

  Widget _buildMultipleChoiceOptions(QuestionModel question, int questionIndex) {
    return Column(
      children: question.options.asMap().entries.map((entry) {
        final optionIndex = entry.key;
        final option = entry.value;
        final isSelected = _answers[questionIndex] == optionIndex;
        
        return Container(
          margin: const EdgeInsets.only(bottom: 12),
          child: InkWell(
            onTap: () => _selectAnswer(questionIndex, optionIndex),
            borderRadius: BorderRadius.circular(12),
            child: Container(
              width: double.infinity,
              padding: const EdgeInsets.all(16),
              decoration: BoxDecoration(
                color: isSelected
                    ? AppTheme.primaryColor.withOpacity(0.1)
                    : Colors.grey[50],
                border: Border.all(
                  color: isSelected
                      ? AppTheme.primaryColor
                      : Colors.grey[300]!,
                  width: isSelected ? 2 : 1,
                ),
                borderRadius: BorderRadius.circular(12),
              ),
              child: Row(
                children: [
                  Container(
                    width: 24,
                    height: 24,
                    decoration: BoxDecoration(
                      shape: BoxShape.circle,
                      color: isSelected
                          ? AppTheme.primaryColor
                          : Colors.transparent,
                      border: Border.all(
                        color: isSelected
                            ? AppTheme.primaryColor
                            : Colors.grey[400]!,
                        width: 2,
                      ),
                    ),
                    child: isSelected
                        ? const Icon(
                            Icons.check,
                            size: 16,
                            color: Colors.white,
                          )
                        : null,
                  ),
                  const SizedBox(width: 16),
                  Expanded(
                    child: Text(
                      option,
                      style: Theme.of(context).textTheme.bodyLarge?.copyWith(
                        color: isSelected
                            ? AppTheme.primaryColor
                            : Colors.black87,
                        fontWeight: isSelected
                            ? FontWeight.w500
                            : FontWeight.normal,
                      ),
                    ),
                  ),
                ],
              ),
            ),
          ),
        );
      }).toList(),
    );
  }

  Widget _buildTrueFalseOptions(QuestionModel question, int questionIndex) {
    return Row(
      children: [
        Expanded(
          child: _buildTrueFalseOption(
            'True',
            true,
            questionIndex,
            Icons.check_circle,
            Colors.green,
          ),
        ),
        const SizedBox(width: 16),
        Expanded(
          child: _buildTrueFalseOption(
            'False',
            false,
            questionIndex,
            Icons.cancel,
            Colors.red,
          ),
        ),
      ],
    );
  }

  Widget _buildTrueFalseOption(
    String label,
    bool value,
    int questionIndex,
    IconData icon,
    Color color,
  ) {
    final isSelected = _answers[questionIndex] == value;
    
    return InkWell(
      onTap: () => _selectAnswer(questionIndex, value),
      borderRadius: BorderRadius.circular(12),
      child: Container(
        padding: const EdgeInsets.all(20),
        decoration: BoxDecoration(
          color: isSelected
              ? color.withOpacity(0.1)
              : Colors.grey[50],
          border: Border.all(
            color: isSelected ? color : Colors.grey[300]!,
            width: isSelected ? 2 : 1,
          ),
          borderRadius: BorderRadius.circular(12),
        ),
        child: Column(
          children: [
            Icon(
              icon,
              size: 32,
              color: isSelected ? color : Colors.grey[400],
            ),
            const SizedBox(height: 8),
            Text(
              label,
              style: Theme.of(context).textTheme.titleMedium?.copyWith(
                color: isSelected ? color : Colors.grey[600],
                fontWeight: isSelected ? FontWeight.bold : FontWeight.normal,
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildMultipleSelectOptions(QuestionModel question, int questionIndex) {
    final selectedOptions = _answers[questionIndex] as List<int>? ?? [];
    
    return Column(
      children: question.options.asMap().entries.map((entry) {
        final optionIndex = entry.key;
        final option = entry.value;
        final isSelected = selectedOptions.contains(optionIndex);
        
        return Container(
          margin: const EdgeInsets.only(bottom: 12),
          child: InkWell(
            onTap: () => _toggleMultipleSelectAnswer(questionIndex, optionIndex),
            borderRadius: BorderRadius.circular(12),
            child: Container(
              width: double.infinity,
              padding: const EdgeInsets.all(16),
              decoration: BoxDecoration(
                color: isSelected
                    ? AppTheme.primaryColor.withOpacity(0.1)
                    : Colors.grey[50],
                border: Border.all(
                  color: isSelected
                      ? AppTheme.primaryColor
                      : Colors.grey[300]!,
                  width: isSelected ? 2 : 1,
                ),
                borderRadius: BorderRadius.circular(12),
              ),
              child: Row(
                children: [
                  Container(
                    width: 24,
                    height: 24,
                    decoration: BoxDecoration(
                      color: isSelected
                          ? AppTheme.primaryColor
                          : Colors.transparent,
                      border: Border.all(
                        color: isSelected
                            ? AppTheme.primaryColor
                            : Colors.grey[400]!,
                        width: 2,
                      ),
                      borderRadius: BorderRadius.circular(4),
                    ),
                    child: isSelected
                        ? const Icon(
                            Icons.check,
                            size: 16,
                            color: Colors.white,
                          )
                        : null,
                  ),
                  const SizedBox(width: 16),
                  Expanded(
                    child: Text(
                      option,
                      style: Theme.of(context).textTheme.bodyLarge?.copyWith(
                        color: isSelected
                            ? AppTheme.primaryColor
                            : Colors.black87,
                        fontWeight: isSelected
                            ? FontWeight.w500
                            : FontWeight.normal,
                      ),
                    ),
                  ),
                ],
              ),
            ),
          ),
        );
      }).toList(),
    );
  }

  Widget _buildShortAnswerInput(QuestionModel question, int questionIndex) {
    return TextField(
      onChanged: (value) => _selectAnswer(questionIndex, value),
      decoration: InputDecoration(
        hintText: 'Enter your answer...',
        border: OutlineInputBorder(
          borderRadius: BorderRadius.circular(12),
        ),
        focusedBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(12),
          borderSide: const BorderSide(color: AppTheme.primaryColor, width: 2),
        ),
      ),
      maxLines: 3,
    );
  }

  Widget _buildEssayInput(QuestionModel question, int questionIndex) {
    return TextField(
      onChanged: (value) => _selectAnswer(questionIndex, value),
      decoration: InputDecoration(
        hintText: 'Write your essay response...',
        border: OutlineInputBorder(
          borderRadius: BorderRadius.circular(12),
        ),
        focusedBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(12),
          borderSide: const BorderSide(color: AppTheme.primaryColor, width: 2),
        ),
      ),
      maxLines: 8,
    );
  }

  Widget _buildHintSection(QuestionModel question) {
    return Container(
      margin: const EdgeInsets.only(bottom: 16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          if (!_showHint)
            SizedBox(
              width: double.infinity,
              child: OutlinedButton.icon(
                onPressed: () => _showHintDialog(question),
                icon: const Icon(Icons.lightbulb_outline),
                label: const Text('Show Hint'),
                style: OutlinedButton.styleFrom(
                  foregroundColor: Colors.orange,
                  side: const BorderSide(color: Colors.orange),
                ),
              ),
            )
          else
            Container(
              width: double.infinity,
              padding: const EdgeInsets.all(16),
              decoration: BoxDecoration(
                color: Colors.orange.withOpacity(0.1),
                borderRadius: BorderRadius.circular(12),
                border: Border.all(color: Colors.orange.withOpacity(0.3)),
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    children: [
                      const Icon(Icons.lightbulb, color: Colors.orange),
                      const SizedBox(width: 8),
                      Text(
                        'Hint',
                        style: Theme.of(context).textTheme.titleSmall?.copyWith(
                          fontWeight: FontWeight.bold,
                          color: Colors.orange,
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 8),
                  Text(
                    _selectedHint ?? question.hint,
                    style: const TextStyle(color: Colors.orange),
                  ),
                ],
              ),
            ),
        ],
      ),
    );
  }

  Widget _buildExplanationSection(QuestionModel question) {
    return Container(
      margin: const EdgeInsets.only(bottom: 16),
      width: double.infinity,
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: Colors.blue.withOpacity(0.1),
        borderRadius: BorderRadius.circular(12),
        border: Border.all(color: Colors.blue.withOpacity(0.3)),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              const Icon(Icons.info_outline, color: Colors.blue),
              const SizedBox(width: 8),
              Text(
                'Explanation',
                style: Theme.of(context).textTheme.titleSmall?.copyWith(
                  fontWeight: FontWeight.bold,
                  color: Colors.blue,
                ),
              ),
            ],
          ),
          const SizedBox(height: 8),
          Text(
            question.explanation,
            style: const TextStyle(color: Colors.blue),
          ),
        ],
      ),
    );
  }

  Widget _buildQuizFooter() {
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: Colors.white,
        boxShadow: [
          BoxShadow(
            color: Colors.black.withOpacity(0.1),
            blurRadius: 4,
            offset: const Offset(0, -2),
          ),
        ],
      ),
      child: SafeArea(
        child: Row(
          children: [
            // Previous button
            if (_currentQuestionIndex > 0)
              Expanded(
                child: OutlinedButton(
                  onPressed: _previousQuestion,
                  style: OutlinedButton.styleFrom(
                    padding: const EdgeInsets.symmetric(vertical: 12),
                  ),
                  child: const Text('Previous'),
                ),
              )
            else
              const Expanded(child: SizedBox()),
            
            const SizedBox(width: 16),
            
            // Question navigator
            OutlinedButton(
              onPressed: _showQuestionNavigator,
              style: OutlinedButton.styleFrom(
                padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
              ),
              child: Row(
                mainAxisSize: MainAxisSize.min,
                children: [
                  const Icon(Icons.list, size: 20),
                  const SizedBox(width: 4),
                  Text('${_currentQuestionIndex + 1}/${widget.quiz.questions.length}'),
                ],
              ),
            ),
            
            const SizedBox(width: 16),
            
            // Next/Submit button
            Expanded(
              child: ElevatedButton(
                onPressed: _isLastQuestion() ? _submitQuiz : _nextQuestion,
                style: ElevatedButton.styleFrom(
                  backgroundColor: AppTheme.primaryColor,
                  foregroundColor: Colors.white,
                  padding: const EdgeInsets.symmetric(vertical: 12),
                ),
                child: Text(_isLastQuestion() ? 'Submit' : 'Next'),
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildResultsView() {
    if (_quizResult == null) return const SizedBox();
    
    return Scaffold(
      body: Container(
        decoration: BoxDecoration(
          gradient: LinearGradient(
            begin: Alignment.topCenter,
            end: Alignment.bottomCenter,
            colors: [
              _quizResult!.passed
                  ? Colors.green.withOpacity(0.1)
                  : Colors.red.withOpacity(0.1),
              Colors.white,
            ],
          ),
        ),
        child: SafeArea(
          child: Column(
            children: [
              // Results header
              _buildResultsHeader(),
              
              // Results content
              Expanded(
                child: SingleChildScrollView(
                  padding: const EdgeInsets.all(16),
                  child: Column(
                    children: [
                      // Score card
                      _buildScoreCard(),
                      
                      const SizedBox(height: 24),
                      
                      // Performance breakdown
                      _buildPerformanceBreakdown(),
                      
                      const SizedBox(height: 24),
                      
                      // Question review
                      if (widget.allowReview) _buildQuestionReview(),
                    ],
                  ),
                ),
              ),
              
              // Action buttons
              _buildResultsActions(),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildResultsHeader() {
    return Container(
      padding: const EdgeInsets.all(16),
      child: Column(
        children: [
          Icon(
            _quizResult!.passed ? Icons.check_circle : Icons.cancel,
            size: 80,
            color: _quizResult!.passed ? Colors.green : Colors.red,
          ),
          const SizedBox(height: 16),
          Text(
            _quizResult!.passed ? 'Congratulations!' : 'Keep Trying!',
            style: Theme.of(context).textTheme.headlineSmall?.copyWith(
              fontWeight: FontWeight.bold,
              color: _quizResult!.passed ? Colors.green : Colors.red,
            ),
          ),
          const SizedBox(height: 8),
          Text(
            _quizResult!.passed
                ? 'You have successfully passed the quiz'
                : 'You can retake the quiz to improve your score',
            style: Theme.of(context).textTheme.bodyLarge?.copyWith(
              color: Colors.grey[600],
            ),
            textAlign: TextAlign.center,
          ),
        ],
      ),
    );
  }

  Widget _buildScoreCard() {
    return Container(
      width: double.infinity,
      padding: const EdgeInsets.all(24),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(16),
        boxShadow: [
          BoxShadow(
            color: Colors.black.withOpacity(0.1),
            blurRadius: 10,
            offset: const Offset(0, 4),
          ),
        ],
      ),
      child: Column(
        children: [
          Text(
            'Your Score',
            style: Theme.of(context).textTheme.titleLarge?.copyWith(
              fontWeight: FontWeight.bold,
            ),
          ),
          const SizedBox(height: 16),
          
          // Score circle
          Container(
            width: 120,
            height: 120,
            decoration: BoxDecoration(
              shape: BoxShape.circle,
              color: _quizResult!.passed
                  ? Colors.green.withOpacity(0.1)
                  : Colors.red.withOpacity(0.1),
              border: Border.all(
                color: _quizResult!.passed ? Colors.green : Colors.red,
                width: 4,
              ),
            ),
            child: Center(
              child: Column(
                mainAxisAlignment: MainAxisAlignment.center,
                children: [
                  Text(
                    '${_quizResult!.percentage.round()}%',
                    style: Theme.of(context).textTheme.headlineMedium?.copyWith(
                      fontWeight: FontWeight.bold,
                      color: _quizResult!.passed ? Colors.green : Colors.red,
                    ),
                  ),
                  Text(
                    '${_quizResult!.correctAnswers}/${_quizResult!.totalQuestions}',
                    style: Theme.of(context).textTheme.bodyMedium?.copyWith(
                      color: Colors.grey[600],
                    ),
                  ),
                ],
              ),
            ),
          ),
          
          const SizedBox(height: 24),
          
          // Score details
          Row(
            children: [
              Expanded(
                child: _buildScoreDetail(
                  'Correct',
                  '${_quizResult!.correctAnswers}',
                  Colors.green,
                  Icons.check_circle,
                ),
              ),
              Expanded(
                child: _buildScoreDetail(
                  'Incorrect',
                  '${_quizResult!.totalQuestions - _quizResult!.correctAnswers}',
                  Colors.red,
                  Icons.cancel,
                ),
              ),
              Expanded(
                child: _buildScoreDetail(
                  'Time',
                  _formatTime(_quizResult!.timeSpent),
                  Colors.blue,
                  Icons.timer,
                ),
              ),
            ],
          ),
        ],
      ),
    );
  }

  Widget _buildScoreDetail(String label, String value, Color color, IconData icon) {
    return Column(
      children: [
        Icon(icon, color: color, size: 24),
        const SizedBox(height: 8),
        Text(
          value,
          style: Theme.of(context).textTheme.titleMedium?.copyWith(
            fontWeight: FontWeight.bold,
            color: color,
          ),
        ),
        Text(
          label,
          style: Theme.of(context).textTheme.bodySmall?.copyWith(
            color: Colors.grey[600],
          ),
        ),
      ],
    );
  }

  Widget _buildPerformanceBreakdown() {
    return Container(
      width: double.infinity,
      padding: const EdgeInsets.all(20),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(12),
        boxShadow: [
          BoxShadow(
            color: Colors.black.withOpacity(0.1),
            blurRadius: 8,
            offset: const Offset(0, 2),
          ),
        ],
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            'Performance Breakdown',
            style: Theme.of(context).textTheme.titleMedium?.copyWith(
              fontWeight: FontWeight.bold,
            ),
          ),
          const SizedBox(height: 16),
          
          // Performance metrics
          _buildPerformanceMetric(
            'Average Time per Question',
            _formatTime((_quizResult!.timeSpent / _quizResult!.totalQuestions).round()),
            Icons.timer,
          ),
          _buildPerformanceMetric(
            'Accuracy Rate',
            '${_quizResult!.percentage.round()}%',
            Icons.target,
          ),
          _buildPerformanceMetric(
            'Questions Flagged',
            '${_questionFlags.values.where((flag) => flag).length}',
            Icons.flag,
          ),
          if (widget.enableHints)
            _buildPerformanceMetric(
              'Hints Used',
              '${_questionResults.fold(0, (sum, result) => sum + result.hintsUsed)}',
              Icons.lightbulb,
            ),
        ],
      ),
    );
  }

  Widget _buildPerformanceMetric(String label, String value, IconData icon) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 12),
      child: Row(
        children: [
          Icon(icon, size: 20, color: Colors.grey[600]),
          const SizedBox(width: 12),
          Expanded(
            child: Text(
              label,
              style: Theme.of(context).textTheme.bodyMedium,
            ),
          ),
          Text(
            value,
            style: Theme.of(context).textTheme.bodyMedium?.copyWith(
              fontWeight: FontWeight.bold,
              color: AppTheme.primaryColor,
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildQuestionReview() {
    return Container(
      width: double.infinity,
      padding: const EdgeInsets.all(20),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(12),
        boxShadow: [
          BoxShadow(
            color: Colors.black.withOpacity(0.1),
            blurRadius: 8,
            offset: const Offset(0, 2),
          ),
        ],
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            'Question Review',
            style: Theme.of(context).textTheme.titleMedium?.copyWith(
              fontWeight: FontWeight.bold,
            ),
          ),
          const SizedBox(height: 16),
          
          // Question list
          ...widget.quiz.questions.asMap().entries.map((entry) {
            final index = entry.key;
            final question = entry.value;
            final result = _questionResults[index];
            
            return _buildQuestionReviewItem(question, result, index);
          }).toList(),
        ],
      ),
    );
  }

  Widget _buildQuestionReviewItem(QuestionModel question, QuestionResult result, int index) {
    return Container(
      margin: const EdgeInsets.only(bottom: 12),
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: result.isCorrect
            ? Colors.green.withOpacity(0.1)
            : Colors.red.withOpacity(0.1),
        borderRadius: BorderRadius.circular(8),
        border: Border.all(
          color: result.isCorrect
              ? Colors.green.withOpacity(0.3)
              : Colors.red.withOpacity(0.3),
        ),
      ),
      child: Row(
        children: [
          Container(
            width: 32,
            height: 32,
            decoration: BoxDecoration(
              shape: BoxShape.circle,
              color: result.isCorrect ? Colors.green : Colors.red,
            ),
            child: Center(
              child: Text(
                '${index + 1}',
                style: const TextStyle(
                  color: Colors.white,
                  fontWeight: FontWeight.bold,
                ),
              ),
            ),
          ),
          const SizedBox(width: 12),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  question.question,
                  style: Theme.of(context).textTheme.bodyMedium?.copyWith(
                    fontWeight: FontWeight.w500,
                  ),
                  maxLines: 2,
                  overflow: TextOverflow.ellipsis,
                ),
                const SizedBox(height: 4),
                Text(
                  'Time: ${_formatTime(result.timeSpent)}',
                  style: Theme.of(context).textTheme.bodySmall?.copyWith(
                    color: Colors.grey[600],
                  ),
                ),
              ],
            ),
          ),
          Icon(
            result.isCorrect ? Icons.check_circle : Icons.cancel,
            color: result.isCorrect ? Colors.green : Colors.red,
          ),
        ],
      ),
    );
  }

  Widget _buildResultsActions() {
    return Container(
      padding: const EdgeInsets.all(16),
      child: Column(
        children: [
          if (!_quizResult!.passed) ..[
            SizedBox(
              width: double.infinity,
              child: ElevatedButton(
                onPressed: _retakeQuiz,
                style: ElevatedButton.styleFrom(
                  backgroundColor: AppTheme.primaryColor,
                  foregroundColor: Colors.white,
                  padding: const EdgeInsets.symmetric(vertical: 16),
                ),
                child: const Text('Retake Quiz'),
              ),
            ),
            const SizedBox(height: 12),
          ],
          
          if (widget.allowReview)
            SizedBox(
              width: double.infinity,
              child: OutlinedButton(
                onPressed: _reviewAnswers,
                style: OutlinedButton.styleFrom(
                  padding: const EdgeInsets.symmetric(vertical: 16),
                ),
                child: const Text('Review Answers'),
              ),
            ),
          
          const SizedBox(height: 12),
          
          SizedBox(
            width: double.infinity,
            child: TextButton(
              onPressed: () => Navigator.pop(context),
              child: const Text('Continue Learning'),
            ),
          ),
        ],
      ),
    );
  }

  // Helper widgets
  Widget _buildStatCard(String label, String value, IconData icon, Color color) {
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: color.withOpacity(0.1),
        borderRadius: BorderRadius.circular(12),
        border: Border.all(color: color.withOpacity(0.3)),
      ),
      child: Column(
        children: [
          Icon(icon, color: color, size: 24),
          const SizedBox(height: 8),
          Text(
            value,
            style: Theme.of(context).textTheme.titleMedium?.copyWith(
              fontWeight: FontWeight.bold,
              color: color,
            ),
          ),
          Text(
            label,
            style: Theme.of(context).textTheme.bodySmall?.copyWith(
              color: color,
            ),
            textAlign: TextAlign.center,
          ),
        ],
      ),
    );
  }

  List<Widget> _buildInstructionsList() {
    final instructions = [
      'Read each question carefully before selecting your answer',
      'You can navigate between questions using the Previous/Next buttons',
      'Flag questions you want to review later',
      'Submit your quiz before the time limit expires',
      'You can review your answers after submission',
    ];
    
    return instructions.map((instruction) {
      return Padding(
        padding: const EdgeInsets.only(bottom: 8),
        child: Row(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Container(
              margin: const EdgeInsets.only(top: 6),
              width: 6,
              height: 6,
              decoration: const BoxDecoration(
                color: Colors.blue,
                shape: BoxShape.circle,
              ),
            ),
            const SizedBox(width: 12),
            Expanded(
              child: Text(
                instruction,
                style: const TextStyle(color: Colors.blue),
              ),
            ),
          ],
        ),
      );
    }).toList();
  }

  List<Widget> _buildFeaturesList() {
    final features = [
      if (widget.enableHints) 'Hints available for difficult questions',
      if (widget.showExplanations) 'Detailed explanations after submission',
      if (widget.allowReview) 'Review mode to check your answers',
      'Question flagging for later review',
      'Progress tracking and time management',
    ];
    
    return features.map((feature) {
      return Padding(
        padding: const EdgeInsets.only(bottom: 8),
        child: Row(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Icon(
              Icons.check_circle,
              color: Colors.green,
              size: 16,
            ),
            const SizedBox(width: 12),
            Expanded(
              child: Text(
                feature,
                style: const TextStyle(color: Colors.green),
              ),
            ),
          ],
        ),
      );
    }).toList();
  }

  // Event handlers
  void _startQuiz() {
    setState(() {
      _isQuizStarted = true;
    });
    _startTimer();
    _startQuestionTimer();
  }

  void _startTimer() {
    _timer = Timer.periodic(const Duration(seconds: 1), (timer) {
      if (_totalTimeRemaining > 0) {
        setState(() {
          _totalTimeRemaining--;
        });
      } else {
        _submitQuiz();
      }
    });
  }

  void _startQuestionTimer() {
    _questionTimer = Timer.periodic(const Duration(seconds: 1), (timer) {
      _questionTimeSpent++;
    });
  }

  void _onPageChanged(int index) {
    // Save time spent on previous question
    _timeSpentPerQuestion[_currentQuestionIndex] = _questionTimeSpent;
    _questionResults[_currentQuestionIndex].timeSpent = _questionTimeSpent;
    
    setState(() {
      _currentQuestionIndex = index;
      _questionTimeSpent = _timeSpentPerQuestion[index] ?? 0;
    });
    
    // Update progress
    final progress = (index + 1) / widget.quiz.questions.length;
    widget.onProgressUpdate?.call(progress);
  }

  void _selectAnswer(int questionIndex, dynamic answer) {
    setState(() {
      _answers[questionIndex] = answer;
    });
    
    // Update question result
    _questionResults[questionIndex].selectedAnswer = answer;
    _questionResults[questionIndex].isCorrect = _checkAnswer(
      widget.quiz.questions[questionIndex],
      answer,
    );
  }

  void _toggleMultipleSelectAnswer(int questionIndex, int optionIndex) {
    final selectedOptions = _answers[questionIndex] as List<int>? ?? [];
    final newSelectedOptions = List<int>.from(selectedOptions);
    
    if (newSelectedOptions.contains(optionIndex)) {
      newSelectedOptions.remove(optionIndex);
    } else {
      newSelectedOptions.add(optionIndex);
    }
    
    _selectAnswer(questionIndex, newSelectedOptions);
  }

  void _toggleQuestionFlag(int index) {
    setState(() {
      _questionFlags[index] = !(_questionFlags[index] ?? false);
    });
  }

  void _previousQuestion() {
    if (_currentQuestionIndex > 0) {
      _pageController.previousPage(
        duration: const Duration(milliseconds: 300),
        curve: Curves.easeInOut,
      );
    }
  }

  void _nextQuestion() {
    if (_currentQuestionIndex < widget.quiz.questions.length - 1) {
      _pageController.nextPage(
        duration: const Duration(milliseconds: 300),
        curve: Curves.easeInOut,
      );
    }
  }

  void _showQuestionNavigator() {
    showModalBottomSheet(
      context: context,
      builder: (context) => Container(
        padding: const EdgeInsets.all(16),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Text(
              'Question Navigator',
              style: Theme.of(context).textTheme.titleMedium?.copyWith(
                fontWeight: FontWeight.bold,
              ),
            ),
            const SizedBox(height: 16),
            GridView.builder(
              shrinkWrap: true,
              gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
                crossAxisCount: 5,
                crossAxisSpacing: 8,
                mainAxisSpacing: 8,
              ),
              itemCount: widget.quiz.questions.length,
              itemBuilder: (context, index) {
                final isAnswered = _answers.containsKey(index);
                final isFlagged = _questionFlags[index] ?? false;
                final isCurrent = index == _currentQuestionIndex;
                
                return GestureDetector(
                  onTap: () {
                    Navigator.pop(context);
                    _pageController.animateToPage(
                      index,
                      duration: const Duration(milliseconds: 300),
                      curve: Curves.easeInOut,
                    );
                  },
                  child: Container(
                    decoration: BoxDecoration(
                      color: isCurrent
                          ? AppTheme.primaryColor
                          : isAnswered
                              ? Colors.green.withOpacity(0.2)
                              : Colors.grey[200],
                      borderRadius: BorderRadius.circular(8),
                      border: Border.all(
                        color: isCurrent
                            ? AppTheme.primaryColor
                            : isAnswered
                                ? Colors.green
                                : Colors.grey[400]!,
                      ),
                    ),
                    child: Stack(
                      children: [
                        Center(
                          child: Text(
                            '${index + 1}',
                            style: TextStyle(
                              color: isCurrent
                                  ? Colors.white
                                  : isAnswered
                                      ? Colors.green
                                      : Colors.grey[600],
                              fontWeight: FontWeight.bold,
                            ),
                          ),
                        ),
                        if (isFlagged)
                          const Positioned(
                            top: 2,
                            right: 2,
                            child: Icon(
                              Icons.flag,
                              size: 12,
                              color: Colors.red,
                            ),
                          ),
                      ],
                    ),
                  ),
                );
              },
            ),
          ],
        ),
      ),
    );
  }

  void _showHintDialog(QuestionModel question) {
    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        title: const Row(
          children: [
            Icon(Icons.lightbulb, color: Colors.orange),
            SizedBox(width: 8),
            Text('Hint'),
          ],
        ),
        content: Text(question.hint),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context),
            child: const Text('Cancel'),
          ),
          ElevatedButton(
            onPressed: () {
              setState(() {
                _showHint = true;
                _selectedHint = question.hint;
              });
              
              // Track hint usage
              _questionResults[_currentQuestionIndex].hintsUsed++;
              
              Navigator.pop(context);
            },
            style: ElevatedButton.styleFrom(
              backgroundColor: Colors.orange,
              foregroundColor: Colors.white,
            ),
            child: const Text('Show Hint'),
          ),
        ],
      ),
    );
  }

  void _showExitConfirmation() {
    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('Exit Quiz'),
        content: const Text('Are you sure you want to exit? Your progress will be lost.'),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context),
            child: const Text('Cancel'),
          ),
          ElevatedButton(
            onPressed: () {
              Navigator.pop(context); // Close dialog
              Navigator.pop(context); // Exit quiz
            },
            style: ElevatedButton.styleFrom(
              backgroundColor: Colors.red,
              foregroundColor: Colors.white,
            ),
            child: const Text('Exit'),
          ),
        ],
      ),
    );
  }

  void _submitQuiz() {
    _timer?.cancel();
    _questionTimer?.cancel();
    
    // Save time for current question
    _timeSpentPerQuestion[_currentQuestionIndex] = _questionTimeSpent;
    _questionResults[_currentQuestionIndex].timeSpent = _questionTimeSpent;
    
    // Calculate results
    _calculateResults();
    
    setState(() {
      _isQuizCompleted = true;
      _showResults = true;
    });
    
    // Notify parent
    if (_quizResult != null) {
      widget.onQuizCompleted?.call(_quizResult!);
    }
  }

  void _calculateResults() {
    int correctAnswers = 0;
    int totalTimeSpent = 0;
    
    for (int i = 0; i < widget.quiz.questions.length; i++) {
      final question = widget.quiz.questions[i];
      final answer = _answers[i];
      final isCorrect = _checkAnswer(question, answer);
      
      _questionResults[i].isCorrect = isCorrect;
      _questionResults[i].selectedAnswer = answer;
      
      if (isCorrect) correctAnswers++;
      totalTimeSpent += _timeSpentPerQuestion[i] ?? 0;
    }
    
    final percentage = (correctAnswers / widget.quiz.questions.length) * 100;
    final passed = percentage >= widget.quiz.passingScore;
    
    _quizResult = QuizResult(
      quizId: widget.quiz.id,
      correctAnswers: correctAnswers,
      totalQuestions: widget.quiz.questions.length,
      percentage: percentage,
      timeSpent: totalTimeSpent,
      passed: passed,
      questionResults: _questionResults,
    );
  }

  bool _checkAnswer(QuestionModel question, dynamic answer) {
    if (answer == null) return false;
    
    switch (question.type) {
      case QuestionType.multipleChoice:
      case QuestionType.trueFalse:
        return answer == question.correctAnswer;
      case QuestionType.multipleSelect:
        final correctAnswers = question.correctAnswers as List<int>;
        final selectedAnswers = answer as List<int>;
        return _listsEqual(correctAnswers, selectedAnswers);
      case QuestionType.shortAnswer:
      case QuestionType.essay:
        // For text answers, implement fuzzy matching or manual grading
        return answer.toString().toLowerCase().trim() == 
               question.correctAnswer.toString().toLowerCase().trim();
      default:
        return false;
    }
  }

  bool _listsEqual(List<int> list1, List<int> list2) {
    if (list1.length != list2.length) return false;
    final sorted1 = List<int>.from(list1)..sort();
    final sorted2 = List<int>.from(list2)..sort();
    for (int i = 0; i < sorted1.length; i++) {
      if (sorted1[i] != sorted2[i]) return false;
    }
    return true;
  }

  void _retakeQuiz() {
    setState(() {
      _currentQuestionIndex = 0;
      _answers.clear();
      _questionFlags.clear();
      _timeSpentPerQuestion.clear();
      _totalTimeRemaining = widget.quiz.timeLimit * 60;
      _questionTimeSpent = 0;
      _isQuizCompleted = false;
      _showResults = false;
      _showHint = false;
      _showExplanation = false;
      _selectedHint = null;
      _quizResult = null;
      
      // Reset question results
      _questionResults = List.generate(
        widget.quiz.questions.length,
        (index) => QuestionResult(
          questionId: widget.quiz.questions[index].id,
          isCorrect: false,
          selectedAnswer: null,
          timeSpent: 0,
          hintsUsed: 0,
        ),
      );
    });
    
    _pageController.animateToPage(
      0,
      duration: const Duration(milliseconds: 300),
      curve: Curves.easeInOut,
    );
    
    _startTimer();
    _startQuestionTimer();
  }

  void _reviewAnswers() {
    setState(() {
      _isReviewMode = true;
      _showExplanation = widget.showExplanations;
      _currentQuestionIndex = 0;
    });
    
    _pageController.animateToPage(
      0,
      duration: const Duration(milliseconds: 300),
      curve: Curves.easeInOut,
    );
  }

  // Helper methods
  bool _isLastQuestion() {
    return _currentQuestionIndex == widget.quiz.questions.length - 1;
  }

  Color _getTimerColor() {
    final percentage = _totalTimeRemaining / (widget.quiz.timeLimit * 60);
    if (percentage > 0.5) return Colors.green;
    if (percentage > 0.25) return Colors.orange;
    return Colors.red;
  }

  Color _getProgressColor(double progress) {
    if (progress < 0.3) return Colors.red;
    if (progress < 0.7) return Colors.orange;
    return Colors.green;
  }

  Color _getQuestionTypeColor(QuestionType type) {
    switch (type) {
      case QuestionType.multipleChoice:
        return Colors.blue;
      case QuestionType.trueFalse:
        return Colors.green;
      case QuestionType.multipleSelect:
        return Colors.purple;
      case QuestionType.shortAnswer:
        return Colors.orange;
      case QuestionType.essay:
        return Colors.red;
      default:
        return Colors.grey;
    }
  }

  String _getQuestionTypeLabel(QuestionType type) {
    switch (type) {
      case QuestionType.multipleChoice:
        return 'Multiple Choice';
      case QuestionType.trueFalse:
        return 'True/False';
      case QuestionType.multipleSelect:
        return 'Multiple Select';
      case QuestionType.shortAnswer:
        return 'Short Answer';
      case QuestionType.essay:
        return 'Essay';
      default:
        return 'Unknown';
    }
  }

  String _formatTime(int seconds) {
    final minutes = seconds ~/ 60;
    final remainingSeconds = seconds % 60;
    return '${minutes.toString().padLeft(2, '0')}:${remainingSeconds.toString().padLeft(2, '0')}';
  }
}

// Data models for quiz results
class QuizResult {
  final String quizId;
  final int correctAnswers;
  final int totalQuestions;
  final double percentage;
  final int timeSpent;
  final bool passed;
  final List<QuestionResult> questionResults;

  QuizResult({
    required this.quizId,
    required this.correctAnswers,
    required this.totalQuestions,
    required this.percentage,
    required this.timeSpent,
    required this.passed,
    required this.questionResults,
  });
}

class QuestionResult {
  final String questionId;
  bool isCorrect;
  dynamic selectedAnswer;
  int timeSpent;
  int hintsUsed;

  QuestionResult({
    required this.questionId,
    required this.isCorrect,
    this.selectedAnswer,
    required this.timeSpent,
    required this.hintsUsed,
  });
}