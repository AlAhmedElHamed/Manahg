import 'package:flutter/material.dart';
import '../../../data/models/analytics_model.dart';

class AnalyticsFilterBar extends StatefulWidget {
  final AnalyticsFilterOptions currentFilters;
  final Function(String) onTimeRangeChanged;
  final Function(DateTime, DateTime) onDateRangeChanged;
  final Function(List<String>) onSchoolsChanged;
  final Function(List<String>) onCoursesChanged;
  final Function(String?) onCountryChanged;
  final VoidCallback onResetFilters;

  const AnalyticsFilterBar({
    Key? key,
    required this.currentFilters,
    required this.onTimeRangeChanged,
    required this.onDateRangeChanged,
    required this.onSchoolsChanged,
    required this.onCoursesChanged,
    required this.onCountryChanged,
    required this.onResetFilters,
  }) : super(key: key);

  @override
  State<AnalyticsFilterBar> createState() => _AnalyticsFilterBarState();
}

class _AnalyticsFilterBarState extends State<AnalyticsFilterBar> {
  bool _isExpanded = false;

  final List<String> _timeRangeOptions = [
    'today',
    'yesterday',
    'last_7_days',
    'last_30_days',
    'this_month',
    'last_month',
    'this_quarter',
    'last_quarter',
    'this_year',
    'last_year',
    'custom',
  ];

  final List<String> _countryOptions = [
    'United States',
    'Canada',
    'United Kingdom',
    'Australia',
    'Germany',
    'France',
    'India',
    'Brazil',
    'Japan',
    'China',
  ];

  // Mock data for schools and courses - in a real app, these would come from an API
  final List<Map<String, String>> _schoolOptions = [
    {'id': 'school1', 'name': 'Business School'},
    {'id': 'school2', 'name': 'Design Academy'},
    {'id': 'school3', 'name': 'Tech Institute'},
    {'id': 'school4', 'name': 'Language Center'},
    {'id': 'school5', 'name': 'Culinary Arts'},
  ];

  final List<Map<String, String>> _courseOptions = [
    {'id': 'course1', 'name': 'Digital Marketing Fundamentals'},
    {'id': 'course2', 'name': 'UX/UI Design Principles'},
    {'id': 'course3', 'name': 'Web Development Bootcamp'},
    {'id': 'course4', 'name': 'Data Science Essentials'},
    {'id': 'course5', 'name': 'Business Leadership'},
    {'id': 'course6', 'name': 'Mobile App Development'},
    {'id': 'course7', 'name': 'Graphic Design Masterclass'},
    {'id': 'course8', 'name': 'Financial Planning'},
  ];

