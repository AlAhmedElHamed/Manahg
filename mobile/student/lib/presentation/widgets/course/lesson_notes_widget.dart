import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../core/theme/app_theme.dart';
import '../../../core/utils/app_logger.dart';

// Note model for lesson notes
class LessonNote {
  final String id;
  final String courseId;
  final String lessonId;
  final String content;
  final DateTime timestamp;
  final double? videoTimestamp; // For video lessons
  final bool isBookmarked;

  const LessonNote({
    required this.id,
    required this.courseId,
    required this.lessonId,
    required this.content,
    required this.timestamp,
    this.videoTimestamp,
    this.isBookmarked = false,
  });

  LessonNote copyWith({
    String? id,
    String? courseId,
    String? lessonId,
    String? content,
    DateTime? timestamp,
    double? videoTimestamp,
    bool? isBookmarked,
  }) {
    return LessonNote(
      id: id ?? this.id,
      courseId: courseId ?? this.courseId,
      lessonId: lessonId ?? this.lessonId,
      content: content ?? this.content,
      timestamp: timestamp ?? this.timestamp,
      videoTimestamp: videoTimestamp ?? this.videoTimestamp,
      isBookmarked: isBookmarked ?? this.isBookmarked,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'courseId': courseId,
      'lessonId': lessonId,
      'content': content,
      'timestamp': timestamp.toIso8601String(),
      'videoTimestamp': videoTimestamp,
      'isBookmarked': isBookmarked,
    };
  }

  factory LessonNote.fromJson(Map<String, dynamic> json) {
    return LessonNote(
      id: json['id'],
      courseId: json['courseId'],
      lessonId: json['lessonId'],
      content: json['content'],
      timestamp: DateTime.parse(json['timestamp']),
      videoTimestamp: json['videoTimestamp']?.toDouble(),
      isBookmarked: json['isBookmarked'] ?? false,
    );
  }
}

// Notes provider for state management
final lessonNotesProvider = StateNotifierProvider.family<LessonNotesNotifier, List<LessonNote>, String>(
  (ref, lessonId) => LessonNotesNotifier(lessonId),
);

class LessonNotesNotifier extends StateNotifier<List<LessonNote>> {
  final String lessonId;
  final AppLogger _logger = AppLogger();

  LessonNotesNotifier(this.lessonId) : super([]) {
    _loadNotes();
  }

  Future<void> _loadNotes() async {
    try {
      // TODO: Load notes from local storage or API
      // For now, we'll use mock data
      await Future.delayed(const Duration(milliseconds: 500));
      
      final mockNotes = [
        LessonNote(
          id: '1',
          courseId: 'course1',
          lessonId: lessonId,
          content: 'Important concept about state management',
          timestamp: DateTime.now().subtract(const Duration(hours: 2)),
          videoTimestamp: 120.5,
        ),
        LessonNote(
          id: '2',
          courseId: 'course1',
          lessonId: lessonId,
          content: 'Remember to practice this technique',
          timestamp: DateTime.now().subtract(const Duration(hours: 1)),
          isBookmarked: true,
        ),
      ];
      
      state = mockNotes;
    } catch (e) {
      _logger.error('Error loading notes: $e');
    }
  }

  Future<void> addNote(String content, {double? videoTimestamp}) async {
    try {
      final note = LessonNote(
        id: DateTime.now().millisecondsSinceEpoch.toString(),
        courseId: 'course1', // TODO: Get from context
        lessonId: lessonId,
        content: content,
        timestamp: DateTime.now(),
        videoTimestamp: videoTimestamp,
      );
      
      state = [...state, note];
      
      // TODO: Save to local storage or API
      _logger.info('Note added: ${note.id}');
    } catch (e) {
      _logger.error('Error adding note: $e');
    }
  }

  Future<void> updateNote(String noteId, String content) async {
    try {
      state = state.map((note) {
        if (note.id == noteId) {
          return note.copyWith(content: content);
        }
        return note;
      }).toList();
      
      // TODO: Save to local storage or API
      _logger.info('Note updated: $noteId');
    } catch (e) {
      _logger.error('Error updating note: $e');
    }
  }

  Future<void> deleteNote(String noteId) async {
    try {
      state = state.where((note) => note.id != noteId).toList();
      
      // TODO: Remove from local storage or API
      _logger.info('Note deleted: $noteId');
    } catch (e) {
      _logger.error('Error deleting note: $e');
    }
  }

  Future<void> toggleBookmark(String noteId) async {
    try {
      state = state.map((note) {
        if (note.id == noteId) {
          return note.copyWith(isBookmarked: !note.isBookmarked);
        }
        return note;
      }).toList();
      
      // TODO: Save to local storage or API
      _logger.info('Note bookmark toggled: $noteId');
    } catch (e) {
      _logger.error('Error toggling bookmark: $e');
    }
  }
}

class LessonNotesWidget extends ConsumerStatefulWidget {
  final String courseId;
  final String lessonId;
  final double? currentVideoTime;

