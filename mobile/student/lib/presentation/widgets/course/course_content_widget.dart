import 'package:flutter/material.dart';
import '../../../data/models/models.dart';
import '../../../core/theme/app_theme.dart';

class CourseContentWidget extends StatefulWidget {
  final CourseModel course;
  final List<CourseSectionModel> sections;
  final Function(LessonModel) onLessonTap;

  const CourseContentWidget({
    super.key,
    required this.course,
    required this.sections,
    required this.onLessonTap,
  });

  @override
  State<CourseContentWidget> createState() => _CourseContentWidgetState();
}

class _CourseContentWidgetState extends State<CourseContentWidget> {
  final Set<String> _expandedSections = {};

  @override
  void initState() {
    super.initState();
    // Expand the first section by default
    if (widget.sections.isNotEmpty) {
      _expandedSections.add(widget.sections.first.id);
    }
  }

  @override
  Widget build(BuildContext context) {
    return ListView.builder(
      padding: const EdgeInsets.all(16),
      itemCount: widget.sections.length,
      itemBuilder: (context, index) {
        final section = widget.sections[index];
        return _buildSectionCard(section);
      },
    );
  }

  Widget _buildSectionCard(CourseSectionModel section) {
    final isExpanded = _expandedSections.contains(section.id);
    
    return Card(
      margin: const EdgeInsets.only(bottom: 12),
      elevation: 2,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(12),
      ),
      child: Column(
        children: [
          // Section header
          InkWell(
            onTap: () => _toggleSection(section.id),
            borderRadius: const BorderRadius.vertical(
              top: Radius.circular(12),
            ),
            child: Container(
              padding: const EdgeInsets.all(16),
              decoration: BoxDecoration(
                color: section.isLocked
                    ? Colors.grey[100]
                    : AppTheme.primaryColor.withOpacity(0.05),
                borderRadius: BorderRadius.vertical(
                  top: const Radius.circular(12),
                  bottom: isExpanded ? Radius.zero : const Radius.circular(12),
                ),
              ),
              child: Row(
                children: [
                  // Section number
                  Container(
                    width: 32,
                    height: 32,
                    decoration: BoxDecoration(
                      color: section.isLocked
                          ? Colors.grey[400]
                          : AppTheme.primaryColor,
                      shape: BoxShape.circle,
                    ),
                    child: Center(
                      child: section.isLocked
                          ? const Icon(
                              Icons.lock,
                              color: Colors.white,
                              size: 16,
                            )
                          : Text(
                              '${section.order}',
                              style: const TextStyle(
                                color: Colors.white,
                                fontWeight: FontWeight.bold,
                                fontSize: 14,
                              ),
                            ),
                    ),
                  ),
                  const SizedBox(width: 12),
                  
                  // Section info
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          section.title,
                          style: Theme.of(context).textTheme.titleMedium?.copyWith(
                            fontWeight: FontWeight.w600,
                            color: section.isLocked ? Colors.grey[600] : null,
                          ),
                        ),
                        const SizedBox(height: 4),
                        Row(
                          children: [
                            Icon(
                              Icons.play_circle_outline,
                              size: 16,
                              color: Colors.grey[600],
                            ),
                            const SizedBox(width: 4),
                            Text(
                              '${section.lessons.length} lessons',
                              style: Theme.of(context).textTheme.bodySmall?.copyWith(
                                color: Colors.grey[600],
                              ),
                            ),
                            const SizedBox(width: 12),
                            Icon(
                              Icons.access_time,
                              size: 16,
                              color: Colors.grey[600],
                            ),
                            const SizedBox(width: 4),
                            Text(
                              section.formattedDuration,
                              style: Theme.of(context).textTheme.bodySmall?.copyWith(
                                color: Colors.grey[600],
                              ),
                            ),
                          ],
                        ),
                      ],
                    ),
                  ),
                  
                  // Progress indicator
                  if (widget.course.isEnrolled && !section.isLocked) ..[
                    Container(
                      width: 48,
                      height: 48,
                      margin: const EdgeInsets.only(right: 8),
                      child: Stack(
                        children: [
                          CircularProgressIndicator(
                            value: section.completionPercentage / 100,
                            backgroundColor: Colors.grey[300],
                            valueColor: const AlwaysStoppedAnimation<Color>(
                              AppTheme.primaryColor,
                            ),
                            strokeWidth: 3,
                          ),
                          Center(
                            child: Text(
                              '${section.completionPercentage.toInt()}%',
                              style: const TextStyle(
                                fontSize: 10,
                                fontWeight: FontWeight.bold,
                                color: AppTheme.primaryColor,
                              ),
                            ),
                          ),
                        ],
                      ),
                    ),
                  ],
                  
                  // Expand/collapse icon
                  Icon(
                    isExpanded ? Icons.expand_less : Icons.expand_more,
                    color: section.isLocked ? Colors.grey[400] : AppTheme.primaryColor,
                  ),
                ],
              ),
            ),
          ),
          
          // Section content (lessons)
          if (isExpanded && !section.isLocked)
            Container(
              decoration: const BoxDecoration(
                borderRadius: BorderRadius.vertical(
                  bottom: Radius.circular(12),
                ),
              ),
              child: Column(
                children: section.lessons
                    .map((lesson) => _buildLessonItem(lesson, section))
                    .toList(),
              ),
            ),
        ],
      ),
    );
  }

  Widget _buildLessonItem(LessonModel lesson, CourseSectionModel section) {
    final canAccess = widget.course.isEnrolled || lesson.isFree;
    
    return InkWell(
      onTap: canAccess ? () => widget.onLessonTap(lesson) : null,
      child: Container(
        padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
        decoration: BoxDecoration(
          border: Border(
            top: BorderSide(color: Colors.grey[200]!),
          ),
        ),
        child: Row(
          children: [
            // Lesson type icon
            Container(
              width: 32,
              height: 32,
              decoration: BoxDecoration(
                color: _getLessonTypeColor(lesson.type).withOpacity(0.1),
                shape: BoxShape.circle,
              ),
              child: Icon(
                _getLessonTypeIcon(lesson.type),
                size: 16,
                color: canAccess
                    ? _getLessonTypeColor(lesson.type)
                    : Colors.grey[400],
              ),
            ),
            const SizedBox(width: 12),
            
            // Lesson info
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    children: [
                      Expanded(
                        child: Text(
                          lesson.title,
                          style: Theme.of(context).textTheme.bodyMedium?.copyWith(
                            fontWeight: FontWeight.w500,
                            color: canAccess ? null : Colors.grey[600],
                          ),
                        ),
                      ),
                      if (lesson.isFree)
                        Container(
                          padding: const EdgeInsets.symmetric(
                            horizontal: 6,
                            vertical: 2,
                          ),
                          decoration: BoxDecoration(
                            color: Colors.green.withOpacity(0.1),
                            borderRadius: BorderRadius.circular(8),
                            border: Border.all(color: Colors.green),
                          ),
                          child: const Text(
                            'FREE',
                            style: TextStyle(
                              color: Colors.green,
                              fontSize: 10,
                              fontWeight: FontWeight.bold,
                            ),
                          ),
                        ),
                    ],
                  ),
                  const SizedBox(height: 4),
                  Row(
                    children: [
                      if (lesson.duration > 0) ..[
                        Icon(
                          Icons.access_time,
                          size: 14,
                          color: Colors.grey[600],
                        ),
                        const SizedBox(width: 4),
                        Text(
                          lesson.formattedDuration,
                          style: Theme.of(context).textTheme.bodySmall?.copyWith(
                            color: Colors.grey[600],
                          ),
                        ),
                      ],
                      if (lesson.isCompleted) ..[
                        const SizedBox(width: 12),
                        const Icon(
                          Icons.check_circle,
                          size: 14,
                          color: Colors.green,
                        ),
                        const SizedBox(width: 4),
                        Text(
                          'Completed',
                          style: Theme.of(context).textTheme.bodySmall?.copyWith(
                            color: Colors.green,
                            fontWeight: FontWeight.w500,
                          ),
                        ),
                      ] else if (widget.course.isEnrolled && lesson.watchedDuration != null) ..[
                        const SizedBox(width: 12),
                        Text(
                          '${lesson.watchProgress.toInt()}% watched',
                          style: Theme.of(context).textTheme.bodySmall?.copyWith(
                            color: AppTheme.primaryColor,
                            fontWeight: FontWeight.w500,
                          ),
                        ),
                      ],
                    ],
                  ),
                ],
              ),
            ),
            
            // Access indicator
            if (!canAccess)
              Icon(
                Icons.lock,
                size: 16,
                color: Colors.grey[400],
              )
            else if (lesson.isCompleted)
              const Icon(
                Icons.check_circle,
                size: 20,
                color: Colors.green,
              )
            else if (lesson.watchedDuration != null && lesson.watchedDuration! > 0)
              Icon(
                Icons.play_circle_filled,
                size: 20,
                color: AppTheme.primaryColor,
              )
            else
              Icon(
                Icons.play_circle_outline,
                size: 20,
                color: Colors.grey[400],
              ),
          ],
        ),
      ),
    );
  }

  void _toggleSection(String sectionId) {
    setState(() {
      if (_expandedSections.contains(sectionId)) {
        _expandedSections.remove(sectionId);
      } else {
        _expandedSections.add(sectionId);
      }
    });
  }

  IconData _getLessonTypeIcon(LessonType type) {
    switch (type) {
      case LessonType.video:
        return Icons.play_circle_outline;
      case LessonType.text:
        return Icons.article_outlined;
      case LessonType.quiz:
        return Icons.quiz_outlined;
      case LessonType.assignment:
        return Icons.assignment_outlined;
      case LessonType.live:
        return Icons.live_tv_outlined;
    }
  }

  Color _getLessonTypeColor(LessonType type) {
    switch (type) {
      case LessonType.video:
        return AppTheme.primaryColor;
      case LessonType.text:
        return Colors.blue;
      case LessonType.quiz:
        return Colors.orange;
      case LessonType.assignment:
        return Colors.purple;
      case LessonType.live:
        return Colors.red;
    }
  }
}