  @override
  Widget build(BuildContext context) {
    return Card(
      elevation: 2,
      child: Padding(
        padding: const EdgeInsets.all(16.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                const Text(
                  'Filters',
                  style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold),
                ),
                Row(
                  children: [
                    TextButton.icon(
                      onPressed: widget.onResetFilters,
                      icon: const Icon(Icons.refresh, size: 18),
                      label: const Text('Reset'),
                    ),
                    IconButton(
                      icon: Icon(_isExpanded ? Icons.expand_less : Icons.expand_more),
                      onPressed: () {
                        setState(() {
                          _isExpanded = !_isExpanded;
                        });
                      },
                    ),
                  ],
                ),
              ],
            ),
            if (_isExpanded) ...[              
              const SizedBox(height: 16),
              _buildTimeRangeFilter(),
              if (widget.currentFilters.timeRange == 'custom') ...[                
                const SizedBox(height: 16),
                _buildDateRangeFilter(),
              ],
              const SizedBox(height: 16),
              _buildSchoolsFilter(),
              const SizedBox(height: 16),
              _buildCoursesFilter(),
              const SizedBox(height: 16),
              _buildCountryFilter(),
            ] else ...[              
              const SizedBox(height: 8),
              _buildActiveFiltersChips(),
            ],
          ],
        ),
      ),
    );
  }

  Widget _buildTimeRangeFilter() {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        const Text(
          'Time Range',
          style: TextStyle(fontWeight: FontWeight.w500),
        ),
        const SizedBox(height: 8),
        Wrap(
          spacing: 8.0,
          runSpacing: 8.0,
          children: _timeRangeOptions.map((option) {
            final isSelected = widget.currentFilters.timeRange == option;
            return ChoiceChip(
              label: Text(_formatTimeRangeOption(option)),
              selected: isSelected,
              onSelected: (selected) {
                if (selected) {
                  widget.onTimeRangeChanged(option);
                }
              },
            );
          }).toList(),
        ),
      ],
    );
  }

  Widget _buildDateRangeFilter() {
    final startDate = widget.currentFilters.startDate ?? DateTime.now().subtract(const Duration(days: 30));
    final endDate = widget.currentFilters.endDate ?? DateTime.now();
    
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        const Text(
          'Custom Date Range',
          style: TextStyle(fontWeight: FontWeight.w500),
        ),
        const SizedBox(height: 8),
        Row(
          children: [
            Expanded(
              child: OutlinedButton.icon(
                icon: const Icon(Icons.calendar_today, size: 16),
                label: Text(
                  '${startDate.day}/${startDate.month}/${startDate.year} - ${endDate.day}/${endDate.month}/${endDate.year}',
                  style: const TextStyle(fontSize: 14),
                ),
                onPressed: () async {
                  final DateTimeRange? picked = await showDateRangePicker(
                    context: context,
                    firstDate: DateTime(2020),
                    lastDate: DateTime.now(),
                    initialDateRange: DateTimeRange(
                      start: startDate,
                      end: endDate,
                    ),
                  );
                  if (picked != null) {
                    widget.onDateRangeChanged(picked.start, picked.end);
                  }
                },
              ),
            ),
          ],
        ),
      ],
    );
  }

  Widget _buildSchoolsFilter() {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        const Text(
          'Schools',
          style: TextStyle(fontWeight: FontWeight.w500),
        ),
        const SizedBox(height: 8),
        Wrap(
          spacing: 8.0,
          runSpacing: 8.0,
          children: _schoolOptions.map((school) {
            final isSelected = widget.currentFilters.schoolIds?.contains(school['id']) ?? false;
            return FilterChip(
              label: Text(school['name']!),
              selected: isSelected,
              onSelected: (selected) {
                final currentSchools = widget.currentFilters.schoolIds ?? [];
                List<String> newSchools;
                
                if (selected) {
                  newSchools = [...currentSchools, school['id']!];
                } else {
                  newSchools = currentSchools.where((id) => id != school['id']).toList();
                }
                
                widget.onSchoolsChanged(newSchools);
              },
            );
          }).toList(),
        ),
      ],
    );
  }

  Widget _buildCoursesFilter() {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        const Text(
          'Courses',
          style: TextStyle(fontWeight: FontWeight.w500),
        ),
        const SizedBox(height: 8),
        Wrap(
          spacing: 8.0,
          runSpacing: 8.0,
          children: _courseOptions.map((course) {
            final isSelected = widget.currentFilters.courseIds?.contains(course['id']) ?? false;
            return FilterChip(
              label: Text(
                course['name']!,
                overflow: TextOverflow.ellipsis,
              ),
              selected: isSelected,
              onSelected: (selected) {
                final currentCourses = widget.currentFilters.courseIds ?? [];
                List<String> newCourses;
                
                if (selected) {
                  newCourses = [...currentCourses, course['id']!];
                } else {
                  newCourses = currentCourses.where((id) => id != course['id']).toList();
                }
                
                widget.onCoursesChanged(newCourses);
              },
            );
          }).toList(),
        ),
      ],
    );
  }

  Widget _buildCountryFilter() {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        const Text(
          'Country',
          style: TextStyle(fontWeight: FontWeight.w500),
        ),
        const SizedBox(height: 8),
        DropdownButtonFormField<String?>(
          value: widget.currentFilters.country,
          decoration: const InputDecoration(
            border: OutlineInputBorder(),
            contentPadding: EdgeInsets.symmetric(horizontal: 12, vertical: 8),
          ),
          hint: const Text('All Countries'),
          isExpanded: true,
          items: [
            const DropdownMenuItem<String?>(
              value: null,
              child: Text('All Countries'),
            ),
            ..._countryOptions.map((country) {
              return DropdownMenuItem<String?>(
                value: country,
                child: Text(country),
              );
            }).toList(),
          ],
          onChanged: (value) {
            widget.onCountryChanged(value);
          },
        ),
      ],
    );
  }

  Widget _buildActiveFiltersChips() {
    final List<Widget> chips = [];
    
    // Time range chip
    chips.add(
      Chip(
        label: Text(_formatTimeRangeOption(widget.currentFilters.timeRange)),
        avatar: const Icon(Icons.access_time, size: 16),
        onDeleted: null, // Cannot delete time range as it's required
      ),
    );
    
    // Schools chips
    if (widget.currentFilters.schoolIds != null && widget.currentFilters.schoolIds!.isNotEmpty) {
      for (final schoolId in widget.currentFilters.schoolIds!) {
        final school = _schoolOptions.firstWhere(
          (s) => s['id'] == schoolId,
          orElse: () => {'id': schoolId, 'name': 'Unknown School'},
        );
        
        chips.add(
          Chip(
            label: Text(school['name']!),
            avatar: const Icon(Icons.school, size: 16),
            onDeleted: () {
              final newSchools = widget.currentFilters.schoolIds!
                  .where((id) => id != schoolId)
                  .toList();
              widget.onSchoolsChanged(newSchools);
            },
          ),
        );
      }
    }
    
    // Courses chips
    if (widget.currentFilters.courseIds != null && widget.currentFilters.courseIds!.isNotEmpty) {
      for (final courseId in widget.currentFilters.courseIds!) {
        final course = _courseOptions.firstWhere(
          (c) => c['id'] == courseId,
          orElse: () => {'id': courseId, 'name': 'Unknown Course'},
        );
        
        chips.add(
          Chip(
            label: Text(course['name']!, overflow: TextOverflow.ellipsis),
            avatar: const Icon(Icons.book, size: 16),
            onDeleted: () {
              final newCourses = widget.currentFilters.courseIds!
                  .where((id) => id != courseId)
                  .toList();
              widget.onCoursesChanged(newCourses);
            },
          ),
        );
      }
    }
    
    // Country chip
    if (widget.currentFilters.country != null) {
      chips.add(
        Chip(
          label: Text(widget.currentFilters.country!),
          avatar: const Icon(Icons.public, size: 16),
          onDeleted: () {
            widget.onCountryChanged(null);
          },
        ),
      );
    }
    
    return chips.isEmpty
        ? const Text('No active filters')
        : Wrap(
            spacing: 8.0,
            runSpacing: 8.0,
            children: chips,
          );
  }

  String _formatTimeRangeOption(String option) {
    return option.replaceAll('_', ' ').split(' ').map((word) {
      return word.isNotEmpty ? word[0].toUpperCase() + word.substring(1) : '';
    }).join(' ');
  }
}