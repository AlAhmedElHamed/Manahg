import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../providers/analytics_provider.dart';
import '../../../data/models/analytics_model.dart';
import '../../widgets/analytics/kpi_card.dart';
import '../../widgets/analytics/revenue_chart.dart';
import '../../widgets/analytics/user_engagement_chart.dart';
import '../../widgets/analytics/course_performance_chart.dart';
import '../../widgets/analytics/analytics_filter_bar.dart';
import '../../widgets/common/error_view.dart';
import '../../widgets/common/loading_view.dart';

class AnalyticsDashboardScreen extends ConsumerStatefulWidget {
  const AnalyticsDashboardScreen({Key? key}) : super(key: key);

  @override
  ConsumerState<AnalyticsDashboardScreen> createState() => _AnalyticsDashboardScreenState();
}

class _AnalyticsDashboardScreenState extends ConsumerState<AnalyticsDashboardScreen> {
  @override
  void initState() {
    super.initState();
    // Fetch data when screen initializes
    Future.microtask(() => ref.read(analyticsDashboardProvider.notifier).fetchDashboardData());
  }

  @override
  Widget build(BuildContext context) {
    final state = ref.watch(analyticsDashboardProvider);

    return Scaffold(
      appBar: AppBar(
        title: const Text('Analytics Dashboard'),
        elevation: 0,
      ),
      body: state.isLoading
          ? const LoadingView(message: 'Loading analytics data...')
          : state.failure != null
              ? ErrorView(
                  message: state.failure!.message,
                  onRetry: () => ref.read(analyticsDashboardProvider.notifier).fetchDashboardData(),
                )
              : _buildDashboard(context, state),
    );
  }

