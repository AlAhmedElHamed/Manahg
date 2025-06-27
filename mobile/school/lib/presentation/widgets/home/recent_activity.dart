import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

import '../../routes/app_router.dart';

class RecentActivity extends StatelessWidget {
  const RecentActivity({super.key});

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            Text(
              'Recent Activity',
              style: theme.textTheme.titleLarge?.copyWith(
                fontWeight: FontWeight.bold,
              ),
            ),
            TextButton(
              onPressed: () {
                // TODO: Navigate to full activity log
                ScaffoldMessenger.of(context).showSnackBar(
                  const SnackBar(
                    content: Text('Full Activity Log - Coming Soon'),
                  ),
                );
              },
              child: const Text('View All'),
            ),
          ],
        ),
        const SizedBox(height: 16),
        Card(
          elevation: 2,
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(12),
          ),
          child: Column(
            children: [
              _ActivityItem(
                icon: Icons.person_add,
                title: 'New student enrolled',
                subtitle: 'Sarah Johnson joined "Advanced Flutter Development"',
                time: '2 hours ago',
                color: Colors.green,
                onTap: () => context.pushStudents(),
              ),
              const Divider(height: 1),
              _ActivityItem(
                icon: Icons.assignment_turned_in,
                title: 'Assignment submitted',
                subtitle: 'Mike Chen submitted "Project Proposal"',
                time: '4 hours ago',
                color: Colors.blue,
                onTap: () {
                  // TODO: Navigate to assignment details
                },
              ),
              const Divider(height: 1),
              _ActivityItem(
                icon: Icons.quiz,
                title: 'Quiz completed',
                subtitle: '15 students completed "Chapter 3 Quiz"',
                time: '6 hours ago',
                color: Colors.orange,
                onTap: () {
                  // TODO: Navigate to quiz results
                },
              ),
              const Divider(height: 1),
              _ActivityItem(
                icon: Icons.message,
                title: 'New message',
                subtitle: 'Emma Davis asked a question in discussion',
                time: '1 day ago',
                color: Colors.purple,
                onTap: () {
                  // TODO: Navigate to messages
                },
              ),
              const Divider(height: 1),
              _ActivityItem(
                icon: Icons.star,
                title: 'Course rated',
                subtitle: 'Your course received a 5-star rating',
                time: '2 days ago',
                color: Colors.amber,
                onTap: () => context.pushCourses(),
              ),
            ],
          ),
        ),
      ],
    );
  }
}

class _ActivityItem extends StatelessWidget {
  final IconData icon;
  final String title;
  final String subtitle;
  final String time;
  final Color color;
  final VoidCallback? onTap;

  const _ActivityItem({
    required this.icon,
    required this.title,
    required this.subtitle,
    required this.time,
    required this.color,
    this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    
    return ListTile(
      onTap: onTap,
      contentPadding: const EdgeInsets.symmetric(
        horizontal: 16,
        vertical: 8,
      ),
      leading: Container(
        padding: const EdgeInsets.all(8),
        decoration: BoxDecoration(
          color: color.withOpacity(0.2),
          borderRadius: BorderRadius.circular(8),
        ),
        child: Icon(
          icon,
          color: color,
          size: 20,
        ),
      ),
      title: Text(
        title,
        style: theme.textTheme.titleSmall?.copyWith(
          fontWeight: FontWeight.w600,
        ),
      ),
      subtitle: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const SizedBox(height: 4),
          Text(
            subtitle,
            style: theme.textTheme.bodySmall?.copyWith(
              color: theme.colorScheme.onSurface.withOpacity(0.7),
            ),
          ),
          const SizedBox(height: 4),
          Text(
            time,
            style: theme.textTheme.bodySmall?.copyWith(
              color: theme.colorScheme.onSurface.withOpacity(0.5),
              fontSize: 12,
            ),
          ),
        ],
      ),
      trailing: onTap != null
          ? Icon(
              Icons.arrow_forward_ios,
              size: 16,
              color: theme.colorScheme.onSurface.withOpacity(0.3),
            )
          : null,
    );
  }
}

