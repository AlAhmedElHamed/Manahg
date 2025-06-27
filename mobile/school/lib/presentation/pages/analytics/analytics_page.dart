import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../data/providers/analytics_provider.dart';
import '../../widgets/common/loading_overlay.dart';
import '../../widgets/analytics/analytics_card.dart';
import '../../widgets/analytics/chart_widget.dart';
import '../../widgets/analytics/metric_card.dart';

// Mock data classes
class AnalyticsData {
  final String title;
  final double value;
  final double? previousValue;
  final String unit;
  final IconData icon;
  final Color color;
  final List<ChartDataPoint>? chartData;

  const AnalyticsData({
    required this.title,
    required this.value,
    this.previousValue,
    required this.unit,
    required this.icon,
    required this.color,
    this.chartData,
  });

  double get changePercentage {
    if (previousValue == null || previousValue == 0) return 0;
    return ((value - previousValue!) / previousValue!) * 100;
  }

  bool get isPositiveChange => changePercentage >= 0;
}

class ChartDataPoint {
  final String label;
  final double value;
  final DateTime? date;

  const ChartDataPoint({
    required this.label,
    required this.value,
    this.date,
  });
}

class RevenueData {
  final DateTime date;
  final double amount;
  final String source;

  const RevenueData({
    required this.date,
    required this.amount,
    required this.source,
  });
}

enum AnalyticsTimeRange {
  today,
  week,
  month,
  quarter,
  year,
}

enum AnalyticsCategory {
  overview,
  students,
  courses,
  revenue,
  engagement,
}

class AnalyticsPage extends ConsumerStatefulWidget {
  const AnalyticsPage({super.key});

  @override
  ConsumerState<AnalyticsPage> createState() => _AnalyticsPageState();
}

