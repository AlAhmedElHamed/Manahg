import 'package:flutter/material.dart';

class LoadingOverlay extends StatelessWidget {
  final Widget child;
  final bool isLoading;
  final String? loadingText;
  final Color? overlayColor;
  final Color? indicatorColor;
  final double? indicatorSize;
  final Widget? customLoadingWidget;
  final bool dismissible;
  final VoidCallback? onDismiss;

  const LoadingOverlay({
    super.key,
    required this.child,
    required this.isLoading,
    this.loadingText,
    this.overlayColor,
    this.indicatorColor,
    this.indicatorSize,
    this.customLoadingWidget,
    this.dismissible = false,
    this.onDismiss,
  });

  @override
  Widget build(BuildContext context) {
    return Stack(
      children: [
        child,
        if (isLoading)
          Positioned.fill(
            child: _LoadingOverlayContent(
              loadingText: loadingText,
              overlayColor: overlayColor,
              indicatorColor: indicatorColor,
              indicatorSize: indicatorSize,
              customLoadingWidget: customLoadingWidget,
              dismissible: dismissible,
              onDismiss: onDismiss,
            ),
          ),
      ],
    );
  }
}

class _LoadingOverlayContent extends StatelessWidget {
  final String? loadingText;
  final Color? overlayColor;
  final Color? indicatorColor;
  final double? indicatorSize;
  final Widget? customLoadingWidget;
  final bool dismissible;
  final VoidCallback? onDismiss;

  const _LoadingOverlayContent({
    this.loadingText,
    this.overlayColor,
    this.indicatorColor,
    this.indicatorSize,
    this.customLoadingWidget,
    required this.dismissible,
    this.onDismiss,
  });

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final colorScheme = theme.colorScheme;
    
    Widget content = Container(
      color: overlayColor ?? Colors.black.withOpacity(0.5),
      child: Center(
        child: customLoadingWidget ?? _buildDefaultLoadingWidget(theme, colorScheme),
      ),
    );

    if (dismissible) {
      content = GestureDetector(
        onTap: onDismiss,
        child: content,
      );
    }

    return content;
  }

  Widget _buildDefaultLoadingWidget(ThemeData theme, ColorScheme colorScheme) {
    return Container(
      padding: const EdgeInsets.all(24),
      decoration: BoxDecoration(
        color: colorScheme.surface,
        borderRadius: BorderRadius.circular(16),
        boxShadow: [
          BoxShadow(
            color: Colors.black.withOpacity(0.1),
            blurRadius: 20,
            offset: const Offset(0, 10),
          ),
        ],
      ),
      child: Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          SizedBox(
            width: indicatorSize ?? 32,
            height: indicatorSize ?? 32,
            child: CircularProgressIndicator(
              strokeWidth: 3,
              valueColor: AlwaysStoppedAnimation<Color>(
                indicatorColor ?? colorScheme.primary,
              ),
            ),
          ),
          if (loadingText != null) ..[
            const SizedBox(height: 16),
            Text(
              loadingText!,
              style: theme.textTheme.bodyMedium?.copyWith(
                color: colorScheme.onSurface,
              ),
              textAlign: TextAlign.center,
            ),
          ],
        ],
      ),
    );
  }
}

// Specialized loading overlays
class FullScreenLoader extends StatelessWidget {
  final String? message;
  final bool dismissible;
  final VoidCallback? onDismiss;

  const FullScreenLoader({
    super.key,
    this.message,
    this.dismissible = false,
    this.onDismiss,
  });

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final colorScheme = theme.colorScheme;

    Widget content = Scaffold(
      backgroundColor: colorScheme.surface.withOpacity(0.9),
      body: Center(
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Container(
              padding: const EdgeInsets.all(32),
              decoration: BoxDecoration(
                color: colorScheme.surface,
                borderRadius: BorderRadius.circular(20),
                boxShadow: [
                  BoxShadow(
                    color: Colors.black.withOpacity(0.1),
                    blurRadius: 30,
                    offset: const Offset(0, 15),
                  ),
                ],
              ),
              child: Column(
                mainAxisSize: MainAxisSize.min,
                children: [
                  SizedBox(
                    width: 48,
                    height: 48,
                    child: CircularProgressIndicator(
                      strokeWidth: 4,
                      valueColor: AlwaysStoppedAnimation<Color>(
                        colorScheme.primary,
                      ),
                    ),
                  ),
                  if (message != null) ..[
                    const SizedBox(height: 24),
                    Text(
                      message!,
                      style: theme.textTheme.bodyLarge?.copyWith(
                        color: colorScheme.onSurface,
                        fontWeight: FontWeight.w500,
                      ),
                      textAlign: TextAlign.center,
                    ),
                  ],
                ],
              ),
            ),
          ],
        ),
      ),
    );

    if (dismissible) {
      content = GestureDetector(
        onTap: onDismiss,
        child: content,
      );
    }

    return content;
  }
}

