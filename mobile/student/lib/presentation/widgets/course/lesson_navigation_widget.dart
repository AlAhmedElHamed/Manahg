import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../data/models/models.dart';
import '../../../core/theme/app_theme.dart';

class LessonNavigationWidget extends ConsumerWidget {
  final CourseModel course;
  final LessonModel currentLesson;
  final Function(String lessonId) onLessonChanged;

  const LessonNavigationWidget({
    super.key,
    required this.course,
    required this.currentLesson,
    required this.onLessonChanged,
  });

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final previousLesson = _findPreviousLesson();
    final nextLesson = _findNextLesson();
    
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
      decoration: BoxDecoration(
        color: Colors.white,
        border: Border(
          bottom: BorderSide(
            color: Colors.grey[300]!,
            width: 1,
          ),
        ),
      ),
      child: Row(
        children: [
          // Previous lesson button
          Expanded(
            child: _buildNavigationButton(
              icon: Icons.skip_previous,
              label: 'Previous',
              lesson: previousLesson,
              isEnabled: previousLesson != null,
              onTap: () {
                if (previousLesson != null) {
                  onLessonChanged(previousLesson.id);
                }
              },
            ),
          ),
          
          const SizedBox(width: 16),
          
          // Current lesson info
          Expanded(
            flex: 2,
            child: _buildCurrentLessonInfo(),
          ),
          
          const SizedBox(width: 16),
          
          // Next lesson button
          Expanded(
            child: _buildNavigationButton(
              icon: Icons.skip_next,
              label: 'Next',
              lesson: nextLesson,
              isEnabled: nextLesson != null && _canAccessNextLesson(nextLesson),
              onTap: () {
                if (nextLesson != null && _canAccessNextLesson(nextLesson)) {
                  onLessonChanged(nextLesson.id);
                }
              },
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildNavigationButton({
    required IconData icon,
    required String label,
    required LessonModel? lesson,
    required bool isEnabled,
    required VoidCallback onTap,
  }) {
    return GestureDetector(
      onTap: isEnabled ? onTap : null,
      child: Container(
        padding: const EdgeInsets.symmetric(vertical: 8, horizontal: 12),
        decoration: BoxDecoration(
          color: isEnabled 
              ? AppTheme.primaryColor.withOpacity(0.1)
              : Colors.grey[100],
          borderRadius: BorderRadius.circular(8),
          border: Border.all(
            color: isEnabled 
                ? AppTheme.primaryColor.withOpacity(0.3)
                : Colors.grey[300]!,
          ),
        ),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Icon(
              icon,
              color: isEnabled 
                  ? AppTheme.primaryColor
                  : Colors.grey[400],
              size: 20,
            ),
            const SizedBox(height: 4),
            Text(
              label,
              style: TextStyle(
                color: isEnabled 
                    ? AppTheme.primaryColor
                    : Colors.grey[400],
                fontSize: 12,
                fontWeight: FontWeight.w500,
              ),
            ),
            if (lesson != null) ..[
              const SizedBox(height: 2),
              Text(
                lesson.title,
                style: TextStyle(
                  color: isEnabled 
                      ? Colors.grey[700]
                      : Colors.grey[400],
                  fontSize: 10,
                ),
                maxLines: 1,
                overflow: TextOverflow.ellipsis,
                textAlign: TextAlign.center,
              ),
            ],
          ],
        ),
      ),
    );
  }

  Widget _buildCurrentLessonInfo() {
    final currentSection = _findCurrentSection();
    final lessonIndex = _getCurrentLessonIndex();
    final totalLessons = _getTotalLessonsCount();
    
    return Container(
      padding: const EdgeInsets.all(12),
      decoration: BoxDecoration(
        color: AppTheme.primaryColor.withOpacity(0.1),
        borderRadius: BorderRadius.circular(8),
        border: Border.all(
          color: AppTheme.primaryColor.withOpacity(0.3),
        ),
      ),
      child: Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          // Lesson progress indicator
          Row(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              Text(
                'Lesson ${lessonIndex + 1} of $totalLessons',
                style: const TextStyle(
                  color: AppTheme.primaryColor,
                  fontSize: 12,
                  fontWeight: FontWeight.w600,
                ),
              ),
            ],
          ),
          
          const SizedBox(height: 4),
          
          // Progress bar
          LinearProgressIndicator(
            value: (lessonIndex + 1) / totalLessons,
            backgroundColor: Colors.grey[300],
            valueColor: const AlwaysStoppedAnimation<Color>(
              AppTheme.primaryColor,
            ),
          ),
          
          const SizedBox(height: 8),
          
          // Current lesson title
          Text(
            currentLesson.title,
            style: const TextStyle(
              fontWeight: FontWeight.w600,
              fontSize: 14,
            ),
            maxLines: 2,
            overflow: TextOverflow.ellipsis,
            textAlign: TextAlign.center,
          ),
          
          if (currentSection != null) ..[
            const SizedBox(height: 2),
            Text(
              currentSection.title,
              style: TextStyle(
                color: Colors.grey[600],
                fontSize: 11,
              ),
              maxLines: 1,
              overflow: TextOverflow.ellipsis,
              textAlign: TextAlign.center,
            ),
          ],
          
          const SizedBox(height: 8),
          
          // Lesson type and duration
          Row(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              Icon(
                _getLessonTypeIcon(currentLesson.type),
                size: 14,
                color: Colors.grey[600],
              ),
              const SizedBox(width: 4),
              Text(
                currentLesson.type.name.toUpperCase(),
                style: TextStyle(
                  color: Colors.grey[600],
                  fontSize: 10,
                  fontWeight: FontWeight.w500,
                ),
              ),
              if (currentLesson.duration > 0) ..[
                const SizedBox(width: 8),
                Icon(
                  Icons.access_time,
                  size: 14,
                  color: Colors.grey[600],
                ),
                const SizedBox(width: 2),
                Text(
                  '${currentLesson.duration}m',
                  style: TextStyle(
                    color: Colors.grey[600],
                    fontSize: 10,
                  ),
                ),
              ],
            ],
          ),
        ],
      ),
    );
  }

  LessonModel? _findPreviousLesson() {
    final allLessons = _getAllLessons();
    final currentIndex = allLessons.indexWhere((lesson) => lesson.id == currentLesson.id);
    
    if (currentIndex > 0) {
      return allLessons[currentIndex - 1];
    }
    
    return null;
  }

  LessonModel? _findNextLesson() {
    final allLessons = _getAllLessons();
    final currentIndex = allLessons.indexWhere((lesson) => lesson.id == currentLesson.id);
    
    if (currentIndex >= 0 && currentIndex < allLessons.length - 1) {
      return allLessons[currentIndex + 1];
    }
    
    return null;
  }

  CourseSectionModel? _findCurrentSection() {
    for (final section in course.sections) {
      for (final lesson in section.lessons) {
        if (lesson.id == currentLesson.id) {
          return section;
        }
      }
    }
    return null;
  }

  List<LessonModel> _getAllLessons() {
    final List<LessonModel> allLessons = [];
    
    for (final section in course.sections) {
      allLessons.addAll(section.lessons);
    }
    
    return allLessons;
  }

  int _getCurrentLessonIndex() {
    final allLessons = _getAllLessons();
    return allLessons.indexWhere((lesson) => lesson.id == currentLesson.id);
  }

  int _getTotalLessonsCount() {
    return _getAllLessons().length;
  }

  bool _canAccessNextLesson(LessonModel? nextLesson) {
    if (nextLesson == null) return false;
    
    // Check if current lesson is completed (for sequential access)
    if (!currentLesson.isCompleted) {
      // Allow access to next lesson if current lesson type doesn't require completion
      // (e.g., text lessons can be skipped, but videos/quizzes might require completion)
      switch (currentLesson.type) {
        case LessonType.text:
          return true; // Text lessons can be skipped
        case LessonType.video:
          return currentLesson.isCompleted; // Videos should be watched
        case LessonType.quiz:
          return currentLesson.isCompleted; // Quizzes must be completed
        case LessonType.assignment:
          return currentLesson.isCompleted; // Assignments must be submitted
        case LessonType.live:
          return true; // Live sessions can be skipped if missed
      }
    }
    
    return true;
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
}

