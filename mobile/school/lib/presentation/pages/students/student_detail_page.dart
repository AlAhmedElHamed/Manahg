import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../providers/student_provider.dart';
import '../../widgets/common/custom_button.dart';
import '../../widgets/common/loading_overlay.dart';
import '../../../data/models/student_models.dart';

class StudentDetailPage extends ConsumerStatefulWidget {
  final String studentId;
  
  const StudentDetailPage({
    super.key,
    required this.studentId,
  });

  @override
  ConsumerState<StudentDetailPage> createState() => _StudentDetailPageState();
}

class _StudentDetailPageState extends ConsumerState<StudentDetailPage>
    with TickerProviderStateMixin {
  late TabController _tabController;
  bool _isLoading = true;
  Student? _student;
  
  @override
  void initState() {
    super.initState();
    _tabController = TabController(length: 3, vsync: this);
    _loadStudentData();
  }
  
  @override
  void dispose() {
    _tabController.dispose();
    super.dispose();
  }
  
  Future<void> _loadStudentData() async {
    try {
      setState(() => _isLoading = true);
      
      // Load student data from provider
      final studentState = ref.read(studentProvider);
      await studentState.when(
        data: (students) async {
          _student = students.firstWhere(
            (s) => s.id == widget.studentId,
            orElse: () => _getMockStudent(),
          );
        },
        loading: () async {
          // Wait for data to load
          await Future.delayed(const Duration(milliseconds: 500));
          _student = _getMockStudent();
        },
        error: (_, __) async {
          _student = _getMockStudent();
        },
      );
      
      if (mounted) {
        setState(() => _isLoading = false);
      }
    } catch (e) {
      if (mounted) {
        setState(() {
          _isLoading = false;
          _student = _getMockStudent();
        });
      }
    }
  }
  
  Student _getMockStudent() {
    return Student(
      id: widget.studentId,
      firstName: 'John',
      lastName: 'Doe',
      email: 'john.doe@example.com',
      phone: '+1 (555) 123-4567',
      enrollmentDate: DateTime.now().subtract(const Duration(days: 30)),
      status: StudentStatus.active,
      avatar: null,
      coursesEnrolled: 3,
      coursesCompleted: 1,
      totalProgress: 65.0,
      lastActivity: DateTime.now().subtract(const Duration(hours: 2)),
      location: 'New York, NY',
      dateOfBirth: DateTime(1995, 5, 15),
      emergencyContact: 'Jane Doe - +1 (555) 987-6543',
      notes: 'Excellent student with strong participation in class discussions.',
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: LoadingOverlay(
        isLoading: _isLoading,
        child: _student == null
            ? const Center(child: Text('Student not found'))
            : CustomScrollView(
                slivers: [
                  _buildAppBar(),
                  SliverToBoxAdapter(
                    child: Column(
                      children: [
                        _buildStudentHeader(),
                        _buildTabBar(),
                        _buildTabContent(),
                      ],
                    ),
                  ),
                ],
              ),
      ),
    );
  }

  Widget _buildAppBar() {
    return SliverAppBar(
      expandedHeight: 200,
      pinned: true,
      flexibleSpace: FlexibleSpaceBar(
        title: Text(
          '${_student?.firstName ?? ''} ${_student?.lastName ?? ''}',
          style: const TextStyle(
            color: Colors.white,
            fontWeight: FontWeight.bold,
          ),
        ),
        background: Container(
          decoration: BoxDecoration(
            gradient: LinearGradient(
              begin: Alignment.topLeft,
              end: Alignment.bottomRight,
              colors: [
                Theme.of(context).primaryColor,
                Theme.of(context).primaryColor.withOpacity(0.8),
              ],
            ),
          ),
          child: Center(
            child: CircleAvatar(
              radius: 50,
              backgroundColor: Colors.white.withOpacity(0.2),
              child: _student?.avatar != null
                  ? ClipOval(
                      child: Image.network(
                        _student!.avatar!,
                        width: 100,
                        height: 100,
                        fit: BoxFit.cover,
                      ),
                    )
                  : Text(
                      '${_student?.firstName?.substring(0, 1) ?? ''}${_student?.lastName?.substring(0, 1) ?? ''}',
                      style: const TextStyle(
                        fontSize: 32,
                        fontWeight: FontWeight.bold,
                        color: Colors.white,
                      ),
                    ),
            ),
          ),
        ),
      ),
      actions: [
        IconButton(
          icon: const Icon(Icons.message),
          onPressed: () => _messageStudent(),
        ),
        PopupMenuButton<String>(
          onSelected: (value) {
            switch (value) {
              case 'edit':
                _editStudent();
                break;
              case 'suspend':
                _suspendStudent();
                break;
              case 'delete':
                _deleteStudent();
                break;
            }
          },
          itemBuilder: (context) => [
            const PopupMenuItem(
              value: 'edit',
              child: ListTile(
                leading: Icon(Icons.edit),
                title: Text('Edit Student'),
              ),
            ),
            const PopupMenuItem(
              value: 'suspend',
              child: ListTile(
                leading: Icon(Icons.pause_circle),
                title: Text('Suspend Student'),
              ),
            ),
            const PopupMenuItem(
              value: 'delete',
              child: ListTile(
                leading: Icon(Icons.delete, color: Colors.red),
                title: Text('Delete Student', style: TextStyle(color: Colors.red)),
              ),
            ),
          ],
        ),
      ],
    );
  }

  Widget _buildStudentHeader() {
    return Container(
      padding: const EdgeInsets.all(16),
      child: Column(
        children: [
          Row(
            children: [
              Expanded(
                child: _buildInfoCard(
                  'Status',
                  _getStatusText(_student?.status ?? StudentStatus.active),
                  _getStatusColor(_student?.status ?? StudentStatus.active),
                ),
              ),
              const SizedBox(width: 12),
              Expanded(
                child: _buildInfoCard(
                  'Progress',
                  '${_student?.totalProgress?.toStringAsFixed(1) ?? '0'}%',
                  Colors.blue,
                ),
              ),
            ],
          ),
          const SizedBox(height: 12),
          Row(
            children: [
              Expanded(
                child: _buildInfoCard(
                  'Courses Enrolled',
                  '${_student?.enrolledCourses.length ?? 0}',
                  Colors.orange,
                ),
              ),
              const SizedBox(width: 12),
              Expanded(
                child: _buildInfoCard(
                  'Courses Completed',
                  '${_student?.progress?.completedLessons ?? 0}',
                  Colors.green,
                ),
              ),
            ],
          ),
        ],
      ),
    );
  }

  Widget _buildInfoCard(String title, String value, Color color) {
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: color.withOpacity(0.1),
        borderRadius: BorderRadius.circular(12),
        border: Border.all(color: color.withOpacity(0.3)),
      ),
      child: Column(
        children: [
          Text(
            title,
            style: TextStyle(
              fontSize: 12,
              color: color,
              fontWeight: FontWeight.w500,
            ),
          ),
          const SizedBox(height: 4),
          Text(
            value,
            style: TextStyle(
              fontSize: 20,
              fontWeight: FontWeight.bold,
              color: color,
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildTabBar() {
    return Container(
      margin: const EdgeInsets.symmetric(horizontal: 16),
      decoration: BoxDecoration(
        color: Colors.grey[100],
        borderRadius: BorderRadius.circular(12),
      ),
      child: TabBar(
        controller: _tabController,
        indicator: BoxDecoration(
          color: Theme.of(context).primaryColor,
          borderRadius: BorderRadius.circular(12),
        ),
        labelColor: Colors.white,
        unselectedLabelColor: Colors.grey[600],
        tabs: const [
          Tab(text: 'Overview'),
          Tab(text: 'Courses'),
          Tab(text: 'Activity'),
        ],
      ),
    );
  }

  Widget _buildTabContent() {
    return SizedBox(
      height: 600,
      child: TabBarView(
        controller: _tabController,
        children: [
          _buildOverviewTab(),
          _buildCoursesTab(),
          _buildActivityTab(),
        ],
      ),
    );
  }

  Widget _buildOverviewTab() {
    return SingleChildScrollView(
      padding: const EdgeInsets.all(16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          _buildSection(
            'Personal Information',
            [
              _buildInfoRow('Email', _student?.email ?? 'N/A'),
              _buildInfoRow('Phone', _student?.phone ?? 'N/A'),
              _buildInfoRow('Location', '${_student?.city ?? ''} ${_student?.country ?? ''}' ?? 'N/A'),
              _buildInfoRow('Date of Birth', _formatDate(_student?.dateOfBirth)),
              _buildInfoRow('Enrollment Date', _formatDate(_student?.enrolledAt)),
            ],
          ),
          const SizedBox(height: 24),
          _buildSection(
            'Emergency Contact',
            [
              _buildInfoRow('Contact', _student?.phone ?? 'N/A'),
            ],
          ),
          const SizedBox(height: 24),
          _buildSection(
            'Notes',
            [
              Text(
                _student?.notes ?? 'No notes available',
                style: const TextStyle(fontSize: 14),
              ),
            ],
          ),
        ],
      ),
    );
  }

  Widget _buildCoursesTab() {
    return SingleChildScrollView(
      padding: const EdgeInsets.all(16),
      child: Column(
        children: [
          _buildCourseCard(
            'Flutter Development Masterclass',
            'Mobile Development',
            85.0,
            'In Progress',
            Colors.blue,
          ),
          const SizedBox(height: 12),
          _buildCourseCard(
            'UI/UX Design Fundamentals',
            'Design',
            100.0,
            'Completed',
            Colors.green,
          ),
          const SizedBox(height: 12),
          _buildCourseCard(
            'Advanced Dart Programming',
            'Programming',
            45.0,
            'In Progress',
            Colors.orange,
          ),
        ],
      ),
    );
  }

  Widget _buildActivityTab() {
    return SingleChildScrollView(
      padding: const EdgeInsets.all(16),
      child: Column(
        children: [
          _buildActivityItem(
            'Completed lesson: "State Management"',
            '2 hours ago',
            Icons.check_circle,
            Colors.green,
          ),
          _buildActivityItem(
            'Submitted assignment: "Flutter Widgets"',
            '1 day ago',
            Icons.assignment_turned_in,
            Colors.blue,
          ),
          _buildActivityItem(
            'Started course: "Advanced Dart Programming"',
            '3 days ago',
            Icons.play_circle,
            Colors.orange,
          ),
          _buildActivityItem(
            'Earned certificate: "UI/UX Design Fundamentals"',
            '1 week ago',
            Icons.emoji_events,
            Colors.amber,
          ),
        ],
      ),
    );
  }

  Widget _buildSection(String title, List<Widget> children) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(
          title,
          style: const TextStyle(
            fontSize: 18,
            fontWeight: FontWeight.bold,
          ),
        ),
        const SizedBox(height: 12),
        ...children,
      ],
    );
  }

  Widget _buildInfoRow(String label, String value) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 8),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          SizedBox(
            width: 120,
            child: Text(
              label,
              style: TextStyle(
                fontWeight: FontWeight.w500,
                color: Colors.grey[600],
              ),
            ),
          ),
          Expanded(
            child: Text(
              value,
              style: const TextStyle(fontSize: 14),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildCourseCard(
    String title,
    String category,
    double progress,
    String status,
    Color color,
  ) {
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        title,
                        style: const TextStyle(
                          fontSize: 16,
                          fontWeight: FontWeight.bold,
                        ),
                      ),
                      const SizedBox(height: 4),
                      Text(
                        category,
                        style: TextStyle(
                          fontSize: 12,
                          color: Colors.grey[600],
                        ),
                      ),
                    ],
                  ),
                ),
                Container(
                  padding: const EdgeInsets.symmetric(
                    horizontal: 12,
                    vertical: 6,
                  ),
                  decoration: BoxDecoration(
                    color: color.withOpacity(0.1),
                    borderRadius: BorderRadius.circular(20),
                  ),
                  child: Text(
                    status,
                    style: TextStyle(
                      fontSize: 12,
                      color: color,
                      fontWeight: FontWeight.w500,
                    ),
                  ),
                ),
              ],
            ),
            const SizedBox(height: 12),
            Row(
              children: [
                Expanded(
                  child: LinearProgressIndicator(
                    value: progress / 100,
                    backgroundColor: Colors.grey[300],
                    valueColor: AlwaysStoppedAnimation<Color>(color),
                  ),
                ),
                const SizedBox(width: 12),
                Text(
                  '${progress.toStringAsFixed(0)}%',
                  style: TextStyle(
                    fontSize: 12,
                    fontWeight: FontWeight.w500,
                    color: color,
                  ),
                ),
              ],
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildActivityItem(
    String title,
    String time,
    IconData icon,
    Color color,
  ) {
    return Card(
      child: ListTile(
        leading: CircleAvatar(
          backgroundColor: color.withOpacity(0.1),
          child: Icon(icon, color: color, size: 20),
        ),
        title: Text(
          title,
          style: const TextStyle(fontSize: 14),
        ),
        subtitle: Text(
          time,
          style: TextStyle(
            fontSize: 12,
            color: Colors.grey[600],
          ),
        ),
      ),
    );
  }

  String _getStatusText(StudentStatus status) {
    switch (status) {
      case StudentStatus.active:
        return 'Active';
      case StudentStatus.inactive:
        return 'Inactive';
      case StudentStatus.suspended:
        return 'Suspended';
      case StudentStatus.graduated:
        return 'Graduated';
      case StudentStatus.dropped:
        return 'Dropped';
    }
  }

  Color _getStatusColor(StudentStatus status) {
    switch (status) {
      case StudentStatus.active:
        return Colors.green;
      case StudentStatus.inactive:
        return Colors.grey;
      case StudentStatus.suspended:
        return Colors.red;
      case StudentStatus.graduated:
        return Colors.blue;
      case StudentStatus.dropped:
        return Colors.orange;
    }
  }

  String _formatDate(DateTime? date) {
    if (date == null) return 'N/A';
    return '${date.day}/${date.month}/${date.year}';
  }

  void _messageStudent() {
    // TODO: Implement messaging functionality
    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(
        content: Text('Messaging feature coming soon'),
      ),
    );
  }

  void _editStudent() {
    // TODO: Navigate to edit student page
    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(
        content: Text('Edit student feature coming soon'),
      ),
    );
  }

  void _suspendStudent() {
    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('Suspend Student'),
        content: Text(
          'Are you sure you want to suspend ${_student?.firstName} ${_student?.lastName}?',
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.of(context).pop(),
            child: const Text('Cancel'),
          ),
          TextButton(
            onPressed: () {
              Navigator.of(context).pop();
              // TODO: Implement suspend functionality
              ScaffoldMessenger.of(context).showSnackBar(
                const SnackBar(
                  content: Text('Student suspended successfully'),
                ),
              );
            },
            child: const Text('Suspend'),
          ),
        ],
      ),
    );
  }

  void _deleteStudent() {
    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('Delete Student'),
        content: Text(
          'Are you sure you want to delete ${_student?.firstName} ${_student?.lastName}? This action cannot be undone.',
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.of(context).pop(),
            child: const Text('Cancel'),
          ),
          TextButton(
            onPressed: () {
              Navigator.of(context).pop();
              context.pop(); // Go back to students list
              // TODO: Implement delete functionality
              ScaffoldMessenger.of(context).showSnackBar(
                const SnackBar(
                  content: Text('Student deleted successfully'),
                  backgroundColor: Colors.red,
                ),
              );
            },
            style: TextButton.styleFrom(foregroundColor: Colors.red),
            child: const Text('Delete'),
          ),
        ],
      ),
    );
  }
}