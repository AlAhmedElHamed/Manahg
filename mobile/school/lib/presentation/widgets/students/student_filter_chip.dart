import 'package:flutter/material.dart';

class StudentFilterChip extends StatelessWidget {
  final String label;
  final bool isSelected;
  final ValueChanged<bool> onSelected;
  final IconData? icon;
  final Color? selectedColor;
  final Color? unselectedColor;
  final int? count;

  const StudentFilterChip({
    super.key,
    required this.label,
    required this.isSelected,
    required this.onSelected,
    this.icon,
    this.selectedColor,
    this.unselectedColor,
    this.count,
  });

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final effectiveSelectedColor = selectedColor ?? theme.colorScheme.primary;
    final effectiveUnselectedColor = unselectedColor ?? theme.colorScheme.outline;
    
    return FilterChip(
      label: Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          if (icon != null) ...[
            Icon(
              icon,
              size: 16,
              color: isSelected
                  ? theme.colorScheme.onPrimary
                  : theme.colorScheme.onSurface.withOpacity(0.6),
            ),
            const SizedBox(width: 6),
          ],
          Text(
            label,
            style: TextStyle(
              color: isSelected
                  ? theme.colorScheme.onPrimary
                  : theme.colorScheme.onSurface,
              fontWeight: isSelected ? FontWeight.w600 : FontWeight.normal,
            ),
          ),
          if (count != null) ...[
            const SizedBox(width: 6),
            Container(
              padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
              decoration: BoxDecoration(
                color: isSelected
                    ? theme.colorScheme.onPrimary.withOpacity(0.2)
                    : theme.colorScheme.primary.withOpacity(0.1),
                borderRadius: BorderRadius.circular(10),
              ),
              child: Text(
                count.toString(),
                style: TextStyle(
                  color: isSelected
                      ? theme.colorScheme.onPrimary
                      : theme.colorScheme.primary,
                  fontSize: 12,
                  fontWeight: FontWeight.w600,
                ),
              ),
            ),
          ],
        ],
      ),
      selected: isSelected,
      onSelected: onSelected,
      backgroundColor: theme.colorScheme.surface,
      selectedColor: effectiveSelectedColor,
      checkmarkColor: theme.colorScheme.onPrimary,
      side: BorderSide(
        color: isSelected
            ? effectiveSelectedColor
            : effectiveUnselectedColor.withOpacity(0.5),
        width: 1,
      ),
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(20),
      ),
      materialTapTargetSize: MaterialTapTargetSize.shrinkWrap,
      visualDensity: VisualDensity.compact,
    );
  }
}

// Animated student filter chip
class AnimatedStudentFilterChip extends StatefulWidget {
  final String label;
  final bool isSelected;
  final ValueChanged<bool> onSelected;
  final IconData? icon;
  final Color? selectedColor;
  final int? count;
  final Duration animationDuration;

  const AnimatedStudentFilterChip({
    super.key,
    required this.label,
    required this.isSelected,
    required this.onSelected,
    this.icon,
    this.selectedColor,
    this.count,
    this.animationDuration = const Duration(milliseconds: 200),
  });

  @override
  State<AnimatedStudentFilterChip> createState() => _AnimatedStudentFilterChipState();
}

class _AnimatedStudentFilterChipState extends State<AnimatedStudentFilterChip>
    with SingleTickerProviderStateMixin {
  late AnimationController _animationController;
  late Animation<double> _scaleAnimation;

  @override
  void initState() {
    super.initState();
    _animationController = AnimationController(
      duration: widget.animationDuration,
      vsync: this,
    );
    
    _scaleAnimation = Tween<double>(
      begin: 1.0,
      end: 1.05,
    ).animate(CurvedAnimation(
      parent: _animationController,
      curve: Curves.easeInOut,
    ));
    
    if (widget.isSelected) {
      _animationController.forward();
    }
  }

  @override
  void didUpdateWidget(AnimatedStudentFilterChip oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (widget.isSelected != oldWidget.isSelected) {
      if (widget.isSelected) {
        _animationController.forward();
      } else {
        _animationController.reverse();
      }
    }
  }

  @override
  void dispose() {
    _animationController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final effectiveSelectedColor = widget.selectedColor ?? theme.colorScheme.primary;
    
    return AnimatedBuilder(
      animation: _animationController,
      builder: (context, child) {
        return Transform.scale(
          scale: _scaleAnimation.value,
          child: StudentFilterChip(
            label: widget.label,
            isSelected: widget.isSelected,
            onSelected: widget.onSelected,
            icon: widget.icon,
            selectedColor: widget.selectedColor,
            count: widget.count,
          ),
        );
      },
    );
  }
}