class InlineLoader extends StatelessWidget {
  final String? message;
  final double? size;
  final Color? color;
  final MainAxisAlignment alignment;

  const InlineLoader({
    super.key,
    this.message,
    this.size,
    this.color,
    this.alignment = MainAxisAlignment.center,
  });

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final colorScheme = theme.colorScheme;

    return Row(
      mainAxisAlignment: alignment,
      mainAxisSize: MainAxisSize.min,
      children: [
        SizedBox(
          width: size ?? 20,
          height: size ?? 20,
          child: CircularProgressIndicator(
            strokeWidth: 2,
            valueColor: AlwaysStoppedAnimation<Color>(
              color ?? colorScheme.primary,
            ),
          ),
        ),
        if (message != null) ..[
          const SizedBox(width: 12),
          Text(
            message!,
            style: theme.textTheme.bodyMedium?.copyWith(
              color: color ?? colorScheme.onSurface,
            ),
          ),
        ],
      ],
    );
  }
}

class CardLoader extends StatelessWidget {
  final String? title;
  final String? message;
  final double? height;
  final EdgeInsetsGeometry? padding;
  final EdgeInsetsGeometry? margin;

  const CardLoader({
    super.key,
    this.title,
    this.message,
    this.height,
    this.padding,
    this.margin,
  });

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final colorScheme = theme.colorScheme;

    return Container(
      height: height,
      margin: margin ?? const EdgeInsets.all(16),
      padding: padding ?? const EdgeInsets.all(24),
      decoration: BoxDecoration(
        color: colorScheme.surface,
        borderRadius: BorderRadius.circular(16),
        border: Border.all(
          color: colorScheme.outline.withOpacity(0.2),
        ),
        boxShadow: [
          BoxShadow(
            color: Colors.black.withOpacity(0.05),
            blurRadius: 10,
            offset: const Offset(0, 5),
          ),
        ],
      ),
      child: Column(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          SizedBox(
            width: 32,
            height: 32,
            child: CircularProgressIndicator(
              strokeWidth: 3,
              valueColor: AlwaysStoppedAnimation<Color>(
                colorScheme.primary,
              ),
            ),
          ),
          if (title != null) ..[
            const SizedBox(height: 16),
            Text(
              title!,
              style: theme.textTheme.titleMedium?.copyWith(
                color: colorScheme.onSurface,
                fontWeight: FontWeight.w600,
              ),
              textAlign: TextAlign.center,
            ),
          ],
          if (message != null) ..[
            const SizedBox(height: 8),
            Text(
              message!,
              style: theme.textTheme.bodyMedium?.copyWith(
                color: colorScheme.onSurface.withOpacity(0.7),
              ),
              textAlign: TextAlign.center,
            ),
          ],
        ],
      ),
    );
  }
}

// Loading state management
class LoadingState {
  final bool isLoading;
  final String? message;
  final String? error;

  const LoadingState({
    this.isLoading = false,
    this.message,
    this.error,
  });

  LoadingState copyWith({
    bool? isLoading,
    String? message,
    String? error,
  }) {
    return LoadingState(
      isLoading: isLoading ?? this.isLoading,
      message: message ?? this.message,
      error: error ?? this.error,
    );
  }

  LoadingState loading([String? message]) {
    return LoadingState(
      isLoading: true,
      message: message,
      error: null,
    );
  }

  LoadingState success() {
    return const LoadingState(
      isLoading: false,
      message: null,
      error: null,
    );
  }

  LoadingState failure(String error) {
    return LoadingState(
      isLoading: false,
      message: null,
      error: error,
    );
  }

  bool get hasError => error != null;
  bool get isIdle => !isLoading && error == null;
}