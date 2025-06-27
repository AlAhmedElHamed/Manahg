import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

import '../../routes/app_router.dart';

class QuickActions extends StatelessWidget {
  const QuickActions({super.key});

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(
          'Quick Actions',
          style: theme.textTheme.titleLarge?.copyWith(
            fontWeight: FontWeight.bold,
          ),
        ),
        const SizedBox(height: 16),
        SingleChildScrollView(
          scrollDirection: Axis.horizontal,
          child: Row(
            children: [
              _QuickActionCard(
                icon: Icons.add_circle_outline,
                title: 'Create Course',
                subtitle: 'Start a new course',
                color: Colors.blue,
                onTap: () => context.pushCreateCourse(),
              ),
              const SizedBox(width: 12),
              _QuickActionCard(
                icon: Icons.assignment_add,
                title: 'New Assignment',
                subtitle: 'Create assignment',
                color: Colors.green,
                onTap: () {
                  // TODO: Navigate to create assignment
                  ScaffoldMessenger.of(context).showSnackBar(
                    const SnackBar(
                      content: Text('Create Assignment - Coming Soon'),
                    ),
                  );
                },
              ),
              const SizedBox(width: 12),
              _QuickActionCard(
                icon: Icons.quiz_outlined,
                title: 'Create Quiz',
                subtitle: 'Add new quiz',
                color: Colors.orange,
                onTap: () {
                  // TODO: Navigate to create quiz
                  ScaffoldMessenger.of(context).showSnackBar(
                    const SnackBar(
                      content: Text('Create Quiz - Coming Soon'),
                    ),
                  );
                },
              ),
              const SizedBox(width: 12),
              _QuickActionCard(
                icon: Icons.people_alt_outlined,
                title: 'Invite Students',
                subtitle: 'Send invitations',
                color: Colors.purple,
                onTap: () {
                  // TODO: Navigate to invite students
                  ScaffoldMessenger.of(context).showSnackBar(
                    const SnackBar(
                      content: Text('Invite Students - Coming Soon'),
                    ),
                  );
                },
              ),
              const SizedBox(width: 12),
              _QuickActionCard(
                icon: Icons.analytics_outlined,
                title: 'View Analytics',
                subtitle: 'Check performance',
                color: Colors.teal,
                onTap: () => context.pushAnalytics(),
              ),
            ],
          ),
        ),
      ],
    );
  }
}

class _QuickActionCard extends StatelessWidget {
  final IconData icon;
  final String title;
  final String subtitle;
  final Color color;
  final VoidCallback onTap;

  const _QuickActionCard({
    required this.icon,
    required this.title,
    required this.subtitle,
    required this.color,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    
    return SizedBox(
      width: 140,
      child: Card(
        elevation: 2,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(12),
        ),
        child: InkWell(
          onTap: onTap,
          borderRadius: BorderRadius.circular(12),
          child: Container(
            padding: const EdgeInsets.all(16),
            decoration: BoxDecoration(
              borderRadius: BorderRadius.circular(12),
              gradient: LinearGradient(
                colors: [
                  color.withOpacity(0.1),
                  color.withOpacity(0.05),
                ],
                begin: Alignment.topCenter,
                end: Alignment.bottomCenter,
              ),
            ),
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                Container(
                  padding: const EdgeInsets.all(12),
                  decoration: BoxDecoration(
                    color: color.withOpacity(0.2),
                    borderRadius: BorderRadius.circular(12),
                  ),
                  child: Icon(
                    icon,
                    color: color,
                    size: 28,
                  ),
                ),
                const SizedBox(height: 12),
                Text(
                  title,
                  style: theme.textTheme.titleSmall?.copyWith(
                    fontWeight: FontWeight.w600,
                  ),
                  textAlign: TextAlign.center,
                ),
                const SizedBox(height: 4),
                Text(
                  subtitle,
                  style: theme.textTheme.bodySmall?.copyWith(
                    color: theme.colorScheme.onSurface.withOpacity(0.6),
                  ),
                  textAlign: TextAlign.center,
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}

// Alternative grid layout for quick actions
class QuickActionsGrid extends StatelessWidget {
  const QuickActionsGrid({super.key});

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(
          'Quick Actions',
          style: theme.textTheme.titleLarge?.copyWith(
            fontWeight: FontWeight.bold,
          ),
        ),
        const SizedBox(height: 16),
        GridView.count(
          shrinkWrap: true,
          physics: const NeverScrollableScrollPhysics(),
          crossAxisCount: 2,
          crossAxisSpacing: 12,
          mainAxisSpacing: 12,
          childAspectRatio: 1.5,
          children: [
            _QuickActionGridItem(
              icon: Icons.add_circle_outline,
              title: 'Create Course',
              color: Colors.blue,
              onTap: () => context.pushCreateCourse(),
            ),
            _QuickActionGridItem(
              icon: Icons.assignment_add,
              title: 'New Assignment',
              color: Colors.green,
              onTap: () {
                // TODO: Navigate to create assignment
              },
            ),
            _QuickActionGridItem(
              icon: Icons.quiz_outlined,
              title: 'Create Quiz',
              color: Colors.orange,
              onTap: () {
                // TODO: Navigate to create quiz
              },
            ),
            _QuickActionGridItem(
              icon: Icons.people_alt_outlined,
              title: 'Invite Students',
              color: Colors.purple,
              onTap: () {
                // TODO: Navigate to invite students
              },
            ),
          ],
        ),
      ],
    );
  }
}

class _QuickActionGridItem extends StatelessWidget {
  final IconData icon;
  final String title;
  final Color color;
  final VoidCallback onTap;

  const _QuickActionGridItem({
    required this.icon,
    required this.title,
    required this.color,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    
    return Card(
      elevation: 2,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(12),
      ),
      child: InkWell(
        onTap: onTap,
        borderRadius: BorderRadius.circular(12),
        child: Container(
          padding: const EdgeInsets.all(16),
          decoration: BoxDecoration(
            borderRadius: BorderRadius.circular(12),
            gradient: LinearGradient(
              colors: [
                color.withOpacity(0.1),
                color.withOpacity(0.05),
              ],
              begin: Alignment.topLeft,
              end: Alignment.bottomRight,
            ),
          ),
          child: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              Icon(
                icon,
                color: color,
                size: 32,
              ),
              const SizedBox(height: 8),
              Text(
                title,
                style: theme.textTheme.titleSmall?.copyWith(
                  fontWeight: FontWeight.w600,
                ),
                textAlign: TextAlign.center,
              ),
            ],
          ),
        ),
      ),
    );
  }
}