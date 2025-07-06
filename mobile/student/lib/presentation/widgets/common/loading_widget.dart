import 'package:flutter/material.dart';

/// A customizable loading widget with various styles
class LoadingWidget extends StatefulWidget {
  final Color? color;
  final double size;
  final LoadingStyle style;
  final String? message;
  final bool showMessage;

  const LoadingWidget({
    super.key,
    this.color,
    this.size = 24.0,
    this.style = LoadingStyle.circular,
    this.message,
    this.showMessage = false,
  });

  @override
  State<LoadingWidget> createState() => _LoadingWidgetState();
}

class _LoadingWidgetState extends State<LoadingWidget>
    with TickerProviderStateMixin {
  late AnimationController _controller;
  late Animation<double> _animation;

  @override
  void initState() {
    super.initState();
    _controller = AnimationController(
      duration: const Duration(milliseconds: 1200),
      vsync: this,
    );
    _animation = Tween<double>(
      begin: 0.0,
      end: 1.0,
    ).animate(CurvedAnimation(
      parent: _controller,
      curve: Curves.easeInOut,
    ));
    _controller.repeat();
  }

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final effectiveColor = widget.color ?? theme.colorScheme.primary;

    Widget loadingIndicator;

    switch (widget.style) {
      case LoadingStyle.circular:
        loadingIndicator = SizedBox(
          width: widget.size,
          height: widget.size,
          child: CircularProgressIndicator(
            strokeWidth: widget.size * 0.1,
            valueColor: AlwaysStoppedAnimation<Color>(effectiveColor),
          ),
        );
        break;

      case LoadingStyle.linear:
        loadingIndicator = SizedBox(
          width: widget.size * 2,
          child: LinearProgressIndicator(
            valueColor: AlwaysStoppedAnimation<Color>(effectiveColor),
            backgroundColor: effectiveColor.withOpacity(0.2),
          ),
        );
        break;

      case LoadingStyle.dots:
        loadingIndicator = _buildDotsIndicator(effectiveColor);
        break;

      case LoadingStyle.pulse:
        loadingIndicator = _buildPulseIndicator(effectiveColor);
        break;

      case LoadingStyle.wave:
        loadingIndicator = _buildWaveIndicator(effectiveColor);
        break;

      case LoadingStyle.spinner:
        loadingIndicator = _buildSpinnerIndicator(effectiveColor);
        break;
    }

    if (widget.showMessage && widget.message != null) {
      return Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          loadingIndicator,
          const SizedBox(height: 16),
          Text(
            widget.message!,
            style: theme.textTheme.bodyMedium?.copyWith(
              color: effectiveColor,
            ),
            textAlign: TextAlign.center,
          ),
        ],
      );
    }

    return loadingIndicator;
  }

  Widget _buildDotsIndicator(Color color) {
    return AnimatedBuilder(
      animation: _animation,
      builder: (context, child) {
        return Row(
          mainAxisSize: MainAxisSize.min,
          children: List.generate(3, (index) {
            final delay = index * 0.2;
            final animationValue = (_animation.value - delay).clamp(0.0, 1.0);
            final scale = (1.0 + 0.5 * (1.0 - (animationValue - 0.5).abs() * 2)).clamp(0.5, 1.5);
            
            return Container(
              margin: EdgeInsets.symmetric(horizontal: widget.size * 0.05),
              child: Transform.scale(
                scale: scale,
                child: Container(
                  width: widget.size * 0.2,
                  height: widget.size * 0.2,
                  decoration: BoxDecoration(
                    color: color.withOpacity(0.5 + 0.5 * scale),
                    shape: BoxShape.circle,
                  ),
                ),
              ),
            );
          }),
        );
      },
    );
  }

  Widget _buildPulseIndicator(Color color) {
    return AnimatedBuilder(
      animation: _animation,
      builder: (context, child) {
        final scale = 0.8 + 0.4 * (1.0 - (_animation.value - 0.5).abs() * 2);
        final opacity = 0.3 + 0.7 * (1.0 - (_animation.value - 0.5).abs() * 2);
        
        return Transform.scale(
          scale: scale,
          child: Container(
            width: widget.size,
            height: widget.size,
            decoration: BoxDecoration(
              color: color.withOpacity(opacity),
              shape: BoxShape.circle,
            ),
          ),
        );
      },
    );
  }

  Widget _buildWaveIndicator(Color color) {
    return AnimatedBuilder(
      animation: _animation,
      builder: (context, child) {
        return Row(
          mainAxisSize: MainAxisSize.min,
          children: List.generate(5, (index) {
            final delay = index * 0.1;
            final animationValue = (_animation.value - delay).clamp(0.0, 1.0);
            final height = widget.size * 0.3 + widget.size * 0.4 * (1.0 - (animationValue - 0.5).abs() * 2);
            
            return Container(
              margin: EdgeInsets.symmetric(horizontal: widget.size * 0.02),
              width: widget.size * 0.08,
              height: height,
              decoration: BoxDecoration(
                color: color,
                borderRadius: BorderRadius.circular(widget.size * 0.04),
              ),
            );
          }),
        );
      },
    );
  }

  Widget _buildSpinnerIndicator(Color color) {
    return AnimatedBuilder(
      animation: _controller,
      builder: (context, child) {
        return Transform.rotate(
          angle: _controller.value * 2 * 3.14159,
          child: Container(
            width: widget.size,
            height: widget.size,
            decoration: BoxDecoration(
              shape: BoxShape.circle,
              border: Border.all(
                color: color.withOpacity(0.2),
                width: widget.size * 0.08,
              ),
            ),
            child: Container(
              decoration: BoxDecoration(
                shape: BoxShape.circle,
                border: Border(
                  top: BorderSide(
                    color: color,
                    width: widget.size * 0.08,
                  ),
                  right: BorderSide.none,
                  bottom: BorderSide.none,
                  left: BorderSide.none,
                ),
              ),
            ),
          ),
        );
      },
    );
  }
}

/// Different loading animation styles
enum LoadingStyle {
  circular,
  linear,
  dots,
  pulse,
  wave,
  spinner,
}

/// Overlay loading widget that covers the entire screen
class LoadingOverlay extends StatelessWidget {
  final bool isLoading;
  final Widget child;
  final String? message;
  final Color? backgroundColor;
  final LoadingStyle style;

  const LoadingOverlay({
    super.key,
    required this.isLoading,
    required this.child,
    this.message,
    this.backgroundColor,
    this.style = LoadingStyle.circular,
  });

  @override
  Widget build(BuildContext context) {
    return Stack(
      children: [
        child,
        if (isLoading)
          Container(
            color: backgroundColor ?? Colors.black.withOpacity(0.5),
            child: Center(
              child: LoadingWidget(
                style: style,
                size: 48,
                color: Colors.white,
                message: message,
                showMessage: message != null,
              ),
            ),
          ),
      ],
    );
  }
}

/// Loading button that shows loading state
class LoadingButton extends StatelessWidget {
  final bool isLoading;
  final VoidCallback? onPressed;
  final Widget child;
  final ButtonStyle? style;
  final LoadingStyle loadingStyle;

  const LoadingButton({
    super.key,
    required this.isLoading,
    required this.onPressed,
    required this.child,
    this.style,
    this.loadingStyle = LoadingStyle.circular,
  });

  @override
  Widget build(BuildContext context) {
    return ElevatedButton(
      onPressed: isLoading ? null : onPressed,
      style: style,
      child: isLoading
          ? LoadingWidget(
              style: loadingStyle,
              size: 20,
              color: Colors.white,
            )
          : child,
    );
  }
}