  const LessonNotesWidget({
    super.key,
    required this.courseId,
    required this.lessonId,
    this.currentVideoTime,
  });

  @override
  ConsumerState<LessonNotesWidget> createState() => _LessonNotesWidgetState();
}

class _LessonNotesWidgetState extends ConsumerState<LessonNotesWidget> {
  final TextEditingController _noteController = TextEditingController();
  final FocusNode _noteFocusNode = FocusNode();
  bool _isAddingNote = false;
  String? _editingNoteId;

  @override
  void dispose() {
    _noteController.dispose();
    _noteFocusNode.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final notes = ref.watch(lessonNotesProvider(widget.lessonId));
    
    return Column(
      children: [
        // Add note section
        _buildAddNoteSection(),
        
        // Notes list
        Expanded(
          child: notes.isEmpty
              ? _buildEmptyState()
              : _buildNotesList(notes),
        ),
      ],
    );
  }

  Widget _buildAddNoteSection() {
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: Colors.grey[50],
        border: Border(
          bottom: BorderSide(
            color: Colors.grey[300]!,
            width: 1,
          ),
        ),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              const Icon(
                Icons.note_add,
                color: AppTheme.primaryColor,
                size: 20,
              ),
              const SizedBox(width: 8),
              const Text(
                'Add Note',
                style: TextStyle(
                  fontWeight: FontWeight.w600,
                  color: AppTheme.primaryColor,
                ),
              ),
              const Spacer(),
              if (widget.currentVideoTime != null)
                Container(
                  padding: const EdgeInsets.symmetric(
                    horizontal: 8,
                    vertical: 4,
                  ),
                  decoration: BoxDecoration(
                    color: AppTheme.primaryColor.withOpacity(0.1),
                    borderRadius: BorderRadius.circular(12),
                  ),
                  child: Text(
                    _formatTime(widget.currentVideoTime!),
                    style: const TextStyle(
                      fontSize: 12,
                      color: AppTheme.primaryColor,
                      fontWeight: FontWeight.w500,
                    ),
                  ),
                ),
            ],
          ),
          const SizedBox(height: 12),
          TextField(
            controller: _noteController,
            focusNode: _noteFocusNode,
            maxLines: 3,
            decoration: InputDecoration(
              hintText: 'Write your note here...',
              border: OutlineInputBorder(
                borderRadius: BorderRadius.circular(8),
                borderSide: BorderSide(color: Colors.grey[300]!),
              ),
              focusedBorder: OutlineInputBorder(
                borderRadius: BorderRadius.circular(8),
                borderSide: const BorderSide(color: AppTheme.primaryColor),
              ),
              contentPadding: const EdgeInsets.all(12),
            ),
            onChanged: (value) {
              setState(() {
                _isAddingNote = value.trim().isNotEmpty;
              });
            },
          ),
          if (_isAddingNote) ..[
            const SizedBox(height: 8),
            Row(
              mainAxisAlignment: MainAxisAlignment.end,
              children: [
                TextButton(
                  onPressed: _cancelNote,
                  child: const Text('Cancel'),
                ),
                const SizedBox(width: 8),
                ElevatedButton(
                  onPressed: _saveNote,
                  style: ElevatedButton.styleFrom(
                    backgroundColor: AppTheme.primaryColor,
                    foregroundColor: Colors.white,
                  ),
                  child: Text(_editingNoteId != null ? 'Update' : 'Save'),
                ),
              ],
            ),
          ],
        ],
      ),
    );
  }

  Widget _buildEmptyState() {
    return const Center(
      child: Column(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          Icon(
            Icons.note_outlined,
            size: 64,
            color: Colors.grey,
          ),
          SizedBox(height: 16),
          Text(
            'No notes yet',
            style: TextStyle(
              fontSize: 18,
              fontWeight: FontWeight.w500,
              color: Colors.grey,
            ),
          ),
          SizedBox(height: 8),
          Text(
            'Add your first note to remember\nimportant points from this lesson',
            textAlign: TextAlign.center,
            style: TextStyle(
              color: Colors.grey,
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildNotesList(List<LessonNote> notes) {
    // Sort notes by timestamp (newest first)
    final sortedNotes = List<LessonNote>.from(notes)
      ..sort((a, b) => b.timestamp.compareTo(a.timestamp));
    
    return ListView.builder(
      padding: const EdgeInsets.all(16),
      itemCount: sortedNotes.length,
      itemBuilder: (context, index) {
        final note = sortedNotes[index];
        return _buildNoteItem(note);
      },
    );
  }

  Widget _buildNoteItem(LessonNote note) {
    return Card(
      margin: const EdgeInsets.only(bottom: 12),
      elevation: 2,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(8),
      ),
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // Note header
            Row(
              children: [
                // Timestamp
                Text(
                  _formatDateTime(note.timestamp),
                  style: TextStyle(
                    fontSize: 12,
                    color: Colors.grey[600],
                    fontWeight: FontWeight.w500,
                  ),
                ),
                
                // Video timestamp
                if (note.videoTimestamp != null) ..[
                  const SizedBox(width: 8),
                  Container(
                    padding: const EdgeInsets.symmetric(
                      horizontal: 6,
                      vertical: 2,
                    ),
                    decoration: BoxDecoration(
                      color: AppTheme.primaryColor.withOpacity(0.1),
                      borderRadius: BorderRadius.circular(8),
                    ),
                    child: Text(
                      _formatTime(note.videoTimestamp!),
                      style: const TextStyle(
                        fontSize: 10,
                        color: AppTheme.primaryColor,
                        fontWeight: FontWeight.w500,
                      ),
                    ),
                  ),
                ],
                
                const Spacer(),
                
                // Actions
                Row(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    // Bookmark button
                    IconButton(
                      icon: Icon(
                        note.isBookmarked
                            ? Icons.bookmark
                            : Icons.bookmark_border,
                        size: 18,
                        color: note.isBookmarked
                            ? AppTheme.primaryColor
                            : Colors.grey[600],
                      ),
                      onPressed: () => _toggleBookmark(note.id),
                      constraints: const BoxConstraints(),
                      padding: const EdgeInsets.all(4),
                    ),
                    
                    // Edit button
                    IconButton(
                      icon: Icon(
                        Icons.edit,
                        size: 18,
                        color: Colors.grey[600],
                      ),
                      onPressed: () => _editNote(note),
                      constraints: const BoxConstraints(),
                      padding: const EdgeInsets.all(4),
                    ),
                    
                    // Delete button
                    IconButton(
                      icon: Icon(
                        Icons.delete,
                        size: 18,
                        color: Colors.grey[600],
                      ),
                      onPressed: () => _deleteNote(note.id),
                      constraints: const BoxConstraints(),
                      padding: const EdgeInsets.all(4),
                    ),
                  ],
                ),
              ],
            ),
            
            const SizedBox(height: 8),
            
            // Note content
            Text(
              note.content,
              style: const TextStyle(
                fontSize: 14,
                height: 1.4,
              ),
            ),
          ],
        ),
      ),
    );
  }

  void _saveNote() {
    final content = _noteController.text.trim();
    if (content.isEmpty) return;
    
    final notesNotifier = ref.read(lessonNotesProvider(widget.lessonId).notifier);
    
    if (_editingNoteId != null) {
      notesNotifier.updateNote(_editingNoteId!, content);
    } else {
      notesNotifier.addNote(
        content,
        videoTimestamp: widget.currentVideoTime,
      );
    }
    
    _cancelNote();
  }

  void _cancelNote() {
    setState(() {
      _noteController.clear();
      _isAddingNote = false;
      _editingNoteId = null;
    });
    _noteFocusNode.unfocus();
  }

  void _editNote(LessonNote note) {
    setState(() {
      _noteController.text = note.content;
      _isAddingNote = true;
      _editingNoteId = note.id;
    });
    _noteFocusNode.requestFocus();
  }

  void _deleteNote(String noteId) {
    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('Delete Note'),
        content: const Text('Are you sure you want to delete this note?'),
        actions: [
          TextButton(
            onPressed: () => Navigator.of(context).pop(),
            child: const Text('Cancel'),
          ),
          ElevatedButton(
            onPressed: () {
              Navigator.of(context).pop();
              ref.read(lessonNotesProvider(widget.lessonId).notifier)
                  .deleteNote(noteId);
            },
            style: ElevatedButton.styleFrom(
              backgroundColor: Colors.red,
              foregroundColor: Colors.white,
            ),
            child: const Text('Delete'),
          ),
        ],
      ),
    );
  }

  void _toggleBookmark(String noteId) {
    ref.read(lessonNotesProvider(widget.lessonId).notifier)
        .toggleBookmark(noteId);
  }

  String _formatDateTime(DateTime dateTime) {
    final now = DateTime.now();
    final difference = now.difference(dateTime);
    
    if (difference.inDays == 0) {
      if (difference.inHours == 0) {
        if (difference.inMinutes == 0) {
          return 'Just now';
        }
        return '${difference.inMinutes}m ago';
      }
      return '${difference.inHours}h ago';
    } else if (difference.inDays == 1) {
      return 'Yesterday';
    } else if (difference.inDays < 7) {
      return '${difference.inDays}d ago';
    } else {
      return '${dateTime.day}/${dateTime.month}/${dateTime.year}';
    }
  }

  String _formatTime(double seconds) {
    final duration = Duration(seconds: seconds.round());
    final hours = duration.inHours;
    final minutes = duration.inMinutes.remainder(60);
    final secs = duration.inSeconds.remainder(60);
    
    if (hours > 0) {
      return '${hours.toString().padLeft(2, '0')}:${minutes.toString().padLeft(2, '0')}:${secs.toString().padLeft(2, '0')}';
    } else {
      return '${minutes.toString().padLeft(2, '0')}:${secs.toString().padLeft(2, '0')}';
    }
  }
}