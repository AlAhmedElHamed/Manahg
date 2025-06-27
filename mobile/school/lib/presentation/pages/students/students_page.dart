import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../../../data/providers/student_provider.dart';
import '../../widgets/common/custom_text_field.dart';
import '../../widgets/common/loading_overlay.dart';
import '../../widgets/students/student_card.dart';
import '../../widgets/students/student_filter_chip.dart';
import '../../routes/app_router.dart';

// Mock data for students
class StudentData {
  final String id;
  final String firstName;
  final String lastName;
  final String email;
  final String? phone;
  final String? avatar;
  final DateTime enrolledDate;
  final List<String> enrolledCourses;
  final StudentStatus status;
  final double progress;
  final int completedCourses;
  final DateTime? lastActive;
  final String? location;
  final List<String> achievements;

  const StudentData({
    required this.id,
    required this.firstName,
    required this.lastName,
    required this.email,
    this.phone,
    this.avatar,
    required this.enrolledDate,
    required this.enrolledCourses,
    required this.status,
    required this.progress,
    required this.completedCourses,
    this.lastActive,
    this.location,
    this.achievements = const [],
  });

  String get fullName => '$firstName $lastName';
  String get initials => '${firstName[0]}${lastName[0]}'.toUpperCase();
}

enum StudentStatus {
  active,
  inactive,
  suspended,
  graduated,
}

enum StudentFilter {
  all,
  active,
  inactive,
  recent,
  topPerformers,
}

enum StudentSortBy {
  name,
  enrolledDate,
  progress,
  lastActive,
  coursesCompleted,
}

class StudentsPage extends ConsumerStatefulWidget {
  const StudentsPage({super.key});

  @override
  ConsumerState<StudentsPage> createState() => _StudentsPageState();
}

