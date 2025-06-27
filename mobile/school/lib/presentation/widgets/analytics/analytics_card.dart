import 'package:flutter/material.dart';

class AnalyticsCard extends StatelessWidget {
  final String title;
  final Widget child;
  final String? subtitle;
  final IconData? icon;
  final Color? iconColor;
  final VoidCallback? onTap;
  final EdgeInsetsGeometry? padding;
  final List<Widget>? actions;
  final bool showBorder;
  final Color? backgroundColor;

  const AnalyticsCard({
    super.key,
    required this.title,
    required this.child,
    this.subtitle,
    this.icon,
    this.iconColor,
    this.onTap,
    this.padding,
    this.actions,
    this.showBorder = false,
    this.backgroundColor,
  });

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    
    return Card(
      elevation: 2,
      color: backgroundColor,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(12),
        side: showBorder
            ? BorderSide(
                color: theme.colorScheme.outline.withOpacity(0.2),
                width: 1,
              )
            : BorderSide.none,
      ),
      child: InkWell(
        onTap: onTap,
        borderRadius: BorderRadius.circular(12),
        child: Padding(
          padding: padding ?? const EdgeInsets.all(16),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              _buildHeader(context),
              if (subtitle != null) ..[
                const SizedBox(height: 4),
                Text(
                  subtitle!,
                  style: theme.textTheme.bodySmall?.copyWith(
                    color: theme.colorScheme.onSurface.withOpacity(0.7),
                  ),
                ),
              ],
              const SizedBox(height: 16),
              child,
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildHeader(BuildContext context) {
    final theme = Theme.of(context);
    
    return Row(
      children: [
        if (icon != null) ..[
          Icon(
            icon,
            size: 20,
            color: iconColor ?? theme.colorScheme.primary,
          ),
          const SizedBox(width: 8),
        ],
        Expanded(
          child: Text(
            title,
            style: theme.textTheme.titleMedium?.copyWith(
              fontWeight: FontWeight.w600,
            ),
          ),
        ),
        if (actions != null) ...actions!,
      ],
    );
  }
}

// Compact analytics card
class CompactAnalyticsCard extends StatelessWidget {
  final String title;
  final String value;
  final String? unit;
  final IconData icon;
  final Color color;
  final double? changePercentage;
  final bool? isPositiveChange;
  final VoidCallback? onTap;

  const CompactAnalyticsCard({
    super.key,
    required this.title,
    required this.value,
    this.unit,
    required this.icon,
    required this.color,
    this.changePercentage,
    this.isPositiveChange,
    this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    
    return Card(
      elevation: 1,
      child: InkWell(
        onTap: onTap,
        borderRadius: BorderRadius.circular(12),
        child: Padding(
          padding: const EdgeInsets.all(12),
          child: Row(
            children: [
              Container(
                padding: const EdgeInsets.all(8),
                decoration: BoxDecoration(
                  color: color.withOpacity(0.1),
                  borderRadius: BorderRadius.circular(8),
                ),
                child: Icon(
                  icon,
                  size: 20,
                  color: color,
                ),
              ),
              const SizedBox(width: 12),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      title,
                      style: theme.textTheme.bodySmall?.copyWith(
                        color: theme.colorScheme.onSurface.withOpacity(0.7),
                      ),
                    ),
                    const SizedBox(height: 2),
                    Row(
                      children: [
                        Text(
                          value,
                          style: theme.textTheme.titleMedium?.copyWith(
                            fontWeight: FontWeight.bold,
                          ),
                        ),
                        if (unit != null)
                          Text(
                            ' $unit',
                            style: theme.textTheme.bodySmall?.copyWith(
                              color: theme.colorScheme.onSurface.withOpacity(0.7),
                            ),
                          ),
                      ],
                    ),
                  ],
                ),
              ),
              if (changePercentage != null && isPositiveChange != null)
                _buildChangeIndicator(context),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildChangeIndicator(BuildContext context) {
    final theme = Theme.of(context);
    final isPositive = isPositiveChange!;
    final changeColor = isPositive ? Colors.green : Colors.red;
    final changeIcon = isPositive ? Icons.trending_up : Icons.trending_down;
    
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
      decoration: BoxDecoration(
        color: changeColor.withOpacity(0.1),
        borderRadius: BorderRadius.circular(12),
      ),
      child: Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          Icon(
            changeIcon,
            size: 12,
            color: changeColor,
          ),
          const SizedBox(width: 2),
          Text(
            '${changePercentage!.abs().toStringAsFixed(1)}%',
            style: theme.textTheme.bodySmall?.copyWith(
              color: changeColor,
              fontWeight: FontWeight.w600,
            ),
          ),
        ],
      ),
    );
  }
}

// Analytics summary card
class AnalyticsSummaryCard extends StatelessWidget {
  final String title;
  final List<SummaryItem> items;
  final VoidCallback? onViewAll;
  final Color? accentColor;

  const AnalyticsSummaryCard({
    super.key,
    required this.title,
    required this.items,
    this.onViewAll,
    this.accentColor,
  });

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final effectiveAccentColor = accentColor ?? theme.colorScheme.primary;
    
    return AnalyticsCard(
      title: title,
      actions: onViewAll != null
          ? [
              TextButton(
                onPressed: onViewAll,
                child: const Text('View All'),
              ),
            ]
          : null,
      child: Column(
        children: items.map((item) {
          return Padding(
            padding: const EdgeInsets.symmetric(vertical: 6),
            child: Row(
              children: [
                Container(
                  width: 8,
                  height: 8,
                  decoration: BoxDecoration(
                    color: item.color ?? effectiveAccentColor,
                    shape: BoxShape.circle,
                  ),
                ),
                const SizedBox(width: 12),
                Expanded(
                  child: Text(
                    item.label,
                    style: theme.textTheme.bodyMedium,
                  ),
                ),
                Text(
                  item.value,
                  style: theme.textTheme.titleSmall?.copyWith(
                    fontWeight: FontWeight.w600,
                  ),
                ),
              ],
            ),
          );
        }).toList(),
      ),
    );
  }
}

class SummaryItem {
  final String label;
  final String value;
  final Color? color;

