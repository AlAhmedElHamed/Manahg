import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../data/models/school_model.dart';
import '../providers/school_provider.dart';
import '../widgets/custom_app_bar.dart';
import '../widgets/custom_button.dart';
import '../widgets/loading_indicator.dart';
import '../widgets/error_message.dart';
import 'school_subscription_page.dart';

class SchoolDetailPage extends StatefulWidget {
  final String schoolId;

  const SchoolDetailPage({Key? key, required this.schoolId}) : super(key: key);

  @override
  _SchoolDetailPageState createState() => _SchoolDetailPageState();
}

class _SchoolDetailPageState extends State<SchoolDetailPage> with SingleTickerProviderStateMixin {
  late TabController _tabController;
  bool _isLoading = false;

  @override
  void initState() {
    super.initState();
    _tabController = TabController(length: 3, vsync: this);
    WidgetsBinding.instance.addPostFrameCallback((_) {
      _loadSchoolDetails();
    });
  }

  Future<void> _loadSchoolDetails() async {
    final schoolProvider = Provider.of<SchoolProvider>(context, listen: false);
    await schoolProvider.getSchoolDetails(widget.schoolId);
  }

  Future<void> _toggleSchoolStatus(SchoolModel school) async {
    setState(() {
      _isLoading = true;
    });

    try {
      final schoolProvider = Provider.of<SchoolProvider>(context, listen: false);
      await schoolProvider.changeSchoolStatus(school.id, !school.isActive);
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text('School status updated successfully')),
      );
    } catch (e) {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text('Failed to update school status: $e')),
      );
    } finally {
      setState(() {
        _isLoading = false;
      });
    }
  }

  Future<void> _deleteSchool(String schoolId) async {
    final confirmed = await showDialog<bool>(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('Delete School'),
        content: const Text(
          'Are you sure you want to delete this school? This action cannot be undone and will remove all associated data.',
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context, false),
            child: const Text('Cancel'),
          ),
          TextButton(
            onPressed: () => Navigator.pop(context, true),
            style: TextButton.styleFrom(foregroundColor: Colors.red),
            child: const Text('Delete'),
          ),
        ],
      ),
    );

    if (confirmed == true) {
      setState(() {
        _isLoading = true;
      });

      try {
        final schoolProvider = Provider.of<SchoolProvider>(context, listen: false);
        await schoolProvider.deleteSchool(schoolId);
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text('School deleted successfully')),
        );
        Navigator.pop(context); // Return to school list
      } catch (e) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('Failed to delete school: $e')),
        );
        setState(() {
          _isLoading = false;
        });
      }
    }
  }

  void _navigateToSubscriptionPage(BuildContext context, SchoolModel school) {
    Navigator.push(
      context,
      MaterialPageRoute(
        builder: (context) => SchoolSubscriptionPage(school: school),
      ),
    ).then((_) {
      // Refresh school details when returning from subscription page
      _loadSchoolDetails();
    });
  }

  @override
  void dispose() {
    _tabController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: CustomAppBar(
        title: 'School Details',
        showBackButton: true,
      ),
      body: Consumer<SchoolProvider>(builder: (context, provider, _) {
        if (provider.loadingStatus == SchoolLoadingStatus.loading && provider.currentSchool == null) {
          return const Center(child: LoadingIndicator());
        }

        if (provider.loadingStatus == SchoolLoadingStatus.error) {
          return Center(
            child: ErrorMessage(
              message: provider.errorMessage ?? 'Failed to load school details',
              onRetry: _loadSchoolDetails,
            ),
          );
        }

        final school = provider.currentSchool;
        if (school == null) {
          return const Center(child: Text('School not found'));
        }

        return Stack(
          children: [
            Column(
              children: [
                _buildSchoolHeader(school),
                TabBar(
                  controller: _tabController,
                  tabs: const [
                    Tab(text: 'Overview'),
                    Tab(text: 'Usage'),
                    Tab(text: 'Admins'),
                  ],
                ),
                Expanded(
                  child: TabBarView(
                    controller: _tabController,
                    children: [
                      _buildOverviewTab(school),
                      _buildUsageTab(school),
                      _buildAdminsTab(school),
                    ],
                  ),
                ),
              ],
            ),
            if (_isLoading)
              Container(
                color: Colors.black.withOpacity(0.3),
                child: const Center(child: CircularProgressIndicator()),
              ),
          ],
        );
      }),
      bottomNavigationBar: Consumer<SchoolProvider>(builder: (context, provider, _) {
        final school = provider.currentSchool;
        if (school == null) return const SizedBox.shrink();

        return BottomAppBar(
          child: Padding(
            padding: const EdgeInsets.symmetric(horizontal: 16.0, vertical: 8.0),
            child: Row(
              mainAxisAlignment: MainAxisAlignment.spaceEvenly,
              children: [
                Expanded(
                  child: CustomButton(
                    text: school.isActive ? 'Deactivate' : 'Activate',
                    icon: school.isActive ? Icons.block : Icons.check_circle,
                    color: school.isActive ? Colors.orange : Colors.green,
                    onPressed: () => _toggleSchoolStatus(school),
                  ),
                ),
                const SizedBox(width: 8),
                Expanded(
                  child: CustomButton(
                    text: 'Subscription',
                    icon: Icons.card_membership,
                    color: Colors.blue,
                    onPressed: () => _navigateToSubscriptionPage(context, school),
                  ),
                ),
                const SizedBox(width: 8),
                Expanded(
                  child: CustomButton(
                    text: 'Delete',
                    icon: Icons.delete,
                    color: Colors.red,
                    onPressed: () => _deleteSchool(school.id),
                  ),
                ),
              ],
            ),
          ),
        );
      }),
    );
  }

  Widget _buildSchoolHeader(SchoolModel school) {
    return Container(
      padding: const EdgeInsets.all(16.0),
      color: Theme.of(context).primaryColor.withOpacity(0.1),
      child: Column(
        children: [
          Row(
            children: [
              CircleAvatar(
                radius: 30,
                backgroundColor: Theme.of(context).primaryColor,
                child: school.logo != null && school.logo!.isNotEmpty
                    ? Image.network(school.logo!)
                    : Text(
                        school.name.substring(0, 1).toUpperCase(),
                        style: const TextStyle(fontSize: 24, color: Colors.white),
                      ),
              ),
              const SizedBox(width: 16),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      school.name,
                      style: const TextStyle(fontSize: 20, fontWeight: FontWeight.bold),
                    ),
                    Text(
                      school.domain,
                      style: TextStyle(color: Colors.grey[600]),
                    ),
                    const SizedBox(height: 4),
                    Row(
                      children: [
                        Container(
                          padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 2),
                          decoration: BoxDecoration(
                            color: school.isActive ? Colors.green[100] : Colors.red[100],
                            borderRadius: BorderRadius.circular(10),
                          ),
                          child: Text(
                            school.isActive ? 'Active' : 'Inactive',
                            style: TextStyle(
                              color: school.isActive ? Colors.green[800] : Colors.red[800],
                              fontSize: 12,
                            ),
                          ),
                        ),
                        const SizedBox(width: 8),
                        Container(
                          padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 2),
                          decoration: BoxDecoration(
                            color: Colors.blue[100],
                            borderRadius: BorderRadius.circular(10),
                          ),
                          child: Text(
                            school.subscriptionTier,
                            style: TextStyle(
                              color: Colors.blue[800],
                              fontSize: 12,
                            ),
                          ),
                        ),
                      ],
                    ),
                  ],
                ),
              ),
            ],
          ),
        ],
      ),
    );
  }

  Widget _buildOverviewTab(SchoolModel school) {
    return SingleChildScrollView(
      padding: const EdgeInsets.all(16.0),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const Text(
            'Basic Information',
            style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
          ),
          const SizedBox(height: 16),
          _buildInfoItem('School ID', school.id),
          _buildInfoItem('Name', school.name),
          _buildInfoItem('Domain', school.domain),
          _buildInfoItem('Created At', _formatDate(school.createdAt)),
          _buildInfoItem('Last Updated', _formatDate(school.updatedAt)),
          const Divider(height: 32),
          const Text(
            'Contact Information',
            style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
          ),
          const SizedBox(height: 16),
          _buildInfoItem('Email', school.contactInfo.email),
          _buildInfoItem('Phone', school.contactInfo.phone),
          _buildInfoItem('Address', school.contactInfo.address),
          const Divider(height: 32),
          const Text(
            'Subscription',
            style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
          ),
          const SizedBox(height: 16),
          _buildInfoItem('Plan', school.subscriptionTier),
          _buildInfoItem('Status', school.isActive ? 'Active' : 'Inactive'),
          _buildInfoItem('Renewal Date', _formatDate(school.subscriptionRenewalDate)),
        ],
      ),
    );
  }

  Widget _buildUsageTab(SchoolModel school) {
    final usage = school.usageStatistics;
    return SingleChildScrollView(
      padding: const EdgeInsets.all(16.0),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const Text(
            'Resource Usage',
            style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
          ),
          const SizedBox(height: 16),
          _buildUsageCard(
            'Storage',
            usage.storageUsed,
            usage.storageLimit,
            'MB',
            Colors.blue,
          ),
          const SizedBox(height: 16),
          _buildUsageCard(
            'Bandwidth',
            usage.bandwidthUsed,
            usage.bandwidthLimit,
            'GB',
            Colors.green,
          ),
          const SizedBox(height: 16),
          _buildUsageCard(
            'Users',
            usage.activeUsers.toDouble(),
            usage.userLimit.toDouble(),
            'users',
            Colors.purple,
          ),
          const Divider(height: 32),
          const Text(
            'Activity',
            style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
          ),
          const SizedBox(height: 16),
          _buildInfoItem('Last Active', _formatDate(usage.lastActiveDate)),
          _buildInfoItem('Active Courses', usage.activeCourses.toString()),
          _buildInfoItem('Active Students', usage.activeStudents.toString()),
          const Divider(height: 32),
          const Text(
            'System Health',
            style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
          ),
          const SizedBox(height: 16),
          _buildHealthIndicator('API Response Time', usage.apiResponseTime, 'ms', 500),
          _buildHealthIndicator('Error Rate', usage.errorRate, '%', 5),
          _buildHealthIndicator('Uptime', usage.uptime, '%', 99),
        ],
      ),
    );
  }

  Widget _buildAdminsTab(SchoolModel school) {
    // This would typically fetch admin users from the school
    // For now, we'll use placeholder data
    final admins = [
      {'name': 'John Doe', 'email': 'john@${school.domain}', 'role': 'Owner'},
      {'name': 'Jane Smith', 'email': 'jane@${school.domain}', 'role': 'Admin'},
      {'name': 'Mike Johnson', 'email': 'mike@${school.domain}', 'role': 'Manager'},
    ];

    return Padding(
      padding: const EdgeInsets.all(16.0),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              const Text(
                'School Administrators',
                style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
              ),
              ElevatedButton.icon(
                icon: const Icon(Icons.person_add),
                label: const Text('Add Admin'),
                onPressed: () {
                  // Navigate to add admin page
                  ScaffoldMessenger.of(context).showSnackBar(
                    const SnackBar(content: Text('Add Admin functionality coming soon')),
                  );
                },
              ),
            ],
          ),
          const SizedBox(height: 16),
          Expanded(
            child: ListView.builder(
              itemCount: admins.length,
              itemBuilder: (context, index) {
                final admin = admins[index];
                return Card(
                  margin: const EdgeInsets.only(bottom: 8.0),
                  child: ListTile(
                    leading: CircleAvatar(
                      child: Text(admin['name']!.substring(0, 1)),
                    ),
                    title: Text(admin['name']!),
                    subtitle: Text(admin['email']!),
                    trailing: Chip(
                      label: Text(admin['role']!),
                      backgroundColor: _getRoleColor(admin['role']!),
                    ),
                    onTap: () {
                      // Navigate to admin details
                      ScaffoldMessenger.of(context).showSnackBar(
                        const SnackBar(content: Text('Admin details coming soon')),
                      );
                    },
                  ),
                );
              },
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildInfoItem(String label, String value) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 12.0),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          SizedBox(
            width: 120,
            child: Text(
              label,
              style: TextStyle(fontWeight: FontWeight.bold, color: Colors.grey[700]),
            ),
          ),
          Expanded(
            child: Text(
              value.isNotEmpty ? value : 'N/A',
              style: const TextStyle(fontSize: 16),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildUsageCard(String label, double used, double limit, String unit, Color color) {
    final percentage = limit > 0 ? (used / limit * 100).clamp(0, 100) : 0.0;
    
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(16.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Text(
                  label,
                  style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 16),
                ),
                Text(
                  '${used.toStringAsFixed(1)}/${limit.toStringAsFixed(1)} $unit',
                  style: const TextStyle(fontWeight: FontWeight.bold),
                ),
              ],
            ),
            const SizedBox(height: 8),
            LinearProgressIndicator(
              value: percentage / 100,
              backgroundColor: Colors.grey[200],
              valueColor: AlwaysStoppedAnimation<Color>(color),
              minHeight: 10,
            ),
            const SizedBox(height: 4),
            Text(
              '${percentage.toStringAsFixed(1)}% used',
              style: TextStyle(color: Colors.grey[600], fontSize: 12),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildHealthIndicator(String label, double value, String unit, double threshold) {
    final isGood = label == 'Uptime' ? value >= threshold : value <= threshold;
    final statusColor = isGood ? Colors.green : Colors.red;
    final statusText = isGood ? 'Good' : 'Warning';
    
    return Padding(
      padding: const EdgeInsets.only(bottom: 16.0),
      child: Row(
        children: [
          Expanded(
            flex: 3,
            child: Text(label, style: const TextStyle(fontWeight: FontWeight.w500)),
          ),
          Expanded(
            flex: 2,
            child: Text('${value.toStringAsFixed(1)} $unit'),
          ),
          Container(
            padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 2),
            decoration: BoxDecoration(
              color: statusColor.withOpacity(0.2),
              borderRadius: BorderRadius.circular(10),
            ),
            child: Text(
              statusText,
              style: TextStyle(color: statusColor, fontSize: 12),
            ),
          ),
        ],
      ),
    );
  }

  Color _getRoleColor(String role) {
    switch (role) {
      case 'Owner':
        return Colors.purple[100]!;
      case 'Admin':
        return Colors.blue[100]!;
      case 'Manager':
        return Colors.green[100]!;
      default:
        return Colors.grey[100]!;
    }
  }

  String _formatDate(DateTime? dateTime) {
    if (dateTime == null) return 'N/A';
    return '${dateTime.day}/${dateTime.month}/${dateTime.year}';
  }
}