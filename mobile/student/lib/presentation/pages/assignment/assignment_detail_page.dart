import 'dart:io';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:file_picker/file_picker.dart';

import '../../../data/models/assignment_model.dart';
import '../../../core/services/assignment_service.dart';
import '../../../core/services/analytics_service.dart';
import '../../../core/di/injection_container.dart';
import '../../widgets/common/loading_widget.dart';
import '../../themes/app_theme.dart';

/// Page for viewing assignment details and making submissions
class AssignmentDetailPage extends ConsumerStatefulWidget {
  final String assignmentId;
  final String? submissionId;

  const AssignmentDetailPage({
    super.key,
    required this.assignmentId,
    this.submissionId,
  });

  @override
  ConsumerState<AssignmentDetailPage> createState() => _AssignmentDetailPageState();
}

class _AssignmentDetailPageState extends ConsumerState<AssignmentDetailPage>
    with TickerProviderStateMixin {
  final AssignmentService _assignmentService = getIt<AssignmentService>();
  final AnalyticsService _analyticsService = getIt<AnalyticsService>();
  
  late TabController _tabController;
  
  AssignmentModel? _assignment;
  AssignmentSubmissionModel? _submission;
  Map<String, dynamic> _answers = {};
  String _textSubmission = '';
  List<File> _selectedFiles = [];
  List<String> _uploadedFileUrls = [];
  
  bool _isLoading = true;
  bool _isSubmitting = false;
  bool _isUploading = false;
  double _uploadProgress = 0.0;
  
  final TextEditingController _textController = TextEditingController();
  final GlobalKey<FormState> _formKey = GlobalKey<FormState>();

  @override
  void initState() {
    super.initState();
    _tabController = TabController(length: 3, vsync: this);
    _loadAssignmentData();
  }

  @override
  void dispose() {
    _tabController.dispose();
    _textController.dispose();
    super.dispose();
  }

  Future<void> _loadAssignmentData() async {
    try {
      setState(() => _isLoading = true);
      
      // Load assignment details
      _assignment = await _assignmentService.getAssignment(widget.assignmentId);
      
      // Load or create submission
      if (widget.submissionId != null) {
        _submission = await _assignmentService.getAssignmentSubmission(widget.submissionId!);
        _loadSubmissionData();
      } else {
        // Check if there's a draft
        final draft = await _assignmentService.getAssignmentDraft(widget.assignmentId);
        if (draft != null) {
          _loadDraftData(draft);
        }
      }
      
      // Log analytics
      await _analyticsService.logEvent(
        AnalyticsEvents.assignmentViewed,
        parameters: {
          AnalyticsParameters.assignmentId: widget.assignmentId,
          AnalyticsParameters.courseId: _assignment!.courseId,
        },
      );
      
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('Failed to load assignment: $e')),
        );
        context.pop();
      }
    } finally {
      if (mounted) {
        setState(() => _isLoading = false);
      }
    }
  }

  void _loadSubmissionData() {
    if (_submission != null) {
      _answers = Map<String, dynamic>.from(_submission!.answers ?? {});
      _textSubmission = _submission!.textSubmission ?? '';
      _textController.text = _textSubmission;
      _uploadedFileUrls = List<String>.from(_submission!.fileUrls ?? []);
    }
  }

  void _loadDraftData(Map<String, dynamic> draft) {
    _answers = Map<String, dynamic>.from(draft['answers'] ?? {});
    _textSubmission = draft['text_submission'] ?? '';
    _textController.text = _textSubmission;
  }

  Future<void> _startSubmission() async {
    try {
      setState(() => _isSubmitting = true);
      
      _submission = await _assignmentService.startAssignmentSubmission(widget.assignmentId);
      
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Assignment submission started')),
      );
      
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('Failed to start submission: $e')),
        );
      }
    } finally {
      if (mounted) {
        setState(() => _isSubmitting = false);
      }
    }
  }

  Future<void> _saveDraft() async {
    final draftData = {
      'answers': _answers,
      'text_submission': _textSubmission,
      'last_saved': DateTime.now().toIso8601String(),
    };
    
    await _assignmentService.saveAssignmentDraft(widget.assignmentId, draftData);
    
    if (mounted) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Draft saved')),
      );
    }
  }

  Future<void> _submitAssignment() async {
    if (_submission == null) {
      await _startSubmission();
      if (_submission == null) return;
    }
    
    try {
      setState(() => _isSubmitting = true);
      
      // Submit answers if any
      if (_answers.isNotEmpty) {
        await _assignmentService.submitAssignmentAnswers(_submission!.id, _answers);
      }
      
      // Submit text content if any
      if (_textSubmission.isNotEmpty) {
        await _assignmentService.submitTextContent(_submission!.id, _textSubmission);
      }
      
      // Complete submission
      _submission = await _assignmentService.completeAssignmentSubmission(_submission!.id);
      
      // Clear draft
      await _assignmentService.clearAssignmentDraft(widget.assignmentId);
      
      // Log analytics
      await _analyticsService.logEvent(
        AnalyticsEvents.assignmentSubmitted,
        parameters: {
          AnalyticsParameters.assignmentId: widget.assignmentId,
          AnalyticsParameters.courseId: _assignment!.courseId,
        },
      );
      
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text('Assignment submitted successfully!')),
        );
        context.pop();
      }
      
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('Failed to submit assignment: $e')),
        );
      }
    } finally {
      if (mounted) {
        setState(() => _isSubmitting = false);
      }
    }
  }

  Future<void> _pickFiles() async {
    try {
      final result = await FilePicker.platform.pickFiles(
        allowMultiple: true,
        type: FileType.custom,
        allowedExtensions: ['pdf', 'doc', 'docx', 'txt', 'jpg', 'jpeg', 'png'],
      );
      
      if (result != null) {
        setState(() {
          _selectedFiles = result.paths
              .where((path) => path != null)
              .map((path) => File(path!))
              .toList();
        });
      }
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('Failed to pick files: $e')),
        );
      }
    }
  }

  Future<void> _uploadFiles() async {
    if (_selectedFiles.isEmpty || _submission == null) return;
    
    try {
      setState(() => _isUploading = true);
      
      for (final file in _selectedFiles) {
        final fileUrl = await _assignmentService.uploadAssignmentFile(
          _submission!.id,
          file,
          onProgress: (progress) {
            setState(() => _uploadProgress = progress);
          },
        );
        _uploadedFileUrls.add(fileUrl);
      }
      
      setState(() {
        _selectedFiles.clear();
        _uploadProgress = 0.0;
      });
      
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text('Files uploaded successfully')),
        );
      }
      
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('Failed to upload files: $e')),
        );
      }
    } finally {
      if (mounted) {
        setState(() => _isUploading = false);
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    if (_isLoading) {
      return const Scaffold(
        body: Center(child: CircularProgressIndicator()),
      );
    }

    return Scaffold(
      appBar: AppBar(
        title: Text(_assignment!.title),
        backgroundColor: AppTheme.primaryColor,
        foregroundColor: Colors.white,
        bottom: TabBar(
          controller: _tabController,
          labelColor: Colors.white,
          unselectedLabelColor: Colors.white70,
          indicatorColor: Colors.white,
          tabs: const [
            Tab(text: 'Details'),
            Tab(text: 'Questions'),
            Tab(text: 'Submission'),
          ],
        ),
        actions: [
          if (_submission?.status == SubmissionStatus.inProgress)
            IconButton(
              onPressed: _saveDraft,
              icon: const Icon(Icons.save),
              tooltip: 'Save Draft',
            ),
        ],
      ),
      body: TabBarView(
        controller: _tabController,
        children: [
          _buildDetailsTab(),
          _buildQuestionsTab(),
          _buildSubmissionTab(),
        ],
      ),
      bottomNavigationBar: _buildBottomBar(),
    );
  }

  Widget _buildDetailsTab() {
    return SingleChildScrollView(
      padding: const EdgeInsets.all(16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          // Assignment info card
          Card(
            child: Padding(
              padding: const EdgeInsets.all(16),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    _assignment!.title,
                    style: Theme.of(context).textTheme.headlineSmall?.copyWith(
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                  const SizedBox(height: 8),
                  Text(
                    _assignment!.description,
                    style: Theme.of(context).textTheme.bodyLarge,
                  ),
                  const SizedBox(height: 16),
                  
                  // Assignment metadata
                  _buildInfoRow('Type', _assignment!.type.value.toUpperCase()),
                  _buildInfoRow('Points', '${_assignment!.maxPoints}'),
                  _buildInfoRow('Passing Points', '${_assignment!.passingPoints}'),
                  if (_assignment!.dueDate != null)
                    _buildInfoRow('Due Date', _formatDate(_assignment!.dueDate!)),
                  if (_assignment!.maxAttempts > 0)
                    _buildInfoRow('Max Attempts', '${_assignment!.maxAttempts}'),
                  if (_assignment!.allowLateSubmission)
                    _buildInfoRow('Late Penalty', '${_assignment!.latePenaltyPercent}%'),
                ],
              ),
            ),
          ),
          
          const SizedBox(height: 16),
          
          // Instructions
          if (_assignment!.instructions?.isNotEmpty == true) ..[
            Card(
              child: Padding(
                padding: const EdgeInsets.all(16),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      'Instructions',
                      style: Theme.of(context).textTheme.titleLarge?.copyWith(
                        fontWeight: FontWeight.bold,
                      ),
                    ),
                    const SizedBox(height: 8),
                    Text(
                      _assignment!.instructions!,
                      style: Theme.of(context).textTheme.bodyMedium,
                    ),
                  ],
                ),
              ),
            ),
            const SizedBox(height: 16),
          ],
          
          // Rubric
          if (_assignment!.rubric != null) ..[
            Card(
              child: Padding(
                padding: const EdgeInsets.all(16),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      'Grading Rubric',
                      style: Theme.of(context).textTheme.titleLarge?.copyWith(
                        fontWeight: FontWeight.bold,
                      ),
                    ),
                    const SizedBox(height: 8),
                    Text(
                      _assignment!.rubric!.description,
                      style: Theme.of(context).textTheme.bodyMedium,
                    ),
                    const SizedBox(height: 12),
                    
                    // Rubric criteria
                    ...(_assignment!.rubric!.criteria ?? []).map((criterion) {
                      return Padding(
                        padding: const EdgeInsets.only(bottom: 8),
                        child: Row(
                          children: [
                            Expanded(
                              child: Text(
                                criterion.name,
                                style: const TextStyle(fontWeight: FontWeight.w600),
                              ),
                            ),
                            Text(
                              '${criterion.maxPoints} pts',
                              style: TextStyle(color: AppTheme.primaryColor),
                            ),
                          ],
                        ),
                      );
                    }).toList(),
                  ],
                ),
              ),
            ),
          ],
        ],
      ),
    );
  }

  Widget _buildQuestionsTab() {
    if (_assignment!.questions.isEmpty) {
      return const Center(
        child: Text('No questions for this assignment'),
      );
    }
    
    return Form(
      key: _formKey,
      child: ListView.builder(
        padding: const EdgeInsets.all(16),
        itemCount: _assignment!.questions.length,
        itemBuilder: (context, index) {
          final question = _assignment!.questions[index];
          return _buildQuestionCard(question, index);
        },
      ),
    );
  }

  Widget _buildQuestionCard(AssignmentQuestionModel question, int index) {
    return Card(
      margin: const EdgeInsets.only(bottom: 16),
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // Question header
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Text(
                  'Question ${index + 1}',
                  style: Theme.of(context).textTheme.titleMedium?.copyWith(
                    color: AppTheme.primaryColor,
                    fontWeight: FontWeight.bold,
                  ),
                ),
                Container(
                  padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                  decoration: BoxDecoration(
                    color: AppTheme.primaryColor.withOpacity(0.1),
                    borderRadius: BorderRadius.circular(8),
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
            
            const SizedBox(height: 12),
            
            // Question text
            Text(
              question.question,
              style: Theme.of(context).textTheme.bodyLarge?.copyWith(
                fontWeight: FontWeight.w600,
              ),
            ),
            
            const SizedBox(height: 16),
            
            // Answer input based on question type
            _buildAnswerInput(question),
          ],
        ),
      ),
    );
  }

  Widget _buildAnswerInput(AssignmentQuestionModel question) {
    switch (question.type) {
      case AssignmentQuestionType.multipleChoice:
      case AssignmentQuestionType.singleChoice:
        return _buildChoiceInput(question);
      case AssignmentQuestionType.shortAnswer:
        return _buildShortAnswerInput(question);
      case AssignmentQuestionType.essay:
        return _buildEssayInput(question);
      case AssignmentQuestionType.fileUpload:
        return _buildFileUploadInput(question);
      default:
        return const Text('Unsupported question type');
    }
  }

  Widget _buildChoiceInput(AssignmentQuestionModel question) {
    final selectedAnswers = _answers[question.id] as List<String>? ?? [];
    final isMultiple = question.type == AssignmentQuestionType.multipleChoice;
    
    return Column(
      children: question.options.map((option) {
        final isSelected = selectedAnswers.contains(option);
        
        return GestureDetector(
          onTap: () {
            setState(() {
              if (isMultiple) {
                if (isSelected) {
                  selectedAnswers.remove(option);
                } else {
                  selectedAnswers.add(option);
                }
                _answers[question.id] = selectedAnswers;
              } else {
                _answers[question.id] = [option];
              }
            });
          },
          child: Container(
            margin: const EdgeInsets.only(bottom: 8),
            padding: const EdgeInsets.all(12),
            decoration: BoxDecoration(
              border: Border.all(
                color: isSelected ? AppTheme.primaryColor : Colors.grey[300]!,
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
                Expanded(child: Text(option)),
              ],
            ),
          ),
        );
      }).toList(),
    );
  }

  Widget _buildShortAnswerInput(AssignmentQuestionModel question) {
    return TextFormField(
      initialValue: _answers[question.id] as String? ?? '',
      decoration: const InputDecoration(
        hintText: 'Enter your answer...',
        border: OutlineInputBorder(),
      ),
      onChanged: (value) {
        _answers[question.id] = value;
      },
      validator: question.isRequired
          ? (value) => value?.isEmpty == true ? 'This field is required' : null
          : null,
    );
  }

  Widget _buildEssayInput(AssignmentQuestionModel question) {
    return TextFormField(
      initialValue: _answers[question.id] as String? ?? '',
      decoration: const InputDecoration(
        hintText: 'Write your essay here...',
        border: OutlineInputBorder(),
      ),
      maxLines: 8,
      onChanged: (value) {
        _answers[question.id] = value;
      },
      validator: question.isRequired
          ? (value) => value?.isEmpty == true ? 'This field is required' : null
          : null,
    );
  }

  Widget _buildFileUploadInput(AssignmentQuestionModel question) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        ElevatedButton.icon(
          onPressed: _pickFiles,
          icon: const Icon(Icons.attach_file),
          label: const Text('Select Files'),
        ),
        if (_selectedFiles.isNotEmpty) ..[
          const SizedBox(height: 8),
          ...(_selectedFiles.map((file) {
            return Padding(
              padding: const EdgeInsets.only(bottom: 4),
              child: Row(
                children: [
                  const Icon(Icons.insert_drive_file, size: 16),
                  const SizedBox(width: 8),
                  Expanded(child: Text(file.path.split('/').last)),
                  IconButton(
                    onPressed: () {
                      setState(() {
                        _selectedFiles.remove(file);
                      });
                    },
                    icon: const Icon(Icons.close, size: 16),
                  ),
                ],
              ),
            );
          }).toList()),
        ],
      ],
    );
  }

  Widget _buildSubmissionTab() {
    return SingleChildScrollView(
      padding: const EdgeInsets.all(16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          // Text submission
          if (_assignment!.type == AssignmentType.essay || _assignment!.type == AssignmentType.mixed) ..[
            Text(
              'Text Submission',
              style: Theme.of(context).textTheme.titleLarge?.copyWith(
                fontWeight: FontWeight.bold,
              ),
            ),
            const SizedBox(height: 8),
            TextFormField(
              controller: _textController,
              decoration: const InputDecoration(
                hintText: 'Enter your submission text here...',
                border: OutlineInputBorder(),
              ),
              maxLines: 10,
              onChanged: (value) {
                _textSubmission = value;
              },
            ),
            const SizedBox(height: 24),
          ],
          
          // File uploads
          if (_assignment!.allowsFileUploads) ..[
            Text(
              'File Uploads',
              style: Theme.of(context).textTheme.titleLarge?.copyWith(
                fontWeight: FontWeight.bold,
              ),
            ),
            const SizedBox(height: 8),
            
            // File picker
            Row(
              children: [
                ElevatedButton.icon(
                  onPressed: _pickFiles,
                  icon: const Icon(Icons.attach_file),
                  label: const Text('Select Files'),
                ),
                const SizedBox(width: 12),
                if (_selectedFiles.isNotEmpty)
                  ElevatedButton.icon(
                    onPressed: _isUploading ? null : _uploadFiles,
                    icon: _isUploading
                        ? const SizedBox(
                            width: 16,
                            height: 16,
                            child: CircularProgressIndicator(strokeWidth: 2),
                          )
                        : const Icon(Icons.cloud_upload),
                    label: const Text('Upload'),
                  ),
              ],
            ),
            
            // Upload progress
            if (_isUploading) ..[
              const SizedBox(height: 8),
              LinearProgressIndicator(value: _uploadProgress),
              const SizedBox(height: 4),
              Text('${(_uploadProgress * 100).toInt()}%'),
            ],
            
            const SizedBox(height: 16),
            
            // Selected files
            if (_selectedFiles.isNotEmpty) ..[
              Text(
                'Selected Files:',
                style: Theme.of(context).textTheme.titleMedium,
              ),
              const SizedBox(height: 8),
              ...(_selectedFiles.map((file) {
                return Card(
                  child: ListTile(
                    leading: const Icon(Icons.insert_drive_file),
                    title: Text(file.path.split('/').last),
                    subtitle: Text('${(file.lengthSync() / 1024).toStringAsFixed(1)} KB'),
                    trailing: IconButton(
                      onPressed: () {
                        setState(() {
                          _selectedFiles.remove(file);
                        });
                      },
                      icon: const Icon(Icons.delete),
                    ),
                  ),
                );
              }).toList()),
              const SizedBox(height: 16),
            ],
            
            // Uploaded files
            if (_uploadedFileUrls.isNotEmpty) ..[
              Text(
                'Uploaded Files:',
                style: Theme.of(context).textTheme.titleMedium,
              ),
              const SizedBox(height: 8),
              ...(_uploadedFileUrls.map((url) {
                final fileName = url.split('/').last;
                return Card(
                  child: ListTile(
                    leading: const Icon(Icons.check_circle, color: Colors.green),
                    title: Text(fileName),
                    subtitle: const Text('Uploaded successfully'),
                    trailing: IconButton(
                      onPressed: () {
                        // TODO: Open file
                      },
                      icon: const Icon(Icons.open_in_new),
                    ),
                  ),
                );
              }).toList()),
            ],
          ],
        ],
      ),
    );
  }

  Widget _buildBottomBar() {
    if (_submission?.status == SubmissionStatus.submitted) {
      return Container(
        padding: const EdgeInsets.all(16),
        child: const Text(
          'Assignment submitted successfully!',
          textAlign: TextAlign.center,
          style: TextStyle(
            color: Colors.green,
            fontWeight: FontWeight.bold,
          ),
        ),
      );
    }
    
    return Container(
      padding: const EdgeInsets.all(16),
      child: Row(
        children: [
          Expanded(
            child: OutlinedButton(
              onPressed: _saveDraft,
              child: const Text('Save Draft'),
            ),
          ),
          const SizedBox(width: 12),
          Expanded(
            child: ElevatedButton(
              onPressed: _isSubmitting ? null : _submitAssignment,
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
                  : const Text('Submit Assignment'),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildInfoRow(String label, String value) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 8),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Text(
            label,
            style: const TextStyle(fontWeight: FontWeight.w600),
          ),
          Text(value),
        ],
      ),
    );
  }

  String _formatDate(DateTime date) {
    return '${date.day}/${date.month}/${date.year} ${date.hour}:${date.minute.toString().padLeft(2, '0')}';
  }
}