// Student filter chip group widget
class StudentFilterChipGroup extends StatelessWidget {
  final List<FilterChipData> filters;
  final String? selectedFilter;
  final ValueChanged<String?> onFilterChanged;
  final bool allowMultipleSelection;
  final List<String> selectedFilters;
  final ValueChanged<List<String>>? onMultipleFiltersChanged;
  final ScrollPhysics? scrollPhysics;
  final EdgeInsetsGeometry? padding;
  final bool showCounts;
  final Map<String, int>? filterCounts;

  const StudentFilterChipGroup({
    super.key,
    required this.filters,
    this.selectedFilter,
    required this.onFilterChanged,
    this.allowMultipleSelection = false,
    this.selectedFilters = const [],
    this.onMultipleFiltersChanged,
    this.scrollPhysics,
    this.padding,
    this.showCounts = false,
    this.filterCounts,
  });

  @override
  Widget build(BuildContext context) {
    return SingleChildScrollView(
      scrollDirection: Axis.horizontal,
      physics: scrollPhysics,
      padding: padding ?? const EdgeInsets.symmetric(horizontal: 16),
      child: Row(
        children: filters.map((filter) {
          final isSelected = allowMultipleSelection
              ? selectedFilters.contains(filter.value)
              : selectedFilter == filter.value;
          
          final count = showCounts && filterCounts != null
              ? filterCounts![filter.value]
              : filter.count;
          
          return Padding(
            padding: const EdgeInsets.only(right: 8),
            child: StudentFilterChip(
              label: filter.label,
              isSelected: isSelected,
              onSelected: (selected) => _handleSelection(filter.value, selected),
              icon: filter.icon,
              selectedColor: filter.selectedColor,
              count: count,
            ),
          );
        }).toList(),
      ),
    );
  }

  void _handleSelection(String value, bool selected) {
    if (allowMultipleSelection) {
      final newSelection = List<String>.from(selectedFilters);
      if (selected) {
        newSelection.add(value);
      } else {
        newSelection.remove(value);
      }
      onMultipleFiltersChanged?.call(newSelection);
    } else {
      onFilterChanged(selected ? value : null);
    }
  }
}

// Data class for filter chip
class FilterChipData {
  final String label;
  final String value;
  final IconData? icon;
  final Color? selectedColor;
  final int? count;

  const FilterChipData({
    required this.label,
    required this.value,
    this.icon,
    this.selectedColor,
    this.count,
  });
}

// Predefined filter chips for students
class StudentFilterChips {
  static const List<FilterChipData> defaultFilters = [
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
  ];

  static const List<FilterChipData> statusFilters = [
    FilterChipData(
      label: 'All Students',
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
      label: 'Suspended',
      value: 'suspended',
      icon: Icons.block,
      selectedColor: Colors.red,
    ),
    FilterChipData(
      label: 'Graduated',
      value: 'graduated',
      icon: Icons.school,
      selectedColor: Colors.blue,
    ),
  ];

  static const List<FilterChipData> performanceFilters = [
    FilterChipData(
      label: 'All Performance',
      value: 'all',
      icon: Icons.trending_up,
    ),
    FilterChipData(
      label: 'Excellent (90%+)',
      value: 'excellent',
      icon: Icons.star,
      selectedColor: Colors.green,
    ),
    FilterChipData(
      label: 'Good (70-89%)',
      value: 'good',
      icon: Icons.thumb_up,
      selectedColor: Colors.blue,
    ),
    FilterChipData(
      label: 'Average (50-69%)',
      value: 'average',
      icon: Icons.trending_flat,
      selectedColor: Colors.orange,
    ),
    FilterChipData(
      label: 'Needs Help (<50%)',
      value: 'needsHelp',
      icon: Icons.help,
      selectedColor: Colors.red,
    ),
  ];