class _AnalyticsPageState extends ConsumerState<AnalyticsPage>
    with TickerProviderStateMixin {
  late TabController _tabController;
  AnalyticsTimeRange _selectedTimeRange = AnalyticsTimeRange.month;
  bool _isLoading = false;

  // Mock analytics data
  final Map<AnalyticsTimeRange, List<AnalyticsData>> _analyticsData = {
    AnalyticsTimeRange.month: [
      AnalyticsData(
        title: 'Total Students',
        value: 1250,
        previousValue: 1180,
        unit: 'students',
        icon: Icons.people,
        color: Colors.blue,
        chartData: [
          ChartDataPoint(label: 'Week 1', value: 1180),
          ChartDataPoint(label: 'Week 2', value: 1200),
          ChartDataPoint(label: 'Week 3', value: 1230),
          ChartDataPoint(label: 'Week 4', value: 1250),
        ],
      ),
      AnalyticsData(
        title: 'Active Courses',
        value: 45,
        previousValue: 42,
        unit: 'courses',
        icon: Icons.school,
        color: Colors.green,
      ),
      AnalyticsData(
        title: 'Revenue',
        value: 15750,
        previousValue: 14200,
        unit: '\$',
        icon: Icons.attach_money,
        color: Colors.orange,
        chartData: [
          ChartDataPoint(label: 'Week 1', value: 3200),
          ChartDataPoint(label: 'Week 2', value: 3800),
          ChartDataPoint(label: 'Week 3', value: 4250),
          ChartDataPoint(label: 'Week 4', value: 4500),
        ],
      ),
      AnalyticsData(
        title: 'Completion Rate',
        value: 78.5,
        previousValue: 75.2,
        unit: '%',
        icon: Icons.trending_up,
        color: Colors.purple,
      ),
      AnalyticsData(
        title: 'New Enrollments',
        value: 89,
        previousValue: 76,
        unit: 'enrollments',
        icon: Icons.person_add,
        color: Colors.teal,
      ),
      AnalyticsData(
        title: 'Average Rating',
        value: 4.7,
        previousValue: 4.5,
        unit: '★',
        icon: Icons.star,
        color: Colors.amber,
      ),
    ],
  };

  @override
  void initState() {
    super.initState();
    _tabController = TabController(length: 5, vsync: this);
    _loadAnalyticsData();
  }
  
  Future<void> _loadAnalyticsData() async {
    try {
      await ref.read(analyticsProvider.notifier).loadDashboardData();
      await ref.read(analyticsProvider.notifier).loadRevenueData();
      await ref.read(analyticsProvider.notifier).loadStudentEngagement();
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text('Failed to load analytics data: $e'),
            backgroundColor: Theme.of(context).colorScheme.error,
          ),
        );
      }
    }
  }

  @override
  void dispose() {
    _tabController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final analyticsState = ref.watch(analyticsProvider);
    
    return Scaffold(
      appBar: _buildAppBar(),
      body: LoadingOverlay(
        isLoading: _isLoading,
        child: analyticsState.when(
          data: (data) => Column(
            children: [
              _buildTimeRangeSelector(),
              _buildTabBar(),
              Expanded(
                child: TabBarView(
                  controller: _tabController,
                  children: [
                    _buildOverviewTab(data),
                    _buildStudentsTab(data),
                    _buildCoursesTab(data),
                    _buildRevenueTab(data),
                    _buildEngagementTab(data),
                  ],
                ),
              ),
            ],
          ),
          loading: () => const Center(
            child: CircularProgressIndicator(),
          ),
          error: (error, stack) => Center(
            child: Column(
              mainAxisAlignment: MainAxisAlignment.center,
              children: [
                Icon(
                  Icons.error_outline,
                  size: 64,
                  color: Theme.of(context).colorScheme.error,
                ),
                const SizedBox(height: 16),
                Text(
                  'Failed to load analytics data',
                  style: Theme.of(context).textTheme.headlineSmall,
                ),
                const SizedBox(height: 8),
                Text(
                  error.toString(),
                  style: Theme.of(context).textTheme.bodyMedium,
                  textAlign: TextAlign.center,
                ),
                const SizedBox(height: 16),
                ElevatedButton(
                  onPressed: _refreshAnalytics,
                  child: const Text('Retry'),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }

  PreferredSizeWidget _buildAppBar() {
    return AppBar(
      title: const Text('Analytics'),
      actions: [
        IconButton(
          icon: const Icon(Icons.refresh),
          onPressed: _refreshAnalytics,
        ),
        PopupMenuButton<String>(
          icon: const Icon(Icons.more_vert),
          onSelected: (value) {
            switch (value) {
              case 'export':
                _exportAnalytics();
                break;
              case 'share':
                _shareAnalytics();
                break;
              case 'settings':
                _showAnalyticsSettings();
                break;
            }
          },
          itemBuilder: (context) => [
            const PopupMenuItem(
              value: 'export',
              child: Row(
                children: [
                  Icon(Icons.file_download),
                  SizedBox(width: 8),
                  Text('Export Data'),
                ],
              ),
            ),
            const PopupMenuItem(
              value: 'share',
              child: Row(
                children: [
                  Icon(Icons.share),
                  SizedBox(width: 8),
                  Text('Share Report'),
                ],
              ),
            ),
            const PopupMenuItem(
              value: 'settings',
              child: Row(
                children: [
                  Icon(Icons.settings),
                  SizedBox(width: 8),
                  Text('Settings'),
                ],
              ),
            ),
          ],
        ),
      ],
    );
  }

  Widget _buildTimeRangeSelector() {
    return Container(
      padding: const EdgeInsets.all(16),
      child: SingleChildScrollView(
        scrollDirection: Axis.horizontal,
        child: Row(
          children: AnalyticsTimeRange.values.map((range) {
            final isSelected = _selectedTimeRange == range;
            return Padding(
              padding: const EdgeInsets.only(right: 8),
              child: FilterChip(
                label: Text(_getTimeRangeLabel(range)),
                selected: isSelected,
                onSelected: (selected) {
                  if (selected) {
                    setState(() {
                      _selectedTimeRange = range;
                    });
                    _refreshAnalytics();
                  }
                },
                backgroundColor: Theme.of(context).colorScheme.surface,
                selectedColor: Theme.of(context).colorScheme.primary,
                checkmarkColor: Theme.of(context).colorScheme.onPrimary,
                labelStyle: TextStyle(
                  color: isSelected
                      ? Theme.of(context).colorScheme.onPrimary
                      : Theme.of(context).colorScheme.onSurface,
                  fontWeight: isSelected ? FontWeight.w600 : FontWeight.normal,
                ),
              ),
            );
          }).toList(),
        ),
      ),
    );
  }

  Widget _buildTabBar() {
    return Container(
      color: Theme.of(context).colorScheme.surface,
      child: TabBar(
        controller: _tabController,
        tabs: const [
          Tab(
            icon: Icon(Icons.dashboard, size: 20),
            text: 'Overview',
          ),
          Tab(
            icon: Icon(Icons.people, size: 20),
            text: 'Students',
          ),
          Tab(
            icon: Icon(Icons.school, size: 20),
            text: 'Courses',
          ),
          Tab(
            icon: Icon(Icons.attach_money, size: 20),
            text: 'Revenue',
          ),
          Tab(
            icon: Icon(Icons.trending_up, size: 20),
            text: 'Engagement',
          ),
        ],
        isScrollable: true,
        labelColor: Theme.of(context).colorScheme.primary,
        unselectedLabelColor: Theme.of(context).colorScheme.onSurface.withOpacity(0.6),
        indicatorColor: Theme.of(context).colorScheme.primary,
      ),
    );
  }

  Widget _buildOverviewTab(AnalyticsData data) {
    return RefreshIndicator(
      onRefresh: _refreshAnalytics,
      child: SingleChildScrollView(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            _buildMetricsGrid(data),
            const SizedBox(height: 24),
            _buildRevenueChart(data),
            const SizedBox(height: 24),
            _buildStudentGrowthChart(data),
            const SizedBox(height: 24),
            _buildTopPerformingCourses(data),
          ],
        ),
      ),
    );
  }

  Widget _buildStudentsTab(AnalyticsData data) {
    return RefreshIndicator(
      onRefresh: _refreshAnalytics,
      child: SingleChildScrollView(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            _buildStudentMetrics(data),
            const SizedBox(height: 24),
            _buildStudentDemographics(data),
            const SizedBox(height: 24),
            _buildStudentActivity(data),
          ],
        ),
      ),
    );
  }

  Widget _buildCoursesTab(AnalyticsData data) {
    return RefreshIndicator(
      onRefresh: _refreshAnalytics,
      child: SingleChildScrollView(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            _buildCourseMetrics(data),
            const SizedBox(height: 24),
            _buildCoursePerformance(data),
            const SizedBox(height: 24),
            _buildCourseCompletion(data),
          ],
        ),
      ),
    );
  }

  Widget _buildRevenueTab(AnalyticsData data) {
    return RefreshIndicator(
      onRefresh: _refreshAnalytics,
      child: SingleChildScrollView(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            _buildRevenueMetrics(data),
            const SizedBox(height: 24),
            _buildRevenueBreakdown(data),
            const SizedBox(height: 24),
            _buildRevenueProjection(data),
          ],
        ),
      ),
    );
  }

  Widget _buildEngagementTab(AnalyticsData data) {
    return RefreshIndicator(
      onRefresh: _refreshAnalytics,
      child: SingleChildScrollView(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            _buildEngagementMetrics(data),
            const SizedBox(height: 24),
            _buildEngagementTrends(data),
            const SizedBox(height: 24),
            _buildUserBehavior(data),
          ],
        ),
      ),
    );
  }

  Widget _buildMetricsGrid() {
    return GridView.builder(
      shrinkWrap: true,
      physics: const NeverScrollableScrollPhysics(),
      gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
        crossAxisCount: 2,
        childAspectRatio: 1.2,
        crossAxisSpacing: 16,
        mainAxisSpacing: 16,
      ),
      itemCount: _currentAnalyticsData.length,
      itemBuilder: (context, index) {
        final data = _currentAnalyticsData[index];
        return MetricCard(
          title: data.title,
          value: data.value,
          unit: data.unit,
          icon: data.icon,
          color: data.color,
          changePercentage: data.changePercentage,
          isPositiveChange: data.isPositiveChange,
        );
      },
    );
  }

  Widget _buildRevenueChart() {
    final revenueData = _currentAnalyticsData
        .firstWhere((data) => data.title == 'Revenue', orElse: () => _currentAnalyticsData.first);
    
    return AnalyticsCard(
      title: 'Revenue Trend',
      child: ChartWidget(
        data: revenueData.chartData ?? [],
        type: ChartType.line,
        color: revenueData.color,
      ),
    );
  }

  Widget _buildStudentGrowthChart() {
    final studentData = _currentAnalyticsData
        .firstWhere((data) => data.title == 'Total Students', orElse: () => _currentAnalyticsData.first);
    
    return AnalyticsCard(
      title: 'Student Growth',
      child: ChartWidget(
        data: studentData.chartData ?? [],
        type: ChartType.bar,
        color: studentData.color,
      ),
    );
  }

  Widget _buildTopPerformingCourses() {
    return AnalyticsCard(
      title: 'Top Performing Courses',
      child: Column(
        children: [
          _buildCourseRankingItem('Flutter Development', 4.8, 245, Colors.blue),
          _buildCourseRankingItem('React Native Basics', 4.7, 189, Colors.green),
          _buildCourseRankingItem('UI/UX Design', 4.6, 156, Colors.purple),
          _buildCourseRankingItem('Python Programming', 4.5, 134, Colors.orange),
        ],
      ),
    );
  }

  Widget _buildCourseRankingItem(String title, double rating, int students, Color color) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 8),
      child: Row(
        children: [
          Container(
            width: 4,
            height: 40,
            decoration: BoxDecoration(
              color: color,
              borderRadius: BorderRadius.circular(2),
            ),
          ),
          const SizedBox(width: 12),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  title,
                  style: Theme.of(context).textTheme.titleSmall?.copyWith(
                    fontWeight: FontWeight.w600,
                  ),
                ),
                Text(
                  '$students students',
                  style: Theme.of(context).textTheme.bodySmall?.copyWith(
                    color: Theme.of(context).colorScheme.onSurface.withOpacity(0.7),
                  ),
                ),
              ],
            ),
          ),
          Row(
            children: [
              const Icon(Icons.star, size: 16, color: Colors.amber),
              const SizedBox(width: 4),
              Text(
                rating.toString(),
                style: Theme.of(context).textTheme.titleSmall?.copyWith(
                  fontWeight: FontWeight.w600,
                ),
              ),
            ],
          ),
        ],
      ),
    );
  }

  Widget _buildStudentMetrics() {
    return const Text('Student metrics coming soon...');
  }

  Widget _buildStudentDemographics() {
    return const Text('Student demographics coming soon...');
  }

  Widget _buildStudentActivity() {
    return const Text('Student activity coming soon...');
  }

  Widget _buildCourseMetrics() {
    return const Text('Course metrics coming soon...');
  }

  Widget _buildCoursePerformance() {
    return const Text('Course performance coming soon...');
  }

  Widget _buildCourseCompletion() {
    return const Text('Course completion coming soon...');
  }

  Widget _buildRevenueMetrics() {
    return const Text('Revenue metrics coming soon...');
  }

  Widget _buildRevenueBreakdown() {
    return const Text('Revenue breakdown coming soon...');
  }

  Widget _buildRevenueProjection() {
    return const Text('Revenue projection coming soon...');
  }

  Widget _buildEngagementMetrics() {
    return const Text('Engagement metrics coming soon...');
  }

  Widget _buildEngagementTrends() {
    return const Text('Engagement trends coming soon...');
  }

  Widget _buildUserBehavior() {
    return const Text('User behavior coming soon...');
  }

  String _getTimeRangeLabel(AnalyticsTimeRange range) {
    switch (range) {
      case AnalyticsTimeRange.today:
        return 'Today';
      case AnalyticsTimeRange.week:
        return 'This Week';
      case AnalyticsTimeRange.month:
        return 'This Month';
      case AnalyticsTimeRange.quarter:
        return 'This Quarter';
      case AnalyticsTimeRange.year:
        return 'This Year';
    }
  }

  Future<void> _refreshAnalytics() async {
    setState(() {
      _isLoading = true;
    });
    
    try {
      await _loadAnalyticsData();
    } finally {
      if (mounted) {
        setState(() {
          _isLoading = false;
        });
      }
    }
  }

  void _exportAnalytics() {
    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(content: Text('Export feature coming soon!')),
    );
  }

  void _shareAnalytics() {
    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(content: Text('Share feature coming soon!')),
    );
  }

  void _showAnalyticsSettings() {
    showModalBottomSheet(
      context: context,
      builder: (context) => Container(
        padding: const EdgeInsets.all(16),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            ListTile(
              leading: const Icon(Icons.notifications),
              title: const Text('Analytics Notifications'),
              trailing: Switch(
                value: true,
                onChanged: (value) {},
              ),
            ),
            ListTile(
              leading: const Icon(Icons.schedule),
              title: const Text('Auto-refresh'),
              trailing: Switch(
                value: false,
                onChanged: (value) {},
              ),
            ),
            ListTile(
              leading: const Icon(Icons.visibility),
              title: const Text('Show Detailed Metrics'),
              trailing: Switch(
                value: true,
                onChanged: (value) {},
              ),
            ),
          ],
        ),
      ),
    );
  }
}