// Additional widget for lesson list/playlist view
class LessonPlaylistWidget extends ConsumerWidget {
  final CourseModel course;
  final LessonModel currentLesson;
  final Function(String lessonId) onLessonSelected;

  const LessonPlaylistWidget({
    super.key,
    required this.course,
    required this.currentLesson,
    required this.onLessonSelected,
  });

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    return Container(
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: const BorderRadius.vertical(top: Radius.circular(16)),
        boxShadow: [
          BoxShadow(
            color: Colors.black.withOpacity(0.1),
            blurRadius: 10,
            offset: const Offset(0, -2),
          ),
        ],
      ),
      child: Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          // Handle bar
          Container(
            width: 40,
            height: 4,
            margin: const EdgeInsets.symmetric(vertical: 12),
            decoration: BoxDecoration(
              color: Colors.grey[300],
              borderRadius: BorderRadius.circular(2),
            ),
          ),
          
          // Header
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: 16),
            child: Row(
              children: [
                const Text(
                  'Course Content',
                  style: TextStyle(
                    fontSize: 18,
                    fontWeight: FontWeight.bold,
                  ),
                ),
                const Spacer(),
                Text(
                  '${_getCompletedLessonsCount()} / ${_getTotalLessonsCount()} completed',
                  style: TextStyle(
                    color: Colors.grey[600],
                    fontSize: 12,
                  ),
                ),
              ],
            ),
          ),
          
          const SizedBox(height: 16),
          
          // Course sections and lessons
          Flexible(
            child: ListView.builder(
              shrinkWrap: true,
              itemCount: course.sections.length,
              itemBuilder: (context, index) {
                final section = course.sections[index];
                return _buildSectionItem(section);
              },
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildSectionItem(CourseSectionModel section) {
    return ExpansionTile(
      title: Text(
        section.title,
        style: const TextStyle(
          fontWeight: FontWeight.w600,
        ),
      ),
      subtitle: Text(
        '${section.lessons.length} lessons • ${section.formattedDuration}',
        style: TextStyle(
          color: Colors.grey[600],
          fontSize: 12,
        ),
      ),
      leading: CircularProgressIndicator(
        value: section.completionPercentage / 100,
        backgroundColor: Colors.grey[300],
        valueColor: const AlwaysStoppedAnimation<Color>(
          AppTheme.primaryColor,
        ),
        strokeWidth: 3,
      ),
      children: section.lessons.map((lesson) => _buildLessonItem(lesson)).toList(),
    );
  }

  Widget _buildLessonItem(LessonModel lesson) {
    final isCurrentLesson = lesson.id == currentLesson.id;
    final canAccess = _canAccessLesson(lesson);
    
    return Container(
      margin: const EdgeInsets.symmetric(horizontal: 16, vertical: 2),
      decoration: BoxDecoration(
        color: isCurrentLesson 
            ? AppTheme.primaryColor.withOpacity(0.1)
            : null,
        borderRadius: BorderRadius.circular(8),
        border: isCurrentLesson 
            ? Border.all(color: AppTheme.primaryColor.withOpacity(0.3))
            : null,
      ),
      child: ListTile(
        dense: true,
        leading: _buildLessonLeading(lesson, isCurrentLesson),
        title: Text(
          lesson.title,
          style: TextStyle(
            fontWeight: isCurrentLesson ? FontWeight.w600 : FontWeight.normal,
            color: canAccess ? null : Colors.grey[400],
          ),
        ),
        subtitle: Row(
          children: [
            Icon(
              _getLessonTypeIcon(lesson.type),
              size: 12,
              color: Colors.grey[500],
            ),
            const SizedBox(width: 4),
            Text(
              lesson.type.name.toUpperCase(),
              style: TextStyle(
                fontSize: 10,
                color: Colors.grey[500],
              ),
            ),
            if (lesson.duration > 0) ..[
              const SizedBox(width: 8),
              Text(
                '${lesson.duration}m',
                style: TextStyle(
                  fontSize: 10,
                  color: Colors.grey[500],
                ),
              ),
            ],
          ],
        ),
        trailing: lesson.isCompleted
            ? const Icon(
                Icons.check_circle,
                color: Colors.green,
                size: 20,
              )
            : null,
        onTap: canAccess ? () => onLessonSelected(lesson.id) : null,
      ),
    );
  }

  Widget _buildLessonLeading(LessonModel lesson, bool isCurrentLesson) {
    if (lesson.isCompleted) {
      return const Icon(
        Icons.check_circle,
        color: Colors.green,
        size: 20,
      );
    }
    
    if (isCurrentLesson) {
      return Icon(
        Icons.play_circle_filled,
        color: AppTheme.primaryColor,
        size: 20,
      );
    }
    
    if (!_canAccessLesson(lesson)) {
      return Icon(
        Icons.lock,
        color: Colors.grey[400],
        size: 20,
      );
    }
    
    return Icon(
      _getLessonTypeIcon(lesson.type),
      color: Colors.grey[600],
      size: 20,
    );
  }

  bool _canAccessLesson(LessonModel lesson) {
    // For now, allow access to all lessons
    // In a real implementation, you might check prerequisites, enrollment status, etc.
    return true;
  }

  int _getCompletedLessonsCount() {
    int count = 0;
    for (final section in course.sections) {
      for (final lesson in section.lessons) {
        if (lesson.isCompleted) {
          count++;
        }
      }
    }
    return count;
  }

  int _getTotalLessonsCount() {
    int count = 0;
    for (final section in course.sections) {
      count += section.lessons.length;
    }
    return count;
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
}