  const SummaryItem({
    required this.label,
    required this.value,
    this.color,
  });
}

// Analytics trend card
class AnalyticsTrendCard extends StatelessWidget {
  final String title;
  final String currentValue;
  final String? unit;
  final double changePercentage;
  final bool isPositiveChange;
  final IconData icon;
  final Color color;
  final Widget? chart;
  final VoidCallback? onTap;

  const AnalyticsTrendCard({
    super.key,
    required this.title,
    required this.currentValue,
    this.unit,
    required this.changePercentage,
    required this.isPositiveChange,
    required this.icon,
    required this.color,
    this.chart,
    this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    
    return AnalyticsCard(
      title: title,
      icon: icon,
      iconColor: color,
      onTap: onTap,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            crossAxisAlignment: CrossAxisAlignment.end,
            children: [
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      children: [
                        Text(
                          currentValue,
                          style: theme.textTheme.headlineMedium?.copyWith(
                            fontWeight: FontWeight.bold,
                            color: color,
                          ),
                        ),
                        if (unit != null)
                          Text(
                            ' $unit',
                            style: theme.textTheme.titleMedium?.copyWith(
                              color: theme.colorScheme.onSurface.withOpacity(0.7),
                            ),
                          ),
                      ],
                    ),
                    const SizedBox(height: 4),
                    _buildTrendIndicator(context),
                  ],
                ),
              ),
              if (chart != null)
                Expanded(
                  child: SizedBox(
                    height: 60,
                    child: chart!,
                  ),
                ),
            ],
          ),
        ],
      ),
    );
  }

  Widget _buildTrendIndicator(BuildContext context) {
    final theme = Theme.of(context);
    final trendColor = isPositiveChange ? Colors.green : Colors.red;
    final trendIcon = isPositiveChange ? Icons.trending_up : Icons.trending_down;
    
    return Row(
      children: [
        Icon(
          trendIcon,
          size: 16,
          color: trendColor,
        ),
        const SizedBox(width: 4),
        Text(
          '${changePercentage.abs().toStringAsFixed(1)}%',
          style: theme.textTheme.bodyMedium?.copyWith(
            color: trendColor,
            fontWeight: FontWeight.w600,
          ),
        ),
        const SizedBox(width: 4),
        Text(
          isPositiveChange ? 'increase' : 'decrease',
          style: theme.textTheme.bodySmall?.copyWith(
            color: theme.colorScheme.onSurface.withOpacity(0.7),
          ),
        ),
      ],
    );
  }
}