  Widget _buildDashboard(BuildContext context, AnalyticsDashboardState state) {
    if (state.dashboardData == null) {
      return const Center(child: Text('No data available'));
    }

    return RefreshIndicator(
      onRefresh: () => ref.read(analyticsDashboardProvider.notifier).fetchDashboardData(),
      child: SingleChildScrollView(
        physics: const AlwaysScrollableScrollPhysics(),
        padding: const EdgeInsets.all(16.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            AnalyticsFilterBar(
              currentFilters: state.filterOptions,
              onTimeRangeChanged: (timeRange) =>
                  ref.read(analyticsDashboardProvider.notifier).setTimeRange(timeRange),
              onDateRangeChanged: (startDate, endDate) =>
                  ref.read(analyticsDashboardProvider.notifier).setDateRange(startDate, endDate),
              onSchoolsChanged: (schoolIds) =>
                  ref.read(analyticsDashboardProvider.notifier).setSchoolIds(schoolIds),
              onCoursesChanged: (courseIds) =>
                  ref.read(analyticsDashboardProvider.notifier).setCourseIds(courseIds),
              onCountryChanged: (country) =>
                  ref.read(analyticsDashboardProvider.notifier).setCountry(country),
              onResetFilters: () => ref.read(analyticsDashboardProvider.notifier).resetFilters(),
            ),
            const SizedBox(height: 24),
            _buildKpiSection(state.dashboardData!.kpis),
            const SizedBox(height: 24),
            _buildRevenueSection(state.dashboardData!.revenue),
            const SizedBox(height: 24),
            _buildUserEngagementSection(state.dashboardData!.userEngagement),
            const SizedBox(height: 24),
            _buildCourseSection(state.dashboardData!.courses),
          ],
        ),
      ),
    );
  }

  Widget _buildKpiSection(List<KpiMetric> kpis) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        const Text(
          'Key Performance Indicators',
          style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
        ),
        const SizedBox(height: 16),
        GridView.builder(
          shrinkWrap: true,
          physics: const NeverScrollableScrollPhysics(),
          gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
            crossAxisCount: 2,
            crossAxisSpacing: 16,
            mainAxisSpacing: 16,
            childAspectRatio: 1.5,
          ),
          itemCount: kpis.length,
          itemBuilder: (context, index) {
            final kpi = kpis[index];
            return KpiCard(
              title: kpi.title,
              value: kpi.value,
              percentChange: kpi.percentChange,
              isPositive: kpi.isPositive,
              icon: _getKpiIcon(kpi.title),
            );
          },
        ),
      ],
    );
  }

  IconData _getKpiIcon(String kpiTitle) {
    final title = kpiTitle.toLowerCase();
    if (title.contains('revenue') || title.contains('sales')) {
      return Icons.attach_money;
    } else if (title.contains('user') || title.contains('student')) {
      return Icons.people;
    } else if (title.contains('course')) {
      return Icons.book;
    } else if (title.contains('completion')) {
      return Icons.check_circle;
    } else if (title.contains('retention')) {
      return Icons.repeat;
    } else {
      return Icons.analytics;
    }
  }

  Widget _buildRevenueSection(RevenueMetrics revenue) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        const Text(
          'Revenue',
          style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
        ),
        const SizedBox(height: 16),
        Container(
          height: 300,
          padding: const EdgeInsets.all(16),
          decoration: BoxDecoration(
            color: Colors.white,
            borderRadius: BorderRadius.circular(8),
            boxShadow: [
              BoxShadow(
                color: Colors.grey.withOpacity(0.1),
                spreadRadius: 1,
                blurRadius: 2,
                offset: const Offset(0, 1),
              ),
            ],
          ),
          child: RevenueChart(
            totalRevenue: revenue.totalRevenue,
            revenueByPeriod: revenue.revenueByPeriod,
          ),
        ),
        const SizedBox(height: 16),
        _buildRevenueStats(revenue),
      ],
    );
  }

  Widget _buildRevenueStats(RevenueMetrics revenue) {
    return Row(
      children: [
        Expanded(
          child: _buildStatCard(
            'Total Revenue',
            '\$${revenue.totalRevenue.toStringAsFixed(2)}',
            Icons.attach_money,
            Colors.green,
          ),
        ),
        const SizedBox(width: 16),
        Expanded(
          child: _buildStatCard(
            'Average Order Value',
            '\$${revenue.averageOrderValue.toStringAsFixed(2)}',
            Icons.shopping_cart,
            Colors.blue,
          ),
        ),
      ],
    );
  }

  Widget _buildUserEngagementSection(UserEngagementMetrics engagement) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        const Text(
          'User Engagement',
          style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
        ),
        const SizedBox(height: 16),
        Container(
          height: 300,
          padding: const EdgeInsets.all(16),
          decoration: BoxDecoration(
            color: Colors.white,
            borderRadius: BorderRadius.circular(8),
            boxShadow: [
              BoxShadow(
                color: Colors.grey.withOpacity(0.1),
                spreadRadius: 1,
                blurRadius: 2,
                offset: const Offset(0, 1),
              ),
            ],
          ),
          child: UserEngagementChart(
            activeUsers: engagement.activeUsers,
            newUsers: engagement.newUsers,
            usersByPeriod: engagement.usersByPeriod,
          ),
        ),
        const SizedBox(height: 16),
        _buildEngagementStats(engagement),
      ],
    );
  }

  Widget _buildEngagementStats(UserEngagementMetrics engagement) {
    return Row(
      children: [
        Expanded(
          child: _buildStatCard(
            'Active Users',
            engagement.activeUsers.toString(),
            Icons.person,
            Colors.blue,
          ),
        ),
        const SizedBox(width: 16),
        Expanded(
          child: _buildStatCard(
            'New Users',
            engagement.newUsers.toString(),
            Icons.person_add,
            Colors.green,
          ),
        ),
        const SizedBox(width: 16),
        Expanded(
          child: _buildStatCard(
            'Retention Rate',
            '${engagement.retentionRate.toStringAsFixed(1)}%',
            Icons.repeat,
            Colors.orange,
          ),
        ),
      ],
    );
  }

  Widget _buildCourseSection(CourseMetrics courses) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        const Text(
          'Course Performance',
          style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
        ),
        const SizedBox(height: 16),
        Container(
          height: 300,
          padding: const EdgeInsets.all(16),
          decoration: BoxDecoration(
            color: Colors.white,
            borderRadius: BorderRadius.circular(8),
            boxShadow: [
              BoxShadow(
                color: Colors.grey.withOpacity(0.1),
                spreadRadius: 1,
                blurRadius: 2,
                offset: const Offset(0, 1),
              ),
            ],
          ),
          child: CoursePerformanceChart(
            topCourses: courses.topPerformingCourses,
          ),
        ),
        const SizedBox(height: 16),
        _buildCourseStats(courses),
      ],
    );
  }

  Widget _buildCourseStats(CourseMetrics courses) {
    return Row(
      children: [
        Expanded(
          child: _buildStatCard(
            'Total Enrollments',
            courses.totalEnrollments.toString(),
            Icons.school,
            Colors.purple,
          ),
        ),
        const SizedBox(width: 16),
        Expanded(
          child: _buildStatCard(
            'Completion Rate',
            '${courses.averageCompletionRate.toStringAsFixed(1)}%',
            Icons.check_circle,
            Colors.green,
          ),
        ),
        const SizedBox(width: 16),
        Expanded(
          child: _buildStatCard(
            'Avg. Rating',
            courses.averageRating.toStringAsFixed(1),
            Icons.star,
            Colors.amber,
          ),
        ),
      ],
    );
  }

  Widget _buildStatCard(String title, String value, IconData icon, Color color) {
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(8),
        boxShadow: [
          BoxShadow(
            color: Colors.grey.withOpacity(0.1),
            spreadRadius: 1,
            blurRadius: 2,
            offset: const Offset(0, 1),
          ),
        ],
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Icon(icon, color: color, size: 20),
              const SizedBox(width: 8),
              Expanded(
                child: Text(
                  title,
                  style: TextStyle(fontSize: 14, color: Colors.grey[600]),
                  overflow: TextOverflow.ellipsis,
                ),
              ),
            ],
          ),
          const SizedBox(height: 8),
          Text(
            value,
            style: const TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
          ),
        ],
      ),
    );
  }
}