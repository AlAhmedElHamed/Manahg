import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../providers/auth_provider.dart';
import '../../providers/analytics_provider.dart';
import '../../providers/course_provider.dart';
import '../../providers/student_provider.dart';
import '../../routes/app_router.dart';
import '../../widgets/common/custom_button.dart';
import '../../widgets/home/dashboard_card.dart';
import '../../widgets/home/quick_actions.dart';
import '../../widgets/home/recent_activity.dart';
import '../../widgets/home/stats_overview.dart';
import '../../../config/app_config.dart';

class HomePage extends ConsumerStatefulWidget {
  const HomePage({super.key});

  @override
  ConsumerState<HomePage> createState() => _HomePageState();
}

class _HomePageState extends ConsumerState<HomePage> {
  final GlobalKey<ScaffoldState> _scaffoldKey = GlobalKey<ScaffoldState>();
  
  @override
  void initState() {
    super.initState();
    // Load initial data
    WidgetsBinding.instance.addPostFrameCallback((_) {
      _loadDashboardData();
    });
  }
  
  Future<void> _loadDashboardData() async {
    try {
      // Load analytics data
      await ref.read(analyticsProvider.notifier).loadDashboardAnalytics();
      
      // Load recent courses
      await ref.read(courseProvider.notifier).loadCourses();
      
      // Load student overview
      await ref.read(studentProvider.notifier).loadStudents();
      
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text('Failed to load dashboard data: ${e.toString()}'),
            backgroundColor: Theme.of(context).colorScheme.error,
          ),
        );
      }
    }
  }
  
  Future<void> _refreshData() async {
    await _loadDashboardData();
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final authState = ref.watch(authProvider);
    final user = authState.user;
    
    return Scaffold(
      key: _scaffoldKey,
      backgroundColor: theme.colorScheme.surface,
      appBar: _buildAppBar(theme, user?.firstName ?? 'Instructor'),
      drawer: _buildDrawer(theme, user),
      body: RefreshIndicator(
        onRefresh: _refreshData,
        child: SingleChildScrollView(
          physics: const AlwaysScrollableScrollPhysics(),
          padding: const EdgeInsets.all(16),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              // Welcome Section
              _buildWelcomeSection(theme, user),
              
              const SizedBox(height: 24),
              
              // Stats Overview
              const StatsOverview(),
              
              const SizedBox(height: 24),
              
              // Quick Actions
              const QuickActions(),
              
              const SizedBox(height: 24),
              
              // Recent Activity
              const RecentActivity(),
              
              const SizedBox(height: 24),
              
              // Dashboard Cards
              _buildDashboardCards(theme),
              
              const SizedBox(height: 100), // Bottom padding for FAB
            ],
          ),
        ),
      ),
      floatingActionButton: FloatingActionButton.extended(
        onPressed: () => context.pushCreateCourse(),
        icon: const Icon(Icons.add),
        label: const Text('New Course'),
        backgroundColor: theme.colorScheme.primary,
        foregroundColor: theme.colorScheme.onPrimary,
      ),
    );
  }
  
  PreferredSizeWidget _buildAppBar(ThemeData theme, String userName) {
    return AppBar(
      backgroundColor: theme.colorScheme.primary,
      foregroundColor: theme.colorScheme.onPrimary,
      elevation: 0,
      title: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            AppConfig.appName,
            style: theme.textTheme.titleMedium?.copyWith(
              color: theme.colorScheme.onPrimary,
              fontWeight: FontWeight.bold,
            ),
          ),
          Text(
            'Instructor Dashboard',
            style: theme.textTheme.bodySmall?.copyWith(
              color: theme.colorScheme.onPrimary.withOpacity(0.8),
            ),
          ),
        ],
      ),
      actions: [
        IconButton(
          icon: const Icon(Icons.notifications_outlined),
          onPressed: () {
            // TODO: Navigate to notifications
          },
        ),
        IconButton(
          icon: const Icon(Icons.search),
          onPressed: () {
            // TODO: Implement search
          },
        ),
      ],
    );
  }
  
  Widget _buildDrawer(ThemeData theme, dynamic user) {
    return Drawer(
      child: Column(
        children: [
          // Drawer Header
          DrawerHeader(
            decoration: BoxDecoration(
              color: theme.colorScheme.primary,
            ),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                CircleAvatar(
                  radius: 30,
                  backgroundColor: theme.colorScheme.onPrimary,
                  child: Icon(
                    Icons.person,
                    size: 30,
                    color: theme.colorScheme.primary,
                  ),
                ),
                const SizedBox(height: 12),
                Text(
                  user?.firstName != null && user?.lastName != null
                      ? '${user!.firstName} ${user!.lastName}'
                      : 'Instructor',
                  style: theme.textTheme.titleMedium?.copyWith(
                    color: theme.colorScheme.onPrimary,
                    fontWeight: FontWeight.bold,
                  ),
                ),
                Text(
                  user?.email ?? '',
                  style: theme.textTheme.bodySmall?.copyWith(
                    color: theme.colorScheme.onPrimary.withOpacity(0.8),
                  ),
                ),
              ],
            ),
          ),
          
          // Navigation Items
          Expanded(
            child: ListView(
              padding: EdgeInsets.zero,
              children: [
                _buildDrawerItem(
                  icon: Icons.home_outlined,
                  title: 'Dashboard',
                  onTap: () {
                    Navigator.pop(context);
                  },
                  isSelected: true,
                ),
                _buildDrawerItem(
                  icon: Icons.school_outlined,
                  title: 'My Courses',
                  onTap: () {
                    Navigator.pop(context);
                    context.pushCourses();
                  },
                ),
                _buildDrawerItem(
                  icon: Icons.people_outlined,
                  title: 'Students',
                  onTap: () {
                    Navigator.pop(context);
                    context.pushStudents();
                  },
                ),
                _buildDrawerItem(
                  icon: Icons.analytics_outlined,
                  title: 'Analytics',
                  onTap: () {
                    Navigator.pop(context);
                    context.pushAnalytics();
                  },
                ),
                const Divider(),
                _buildDrawerItem(
                  icon: Icons.person_outlined,
                  title: 'Profile',
                  onTap: () {
                    Navigator.pop(context);
                    context.pushProfile();
                  },
                ),
                _buildDrawerItem(
                  icon: Icons.settings_outlined,
                  title: 'Settings',
                  onTap: () {
                    Navigator.pop(context);
                    context.pushSettings();
                  },
                ),
              ],
            ),
          ),
          
          // Logout Button
          Container(
            padding: const EdgeInsets.all(16),
            child: CustomButton.outline(
              text: 'Sign Out',
              icon: Icons.logout,
              onPressed: () async {
                Navigator.pop(context);
                await ref.read(authProvider.notifier).logout();
                if (context.mounted) {
                  context.go(AppRoutes.login);
                }
              },
            ),
          ),
        ],
      ),
    );
  }
  
  Widget _buildDrawerItem({
    required IconData icon,
    required String title,
    required VoidCallback onTap,
    bool isSelected = false,
  }) {
    final theme = Theme.of(context);
    
    return ListTile(
      leading: Icon(
        icon,
        color: isSelected ? theme.colorScheme.primary : null,
      ),
      title: Text(
        title,
        style: TextStyle(
          color: isSelected ? theme.colorScheme.primary : null,
          fontWeight: isSelected ? FontWeight.w600 : null,
        ),
      ),
      selected: isSelected,
      selectedTileColor: theme.colorScheme.primary.withOpacity(0.1),
      onTap: onTap,
    );
  }
  
  Widget _buildWelcomeSection(ThemeData theme, dynamic user) {
    final now = DateTime.now();
    final hour = now.hour;
    String greeting;
    
    if (hour < 12) {
      greeting = 'Good Morning';
    } else if (hour < 17) {
      greeting = 'Good Afternoon';
    } else {
      greeting = 'Good Evening';
    }
    
    return Container(
      width: double.infinity,
      padding: const EdgeInsets.all(20),
      decoration: BoxDecoration(
        gradient: LinearGradient(
          colors: [
            theme.colorScheme.primary,
            theme.colorScheme.primary.withOpacity(0.8),
          ],
          begin: Alignment.topLeft,
          end: Alignment.bottomRight,
        ),
        borderRadius: BorderRadius.circular(16),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            '$greeting,',
            style: theme.textTheme.headlineSmall?.copyWith(
              color: theme.colorScheme.onPrimary,
              fontWeight: FontWeight.bold,
            ),
          ),
          Text(
            user?.firstName ?? 'Instructor',
            style: theme.textTheme.headlineMedium?.copyWith(
              color: theme.colorScheme.onPrimary,
              fontWeight: FontWeight.w300,
            ),
          ),
          const SizedBox(height: 8),
          Text(
            'Ready to inspire and educate today?',
            style: theme.textTheme.bodyLarge?.copyWith(
              color: theme.colorScheme.onPrimary.withOpacity(0.9),
            ),
          ),
        ],
      ),
    );
  }
  
  Widget _buildDashboardCards(ThemeData theme) {
    final analyticsState = ref.watch(analyticsProvider);
    final courseState = ref.watch(courseProvider);
    final studentState = ref.watch(studentProvider);
    
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(
          'Quick Overview',
          style: theme.textTheme.titleLarge?.copyWith(
            fontWeight: FontWeight.bold,
          ),
        ),
        const SizedBox(height: 16),
        GridView.count(
          shrinkWrap: true,
          physics: const NeverScrollableScrollPhysics(),
          crossAxisCount: 2,
          crossAxisSpacing: 16,
          mainAxisSpacing: 16,
          childAspectRatio: 1.2,
          children: [
            DashboardCard(
              title: 'Active Courses',
              value: analyticsState.analyticsOverview?.totalCourses.toString() ?? '0',
              icon: Icons.school,
              color: Colors.blue,
              onTap: () => context.pushCourses(),
              isLoading: analyticsState.isLoading,
            ),
            DashboardCard(
              title: 'Total Students',
              value: analyticsState.analyticsOverview?.totalActiveStudents.toString() ?? '0',
              icon: Icons.people,
              color: Colors.green,
              onTap: () => context.pushStudents(),
              isLoading: analyticsState.isLoading,
            ),
            DashboardCard(
              title: 'Enrollments',
              value: analyticsState.analyticsOverview?.totalEnrollments.toString() ?? '0',
              icon: Icons.assignment,
              color: Colors.orange,
              onTap: () => context.pushStudents(),
              isLoading: analyticsState.isLoading,
            ),
            DashboardCard(
              title: 'Avg Rating',
              value: analyticsState.analyticsOverview?.averageRating.toStringAsFixed(1) ?? '0.0',
              icon: Icons.star,
              color: Colors.purple,
              onTap: () => context.pushAnalytics(),
              isLoading: analyticsState.isLoading,
            ),
          ],
        ),
      ],
    );
  }
}