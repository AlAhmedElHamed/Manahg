import 'dart:io';
import 'package:flutter/material.dart';
import 'package:file_picker/file_picker.dart';
import 'package:image_picker/image_picker.dart';
import '../../../data/models/assignment_model.dart';

class AssignmentSubmissionWidget extends StatefulWidget {
  final AssignmentModel assignment;
  final Function(AssignmentSubmission)? onSubmissionCompleted;
  final bool isReadOnly;
  final AssignmentSubmission? existingSubmission;

  const AssignmentSubmissionWidget({
    Key? key,
    required this.assignment,
    this.onSubmissionCompleted,
    this.isReadOnly = false,
    this.existingSubmission,
  }) : super(key: key);

  @override
  State<AssignmentSubmissionWidget> createState() => _AssignmentSubmissionWidgetState();
}

class _AssignmentSubmissionWidgetState extends State<AssignmentSubmissionWidget>
    with TickerProviderStateMixin {
  late TabController _tabController;
  final TextEditingController _textController = TextEditingController();
  final List<File> _attachedFiles = [];
  final List<String> _attachedUrls = [];
  bool _isSubmitting = false;
  bool _isDraft = false;
  DateTime? _lastSaved;
  
  // Auto-save functionality
  Timer? _autoSaveTimer;
  bool _hasUnsavedChanges = false;

  @override
  void initState() {
    super.initState();
    _tabController = TabController(length: 3, vsync: this);
    
    // Load existing submission if available
    if (widget.existingSubmission != null) {
      _loadExistingSubmission();
    }
    
    // Setup auto-save
    _setupAutoSave();
  }

  @override
  void dispose() {
    _tabController.dispose();
    _textController.dispose();
    _autoSaveTimer?.cancel();
    super.dispose();
  }

  void _loadExistingSubmission() {
    final submission = widget.existingSubmission!;
    _textController.text = submission.textContent ?? '';
    _isDraft = submission.status == SubmissionStatus.draft;
    _lastSaved = submission.submittedAt;
  }

  void _setupAutoSave() {
    _textController.addListener(() {
      setState(() {
        _hasUnsavedChanges = true;
      });
      
      _autoSaveTimer?.cancel();
      _autoSaveTimer = Timer(const Duration(seconds: 30), () {
        if (_hasUnsavedChanges && !widget.isReadOnly) {
          _saveDraft();
        }
      });
    });
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: Text(widget.assignment.title),
        backgroundColor: Colors.blue.shade600,
        foregroundColor: Colors.white,
        elevation: 0,
        actions: [
          if (!widget.isReadOnly) ..._buildAppBarActions(),
        ],
      ),
      body: Column(
        children: [
          _buildAssignmentHeader(),
          Expanded(
            child: TabBarView(
              controller: _tabController,
              children: [
                _buildInstructionsTab(),
                _buildSubmissionTab(),
                _buildResourcesTab(),
              ],
            ),
          ),
        ],
      ),
      bottomNavigationBar: _buildBottomBar(),
    );
  }

  List<Widget> _buildAppBarActions() {
    return [
      if (_hasUnsavedChanges)
        IconButton(
          onPressed: _saveDraft,
          icon: const Icon(Icons.save),
          tooltip: 'Save Draft',
        ),
      PopupMenuButton<String>(
        onSelected: (value) {
          switch (value) {
            case 'save_draft':
              _saveDraft();
              break;
            case 'preview':
              _previewSubmission();
              break;
            case 'clear':
              _clearSubmission();
              break;
          }
        },
        itemBuilder: (context) => [
          const PopupMenuItem(
            value: 'save_draft',
            child: ListTile(
              leading: Icon(Icons.save),
              title: Text('Save Draft'),
              contentPadding: EdgeInsets.zero,
            ),
          ),
          const PopupMenuItem(
            value: 'preview',
            child: ListTile(
              leading: Icon(Icons.preview),
              title: Text('Preview'),
              contentPadding: EdgeInsets.zero,
            ),
          ),
          const PopupMenuItem(
            value: 'clear',
            child: ListTile(
              leading: Icon(Icons.clear),
              title: Text('Clear All'),
              contentPadding: EdgeInsets.zero,
            ),
          ),
        ],
      ),
    ];
  }

  Widget _buildAssignmentHeader() {
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: Colors.blue.shade50,
        border: Border(
          bottom: BorderSide(color: Colors.grey.shade300),
        ),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Expanded(
                child: TabBar(
                  controller: _tabController,
                  labelColor: Colors.blue.shade700,
                  unselectedLabelColor: Colors.grey.shade600,
                  indicatorColor: Colors.blue.shade700,
                  tabs: const [
                    Tab(text: 'Instructions'),
                    Tab(text: 'Submission'),
                    Tab(text: 'Resources'),
                  ],
                ),
              ),
            ],
          ),
          const SizedBox(height: 12),
          _buildAssignmentInfo(),
        ],
      ),
    );
  }

  Widget _buildAssignmentInfo() {
    return Row(
      children: [
        Expanded(
          child: _buildInfoItem(
            icon: Icons.schedule,
            label: 'Due Date',
            value: _formatDate(widget.assignment.dueDate),
            color: _getDueDateColor(),
          ),
        ),
        Expanded(
          child: _buildInfoItem(
            icon: Icons.assignment,
            label: 'Type',
            value: _getAssignmentTypeLabel(widget.assignment.type),
            color: Colors.blue,
          ),
        ),
        Expanded(
          child: _buildInfoItem(
            icon: Icons.star,
            label: 'Points',
            value: '${widget.assignment.maxPoints} pts',
            color: Colors.orange,
          ),
        ),
      ],
    );
  }

  Widget _buildInfoItem({
    required IconData icon,
    required String label,
    required String value,
    required Color color,
  }) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Row(
          children: [
            Icon(icon, size: 16, color: color),
            const SizedBox(width: 4),
            Text(
              label,
              style: TextStyle(
                fontSize: 12,
                color: Colors.grey.shade600,
                fontWeight: FontWeight.w500,
              ),
            ),
          ],
        ),
        const SizedBox(height: 2),
        Text(
          value,
          style: TextStyle(
            fontSize: 14,
            fontWeight: FontWeight.w600,
            color: color,
          ),
        ),
      ],
    );
  }

  Widget _buildInstructionsTab() {
    return SingleChildScrollView(
      padding: const EdgeInsets.all(16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          _buildSectionCard(
            title: 'Assignment Description',
            icon: Icons.description,
            child: Text(
              widget.assignment.description,
              style: const TextStyle(fontSize: 16, height: 1.5),
            ),
          ),
          const SizedBox(height: 16),
          if (widget.assignment.requirements.isNotEmpty)
            _buildSectionCard(
              title: 'Requirements',
              icon: Icons.checklist,
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: widget.assignment.requirements
                    .map((req) => Padding(
                          padding: const EdgeInsets.only(bottom: 8),
                          child: Row(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              const Icon(
                                Icons.check_circle_outline,
                                size: 20,
                                color: Colors.green,
                              ),
                              const SizedBox(width: 8),
                              Expanded(
                                child: Text(
                                  req,
                                  style: const TextStyle(fontSize: 14),
                                ),
                              ),
                            ],
                          ),
                        ))
                    .toList(),
              ),
            ),
          const SizedBox(height: 16),
          _buildSectionCard(
            title: 'Submission Guidelines',
            icon: Icons.info_outline,
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                _buildGuidelineItem(
                  'File Types',
                  widget.assignment.allowedFileTypes.join(', '),
                ),
                _buildGuidelineItem(
                  'Max File Size',
                  '${widget.assignment.maxFileSize}MB per file',
                ),
                _buildGuidelineItem(
                  'Max Files',
                  '${widget.assignment.maxFiles} files',
                ),
                if (widget.assignment.allowLateSubmission)
                  _buildGuidelineItem(
                    'Late Submission',
                    'Allowed with penalty',
                    color: Colors.orange,
                  ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildSubmissionTab() {
    if (widget.isReadOnly && widget.existingSubmission != null) {
      return _buildReadOnlySubmission();
    }
    
    return SingleChildScrollView(
      padding: const EdgeInsets.all(16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          if (_lastSaved != null)
            Container(
              padding: const EdgeInsets.all(12),
              margin: const EdgeInsets.only(bottom: 16),
              decoration: BoxDecoration(
                color: Colors.green.shade50,
                borderRadius: BorderRadius.circular(8),
                border: Border.all(color: Colors.green.shade200),
              ),
              child: Row(
                children: [
                  Icon(Icons.check_circle, color: Colors.green.shade600),
                  const SizedBox(width: 8),
                  Text(
                    'Last saved: ${_formatDateTime(_lastSaved!)}',
                    style: TextStyle(
                      color: Colors.green.shade700,
                      fontWeight: FontWeight.w500,
                    ),
                  ),
                ],
              ),
            ),
          _buildSectionCard(
            title: 'Text Submission',
            icon: Icons.edit,
            child: TextField(
              controller: _textController,
              maxLines: 10,
              decoration: const InputDecoration(
                hintText: 'Enter your submission text here...',
                border: OutlineInputBorder(),
                contentPadding: EdgeInsets.all(12),
              ),
            ),
          ),
          const SizedBox(height: 16),
          _buildSectionCard(
            title: 'File Attachments',
            icon: Icons.attach_file,
            child: Column(
              children: [
                _buildFileUploadArea(),
                if (_attachedFiles.isNotEmpty) ..[
                  const SizedBox(height: 16),
                  _buildAttachedFilesList(),
                ],
              ],
            ),
          ),
          const SizedBox(height: 16),
          _buildSectionCard(
            title: 'URL Links',
            icon: Icons.link,
            child: Column(
              children: [
                _buildUrlInputArea(),
                if (_attachedUrls.isNotEmpty) ..[
                  const SizedBox(height: 16),
                  _buildAttachedUrlsList(),
                ],
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildResourcesTab() {
    return SingleChildScrollView(
      padding: const EdgeInsets.all(16),
      child: Column(
        children: [
          if (widget.assignment.resources.isNotEmpty)
            _buildSectionCard(
              title: 'Assignment Resources',
              icon: Icons.folder,
              child: Column(
                children: widget.assignment.resources
                    .map((resource) => _buildResourceItem(resource))
                    .toList(),
              ),
            ),
          const SizedBox(height: 16),
          _buildSectionCard(
            title: 'Helpful Links',
            icon: Icons.help_outline,
            child: Column(
              children: [
                _buildHelpItem(
                  'Writing Guidelines',
                  'Tips for academic writing',
                  Icons.edit,
                ),
                _buildHelpItem(
                  'Citation Format',
                  'How to cite sources properly',
                  Icons.format_quote,
                ),
                _buildHelpItem(
                  'Submission Help',
                  'Technical support for submissions',
                  Icons.support,
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildSectionCard({
    required String title,
    required IconData icon,
    required Widget child,
  }) {
    return Card(
      elevation: 2,
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                Icon(icon, color: Colors.blue.shade600),
                const SizedBox(width: 8),
                Text(
                  title,
                  style: TextStyle(
                    fontSize: 18,
                    fontWeight: FontWeight.bold,
                    color: Colors.blue.shade700,
                  ),
                ),
              ],
            ),
            const SizedBox(height: 12),
            child,
          ],
        ),
      ),
    );
  }

  Widget _buildGuidelineItem(String label, String value, {Color? color}) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 8),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          SizedBox(
            width: 120,
            child: Text(
              '$label:',
              style: const TextStyle(
                fontWeight: FontWeight.w500,
                fontSize: 14,
              ),
            ),
          ),
          Expanded(
            child: Text(
              value,
              style: TextStyle(
                fontSize: 14,
                color: color ?? Colors.grey.shade700,
              ),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildFileUploadArea() {
    return Container(
      width: double.infinity,
      padding: const EdgeInsets.all(24),
      decoration: BoxDecoration(
        border: Border.all(
          color: Colors.grey.shade300,
          style: BorderStyle.solid,
        ),
        borderRadius: BorderRadius.circular(8),
      ),
      child: Column(
        children: [
          Icon(
            Icons.cloud_upload,
            size: 48,
            color: Colors.grey.shade400,
          ),
          const SizedBox(height: 12),
          Text(
            'Drag and drop files here or',
            style: TextStyle(
              fontSize: 16,
              color: Colors.grey.shade600,
            ),
          ),
          const SizedBox(height: 8),
          Row(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              ElevatedButton.icon(
                onPressed: _pickFiles,
                icon: const Icon(Icons.folder),
                label: const Text('Browse Files'),
              ),
              const SizedBox(width: 12),
              ElevatedButton.icon(
                onPressed: _pickImages,
                icon: const Icon(Icons.camera_alt),
                label: const Text('Take Photo'),
              ),
            ],
          ),
          const SizedBox(height: 8),
          Text(
            'Max ${widget.assignment.maxFileSize}MB per file',
            style: TextStyle(
              fontSize: 12,
              color: Colors.grey.shade500,
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildAttachedFilesList() {
    return Column(
      children: _attachedFiles
          .asMap()
          .entries
          .map((entry) => _buildFileItem(entry.value, entry.key))
          .toList(),
    );
  }

  Widget _buildFileItem(File file, int index) {
    final fileName = file.path.split('/').last;
    final fileSize = file.lengthSync();
    
    return Container(
      margin: const EdgeInsets.only(bottom: 8),
      padding: const EdgeInsets.all(12),
      decoration: BoxDecoration(
        color: Colors.grey.shade50,
        borderRadius: BorderRadius.circular(8),
        border: Border.all(color: Colors.grey.shade200),
      ),
      child: Row(
        children: [
          Icon(
            _getFileIcon(fileName),
            color: Colors.blue.shade600,
          ),
          const SizedBox(width: 12),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  fileName,
                  style: const TextStyle(
                    fontWeight: FontWeight.w500,
                  ),
                ),
                Text(
                  _formatFileSize(fileSize),
                  style: TextStyle(
                    fontSize: 12,
                    color: Colors.grey.shade600,
                  ),
                ),
              ],
            ),
          ),
          IconButton(
            onPressed: () => _removeFile(index),
            icon: const Icon(Icons.delete, color: Colors.red),
          ),
        ],
      ),
    );
  }

  Widget _buildUrlInputArea() {
    final urlController = TextEditingController();
    
    return Row(
      children: [
        Expanded(
          child: TextField(
            controller: urlController,
            decoration: const InputDecoration(
              hintText: 'Enter URL (e.g., https://example.com)',
              border: OutlineInputBorder(),
              prefixIcon: Icon(Icons.link),
            ),
          ),
        ),
        const SizedBox(width: 8),
        ElevatedButton(
          onPressed: () => _addUrl(urlController.text),
          child: const Text('Add'),
        ),
      ],
    );
  }

  Widget _buildAttachedUrlsList() {
    return Column(
      children: _attachedUrls
          .asMap()
          .entries
          .map((entry) => _buildUrlItem(entry.value, entry.key))
          .toList(),
    );
  }

  Widget _buildUrlItem(String url, int index) {
    return Container(
      margin: const EdgeInsets.only(bottom: 8),
      padding: const EdgeInsets.all(12),
      decoration: BoxDecoration(
        color: Colors.blue.shade50,
        borderRadius: BorderRadius.circular(8),
        border: Border.all(color: Colors.blue.shade200),
      ),
      child: Row(
        children: [
          Icon(
            Icons.link,
            color: Colors.blue.shade600,
          ),
          const SizedBox(width: 12),
          Expanded(
            child: Text(
              url,
              style: TextStyle(
                color: Colors.blue.shade700,
                decoration: TextDecoration.underline,
              ),
            ),
          ),
          IconButton(
            onPressed: () => _removeUrl(index),
            icon: const Icon(Icons.delete, color: Colors.red),
          ),
        ],
      ),
    );
  }

  Widget _buildResourceItem(AssignmentResource resource) {
    return Container(
      margin: const EdgeInsets.only(bottom: 8),
      child: ListTile(
        leading: Icon(
          _getResourceIcon(resource.type),
          color: Colors.blue.shade600,
        ),
        title: Text(resource.title),
        subtitle: Text(resource.description),
        trailing: const Icon(Icons.download),
        onTap: () => _downloadResource(resource),
      ),
    );
  }

  Widget _buildHelpItem(String title, String description, IconData icon) {
    return ListTile(
      leading: Icon(icon, color: Colors.orange.shade600),
      title: Text(title),
      subtitle: Text(description),
      trailing: const Icon(Icons.arrow_forward_ios, size: 16),
      onTap: () => _showHelpDialog(title, description),
    );
  }

  Widget _buildReadOnlySubmission() {
    final submission = widget.existingSubmission!;
    
    return SingleChildScrollView(
      padding: const EdgeInsets.all(16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          _buildSubmissionStatus(submission),
          const SizedBox(height: 16),
          if (submission.textContent?.isNotEmpty == true)
            _buildSectionCard(
              title: 'Text Submission',
              icon: Icons.text_fields,
              child: Text(
                submission.textContent!,
                style: const TextStyle(fontSize: 16, height: 1.5),
              ),
            ),
          if (submission.attachments.isNotEmpty) ..[
            const SizedBox(height: 16),
            _buildSectionCard(
              title: 'Attachments',
              icon: Icons.attach_file,
              child: Column(
                children: submission.attachments
                    .map((attachment) => _buildAttachmentItem(attachment))
                    .toList(),
              ),
            ),
          ],
          if (submission.feedback != null) ..[
            const SizedBox(height: 16),
            _buildFeedbackSection(submission.feedback!),
          ],
        ],
      ),
    );
  }

  Widget _buildSubmissionStatus(AssignmentSubmission submission) {
    Color statusColor;
    IconData statusIcon;
    String statusText;
    
    switch (submission.status) {
      case SubmissionStatus.draft:
        statusColor = Colors.orange;
        statusIcon = Icons.edit;
        statusText = 'Draft';
        break;
      case SubmissionStatus.submitted:
        statusColor = Colors.blue;
        statusIcon = Icons.check_circle;
        statusText = 'Submitted';
        break;
      case SubmissionStatus.graded:
        statusColor = Colors.green;
        statusIcon = Icons.grade;
        statusText = 'Graded';
        break;
      case SubmissionStatus.returned:
        statusColor = Colors.red;
        statusIcon = Icons.assignment_return;
        statusText = 'Returned';
        break;
    }
    
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: statusColor.withOpacity(0.1),
        borderRadius: BorderRadius.circular(8),
        border: Border.all(color: statusColor.withOpacity(0.3)),
      ),
      child: Row(
        children: [
          Icon(statusIcon, color: statusColor, size: 24),
          const SizedBox(width: 12),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  statusText,
                  style: TextStyle(
                    fontSize: 18,
                    fontWeight: FontWeight.bold,
                    color: statusColor,
                  ),
                ),
                if (submission.submittedAt != null)
                  Text(
                    'Submitted: ${_formatDateTime(submission.submittedAt!)}',
                    style: TextStyle(
                      fontSize: 14,
                      color: Colors.grey.shade600,
                    ),
                  ),
                if (submission.grade != null)
                  Text(
                    'Grade: ${submission.grade}/${widget.assignment.maxPoints}',
                    style: TextStyle(
                      fontSize: 16,
                      fontWeight: FontWeight.w600,
                      color: statusColor,
                    ),
                  ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildAttachmentItem(SubmissionAttachment attachment) {
    return ListTile(
      leading: Icon(
        _getFileIcon(attachment.fileName),
        color: Colors.blue.shade600,
      ),
      title: Text(attachment.fileName),
      subtitle: Text(_formatFileSize(attachment.fileSize)),
      trailing: const Icon(Icons.download),
      onTap: () => _downloadAttachment(attachment),
    );
  }

  Widget _buildFeedbackSection(AssignmentFeedback feedback) {
    return _buildSectionCard(
      title: 'Instructor Feedback',
      icon: Icons.feedback,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          if (feedback.overallComment.isNotEmpty)
            Container(
              padding: const EdgeInsets.all(12),
              decoration: BoxDecoration(
                color: Colors.blue.shade50,
                borderRadius: BorderRadius.circular(8),
              ),
              child: Text(
                feedback.overallComment,
                style: const TextStyle(fontSize: 16, height: 1.5),
              ),
            ),
          if (feedback.rubricScores.isNotEmpty) ..[
            const SizedBox(height: 16),
            Text(
              'Rubric Scores',
              style: TextStyle(
                fontSize: 16,
                fontWeight: FontWeight.bold,
                color: Colors.blue.shade700,
              ),
            ),
            const SizedBox(height: 8),
            ...feedback.rubricScores.entries.map(
              (entry) => _buildRubricScore(entry.key, entry.value),
            ),
          ],
        ],
      ),
    );
  }

  Widget _buildRubricScore(String criterion, double score) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 8),
      child: Row(
        children: [
          Expanded(
            child: Text(
              criterion,
              style: const TextStyle(fontWeight: FontWeight.w500),
            ),
          ),
          Container(
            padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
            decoration: BoxDecoration(
              color: _getScoreColor(score).withOpacity(0.2),
              borderRadius: BorderRadius.circular(4),
            ),
            child: Text(
              score.toStringAsFixed(1),
              style: TextStyle(
                fontWeight: FontWeight.bold,
                color: _getScoreColor(score),
              ),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildBottomBar() {
    if (widget.isReadOnly) {
      return Container(
        padding: const EdgeInsets.all(16),
        decoration: BoxDecoration(
          color: Colors.white,
          boxShadow: [
            BoxShadow(
              color: Colors.grey.withOpacity(0.2),
              spreadRadius: 1,
              blurRadius: 4,
              offset: const Offset(0, -2),
            ),
          ],
        ),
        child: Row(
          children: [
            Expanded(
              child: ElevatedButton.icon(
                onPressed: () => Navigator.pop(context),
                icon: const Icon(Icons.arrow_back),
                label: const Text('Back to Assignment'),
                style: ElevatedButton.styleFrom(
                  backgroundColor: Colors.grey.shade600,
                  foregroundColor: Colors.white,
                  padding: const EdgeInsets.symmetric(vertical: 12),
                ),
              ),
            ),
          ],
        ),
      );
    }
    
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: Colors.white,
        boxShadow: [
          BoxShadow(
            color: Colors.grey.withOpacity(0.2),
            spreadRadius: 1,
            blurRadius: 4,
            offset: const Offset(0, -2),
          ),
        ],
      ),
      child: Row(
        children: [
          Expanded(
            child: ElevatedButton.icon(
              onPressed: _isSubmitting ? null : _saveDraft,
              icon: const Icon(Icons.save),
              label: const Text('Save Draft'),
              style: ElevatedButton.styleFrom(
                backgroundColor: Colors.grey.shade600,
                foregroundColor: Colors.white,
                padding: const EdgeInsets.symmetric(vertical: 12),
              ),
            ),
          ),
          const SizedBox(width: 12),
          Expanded(
            flex: 2,
            child: ElevatedButton.icon(
              onPressed: _isSubmitting ? null : _submitAssignment,
              icon: _isSubmitting
                  ? const SizedBox(
                      width: 16,
                      height: 16,
                      child: CircularProgressIndicator(
                        strokeWidth: 2,
                        valueColor: AlwaysStoppedAnimation<Color>(Colors.white),
                      ),
                    )
                  : const Icon(Icons.send),
              label: Text(_isSubmitting ? 'Submitting...' : 'Submit Assignment'),
              style: ElevatedButton.styleFrom(
                backgroundColor: Colors.blue.shade600,
                foregroundColor: Colors.white,
                padding: const EdgeInsets.symmetric(vertical: 12),
              ),
            ),
          ),
        ],
      ),
    );
  }

  // Action methods
  Future<void> _pickFiles() async {
    try {
      final result = await FilePicker.platform.pickFiles(
        allowMultiple: true,
        type: FileType.custom,
        allowedExtensions: widget.assignment.allowedFileTypes,
      );
      
      if (result != null) {
        for (final file in result.files) {
          if (file.path != null) {
            final fileObj = File(file.path!);
            final fileSize = await fileObj.length();
            
            if (fileSize <= widget.assignment.maxFileSize * 1024 * 1024) {
              if (_attachedFiles.length < widget.assignment.maxFiles) {
                setState(() {
                  _attachedFiles.add(fileObj);
                  _hasUnsavedChanges = true;
                });
              } else {
                _showError('Maximum ${widget.assignment.maxFiles} files allowed');
                break;
              }
            } else {
              _showError('File ${file.name} exceeds maximum size limit');
            }
          }
        }
      }
    } catch (e) {
      _showError('Error picking files: $e');
    }
  }

  Future<void> _pickImages() async {
    try {
      final picker = ImagePicker();
      final image = await picker.pickImage(source: ImageSource.camera);
      
      if (image != null) {
        final file = File(image.path);
        final fileSize = await file.length();
        
        if (fileSize <= widget.assignment.maxFileSize * 1024 * 1024) {
          if (_attachedFiles.length < widget.assignment.maxFiles) {
            setState(() {
              _attachedFiles.add(file);
              _hasUnsavedChanges = true;
            });
          } else {
            _showError('Maximum ${widget.assignment.maxFiles} files allowed');
          }
        } else {
          _showError('Image exceeds maximum size limit');
        }
      }
    } catch (e) {
      _showError('Error taking photo: $e');
    }
  }

  void _addUrl(String url) {
    if (url.isNotEmpty && Uri.tryParse(url) != null) {
      setState(() {
        _attachedUrls.add(url);
        _hasUnsavedChanges = true;
      });
    } else {
      _showError('Please enter a valid URL');
    }
  }

  void _removeFile(int index) {
    setState(() {
      _attachedFiles.removeAt(index);
      _hasUnsavedChanges = true;
    });
  }

  void _removeUrl(int index) {
    setState(() {
      _attachedUrls.removeAt(index);
      _hasUnsavedChanges = true;
    });
  }

  Future<void> _saveDraft() async {
    try {
      final submission = AssignmentSubmission(
        id: widget.existingSubmission?.id ?? DateTime.now().millisecondsSinceEpoch.toString(),
        assignmentId: widget.assignment.id,
        studentId: 'current_student_id', // Get from auth
        textContent: _textController.text,
        attachments: [], // Convert files to attachments
        urls: _attachedUrls,
        status: SubmissionStatus.draft,
        submittedAt: DateTime.now(),
      );
      
      // Save to local storage or send to server
      await Future.delayed(const Duration(seconds: 1)); // Simulate API call
      
      setState(() {
        _lastSaved = DateTime.now();
        _hasUnsavedChanges = false;
        _isDraft = true;
      });
      
      _showSuccess('Draft saved successfully');
    } catch (e) {
      _showError('Error saving draft: $e');
    }
  }

  Future<void> _submitAssignment() async {
    if (_textController.text.trim().isEmpty && _attachedFiles.isEmpty && _attachedUrls.isEmpty) {
      _showError('Please add some content before submitting');
      return;
    }
    
    final confirmed = await _showSubmitConfirmation();
    if (!confirmed) return;
    
    setState(() {
      _isSubmitting = true;
    });
    
    try {
      final submission = AssignmentSubmission(
        id: widget.existingSubmission?.id ?? DateTime.now().millisecondsSinceEpoch.toString(),
        assignmentId: widget.assignment.id,
        studentId: 'current_student_id', // Get from auth
        textContent: _textController.text,
        attachments: [], // Convert files to attachments
        urls: _attachedUrls,
        status: SubmissionStatus.submitted,
        submittedAt: DateTime.now(),
      );
      
      // Submit to server
      await Future.delayed(const Duration(seconds: 2)); // Simulate API call
      
      widget.onSubmissionCompleted?.call(submission);
      
      _showSuccess('Assignment submitted successfully!');
      
      // Navigate back after a delay
      Future.delayed(const Duration(seconds: 1), () {
        if (mounted) {
          Navigator.pop(context);
        }
      });
    } catch (e) {
      _showError('Error submitting assignment: $e');
    } finally {
      setState(() {
        _isSubmitting = false;
      });
    }
  }

  Future<bool> _showSubmitConfirmation() async {
    return await showDialog<bool>(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('Submit Assignment'),
        content: const Text(
          'Are you sure you want to submit this assignment? You won\'t be able to make changes after submission.',
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context, false),
            child: const Text('Cancel'),
          ),
          ElevatedButton(
            onPressed: () => Navigator.pop(context, true),
            style: ElevatedButton.styleFrom(
              backgroundColor: Colors.blue.shade600,
              foregroundColor: Colors.white,
            ),
            child: const Text('Submit'),
          ),
        ],
      ),
    ) ?? false;
  }

  void _previewSubmission() {
    showDialog(
      context: context,
      builder: (context) => Dialog(
        child: Container(
          width: MediaQuery.of(context).size.width * 0.9,
          height: MediaQuery.of(context).size.height * 0.8,
          padding: const EdgeInsets.all(16),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                children: [
                  const Text(
                    'Submission Preview',
                    style: TextStyle(
                      fontSize: 20,
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                  const Spacer(),
                  IconButton(
                    onPressed: () => Navigator.pop(context),
                    icon: const Icon(Icons.close),
                  ),
                ],
              ),
              const Divider(),
              Expanded(
                child: SingleChildScrollView(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      if (_textController.text.isNotEmpty) ..[
                        const Text(
                          'Text Content:',
                          style: TextStyle(
                            fontSize: 16,
                            fontWeight: FontWeight.bold,
                          ),
                        ),
                        const SizedBox(height: 8),
                        Container(
                          padding: const EdgeInsets.all(12),
                          decoration: BoxDecoration(
                            color: Colors.grey.shade50,
                            borderRadius: BorderRadius.circular(8),
                          ),
                          child: Text(_textController.text),
                        ),
                        const SizedBox(height: 16),
                      ],
                      if (_attachedFiles.isNotEmpty) ..[
                        const Text(
                          'Attached Files:',
                          style: TextStyle(
                            fontSize: 16,
                            fontWeight: FontWeight.bold,
                          ),
                        ),
                        const SizedBox(height: 8),
                        ..._attachedFiles.map(
                          (file) => ListTile(
                            leading: Icon(_getFileIcon(file.path)),
                            title: Text(file.path.split('/').last),
                            subtitle: Text(_formatFileSize(file.lengthSync())),
                          ),
                        ),
                        const SizedBox(height: 16),
                      ],
                      if (_attachedUrls.isNotEmpty) ..[
                        const Text(
                          'Attached URLs:',
                          style: TextStyle(
                            fontSize: 16,
                            fontWeight: FontWeight.bold,
                          ),
                        ),
                        const SizedBox(height: 8),
                        ..._attachedUrls.map(
                          (url) => ListTile(
                            leading: const Icon(Icons.link),
                            title: Text(url),
                          ),
                        ),
                      ],
                    ],
                  ),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }

  void _clearSubmission() {
    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('Clear Submission'),
        content: const Text('Are you sure you want to clear all content? This action cannot be undone.'),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context),
            child: const Text('Cancel'),
          ),
          ElevatedButton(
            onPressed: () {
              setState(() {
                _textController.clear();
                _attachedFiles.clear();
                _attachedUrls.clear();
                _hasUnsavedChanges = true;
              });
              Navigator.pop(context);
            },
            style: ElevatedButton.styleFrom(
              backgroundColor: Colors.red,
              foregroundColor: Colors.white,
            ),
            child: const Text('Clear All'),
          ),
        ],
      ),
    );
  }

  void _downloadResource(AssignmentResource resource) {
    // Implement resource download
    _showInfo('Downloading ${resource.title}...');
  }

  void _downloadAttachment(SubmissionAttachment attachment) {
    // Implement attachment download
    _showInfo('Downloading ${attachment.fileName}...');
  }

  void _showHelpDialog(String title, String description) {
    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        title: Text(title),
        content: Text(description),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context),
            child: const Text('Close'),
          ),
        ],
      ),
    );
  }

  // Helper methods
  Color _getDueDateColor() {
    final now = DateTime.now();
    final dueDate = widget.assignment.dueDate;
    final difference = dueDate.difference(now).inDays;
    
    if (difference < 0) return Colors.red;
    if (difference <= 1) return Colors.orange;
    if (difference <= 7) return Colors.yellow.shade700;
    return Colors.green;
  }

  String _getAssignmentTypeLabel(AssignmentType type) {
    switch (type) {
      case AssignmentType.essay:
        return 'Essay';
      case AssignmentType.project:
        return 'Project';
      case AssignmentType.presentation:
        return 'Presentation';
      case AssignmentType.lab:
        return 'Lab Report';
      case AssignmentType.other:
        return 'Other';
    }
  }

  IconData _getFileIcon(String fileName) {
    final extension = fileName.split('.').last.toLowerCase();
    switch (extension) {
      case 'pdf':
        return Icons.picture_as_pdf;
      case 'doc':
      case 'docx':
        return Icons.description;
      case 'xls':
      case 'xlsx':
        return Icons.table_chart;
      case 'ppt':
      case 'pptx':
        return Icons.slideshow;
      case 'jpg':
      case 'jpeg':
      case 'png':
      case 'gif':
        return Icons.image;
      case 'mp4':
      case 'avi':
      case 'mov':
        return Icons.video_file;
      case 'mp3':
      case 'wav':
        return Icons.audio_file;
      case 'zip':
      case 'rar':
        return Icons.archive;
      default:
        return Icons.insert_drive_file;
    }
  }

  IconData _getResourceIcon(ResourceType type) {
    switch (type) {
      case ResourceType.document:
        return Icons.description;
      case ResourceType.video:
        return Icons.video_file;
      case ResourceType.audio:
        return Icons.audio_file;
      case ResourceType.link:
        return Icons.link;
      case ResourceType.image:
        return Icons.image;
    }
  }

  Color _getScoreColor(double score) {
    if (score >= 4.0) return Colors.green;
    if (score >= 3.0) return Colors.orange;
    return Colors.red;
  }

  String _formatFileSize(int bytes) {
    if (bytes < 1024) return '$bytes B';
    if (bytes < 1024 * 1024) return '${(bytes / 1024).toStringAsFixed(1)} KB';
    return '${(bytes / (1024 * 1024)).toStringAsFixed(1)} MB';
  }

  String _formatDate(DateTime date) {
    return '${date.day}/${date.month}/${date.year}';
  }

  String _formatDateTime(DateTime dateTime) {
    return '${_formatDate(dateTime)} at ${dateTime.hour.toString().padLeft(2, '0')}:${dateTime.minute.toString().padLeft(2, '0')}';
  }

  void _showError(String message) {
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        content: Text(message),
        backgroundColor: Colors.red,
      ),
    );
  }

  void _showSuccess(String message) {
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        content: Text(message),
        backgroundColor: Colors.green,
      ),
    );
  }

  void _showInfo(String message) {
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        content: Text(message),
        backgroundColor: Colors.blue,
      ),
    );
  }
}

// Import statement for Timer
import 'dart:async';