  static const List<FilterChipData> enrollmentFilters = [
    FilterChipData(
      label: 'All Enrollments',
      value: 'all',
      icon: Icons.school,
    ),
    FilterChipData(
      label: 'Single Course',
      value: 'single',
      icon: Icons.book,
      selectedColor: Colors.blue,
    ),
    FilterChipData(
      label: 'Multiple Courses',
      value: 'multiple',
      icon: Icons.library_books,
      selectedColor: Colors.green,
    ),
    FilterChipData(
      label: 'No Enrollments',
      value: 'none',
      icon: Icons.book_outlined,
      selectedColor: Colors.grey,
    ),
  ];

  static const List<FilterChipData> activityFilters = [
    FilterChipData(
      label: 'All Activity',
      value: 'all',
      icon: Icons.access_time,
    ),
    FilterChipData(
      label: 'Today',
      value: 'today',
      icon: Icons.today,
      selectedColor: Colors.green,
    ),
    FilterChipData(
      label: 'This Week',
      value: 'thisWeek',
      icon: Icons.date_range,
      selectedColor: Colors.blue,
    ),
    FilterChipData(
      label: 'This Month',
      value: 'thisMonth',
      icon: Icons.calendar_month,
      selectedColor: Colors.orange,
    ),
    FilterChipData(
      label: 'Inactive (7+ days)',
      value: 'inactive',
      icon: Icons.schedule,
      selectedColor: Colors.red,
    ),
  ];
}

// Student filter section widget
class StudentFilterSection extends StatelessWidget {
  final String title;
  final List<FilterChipData> filters;
  final String? selectedFilter;
  final ValueChanged<String?> onFilterChanged;
  final bool showTitle;
  final EdgeInsetsGeometry? padding;

  const StudentFilterSection({
    super.key,
    required this.title,
    required this.filters,
    this.selectedFilter,
    required this.onFilterChanged,
    this.showTitle = true,
    this.padding,
  });

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    
    return Container(
      padding: padding ?? const EdgeInsets.symmetric(vertical: 8),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          if (showTitle) ...[
            Padding(
              padding: const EdgeInsets.symmetric(horizontal: 16),
              child: Text(
                title,
                style: theme.textTheme.titleSmall?.copyWith(
                  fontWeight: FontWeight.w600,
                  color: theme.colorScheme.onSurface.withOpacity(0.8),
                ),
              ),
            ),
            const SizedBox(height: 8),
          ],
          StudentFilterChipGroup(
            filters: filters,
            selectedFilter: selectedFilter,
            onFilterChanged: onFilterChanged,
          ),
        ],
      ),
    );
  }
}

// Multi-section student filter widget
class MultiSectionStudentFilter extends StatelessWidget {
  final Map<String, List<FilterChipData>> filterSections;
  final Map<String, String?> selectedFilters;
  final ValueChanged<Map<String, String?>> onFiltersChanged;
  final EdgeInsetsGeometry? padding;

  const MultiSectionStudentFilter({
    super.key,
    required this.filterSections,
    required this.selectedFilters,
    required this.onFiltersChanged,
    this.padding,
  });

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: padding ?? const EdgeInsets.symmetric(vertical: 8),
      child: Column(
        children: filterSections.entries.map((entry) {
          final sectionKey = entry.key;
          final filters = entry.value;
          final selectedFilter = selectedFilters[sectionKey];
          
          return StudentFilterSection(
            title: sectionKey,
            filters: filters,
            selectedFilter: selectedFilter,
            onFilterChanged: (filter) {
              final newFilters = Map<String, String?>.from(selectedFilters);
              newFilters[sectionKey] = filter;
              onFiltersChanged(newFilters);
            },
          );
        }).toList(),
      ),
    );
  }
}