class _StudentsPageState extends ConsumerState<StudentsPage>
    with TickerProviderStateMixin {
  late TabController _tabController;
  final TextEditingController _searchController = TextEditingController();
  StudentFilter _selectedFilter = StudentFilter.all;
  StudentSortBy _sortBy = StudentSortBy.name;
  bool _isGridView = false;
  bool _isLoading = false;
  String _searchQuery = '';

  // Mock data
  final List<StudentData> _students = [
    StudentData(
      id: '1',
      firstName: 'John',
      lastName: 'Doe',
      email: 'john.doe@email.com',
      phone: '+1234567890',
      enrolledDate: DateTime.now().subtract(const Duration(days: 30)),
      enrolledCourses: ['course1', 'course2'],
      status: StudentStatus.active,
      progress: 75.0,
      completedCourses: 2,
      lastActive: DateTime.now().subtract(const Duration(hours: 2)),
      location: 'New York, USA',
      achievements: ['Fast Learner', 'Perfect Attendance'],
    ),
    StudentData(
      id: '2',
      firstName: 'Jane',
      lastName: 'Smith',
      email: 'jane.smith@email.com',
      phone: '+1234567891',
      enrolledDate: DateTime.now().subtract(const Duration(days: 15)),
      enrolledCourses: ['course1', 'course3'],
      status: StudentStatus.active,
      progress: 90.0,
      completedCourses: 1,
      lastActive: DateTime.now().subtract(const Duration(minutes: 30)),
      location: 'California, USA',
      achievements: ['Top Performer', 'Quick Starter'],
    ),
    StudentData(
      id: '3',
      firstName: 'Mike',
      lastName: 'Johnson',
      email: 'mike.johnson@email.com',
      enrolledDate: DateTime.now().subtract(const Duration(days: 60)),
      enrolledCourses: ['course2'],
      status: StudentStatus.inactive,
      progress: 45.0,
      completedCourses: 0,
      lastActive: DateTime.now().subtract(const Duration(days: 7)),
      location: 'Texas, USA',
    ),
    StudentData(
      id: '4',
      firstName: 'Sarah',
      lastName: 'Wilson',
      email: 'sarah.wilson@email.com',
      phone: '+1234567893',
      enrolledDate: DateTime.now().subtract(const Duration(days: 90)),
      enrolledCourses: ['course1', 'course2', 'course3'],
      status: StudentStatus.graduated,
      progress: 100.0,
      completedCourses: 3,
      lastActive: DateTime.now().subtract(const Duration(days: 1)),
      location: 'Florida, USA',
      achievements: ['Graduate', 'Honor Student', 'Course Champion'],
    ),
  ];

  @override
  void initState() {
    super.initState();
    _tabController = TabController(length: 4, vsync: this);
    _searchController.addListener(_onSearchChanged);
    _loadStudents();
  }
  
  Future<void> _loadStudents() async {
    try {
      await ref.read(studentProvider.notifier).loadStudents();
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text('Failed to load students: $e'),
            backgroundColor: Theme.of(context).colorScheme.error,
          ),
        );
      }
    }
  }

  @override
  void dispose() {
    _tabController.dispose();
    _searchController.dispose();
    super.dispose();
  }

  void _onSearchChanged() {
    setState(() {
      _searchQuery = _searchController.text;
    });
  }

  List<StudentData> get _filteredStudents {
    var filtered = _students.where((student) {
      // Search filter
      if (_searchQuery.isNotEmpty) {
        final query = _searchQuery.toLowerCase();
        if (!student.fullName.toLowerCase().contains(query) &&
            !student.email.toLowerCase().contains(query)) {
          return false;
        }
      }

      // Status filter
      switch (_selectedFilter) {
        case StudentFilter.active:
          return student.status == StudentStatus.active;
        case StudentFilter.inactive:
          return student.status == StudentStatus.inactive;
        case StudentFilter.recent:
          return student.enrolledDate
              .isAfter(DateTime.now().subtract(const Duration(days: 30)));
        case StudentFilter.topPerformers:
          return student.progress >= 80.0;
        case StudentFilter.all:
        default:
          return true;
      }
    }).toList();

    // Sort
    switch (_sortBy) {
      case StudentSortBy.name:
        filtered.sort((a, b) => a.fullName.compareTo(b.fullName));
        break;
      case StudentSortBy.enrolledDate:
        filtered.sort((a, b) => b.enrolledDate.compareTo(a.enrolledDate));
        break;
      case StudentSortBy.progress:
        filtered.sort((a, b) => b.progress.compareTo(a.progress));
        break;
      case StudentSortBy.lastActive:
        filtered.sort((a, b) {
          final aActive = a.lastActive ?? DateTime(1970);
          final bActive = b.lastActive ?? DateTime(1970);
          return bActive.compareTo(aActive);
        });
        break;
      case StudentSortBy.coursesCompleted:
        filtered.sort((a, b) => b.completedCourses.compareTo(a.completedCourses));
        break;
    }

    return filtered;
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: _buildAppBar(),
      body: LoadingOverlay(
        isLoading: _isLoading,
        child: Column(
          children: [
            _buildSearchAndFilters(),
            _buildTabBar(),
            Expanded(
              child: TabBarView(
                controller: _tabController,
                children: [
                  _buildStudentsList(StudentStatus.active),
                  _buildStudentsList(StudentStatus.inactive),
                  _buildStudentsList(StudentStatus.suspended),
                  _buildStudentsList(StudentStatus.graduated),
                ],
              ),
            ),
          ],
        ),
      ),
      floatingActionButton: FloatingActionButton(
        onPressed: _showInviteStudentDialog,
        child: const Icon(Icons.person_add),
      ),
    );
  }

  PreferredSizeWidget _buildAppBar() {
    return AppBar(
      title: const Text('Students'),
      actions: [
        IconButton(
          icon: Icon(_isGridView ? Icons.view_list : Icons.grid_view),
          onPressed: () {
            setState(() {
              _isGridView = !_isGridView;
            });
          },
        ),
        PopupMenuButton<StudentSortBy>(
          icon: const Icon(Icons.sort),
          onSelected: (sortBy) {
            setState(() {
              _sortBy = sortBy;
            });
          },
          itemBuilder: (context) => [
            const PopupMenuItem(
              value: StudentSortBy.name,
              child: Text('Sort by Name'),
            ),
            const PopupMenuItem(
              value: StudentSortBy.enrolledDate,
              child: Text('Sort by Enrolled Date'),
            ),
            const PopupMenuItem(
              value: StudentSortBy.progress,
              child: Text('Sort by Progress'),
            ),
            const PopupMenuItem(
              value: StudentSortBy.lastActive,
              child: Text('Sort by Last Active'),
            ),
            const PopupMenuItem(
              value: StudentSortBy.coursesCompleted,
              child: Text('Sort by Courses Completed'),
            ),
          ],
        ),
        PopupMenuButton<String>(
          icon: const Icon(Icons.more_vert),
          onSelected: (value) {
            switch (value) {
              case 'enrollment':
                context.push(AppRoutes.enrollmentManagement);
                break;
              case 'more':
                _showMoreOptions();
                break;
            }
          },
          itemBuilder: (context) => [
            const PopupMenuItem(
              value: 'enrollment',
              child: ListTile(
                leading: Icon(Icons.group_add),
                title: Text('Manage Enrollments'),
                contentPadding: EdgeInsets.zero,
              ),
            ),
            const PopupMenuItem(
              value: 'more',
              child: Text('More Options'),
            ),
          ],
        ),
      ],
    );
  }

  Widget _buildSearchAndFilters() {
    return Container(
      padding: const EdgeInsets.all(16),
      child: Column(
        children: [
          SearchTextField(
            controller: _searchController,
            hintText: 'Search students...',
            onChanged: (value) => _onSearchChanged(),
          ),
          const SizedBox(height: 12),
          StudentFilterChipGroup(
            filters: const [
              FilterChipData(
                label: 'All',
                value: 'all',
                icon: Icons.people,
              ),
              FilterChipData(
                label: 'Active',
                value: 'active',
                icon: Icons.check_circle,
                selectedColor: Colors.green,
              ),
              FilterChipData(
                label: 'Inactive',
                value: 'inactive',
                icon: Icons.pause_circle,
                selectedColor: Colors.orange,
              ),
              FilterChipData(
                label: 'Recent',
                value: 'recent',
                icon: Icons.new_releases,
                selectedColor: Colors.blue,
              ),
              FilterChipData(
                label: 'Top Performers',
                value: 'topPerformers',
                icon: Icons.star,
                selectedColor: Colors.amber,
              ),
            ],
            selectedFilter: _selectedFilter.name,
            onFilterChanged: (filter) {
              setState(() {
                _selectedFilter = StudentFilter.values
                    .firstWhere((e) => e.name == filter, orElse: () => StudentFilter.all);
              });
            },
          ),
        ],
      ),
    );
  }

  Widget _buildTabBar() {
    return Container(
      color: Theme.of(context).colorScheme.surface,
      child: TabBar(
        controller: _tabController,
        tabs: [
          Tab(
            child: Row(
              mainAxisSize: MainAxisSize.min,
              children: [
                const Icon(Icons.check_circle, size: 16),
                const SizedBox(width: 4),
                Text('Active (${_students.where((s) => s.status == StudentStatus.active).length})'),
              ],
            ),
          ),
          Tab(
            child: Row(
              mainAxisSize: MainAxisSize.min,
              children: [
                const Icon(Icons.pause_circle, size: 16),
                const SizedBox(width: 4),
                Text('Inactive (${_students.where((s) => s.status == StudentStatus.inactive).length})'),
              ],
            ),
          ),
          Tab(
            child: Row(
              mainAxisSize: MainAxisSize.min,
              children: [
                const Icon(Icons.block, size: 16),
                const SizedBox(width: 4),
                Text('Suspended (${_students.where((s) => s.status == StudentStatus.suspended).length})'),
              ],
            ),
          ),
          Tab(
            child: Row(
              mainAxisSize: MainAxisSize.min,
              children: [
                const Icon(Icons.school, size: 16),
                const SizedBox(width: 4),
                Text('Graduated (${_students.where((s) => s.status == StudentStatus.graduated).length})'),
              ],
            ),
          ),
        ],
        isScrollable: true,
        labelColor: Theme.of(context).colorScheme.primary,
        unselectedLabelColor: Theme.of(context).colorScheme.onSurface.withOpacity(0.6),
        indicatorColor: Theme.of(context).colorScheme.primary,
      ),
    );
  }

  Widget _buildStudentsList(StudentStatus status) {
    final studentsForStatus = _filteredStudents
        .where((student) => student.status == status)
        .toList();

    if (studentsForStatus.isEmpty) {
      return _buildEmptyState(status);
    }

    return RefreshIndicator(
      onRefresh: _refreshStudents,
      child: _isGridView
          ? _buildStudentsGrid(studentsForStatus)
          : _buildStudentsListView(studentsForStatus),
    );
  }

  Widget _buildStudentsListView(List<StudentData> students) {
    return ListView.builder(
      padding: const EdgeInsets.all(16),
      itemCount: students.length,
      itemBuilder: (context, index) {
        final student = students[index];
        return Padding(
          padding: const EdgeInsets.only(bottom: 12),
          child: StudentCard(
            student: student,
            onTap: () => _showStudentDetails(student),
            onMessage: () => _messageStudent(student),
            onEdit: () => _editStudent(student),
            onDelete: () => _deleteStudent(student),
          ),
        );
      },
    );
  }

  Widget _buildStudentsGrid(List<StudentData> students) {
    return GridView.builder(
      padding: const EdgeInsets.all(16),
      gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
        crossAxisCount: 2,
        childAspectRatio: 0.8,
        crossAxisSpacing: 12,
        mainAxisSpacing: 12,
      ),
      itemCount: students.length,
      itemBuilder: (context, index) {
        final student = students[index];
        return StudentCard.grid(
          student: student,
          onTap: () => _showStudentDetails(student),
          onMessage: () => _messageStudent(student),
          onEdit: () => _editStudent(student),
          onDelete: () => _deleteStudent(student),
        );
      },
    );
  }

  Widget _buildEmptyState(StudentStatus status) {
    String message;
    IconData icon;
    
    switch (status) {
      case StudentStatus.active:
        message = 'No active students found';
        icon = Icons.people_outline;
        break;
      case StudentStatus.inactive:
        message = 'No inactive students found';
        icon = Icons.people_alt_outlined;
        break;
      case StudentStatus.suspended:
        message = 'No suspended students found';
        icon = Icons.block;
        break;
      case StudentStatus.graduated:
        message = 'No graduated students found';
        icon = Icons.school_outlined;
        break;
    }

    return Center(
      child: Column(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          Icon(
            icon,
            size: 64,
            color: Theme.of(context).colorScheme.outline,
          ),
          const SizedBox(height: 16),
          Text(
            message,
            style: Theme.of(context).textTheme.titleMedium?.copyWith(
              color: Theme.of(context).colorScheme.outline,
            ),
          ),
          const SizedBox(height: 8),
          Text(
            'Students will appear here once they enroll in your courses',
            style: Theme.of(context).textTheme.bodyMedium?.copyWith(
              color: Theme.of(context).colorScheme.outline,
            ),
            textAlign: TextAlign.center,
          ),
          const SizedBox(height: 24),
          if (status == StudentStatus.active)
            ElevatedButton.icon(
              onPressed: _showInviteStudentDialog,
              icon: const Icon(Icons.person_add),
              label: const Text('Invite Students'),
            ),
        ],
      ),
    );
  }

  Future<void> _refreshStudents() async {
    setState(() {
      _isLoading = true;
    });
    
    try {
      await _loadStudents();
    } finally {
      if (mounted) {
        setState(() {
          _isLoading = false;
        });
      }
    }
  }

  void _showStudentDetails(StudentData student) {
    // Navigate to student details page
    context.pushStudentDetail(student.id);
  }

  void _messageStudent(StudentData student) {
    // Navigate to messaging
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(content: Text('Message ${student.fullName}')),
    );
  }

  void _editStudent(StudentData student) {
    // Navigate to edit student
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(content: Text('Edit ${student.fullName}')),
    );
  }

  void _deleteStudent(StudentData student) {
    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('Delete Student'),
        content: Text('Are you sure you want to remove ${student.fullName} from your school?'),
        actions: [
          TextButton(
            onPressed: () => Navigator.of(context).pop(),
            child: const Text('Cancel'),
          ),
          TextButton(
            onPressed: () {
              Navigator.of(context).pop();
              ScaffoldMessenger.of(context).showSnackBar(
                SnackBar(content: Text('${student.fullName} removed')),
              );
            },
            style: TextButton.styleFrom(
              foregroundColor: Theme.of(context).colorScheme.error,
            ),
            child: const Text('Delete'),
          ),
        ],
      ),
    );
  }

  void _showInviteStudentDialog() {
    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('Invite Students'),
        content: const Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Text('Choose how you want to invite students to your school:'),
            SizedBox(height: 16),
            // Add invite options here
          ],
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.of(context).pop(),
            child: const Text('Cancel'),
          ),
          ElevatedButton(
            onPressed: () {
              Navigator.of(context).pop();
              ScaffoldMessenger.of(context).showSnackBar(
                const SnackBar(content: Text('Invite feature coming soon!')),
              );
            },
            child: const Text('Send Invites'),
          ),
        ],
      ),
    );
  }

  void _showMoreOptions() {
    showModalBottomSheet(
      context: context,
      builder: (context) => Container(
        padding: const EdgeInsets.all(16),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            ListTile(
              leading: const Icon(Icons.group_add),
              title: const Text('Manage Enrollments'),
              onTap: () {
                Navigator.of(context).pop();
                context.push(AppRoutes.enrollmentManagement);
              },
            ),
            ListTile(
              leading: const Icon(Icons.file_download),
              title: const Text('Export Students'),
              onTap: () {
                Navigator.of(context).pop();
                ScaffoldMessenger.of(context).showSnackBar(
                  const SnackBar(content: Text('Export feature coming soon!')),
                );
              },
            ),
            ListTile(
              leading: const Icon(Icons.email),
              title: const Text('Bulk Email'),
              onTap: () {
                Navigator.of(context).pop();
                ScaffoldMessenger.of(context).showSnackBar(
                  const SnackBar(content: Text('Bulk email feature coming soon!')),
                );
              },
            ),
            ListTile(
              leading: const Icon(Icons.analytics),
              title: const Text('Student Analytics'),
              onTap: () {
                Navigator.of(context).pop();
                ScaffoldMessenger.of(context).showSnackBar(
                  const SnackBar(content: Text('Analytics feature coming soon!')),
                );
              },
            ),
          ],
        ),
      ),
    );
  }
}