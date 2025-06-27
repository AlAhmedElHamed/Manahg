import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../../widgets/common/custom_button.dart';
import '../../widgets/common/loading_overlay.dart';

class EditCoursePage extends ConsumerStatefulWidget {
  final String courseId;
  
  const EditCoursePage({
    super.key,
    required this.courseId,
  });

  @override
  ConsumerState<EditCoursePage> createState() => _EditCoursePageState();
}

class _EditCoursePageState extends ConsumerState<EditCoursePage>
    with TickerProviderStateMixin {
  final _formKey = GlobalKey<FormState>();
  late TabController _tabController;
  bool _isLoading = true;
  bool _isSaving = false;
  
  // Form controllers
  final _titleController = TextEditingController();
  final _descriptionController = TextEditingController();
  final _shortDescriptionController = TextEditingController();
  final _priceController = TextEditingController();
  final _originalPriceController = TextEditingController();
  final _durationController = TextEditingController();
  final _requirementsController = TextEditingController();
  final _learningObjectivesController = TextEditingController();
  
  // Form data
  String _selectedCategory = 'Programming';
  String _selectedLevel = 'Beginner';
  String _selectedLanguage = 'English';
  bool _isFree = false;
  bool _isPublished = false;
  List<String> _tags = [];
  List<LessonFormData> _lessons = [];
  
  final List<String> _categories = [
    'Programming',
    'Design',
    'Business',
    'Marketing',
    'Photography',
    'Music',
    'Health & Fitness',
    'Language',
    'Other',
  ];
  
  final List<String> _levels = ['Beginner', 'Intermediate', 'Advanced'];
  final List<String> _languages = ['English', 'Spanish', 'French', 'German', 'Other'];
  
  @override
  void initState() {
    super.initState();
    _tabController = TabController(length: 3, vsync: this);
    _loadCourseData();
  }
  
  @override
  void dispose() {
    _tabController.dispose();
    _titleController.dispose();
    _descriptionController.dispose();
    _shortDescriptionController.dispose();
    _priceController.dispose();
    _originalPriceController.dispose();
    _durationController.dispose();
    _requirementsController.dispose();
    _learningObjectivesController.dispose();
    super.dispose();
  }
  
  Future<void> _loadCourseData() async {
    // Simulate loading course data
    await Future.delayed(const Duration(seconds: 1));
    
    if (mounted) {
      // Populate form with existing course data
      _populateFormWithMockData();
      setState(() {
        _isLoading = false;
      });
    }
  }
  
  void _populateFormWithMockData() {
    // Mock data for editing
    _titleController.text = 'Advanced Flutter Development';
    _descriptionController.text = 'Master advanced Flutter concepts including state management, animations, and performance optimization. This comprehensive course covers everything you need to know to build professional Flutter applications.';
    _shortDescriptionController.text = 'Master advanced Flutter concepts including state management, animations, and performance optimization.';
    _priceController.text = '99.99';
    _originalPriceController.text = '149.99';
    _durationController.text = '12 hours';
    _requirementsController.text = 'Basic knowledge of Flutter and Dart programming language. Understanding of mobile app development concepts.';
    _learningObjectivesController.text = 'Build complex Flutter applications\nImplement advanced state management\nCreate custom animations\nOptimize app performance';
    
    _selectedCategory = 'Programming';
    _selectedLevel = 'Advanced';
    _selectedLanguage = 'English';
    _isFree = false;
    _isPublished = true;
    _tags = ['Flutter', 'Dart', 'Mobile', 'Cross-platform'];
    
    _lessons = [
      LessonFormData(
        id: '1',
        title: 'Introduction to Advanced Flutter',
        description: 'Overview of advanced Flutter concepts',
        duration: '15 min',
        type: LessonType.video,
        order: 1,
      ),
      LessonFormData(
        id: '2',
        title: 'State Management Deep Dive',
        description: 'Comprehensive guide to state management',
        duration: '25 min',
        type: LessonType.video,
        order: 2,
      ),
      LessonFormData(
        id: '3',
        title: 'Custom Animations',
        description: 'Creating beautiful custom animations',
        duration: '30 min',
        type: LessonType.video,
        order: 3,
      ),
      LessonFormData(
        id: '4',
        title: 'Performance Quiz',
        description: 'Test your knowledge of performance optimization',
        duration: '10 min',
        type: LessonType.quiz,
        order: 4,
      ),
    ];
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Edit Course'),
        actions: [
          TextButton(
            onPressed: _saveDraft,
            child: const Text('Save Draft'),
          ),
          const SizedBox(width: 8),
        ],
        bottom: TabBar(
          controller: _tabController,
          tabs: const [
            Tab(text: 'Basic Info'),
            Tab(text: 'Content'),
            Tab(text: 'Settings'),
          ],
        ),
      ),
      body: LoadingOverlay(
        isLoading: _isLoading || _isSaving,
        child: _isLoading
            ? const Center(child: CircularProgressIndicator())
            : Form(
                key: _formKey,
                child: TabBarView(
                  controller: _tabController,
                  children: [
                    _buildBasicInfoTab(),
                    _buildContentTab(),
                    _buildSettingsTab(),
                  ],
                ),
              ),
      ),
      bottomNavigationBar: _isLoading ? null : _buildBottomBar(),
    );
  }
  
  Widget _buildBasicInfoTab() {
    return SingleChildScrollView(
      padding: const EdgeInsets.all(16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          _buildSectionTitle('Course Information'),
          const SizedBox(height: 16),
          TextFormField(
            controller: _titleController,
            decoration: const InputDecoration(
              labelText: 'Course Title *',
              hintText: 'Enter course title',
              border: OutlineInputBorder(),
            ),
            validator: (value) {
              if (value == null || value.isEmpty) {
                return 'Please enter a course title';
              }
              return null;
            },
          ),
          const SizedBox(height: 16),
          TextFormField(
            controller: _shortDescriptionController,
            decoration: const InputDecoration(
              labelText: 'Short Description *',
              hintText: 'Brief description for course preview',
              border: OutlineInputBorder(),
            ),
            maxLines: 2,
            validator: (value) {
              if (value == null || value.isEmpty) {
                return 'Please enter a short description';
              }
              return null;
            },
          ),
          const SizedBox(height: 16),
          TextFormField(
            controller: _descriptionController,
            decoration: const InputDecoration(
              labelText: 'Detailed Description *',
              hintText: 'Detailed course description',
              border: OutlineInputBorder(),
            ),
            maxLines: 5,
            validator: (value) {
              if (value == null || value.isEmpty) {
                return 'Please enter a detailed description';
              }
              return null;
            },
          ),
          const SizedBox(height: 24),
          _buildSectionTitle('Course Details'),
          const SizedBox(height: 16),
          Row(
            children: [
              Expanded(
                child: DropdownButtonFormField<String>(
                  value: _selectedCategory,
                  decoration: const InputDecoration(
                    labelText: 'Category',
                    border: OutlineInputBorder(),
                  ),
                  items: _categories.map((category) {
                    return DropdownMenuItem(
                      value: category,
                      child: Text(category),
                    );
                  }).toList(),
                  onChanged: (value) {
                    setState(() {
                      _selectedCategory = value!;
                    });
                  },
                ),
              ),
              const SizedBox(width: 16),
              Expanded(
                child: DropdownButtonFormField<String>(
                  value: _selectedLevel,
                  decoration: const InputDecoration(
                    labelText: 'Level',
                    border: OutlineInputBorder(),
                  ),
                  items: _levels.map((level) {
                    return DropdownMenuItem(
                      value: level,
                      child: Text(level),
                    );
                  }).toList(),
                  onChanged: (value) {
                    setState(() {
                      _selectedLevel = value!;
                    });
                  },
                ),
              ),
            ],
          ),
          const SizedBox(height: 16),
          Row(
            children: [
              Expanded(
                child: DropdownButtonFormField<String>(
                  value: _selectedLanguage,
                  decoration: const InputDecoration(
                    labelText: 'Language',
                    border: OutlineInputBorder(),
                  ),
                  items: _languages.map((language) {
                    return DropdownMenuItem(
                      value: language,
                      child: Text(language),
                    );
                  }).toList(),
                  onChanged: (value) {
                    setState(() {
                      _selectedLanguage = value!;
                    });
                  },
                ),
              ),
              const SizedBox(width: 16),
              Expanded(
                child: TextFormField(
                  controller: _durationController,
                  decoration: const InputDecoration(
                    labelText: 'Duration',
                    hintText: 'e.g., 10 hours',
                    border: OutlineInputBorder(),
                  ),
                ),
              ),
            ],
          ),
          const SizedBox(height: 24),
          _buildSectionTitle('Pricing'),
          const SizedBox(height: 16),
          SwitchListTile(
            title: const Text('Free Course'),
            subtitle: const Text('Make this course available for free'),
            value: _isFree,
            onChanged: (value) {
              setState(() {
                _isFree = value;
                if (_isFree) {
                  _priceController.clear();
                  _originalPriceController.clear();
                }
              });
            },
          ),
          if (!_isFree) ..[
            const SizedBox(height: 16),
            Row(
              children: [
                Expanded(
                  child: TextFormField(
                    controller: _priceController,
                    decoration: const InputDecoration(
                      labelText: 'Price *',
                      hintText: '0.00',
                      prefixText: '\$',
                      border: OutlineInputBorder(),
                    ),
                    keyboardType: TextInputType.number,
                    validator: (value) {
                      if (!_isFree && (value == null || value.isEmpty)) {
                        return 'Please enter a price';
                      }
                      return null;
                    },
                  ),
                ),
                const SizedBox(width: 16),
                Expanded(
                  child: TextFormField(
                    controller: _originalPriceController,
                    decoration: const InputDecoration(
                      labelText: 'Original Price',
                      hintText: '0.00',
                      prefixText: '\$',
                      border: OutlineInputBorder(),
                    ),
                    keyboardType: TextInputType.number,
                  ),
                ),
              ],
            ),
          ],
          const SizedBox(height: 24),
          _buildTagsSection(),
        ],
      ),
    );
  }
  
  Widget _buildContentTab() {
    return SingleChildScrollView(
      padding: const EdgeInsets.all(16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          _buildSectionTitle('Learning Objectives'),
          const SizedBox(height: 16),
          TextFormField(
            controller: _learningObjectivesController,
            decoration: const InputDecoration(
              labelText: 'What will students learn?',
              hintText: 'List the key learning outcomes',
              border: OutlineInputBorder(),
            ),
            maxLines: 4,
          ),
          const SizedBox(height: 24),
          _buildSectionTitle('Prerequisites'),
          const SizedBox(height: 16),
          TextFormField(
            controller: _requirementsController,
            decoration: const InputDecoration(
              labelText: 'Course Requirements',
              hintText: 'What should students know before taking this course?',
              border: OutlineInputBorder(),
            ),
            maxLines: 3,
          ),
          const SizedBox(height: 24),
          _buildLessonsSection(),
        ],
      ),
    );
  }
  
  Widget _buildSettingsTab() {
    return SingleChildScrollView(
      padding: const EdgeInsets.all(16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          _buildSectionTitle('Publication Settings'),
          const SizedBox(height: 16),
          SwitchListTile(
            title: const Text('Publish Course'),
            subtitle: const Text('Make course visible to students'),
            value: _isPublished,
            onChanged: (value) {
              setState(() {
                _isPublished = value;
              });
            },
          ),
          const SizedBox(height: 24),
          _buildSectionTitle('Course Thumbnail'),
          const SizedBox(height: 16),
          Container(
            width: double.infinity,
            height: 200,
            decoration: BoxDecoration(
              border: Border.all(
                color: Theme.of(context).colorScheme.outline,
                style: BorderStyle.solid,
              ),
              borderRadius: BorderRadius.circular(8),
            ),
            child: Column(
              mainAxisAlignment: MainAxisAlignment.center,
              children: [
                Icon(
                  Icons.image,
                  size: 48,
                  color: Theme.of(context).colorScheme.primary,
                ),
                const SizedBox(height: 16),
                Text(
                  'Current Thumbnail',
                  style: Theme.of(context).textTheme.titleMedium,
                ),
                const SizedBox(height: 8),
                Text(
                  'Click to change thumbnail',
                  style: Theme.of(context).textTheme.bodySmall?.copyWith(
                    color: Theme.of(context).colorScheme.onSurface.withOpacity(0.7),
                  ),
                ),
                const SizedBox(height: 16),
                ElevatedButton(
                  onPressed: _uploadThumbnail,
                  child: const Text('Change Thumbnail'),
                ),
              ],
            ),
          ),
          const SizedBox(height: 24),
          _buildSectionTitle('Preview Video'),
          const SizedBox(height: 16),
          Container(
            width: double.infinity,
            height: 150,
            decoration: BoxDecoration(
              border: Border.all(
                color: Theme.of(context).colorScheme.outline,
                style: BorderStyle.solid,
              ),
              borderRadius: BorderRadius.circular(8),
            ),
            child: Column(
              mainAxisAlignment: MainAxisAlignment.center,
              children: [
                Icon(
                  Icons.video_library,
                  size: 32,
                  color: Theme.of(context).colorScheme.primary,
                ),
                const SizedBox(height: 8),
                Text(
                  'Current Preview Video',
                  style: Theme.of(context).textTheme.titleSmall,
                ),
                const SizedBox(height: 8),
                ElevatedButton(
                  onPressed: _uploadPreviewVideo,
                  child: const Text('Change Video'),
                ),
              ],
            ),
          ),
          const SizedBox(height: 24),
          _buildDangerZone(),
        ],
      ),
    );
  }
  
  Widget _buildDangerZone() {
    return Card(
      color: Colors.red.shade50,
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                Icon(
                  Icons.warning,
                  color: Colors.red.shade700,
                ),
                const SizedBox(width: 8),
                Text(
                  'Danger Zone',
                  style: Theme.of(context).textTheme.titleMedium?.copyWith(
                    fontWeight: FontWeight.bold,
                    color: Colors.red.shade700,
                  ),
                ),
              ],
            ),
            const SizedBox(height: 16),
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        'Archive Course',
                        style: Theme.of(context).textTheme.titleSmall?.copyWith(
                          fontWeight: FontWeight.w600,
                        ),
                      ),
                      const SizedBox(height: 4),
                      Text(
                        'Hide this course from students',
                        style: Theme.of(context).textTheme.bodySmall,
                      ),
                    ],
                  ),
                ),
                OutlinedButton(
                  onPressed: _archiveCourse,
                  style: OutlinedButton.styleFrom(
                    foregroundColor: Colors.orange.shade700,
                    side: BorderSide(color: Colors.orange.shade700),
                  ),
                  child: const Text('Archive'),
                ),
              ],
            ),
            const SizedBox(height: 16),
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        'Delete Course',
                        style: Theme.of(context).textTheme.titleSmall?.copyWith(
                          fontWeight: FontWeight.w600,
                        ),
                      ),
                      const SizedBox(height: 4),
                      Text(
                        'Permanently delete this course and all its data',
                        style: Theme.of(context).textTheme.bodySmall,
                      ),
                    ],
                  ),
                ),
                ElevatedButton(
                  onPressed: _deleteCourse,
                  style: ElevatedButton.styleFrom(
                    backgroundColor: Colors.red.shade700,
                    foregroundColor: Colors.white,
                  ),
                  child: const Text('Delete'),
                ),
              ],
            ),
          ],
        ),
      ),
    );
  }
  
  Widget _buildSectionTitle(String title) {
    return Text(
      title,
      style: Theme.of(context).textTheme.titleLarge?.copyWith(
        fontWeight: FontWeight.bold,
      ),
    );
  }
  
  Widget _buildTagsSection() {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        _buildSectionTitle('Tags'),
        const SizedBox(height: 16),
        Container(
          width: double.infinity,
          padding: const EdgeInsets.all(16),
          decoration: BoxDecoration(
            border: Border.all(
              color: Theme.of(context).colorScheme.outline,
            ),
            borderRadius: BorderRadius.circular(8),
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              if (_tags.isNotEmpty) ..[
                Wrap(
                  spacing: 8,
                  runSpacing: 8,
                  children: _tags.map((tag) {
                    return Chip(
                      label: Text(tag),
                      deleteIcon: const Icon(Icons.close, size: 18),
                      onDeleted: () {
                        setState(() {
                          _tags.remove(tag);
                        });
                      },
                    );
                  }).toList(),
                ),
                const SizedBox(height: 16),
              ],
              Row(
                children: [
                  Expanded(
                    child: TextFormField(
                      decoration: const InputDecoration(
                        hintText: 'Add a tag',
                        border: OutlineInputBorder(),
                        isDense: true,
                      ),
                      onFieldSubmitted: _addTag,
                    ),
                  ),
                  const SizedBox(width: 8),
                  ElevatedButton(
                    onPressed: () {
                      // Focus on text field for tag input
                    },
                    child: const Text('Add'),
                  ),
                ],
              ),
            ],
          ),
        ),
      ],
    );
  }
  
  Widget _buildLessonsSection() {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            _buildSectionTitle('Course Lessons'),
            ElevatedButton.icon(
              onPressed: _addLesson,
              icon: const Icon(Icons.add),
              label: const Text('Add Lesson'),
            ),
          ],
        ),
        const SizedBox(height: 16),
        ReorderableListView.builder(
          shrinkWrap: true,
          physics: const NeverScrollableScrollPhysics(),
          itemCount: _lessons.length,
          onReorder: _reorderLessons,
          itemBuilder: (context, index) {
            final lesson = _lessons[index];
            return Card(
              key: ValueKey(lesson.id ?? lesson.hashCode),
              margin: const EdgeInsets.only(bottom: 8),
              child: Padding(
                padding: const EdgeInsets.all(16),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      children: [
                        Icon(
                          _getLessonIcon(lesson.type),
                          color: Theme.of(context).colorScheme.primary,
                        ),
                        const SizedBox(width: 8),
                        Text(
                          'Lesson ${index + 1}',
                          style: Theme.of(context).textTheme.titleMedium?.copyWith(
                            fontWeight: FontWeight.bold,
                          ),
                        ),
                        const Spacer(),
                        IconButton(
                          onPressed: () => _removeLesson(index),
                          icon: const Icon(Icons.delete, color: Colors.red),
                        ),
                        const Icon(Icons.drag_handle),
                      ],
                    ),
                    const SizedBox(height: 12),
                    TextFormField(
                      initialValue: lesson.title,
                      decoration: const InputDecoration(
                        labelText: 'Lesson Title',
                        border: OutlineInputBorder(),
                        isDense: true,
                      ),
                      onChanged: (value) {
                        lesson.title = value;
                      },
                    ),
                    const SizedBox(height: 12),
                    Row(
                      children: [
                        Expanded(
                          flex: 2,
                          child: DropdownButtonFormField<LessonType>(
                            value: lesson.type,
                            decoration: const InputDecoration(
                              labelText: 'Type',
                              border: OutlineInputBorder(),
                              isDense: true,
                            ),
                            items: LessonType.values.map((type) {
                              return DropdownMenuItem(
                                value: type,
                                child: Text(_getLessonTypeName(type)),
                              );
                            }).toList(),
                            onChanged: (value) {
                              setState(() {
                                lesson.type = value!;
                              });
                            },
                          ),
                        ),
                        const SizedBox(width: 12),
                        Expanded(
                          child: TextFormField(
                            initialValue: lesson.duration,
                            decoration: const InputDecoration(
                              labelText: 'Duration',
                              hintText: '10 min',
                              border: OutlineInputBorder(),
                              isDense: true,
                            ),
                            onChanged: (value) {
                              lesson.duration = value;
                            },
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 12),
                    TextFormField(
                      initialValue: lesson.description,
                      decoration: const InputDecoration(
                        labelText: 'Description',
                        border: OutlineInputBorder(),
                        isDense: true,
                      ),
                      maxLines: 2,
                      onChanged: (value) {
                        lesson.description = value;
                      },
                    ),
                  ],
                ),
              ),
            );
          },
        ),
      ],
    );
  }
  
  Widget _buildBottomBar() {
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: Theme.of(context).scaffoldBackgroundColor,
        border: Border(
          top: BorderSide(
            color: Theme.of(context).colorScheme.outline.withOpacity(0.2),
          ),
        ),
      ),
      child: Row(
        children: [
          Expanded(
            child: OutlinedButton(
              onPressed: _saveDraft,
              child: const Text('Save as Draft'),
            ),
          ),
          const SizedBox(width: 16),
          Expanded(
            child: ElevatedButton(
              onPressed: _updateCourse,
              child: const Text('Update Course'),
            ),
          ),
        ],
      ),
    );
  }
  
  IconData _getLessonIcon(LessonType type) {
    switch (type) {
      case LessonType.video:
        return Icons.play_circle;
      case LessonType.quiz:
        return Icons.quiz;
      case LessonType.assignment:
        return Icons.assignment;
      case LessonType.reading:
        return Icons.article;
    }
  }
  
  String _getLessonTypeName(LessonType type) {
    switch (type) {
      case LessonType.video:
        return 'Video';
      case LessonType.quiz:
        return 'Quiz';
      case LessonType.assignment:
        return 'Assignment';
      case LessonType.reading:
        return 'Reading';
    }
  }
  
  void _addTag(String tag) {
    if (tag.isNotEmpty && !_tags.contains(tag)) {
      setState(() {
        _tags.add(tag);
      });
    }
  }
  
  void _addLesson() {
    setState(() {
      _lessons.add(LessonFormData(
        title: '',
        description: '',
        duration: '',
        type: LessonType.video,
        order: _lessons.length + 1,
      ));
    });
  }
  
  void _removeLesson(int index) {
    if (_lessons.length > 1) {
      setState(() {
        _lessons.removeAt(index);
        // Update order for remaining lessons
        for (int i = 0; i < _lessons.length; i++) {
          _lessons[i].order = i + 1;
        }
      });
    }
  }
  
  void _reorderLessons(int oldIndex, int newIndex) {
    setState(() {
      if (newIndex > oldIndex) {
        newIndex -= 1;
      }
      final lesson = _lessons.removeAt(oldIndex);
      _lessons.insert(newIndex, lesson);
      
      // Update order for all lessons
      for (int i = 0; i < _lessons.length; i++) {
        _lessons[i].order = i + 1;
      }
    });
  }
  
  void _uploadThumbnail() {
    // TODO: Implement thumbnail upload
    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(content: Text('Thumbnail upload feature coming soon')),
    );
  }
  
  void _uploadPreviewVideo() {
    // TODO: Implement preview video upload
    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(content: Text('Preview video upload feature coming soon')),
    );
  }
  
  Future<void> _saveDraft() async {
    setState(() {
      _isSaving = true;
    });
    
    // Simulate saving draft
    await Future.delayed(const Duration(seconds: 1));
    
    if (mounted) {
      setState(() {
        _isSaving = false;
      });
      
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Course saved as draft')),
      );
    }
  }
  
  Future<void> _updateCourse() async {
    if (!_formKey.currentState!.validate()) {
      return;
    }
    
    setState(() {
      _isSaving = true;
    });
    
    try {
      // Simulate course update
      await Future.delayed(const Duration(seconds: 2));
      
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text('Course updated successfully!')),
        );
        
        // Navigate back to course detail
        context.pop();
      }
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('Error updating course: $e')),
        );
      }
    } finally {
      if (mounted) {
        setState(() {
          _isSaving = false;
        });
      }
    }
  }
  
  void _archiveCourse() {
    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('Archive Course'),
        content: const Text(
          'Are you sure you want to archive this course? Students will no longer be able to access it.',
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context),
            child: const Text('Cancel'),
          ),
          TextButton(
            onPressed: () {
              Navigator.pop(context);
              // TODO: Implement archive logic
              ScaffoldMessenger.of(context).showSnackBar(
                const SnackBar(content: Text('Course archived successfully')),
              );
              context.pop(); // Go back to course detail
            },
            style: TextButton.styleFrom(foregroundColor: Colors.orange),
            child: const Text('Archive'),
          ),
        ],
      ),
    );
  }
  
  void _deleteCourse() {
    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('Delete Course'),
        content: const Text(
          'Are you sure you want to permanently delete this course? This action cannot be undone and all course data will be lost.',
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context),
            child: const Text('Cancel'),
          ),
          TextButton(
            onPressed: () {
              Navigator.pop(context);
              context.pop(); // Go back to course detail
              context.pop(); // Go back to courses list
              // TODO: Implement delete logic
              ScaffoldMessenger.of(context).showSnackBar(
                const SnackBar(content: Text('Course deleted successfully')),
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

// Data models
class LessonFormData {
  String? id;
  String title;
  String description;
  String duration;
  LessonType type;
  int order;
  
  LessonFormData({
    this.id,
    required this.title,
    required this.description,
    required this.duration,
    required this.type,
    required this.order,
  });
}

enum LessonType { video, quiz, assignment, reading }