// Alternative compact layout
class RecentActivityCompact extends StatelessWidget {
  const RecentActivityCompact({super.key});

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            Text(
              'Recent Activity',
              style: theme.textTheme.titleLarge?.copyWith(
                fontWeight: FontWeight.bold,
              ),
            ),
            TextButton(
              onPressed: () {
                // TODO: Navigate to full activity log
              },
              child: const Text('View All'),
            ),
          ],
        ),
        const SizedBox(height: 12),
        ...[
          _CompactActivityItem(
            icon: Icons.person_add,
            title: 'New student enrolled',
            time: '2h ago',
            color: Colors.green,
          ),
          _CompactActivityItem(
            icon: Icons.assignment_turned_in,
            title: 'Assignment submitted',
            time: '4h ago',
            color: Colors.blue,
          ),
          _CompactActivityItem(
            icon: Icons.quiz,
            title: 'Quiz completed',
            time: '6h ago',
            color: Colors.orange,
          ),
        ].map((item) => Padding(
          padding: const EdgeInsets.only(bottom: 8),
          child: item,
        )).toList(),
      ],
    );
  }
}

class _CompactActivityItem extends StatelessWidget {
  final IconData icon;
  final String title;
  final String time;
  final Color color;
  final VoidCallback? onTap;

  const _CompactActivityItem({
    required this.icon,
    required this.title,
    required this.time,
    required this.color,
    this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    
    return InkWell(
      onTap: onTap,
      borderRadius: BorderRadius.circular(8),
      child: Container(
        padding: const EdgeInsets.all(12),
        decoration: BoxDecoration(
          color: theme.colorScheme.surface,
          borderRadius: BorderRadius.circular(8),
          border: Border.all(
            color: theme.colorScheme.outline.withOpacity(0.2),
          ),
        ),
        child: Row(
          children: [
            Container(
              padding: const EdgeInsets.all(6),
              decoration: BoxDecoration(
                color: color.withOpacity(0.2),
                borderRadius: BorderRadius.circular(6),
              ),
              child: Icon(
                icon,
                color: color,
                size: 16,
              ),
            ),
            const SizedBox(width: 12),
            Expanded(
              child: Text(
                title,
                style: theme.textTheme.bodyMedium?.copyWith(
                  fontWeight: FontWeight.w500,
                ),
              ),
            ),
            Text(
              time,
              style: theme.textTheme.bodySmall?.copyWith(
                color: theme.colorScheme.onSurface.withOpacity(0.6),
              ),
            ),
          ],
        ),
      ),
    );
  }
}

// Activity types enum for better organization
enum ActivityType {
  studentEnrolled,
  assignmentSubmitted,
  quizCompleted,
  messageReceived,
  courseRated,
  lessonCompleted,
  certificateEarned,
}

class ActivityData {
  final ActivityType type;
  final String title;
  final String subtitle;
  final DateTime timestamp;
  final String? userId;
  final String? courseId;
  final Map<String, dynamic>? metadata;

  const ActivityData({
    required this.type,
    required this.title,
    required this.subtitle,
    required this.timestamp,
    this.userId,
    this.courseId,
    this.metadata,
  });

  IconData get icon {
    switch (type) {
      case ActivityType.studentEnrolled:
        return Icons.person_add;
      case ActivityType.assignmentSubmitted:
        return Icons.assignment_turned_in;
      case ActivityType.quizCompleted:
        return Icons.quiz;
      case ActivityType.messageReceived:
        return Icons.message;
      case ActivityType.courseRated:
        return Icons.star;
      case ActivityType.lessonCompleted:
        return Icons.check_circle;
      case ActivityType.certificateEarned:
        return Icons.workspace_premium;
    }
  }

  Color get color {
    switch (type) {
      case ActivityType.studentEnrolled:
        return Colors.green;
      case ActivityType.assignmentSubmitted:
        return Colors.blue;
      case ActivityType.quizCompleted:
        return Colors.orange;
      case ActivityType.messageReceived:
        return Colors.purple;
      case ActivityType.courseRated:
        return Colors.amber;
      case ActivityType.lessonCompleted:
        return Colors.teal;
      case ActivityType.certificateEarned:
        return Colors.indigo;
    }
  }

  String get timeAgo {
    final now = DateTime.now();
    final difference = now.difference(timestamp);

    if (difference.inMinutes < 60) {
      return '${difference.inMinutes}m ago';
    } else if (difference.inHours < 24) {
      return '${difference.inHours}h ago';
    } else if (difference.inDays < 7) {
      return '${difference.inDays}d ago';
    } else {
      return '${difference.inDays ~/ 7}w ago';
    }
  }
}