// Analytics comparison card
class AnalyticsComparisonCard extends StatelessWidget {
  final String title;
  final List<ComparisonItem> items;
  final String? subtitle;
  final VoidCallback? onTap;

  const AnalyticsComparisonCard({
    super.key,
    required this.title,
    required this.items,
    this.subtitle,
    this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    return AnalyticsCard(
      title: title,
      subtitle: subtitle,
      onTap: onTap,
      child: Column(
        children: items.map((item) {
          return Padding(
            padding: const EdgeInsets.symmetric(vertical: 8),
            child: _buildComparisonItem(context, item),
          );
        }).toList(),
      ),
    );
  }

  Widget _buildComparisonItem(BuildContext context, ComparisonItem item) {
    final theme = Theme.of(context);
    
    return Column(
      children: [
        Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            Text(
              item.label,
              style: theme.textTheme.bodyMedium,
            ),
            Text(
              item.value,
              style: theme.textTheme.titleSmall?.copyWith(
                fontWeight: FontWeight.w600,
              ),
            ),
          ],
        ),
        const SizedBox(height: 4),
        LinearProgressIndicator(
          value: item.percentage / 100,
          backgroundColor: theme.colorScheme.outline.withOpacity(0.2),
          valueColor: AlwaysStoppedAnimation<Color>(
            item.color ?? theme.colorScheme.primary,
          ),
        ),
      ],
    );
  }
}

class ComparisonItem {
  final String label;
  final String value;
  final double percentage;
  final Color? color;

  const ComparisonItem({
    required this.label,
    required this.value,
    required this.percentage,
    this.color,
  });
}

// Analytics grid card
class AnalyticsGridCard extends StatelessWidget {
  final String title;
  final List<GridItem> items;
  final int crossAxisCount;
  final VoidCallback? onTap;

  const AnalyticsGridCard({
    super.key,
    required this.title,
    required this.items,
    this.crossAxisCount = 2,
    this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    return AnalyticsCard(
      title: title,
      onTap: onTap,
      child: GridView.builder(
        shrinkWrap: true,
        physics: const NeverScrollableScrollPhysics(),
        gridDelegate: SliverGridDelegateWithFixedCrossAxisCount(
          crossAxisCount: crossAxisCount,
          childAspectRatio: 1.5,
          crossAxisSpacing: 12,
          mainAxisSpacing: 12,
        ),
        itemCount: items.length,
        itemBuilder: (context, index) {
          final item = items[index];
          return _buildGridItem(context, item);
        },
      ),
    );
  }

  Widget _buildGridItem(BuildContext context, GridItem item) {
    final theme = Theme.of(context);
    
    return Container(
      padding: const EdgeInsets.all(12),
      decoration: BoxDecoration(
        color: item.color.withOpacity(0.1),
        borderRadius: BorderRadius.circular(8),
        border: Border.all(
          color: item.color.withOpacity(0.2),
          width: 1,
        ),
      ),
      child: Column(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          Icon(
            item.icon,
            size: 24,
            color: item.color,
          ),
          const SizedBox(height: 8),
          Text(
            item.value,
            style: theme.textTheme.titleMedium?.copyWith(
              fontWeight: FontWeight.bold,
              color: item.color,
            ),
          ),
          const SizedBox(height: 2),
          Text(
            item.label,
            style: theme.textTheme.bodySmall?.copyWith(
              color: theme.colorScheme.onSurface.withOpacity(0.7),
            ),
            textAlign: TextAlign.center,
            maxLines: 2,
            overflow: TextOverflow.ellipsis,
          ),
        ],
      ),
    );
  }
}

class GridItem {
  final String label;
  final String value;
  final IconData icon;
  final Color color;

  const GridItem({
    required this.label,
    required this.value,
    required this.icon,
    required this.color,
  });
}