import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../../data/models/student_models.dart';
import '../../../data/models/course_models.dart';
import '../../providers/student_provider.dart';
import '../../providers/course_provider.dart';
import '../../widgets/common/custom_button.dart';
import '../../widgets/common/custom_text_field.dart';
import '../../widgets/common/loading_overlay.dart';
import '../../widgets/students/student_card.dart';
import '../../widgets/courses/course_card.dart';

class EnrollmentManagementPage extends ConsumerStatefulWidget {
  final String? courseId;
  final String? studentId;
  
  const EnrollmentManagementPage({
    super.key,
    this.courseId,
    this.studentId,
  });

  @override
  ConsumerState<EnrollmentManagementPage> createState() => _EnrollmentManagementPageState();
}

class _EnrollmentManagementPageState extends ConsumerState<EnrollmentManagementPage>
    with TickerProviderStateMixin {
  late TabController _tabController;
  final TextEditingController _searchController = TextEditingController();
  String _searchQuery = '';
  bool _isLoading = false;
  List<String> _selectedStudentIds = [];
  List<String> _selectedCourseIds = [];
  
  @override
  void initState() {
    super.initState();
    _tabController = TabController(length: 3, vsync: this);
    _loadData();
  }

  @override
  void dispose() {
    _tabController.dispose();
    _searchController.dispose();
    super.dispose();
  }

  Future<void> _loadData() async {
    setState(() {
      _isLoading = true;
    });
    
    try {
      await Future.wait([
        ref.read(studentProvider.notifier).loadStudents(),
        ref.read(courseProvider.notifier).loadCourses(),
      ]);
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text('Failed to load data: ${e.toString()}'),
            backgroundColor: Theme.of(context).colorScheme.error,
          ),
        );
      }
    } finally {
      setState(() {
        _isLoading = false;
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    
    return Scaffold(
      appBar: AppBar(
        title: const Text('Enrollment Management'),
        bottom: TabBar(
          controller: _tabController,
          tabs: const [
            Tab(text: 'Enroll Students', icon: Icon(Icons.person_add)),
            Tab(text: 'Bulk Actions', icon: Icon(Icons.group_add)),
            Tab(text: 'Enrollment History', icon: Icon(Icons.history)),
          ],
        ),
      ),
      body: LoadingOverlay(
        isLoading: _isLoading,
        child: TabBarView(
          controller: _tabController,
          children: [
            _buildEnrollStudentsTab(),
            _buildBulkActionsTab(),
            _buildEnrollmentHistoryTab(),
          ],
        ),
      ),
    );
  }

  Widget _buildEnrollStudentsTab() {
    return Column(
      children: [
        // Search and filter
        Padding(
          padding: const EdgeInsets.all(16),
          child: CustomTextField(
            controller: _searchController,
            hintText: 'Search students or courses...',
            prefixIcon: Icons.search,
            onChanged: (value) {
              setState(() {
                _searchQuery = value;
              });
            },
          ),
        ),
        
        // Content based on initial selection
        Expanded(
          child: widget.courseId != null
              ? _buildStudentSelectionForCourse()
              : widget.studentId != null
                  ? _buildCourseSelectionForStudent()
                  : _buildGeneralEnrollment(),
        ),
      ],
    );
  }

  Widget _buildStudentSelectionForCourse() {
    final studentState = ref.watch(studentProvider);
    final course = ref.watch(courseProvider).courses
        .where((c) => c.id == widget.courseId)
        .firstOrNull;
    
    if (course == null) {
      return const Center(child: Text('Course not found'));
    }
    
    final availableStudents = studentState.students
        .where((student) => !student.enrolledCourses.contains(widget.courseId))
        .where((student) => _searchQuery.isEmpty ||
            student.firstName.toLowerCase().contains(_searchQuery.toLowerCase()) ||
            student.lastName.toLowerCase().contains(_searchQuery.toLowerCase()) ||
            student.email.toLowerCase().contains(_searchQuery.toLowerCase()))
        .toList();
    
    return Column(
      children: [
        // Course info
        Container(
          margin: const EdgeInsets.all(16),
          padding: const EdgeInsets.all(16),
          decoration: BoxDecoration(
            color: Theme.of(context).colorScheme.surfaceVariant,
            borderRadius: BorderRadius.circular(12),
          ),
          child: Row(
            children: [
              Icon(Icons.school, color: Theme.of(context).colorScheme.primary),
              const SizedBox(width: 12),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      course.title,
                      style: Theme.of(context).textTheme.titleMedium,
                    ),
                    Text(
                      'Select students to enroll in this course',
                      style: Theme.of(context).textTheme.bodySmall,
                    ),
                  ],
                ),
              ),
            ],
          ),
        ),
        
        // Available students
        Expanded(
          child: availableStudents.isEmpty
              ? const Center(
                  child: Text('No available students to enroll'),
                )
              : ListView.builder(
                  padding: const EdgeInsets.symmetric(horizontal: 16),
                  itemCount: availableStudents.length,
                  itemBuilder: (context, index) {
                    final student = availableStudents[index];
                    final isSelected = _selectedStudentIds.contains(student.id);
                    
                    return Card(
                      margin: const EdgeInsets.only(bottom: 8),
                      child: CheckboxListTile(
                        value: isSelected,
                        onChanged: (value) {
                          setState(() {
                            if (value == true) {
                              _selectedStudentIds.add(student.id);
                            } else {
                              _selectedStudentIds.remove(student.id);
                            }
                          });
                        },
                        title: Text('${student.firstName} ${student.lastName}'),
                        subtitle: Text(student.email),
                        secondary: CircleAvatar(
                          child: Text(student.firstName[0].toUpperCase()),
                        ),
                      ),
                    );
                  },
                ),
        ),
        
        // Enroll button
        if (_selectedStudentIds.isNotEmpty)
          Container(
            padding: const EdgeInsets.all(16),
            child: CustomButton(
              text: 'Enroll ${_selectedStudentIds.length} Student(s)',
              onPressed: () => _enrollStudentsInCourse(widget.courseId!, _selectedStudentIds),
              isLoading: _isLoading,
            ),
          ),
      ],
    );
  }

  Widget _buildCourseSelectionForStudent() {
    final courseState = ref.watch(courseProvider);
    final student = ref.watch(studentProvider).students
        .where((s) => s.id == widget.studentId)
        .firstOrNull;
    
    if (student == null) {
      return const Center(child: Text('Student not found'));
    }
    
    final availableCourses = courseState.courses
        .where((course) => !student.enrolledCourses.contains(course.id))
        .where((course) => _searchQuery.isEmpty ||
            course.title.toLowerCase().contains(_searchQuery.toLowerCase()) ||
            course.description.toLowerCase().contains(_searchQuery.toLowerCase()))
        .toList();
    
    return Column(
      children: [
        // Student info
        Container(
          margin: const EdgeInsets.all(16),
          padding: const EdgeInsets.all(16),
          decoration: BoxDecoration(
            color: Theme.of(context).colorScheme.surfaceVariant,
            borderRadius: BorderRadius.circular(12),
          ),
          child: Row(
            children: [
              CircleAvatar(
                child: Text(student.firstName[0].toUpperCase()),
              ),
              const SizedBox(width: 12),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      '${student.firstName} ${student.lastName}',
                      style: Theme.of(context).textTheme.titleMedium,
                    ),
                    Text(
                      'Select courses to enroll this student',
                      style: Theme.of(context).textTheme.bodySmall,
                    ),
                  ],
                ),
              ),
            ],
          ),
        ),
        
        // Available courses
        Expanded(
          child: availableCourses.isEmpty
              ? const Center(
                  child: Text('No available courses for enrollment'),
                )
              : ListView.builder(
                  padding: const EdgeInsets.symmetric(horizontal: 16),
                  itemCount: availableCourses.length,
                  itemBuilder: (context, index) {
                    final course = availableCourses[index];
                    final isSelected = _selectedCourseIds.contains(course.id);
                    
                    return Card(
                      margin: const EdgeInsets.only(bottom: 8),
                      child: CheckboxListTile(
                        value: isSelected,
                        onChanged: (value) {
                          setState(() {
                            if (value == true) {
                              _selectedCourseIds.add(course.id);
                            } else {
                              _selectedCourseIds.remove(course.id);
                            }
                          });
                        },
                        title: Text(course.title),
                        subtitle: Text(course.description),
                        secondary: Icon(
                          Icons.school,
                          color: Theme.of(context).colorScheme.primary,
                        ),
                      ),
                    );
                  },
                ),
        ),
        
        // Enroll button
        if (_selectedCourseIds.isNotEmpty)
          Container(
            padding: const EdgeInsets.all(16),
            child: CustomButton(
              text: 'Enroll in ${_selectedCourseIds.length} Course(s)',
              onPressed: () => _enrollStudentInCourses(widget.studentId!, _selectedCourseIds),
              isLoading: _isLoading,
            ),
          ),
      ],
    );
  }

  Widget _buildGeneralEnrollment() {
    return const Center(
      child: Column(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          Icon(Icons.group_add, size: 64, color: Colors.grey),
          SizedBox(height: 16),
          Text(
            'General Enrollment',
            style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
          ),
          SizedBox(height: 8),
          Text(
            'Use the bulk actions tab for general enrollment management',
            textAlign: TextAlign.center,
            style: TextStyle(color: Colors.grey),
          ),
        ],
      ),
    );
  }

  Widget _buildBulkActionsTab() {
    return Padding(
      padding: const EdgeInsets.all(16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            'Bulk Enrollment Actions',
            style: Theme.of(context).textTheme.headlineSmall,
          ),
          const SizedBox(height: 16),
          
          // Bulk enroll card
          Card(
            child: ListTile(
              leading: const Icon(Icons.group_add),
              title: const Text('Bulk Enroll Students'),
              subtitle: const Text('Enroll multiple students in selected courses'),
              trailing: const Icon(Icons.arrow_forward_ios),
              onTap: _showBulkEnrollDialog,
            ),
          ),
          
          // Bulk unenroll card
          Card(
            child: ListTile(
              leading: const Icon(Icons.group_remove),
              title: const Text('Bulk Unenroll Students'),
              subtitle: const Text('Remove students from selected courses'),
              trailing: const Icon(Icons.arrow_forward_ios),
              onTap: _showBulkUnenrollDialog,
            ),
          ),
          
          // Import students card
          Card(
            child: ListTile(
              leading: const Icon(Icons.upload_file),
              title: const Text('Import Student List'),
              subtitle: const Text('Upload CSV file to bulk enroll students'),
              trailing: const Icon(Icons.arrow_forward_ios),
              onTap: _showImportDialog,
            ),
          ),
          
          // Export enrollment data
          Card(
            child: ListTile(
              leading: const Icon(Icons.download),
              title: const Text('Export Enrollment Data'),
              subtitle: const Text('Download enrollment report as CSV'),
              trailing: const Icon(Icons.arrow_forward_ios),
              onTap: _exportEnrollmentData,
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildEnrollmentHistoryTab() {
    return const Center(
      child: Column(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          Icon(Icons.history, size: 64, color: Colors.grey),
          SizedBox(height: 16),
          Text(
            'Enrollment History',
            style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
          ),
          SizedBox(height: 8),
          Text(
            'View enrollment and unenrollment history',
            textAlign: TextAlign.center,
            style: TextStyle(color: Colors.grey),
          ),
        ],
      ),
    );
  }

  Future<void> _enrollStudentsInCourse(String courseId, List<String> studentIds) async {
    setState(() {
      _isLoading = true;
    });
    
    try {
      await ref.read(studentProvider.notifier).bulkEnrollStudents(studentIds, courseId);
      
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text('Successfully enrolled ${studentIds.length} student(s)'),
            backgroundColor: Colors.green,
          ),
        );
        
        setState(() {
          _selectedStudentIds.clear();
        });
        
        await _loadData();
      }
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text('Failed to enroll students: ${e.toString()}'),
            backgroundColor: Theme.of(context).colorScheme.error,
          ),
        );
      }
    } finally {
      setState(() {
        _isLoading = false;
      });
    }
  }

  Future<void> _enrollStudentInCourses(String studentId, List<String> courseIds) async {
    setState(() {
      _isLoading = true;
    });
    
    try {
      for (final courseId in courseIds) {
        await ref.read(studentProvider.notifier).enrollStudent(studentId, courseId);
      }
      
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text('Successfully enrolled in ${courseIds.length} course(s)'),
            backgroundColor: Colors.green,
          ),
        );
        
        setState(() {
          _selectedCourseIds.clear();
        });
        
        await _loadData();
      }
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text('Failed to enroll in courses: ${e.toString()}'),
            backgroundColor: Theme.of(context).colorScheme.error,
          ),
        );
      }
    } finally {
      setState(() {
        _isLoading = false;
      });
    }
  }

  void _showBulkEnrollDialog() {
    // TODO: Implement bulk enroll dialog
    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(content: Text('Bulk enroll dialog - Coming soon')),
    );
  }

  void _showBulkUnenrollDialog() {
    // TODO: Implement bulk unenroll dialog
    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(content: Text('Bulk unenroll dialog - Coming soon')),
    );
  }

  void _showImportDialog() {
    // TODO: Implement import dialog
    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(content: Text('Import dialog - Coming soon')),
    );
  }

  void _exportEnrollmentData() {
    // TODO: Implement export functionality
    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(content: Text('Export functionality - Coming soon')),
    );
  }
}