import 'package:flutter/material.dart';

class CourseFilterChip extends StatelessWidget {
  final String label;
  final bool isSelected;
  final ValueChanged<bool> onSelected;
  final IconData? icon;
  final Color? selectedColor;
  final Color? unselectedColor;

  const CourseFilterChip({
    super.key,
    required this.label,
    required this.isSelected,
    required this.onSelected,
    this.icon,
    this.selectedColor,
    this.unselectedColor,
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

// Custom filter chip with count badge
class CourseFilterChipWithCount extends StatelessWidget {
  final String label;
  final int count;
  final bool isSelected;
  final ValueChanged<bool> onSelected;
  final IconData? icon;
  final Color? selectedColor;

  const CourseFilterChipWithCount({
    super.key,
    required this.label,
    required this.count,
    required this.isSelected,
    required this.onSelected,
    this.icon,
    this.selectedColor,
  });

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final effectiveSelectedColor = selectedColor ?? theme.colorScheme.primary;
    
    return FilterChip(
      label: Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          if (icon != null) ..[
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
      ),
      selected: isSelected,
      onSelected: onSelected,
      backgroundColor: theme.colorScheme.surface,
      selectedColor: effectiveSelectedColor,
      checkmarkColor: theme.colorScheme.onPrimary,
      side: BorderSide(
        color: isSelected
            ? effectiveSelectedColor
            : theme.colorScheme.outline.withOpacity(0.5),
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

// Animated filter chip
class AnimatedCourseFilterChip extends StatefulWidget {
  final String label;
  final bool isSelected;
  final ValueChanged<bool> onSelected;
  final IconData? icon;
  final Color? selectedColor;
  final Duration animationDuration;

  const AnimatedCourseFilterChip({
    super.key,
    required this.label,
    required this.isSelected,
    required this.onSelected,
    this.icon,
    this.selectedColor,
    this.animationDuration = const Duration(milliseconds: 200),
  });

  @override
  State<AnimatedCourseFilterChip> createState() => _AnimatedCourseFilterChipState();
}

class _AnimatedCourseFilterChipState extends State<AnimatedCourseFilterChip>
    with SingleTickerProviderStateMixin {
  late AnimationController _animationController;
  late Animation<double> _scaleAnimation;
  late Animation<Color?> _colorAnimation;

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
  void didUpdateWidget(AnimatedCourseFilterChip oldWidget) {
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
          child: FilterChip(
            label: Row(
              mainAxisSize: MainAxisSize.min,
              children: [
                if (widget.icon != null) ...[
                  Icon(
                    widget.icon,
                    size: 16,
                    color: widget.isSelected
                        ? theme.colorScheme.onPrimary
                        : theme.colorScheme.onSurface.withOpacity(0.6),
                  ),
                  const SizedBox(width: 6),
                ],
                Text(
                  widget.label,
                  style: TextStyle(
                    color: widget.isSelected
                        ? theme.colorScheme.onPrimary
                        : theme.colorScheme.onSurface,
                    fontWeight: widget.isSelected ? FontWeight.w600 : FontWeight.normal,
                  ),
                ),
              ],
            ),
            selected: widget.isSelected,
            onSelected: widget.onSelected,
            backgroundColor: theme.colorScheme.surface,
            selectedColor: effectiveSelectedColor,
            checkmarkColor: theme.colorScheme.onPrimary,
            side: BorderSide(
              color: widget.isSelected
                  ? effectiveSelectedColor
                  : theme.colorScheme.outline.withOpacity(0.5),
              width: 1,
            ),
            shape: RoundedRectangleBorder(
              borderRadius: BorderRadius.circular(20),
            ),
            materialTapTargetSize: MaterialTapTargetSize.shrinkWrap,
            visualDensity: VisualDensity.compact,
          ),
        );
      },
    );
  }
}

// Filter chip group widget
class CourseFilterChipGroup extends StatelessWidget {
  final List<FilterChipData> filters;
  final String? selectedFilter;
  final ValueChanged<String?> onFilterChanged;
  final bool allowMultipleSelection;
  final List<String> selectedFilters;
  final ValueChanged<List<String>>? onMultipleFiltersChanged;
  final ScrollPhysics? scrollPhysics;
  final EdgeInsetsGeometry? padding;

  const CourseFilterChipGroup({
    super.key,
    required this.filters,
    this.selectedFilter,
    required this.onFilterChanged,
    this.allowMultipleSelection = false,
    this.selectedFilters = const [],
    this.onMultipleFiltersChanged,
    this.scrollPhysics,
    this.padding,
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
          
          return Padding(
            padding: const EdgeInsets.only(right: 8),
            child: filter.count != null
                ? CourseFilterChipWithCount(
                    label: filter.label,
                    count: filter.count!,
                    isSelected: isSelected,
                    onSelected: (selected) => _handleSelection(filter.value, selected),
                    icon: filter.icon,
                    selectedColor: filter.selectedColor,
                  )
                : CourseFilterChip(
                    label: filter.label,
                    isSelected: isSelected,
                    onSelected: (selected) => _handleSelection(filter.value, selected),
                    icon: filter.icon,
                    selectedColor: filter.selectedColor,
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

// Predefined filter chips for courses
class CourseFilterChips {
  static const List<FilterChipData> defaultFilters = [
    FilterChipData(
      label: 'All',
      value: 'all',
      icon: Icons.apps,
    ),
    FilterChipData(
      label: 'Free',
      value: 'free',
      icon: Icons.free_breakfast,
      selectedColor: Colors.green,
    ),
    FilterChipData(
      label: 'Paid',
      value: 'paid',
      icon: Icons.attach_money,
      selectedColor: Colors.blue,
    ),
    FilterChipData(
      label: 'Popular',
      value: 'popular',
      icon: Icons.trending_up,
      selectedColor: Colors.orange,
    ),
    FilterChipData(
      label: 'Recent',
      value: 'recent',
      icon: Icons.new_releases,
      selectedColor: Colors.purple,
    ),
  ];

  static const List<FilterChipData> statusFilters = [
    FilterChipData(
      label: 'All',
      value: 'all',
      icon: Icons.apps,
    ),
    FilterChipData(
      label: 'Published',
      value: 'active',
      icon: Icons.check_circle,
      selectedColor: Colors.green,
    ),
    FilterChipData(
      label: 'Draft',
      value: 'draft',
      icon: Icons.edit,
      selectedColor: Colors.orange,
    ),
    FilterChipData(
      label: 'Archived',
      value: 'archived',
      icon: Icons.archive,
      selectedColor: Colors.grey,
    ),
  ];

  static const List<FilterChipData> categoryFilters = [
    FilterChipData(
      label: 'All Categories',
      value: 'all',
      icon: Icons.category,
    ),
    FilterChipData(
      label: 'Programming',
      value: 'programming',
      icon: Icons.code,
      selectedColor: Colors.blue,
    ),
    FilterChipData(
      label: 'Design',
      value: 'design',
      icon: Icons.palette,
      selectedColor: Colors.pink,
    ),
    FilterChipData(
      label: 'Business',
      value: 'business',
      icon: Icons.business,
      selectedColor: Colors.green,
    ),
    FilterChipData(
      label: 'Marketing',
      value: 'marketing',
      icon: Icons.campaign,
      selectedColor: Colors.orange,
    ),
  ];
}