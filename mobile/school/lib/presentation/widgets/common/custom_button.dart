import 'package:flutter/material.dart';

enum ButtonType {
  primary,
  secondary,
  outline,
  text,
  icon,
}

enum ButtonSize {
  small,
  medium,
  large,
}

class CustomButton extends StatelessWidget {
  final String? text;
  final IconData? icon;
  final Widget? child;
  final VoidCallback? onPressed;
  final ButtonType type;
  final ButtonSize size;
  final bool isLoading;
  final bool isExpanded;
  final Color? backgroundColor;
  final Color? foregroundColor;
  final Color? borderColor;
  final double? borderRadius;
  final EdgeInsetsGeometry? padding;
  final double? elevation;
  final TextStyle? textStyle;
  final double? iconSize;
  final double? spacing;
  final MainAxisSize mainAxisSize;
  final MainAxisAlignment mainAxisAlignment;
  final CrossAxisAlignment crossAxisAlignment;

  const CustomButton({
    super.key,
    this.text,
    this.icon,
    this.child,
    this.onPressed,
    this.type = ButtonType.primary,
    this.size = ButtonSize.medium,
    this.isLoading = false,
    this.isExpanded = false,
    this.backgroundColor,
    this.foregroundColor,
    this.borderColor,
    this.borderRadius,
    this.padding,
    this.elevation,
    this.textStyle,
    this.iconSize,
    this.spacing,
    this.mainAxisSize = MainAxisSize.min,
    this.mainAxisAlignment = MainAxisAlignment.center,
    this.crossAxisAlignment = CrossAxisAlignment.center,
  }) : assert(
          text != null || icon != null || child != null,
          'Either text, icon, or child must be provided',
        );

  // Named constructors for common button types
  const CustomButton.primary({
    super.key,
    required String this.text,
    this.icon,
    this.onPressed,
    this.size = ButtonSize.medium,
    this.isLoading = false,
    this.isExpanded = false,
  })  : type = ButtonType.primary,
        child = null,
        backgroundColor = null,
        foregroundColor = null,
        borderColor = null,
        borderRadius = null,
        padding = null,
        elevation = null,
        textStyle = null,
        iconSize = null,
        spacing = null,
        mainAxisSize = MainAxisSize.min,
        mainAxisAlignment = MainAxisAlignment.center,
        crossAxisAlignment = CrossAxisAlignment.center;

  const CustomButton.secondary({
    super.key,
    required String this.text,
    this.icon,
    this.onPressed,
    this.size = ButtonSize.medium,
    this.isLoading = false,
    this.isExpanded = false,
  })  : type = ButtonType.secondary,
        child = null,
        backgroundColor = null,
        foregroundColor = null,
        borderColor = null,
        borderRadius = null,
        padding = null,
        elevation = null,
        textStyle = null,
        iconSize = null,
        spacing = null,
        mainAxisSize = MainAxisSize.min,
        mainAxisAlignment = MainAxisAlignment.center,
        crossAxisAlignment = CrossAxisAlignment.center;

  const CustomButton.outline({
    super.key,
    required String this.text,
    this.icon,
    this.onPressed,
    this.size = ButtonSize.medium,
    this.isLoading = false,
    this.isExpanded = false,
  })  : type = ButtonType.outline,
        child = null,
        backgroundColor = null,
        foregroundColor = null,
        borderColor = null,
        borderRadius = null,
        padding = null,
        elevation = null,
        textStyle = null,
        iconSize = null,
        spacing = null,
        mainAxisSize = MainAxisSize.min,
        mainAxisAlignment = MainAxisAlignment.center,
        crossAxisAlignment = CrossAxisAlignment.center;

  const CustomButton.text({
    super.key,
    required String this.text,
    this.icon,
    this.onPressed,
    this.size = ButtonSize.medium,
    this.isLoading = false,
  })  : type = ButtonType.text,
        child = null,
        isExpanded = false,
        backgroundColor = null,
        foregroundColor = null,
        borderColor = null,
        borderRadius = null,
        padding = null,
        elevation = null,
        textStyle = null,
        iconSize = null,
        spacing = null,
        mainAxisSize = MainAxisSize.min,
        mainAxisAlignment = MainAxisAlignment.center,
        crossAxisAlignment = CrossAxisAlignment.center;

  const CustomButton.icon({
    super.key,
    required IconData this.icon,
    this.onPressed,
    this.size = ButtonSize.medium,
    this.isLoading = false,
    this.backgroundColor,
    this.foregroundColor,
  })  : type = ButtonType.icon,
        text = null,
        child = null,
        isExpanded = false,
        borderColor = null,
        borderRadius = null,
        padding = null,
        elevation = null,
        textStyle = null,
        iconSize = null,
        spacing = null,
        mainAxisSize = MainAxisSize.min,
        mainAxisAlignment = MainAxisAlignment.center,
        crossAxisAlignment = CrossAxisAlignment.center;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final colorScheme = theme.colorScheme;
    
    // Get size properties
    final sizeProps = _getSizeProperties();
    
    // Get colors based on type
    final colors = _getColors(colorScheme);
    
    // Build button content
    Widget buttonContent = _buildContent(sizeProps);
    
    // Wrap with loading overlay if needed
    if (isLoading) {
      buttonContent = _buildLoadingContent(sizeProps, colors);
    }
    
    // Build the actual button based on type
    Widget button = _buildButton(
      context,
      buttonContent,
      sizeProps,
      colors,
    );
    
    // Wrap with expanded if needed
    if (isExpanded) {
      button = SizedBox(
        width: double.infinity,
        child: button,
      );
    }
    
    return button;
  }
  
  _ButtonSizeProperties _getSizeProperties() {
    switch (size) {
      case ButtonSize.small:
        return _ButtonSizeProperties(
          height: 36,
          padding: padding ?? const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
          textStyle: textStyle ?? const TextStyle(fontSize: 14, fontWeight: FontWeight.w500),
          iconSize: iconSize ?? 16,
          spacing: spacing ?? 6,
        );
      case ButtonSize.medium:
        return _ButtonSizeProperties(
          height: 44,
          padding: padding ?? const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
          textStyle: textStyle ?? const TextStyle(fontSize: 16, fontWeight: FontWeight.w600),
          iconSize: iconSize ?? 20,
          spacing: spacing ?? 8,
        );
      case ButtonSize.large:
        return _ButtonSizeProperties(
          height: 52,
          padding: padding ?? const EdgeInsets.symmetric(horizontal: 20, vertical: 16),
          textStyle: textStyle ?? const TextStyle(fontSize: 18, fontWeight: FontWeight.w600),
          iconSize: iconSize ?? 24,
          spacing: spacing ?? 10,
        );
    }
  }
  
  _ButtonColors _getColors(ColorScheme colorScheme) {
    switch (type) {
      case ButtonType.primary:
        return _ButtonColors(
          backgroundColor: backgroundColor ?? colorScheme.primary,
          foregroundColor: foregroundColor ?? colorScheme.onPrimary,
          borderColor: borderColor ?? Colors.transparent,
          elevation: elevation ?? 2,
        );
      case ButtonType.secondary:
        return _ButtonColors(
          backgroundColor: backgroundColor ?? colorScheme.secondary,
          foregroundColor: foregroundColor ?? colorScheme.onSecondary,
          borderColor: borderColor ?? Colors.transparent,
          elevation: elevation ?? 1,
        );
      case ButtonType.outline:
        return _ButtonColors(
          backgroundColor: backgroundColor ?? Colors.transparent,
          foregroundColor: foregroundColor ?? colorScheme.primary,
          borderColor: borderColor ?? colorScheme.primary,
          elevation: elevation ?? 0,
        );
      case ButtonType.text:
        return _ButtonColors(
          backgroundColor: backgroundColor ?? Colors.transparent,
          foregroundColor: foregroundColor ?? colorScheme.primary,
          borderColor: borderColor ?? Colors.transparent,
          elevation: elevation ?? 0,
        );
      case ButtonType.icon:
        return _ButtonColors(
          backgroundColor: backgroundColor ?? colorScheme.primary,
          foregroundColor: foregroundColor ?? colorScheme.onPrimary,
          borderColor: borderColor ?? Colors.transparent,
          elevation: elevation ?? 2,
        );
    }
  }
  
  Widget _buildContent(_ButtonSizeProperties sizeProps) {
    if (child != null) {
      return child!;
    }
    
    if (type == ButtonType.icon) {
      return Icon(
        icon!,
        size: sizeProps.iconSize,
      );
    }
    
    final List<Widget> children = [];
    
    if (icon != null) {
      children.add(
        Icon(
          icon,
          size: sizeProps.iconSize,
        ),
      );
    }
    
    if (text != null) {
      if (children.isNotEmpty) {
        children.add(SizedBox(width: sizeProps.spacing));
      }
      children.add(
        Text(
          text!,
          style: sizeProps.textStyle,
        ),
      );
    }
    
    return Row(
      mainAxisSize: mainAxisSize,
      mainAxisAlignment: mainAxisAlignment,
      crossAxisAlignment: crossAxisAlignment,
      children: children,
    );
  }
  
  Widget _buildLoadingContent(_ButtonSizeProperties sizeProps, _ButtonColors colors) {
    return Row(
      mainAxisSize: MainAxisSize.min,
      mainAxisAlignment: MainAxisAlignment.center,
      children: [
        SizedBox(
          width: sizeProps.iconSize,
          height: sizeProps.iconSize,
          child: CircularProgressIndicator(
            strokeWidth: 2,
            valueColor: AlwaysStoppedAnimation<Color>(colors.foregroundColor),
          ),
        ),
        if (text != null) ..[
          SizedBox(width: sizeProps.spacing),
          Text(
            text!,
            style: sizeProps.textStyle.copyWith(
              color: colors.foregroundColor.withOpacity(0.7),
            ),
          ),
        ],
      ],
    );
  }
  
  Widget _buildButton(
    BuildContext context,
    Widget content,
    _ButtonSizeProperties sizeProps,
    _ButtonColors colors,
  ) {
    final borderRadius = this.borderRadius ?? 12.0;
    
    switch (type) {
      case ButtonType.primary:
      case ButtonType.secondary:
        return ElevatedButton(
          onPressed: isLoading ? null : onPressed,
          style: ElevatedButton.styleFrom(
            backgroundColor: colors.backgroundColor,
            foregroundColor: colors.foregroundColor,
            elevation: colors.elevation,
            padding: sizeProps.padding,
            minimumSize: Size(0, sizeProps.height),
            shape: RoundedRectangleBorder(
              borderRadius: BorderRadius.circular(borderRadius),
            ),
          ),
          child: content,
        );
      
      case ButtonType.outline:
        return OutlinedButton(
          onPressed: isLoading ? null : onPressed,
          style: OutlinedButton.styleFrom(
            backgroundColor: colors.backgroundColor,
            foregroundColor: colors.foregroundColor,
            padding: sizeProps.padding,
            minimumSize: Size(0, sizeProps.height),
            side: BorderSide(color: colors.borderColor),
            shape: RoundedRectangleBorder(
              borderRadius: BorderRadius.circular(borderRadius),
            ),
          ),
          child: content,
        );
      
      case ButtonType.text:
        return TextButton(
          onPressed: isLoading ? null : onPressed,
          style: TextButton.styleFrom(
            backgroundColor: colors.backgroundColor,
            foregroundColor: colors.foregroundColor,
            padding: sizeProps.padding,
            minimumSize: Size(0, sizeProps.height),
            shape: RoundedRectangleBorder(
              borderRadius: BorderRadius.circular(borderRadius),
            ),
          ),
          child: content,
        );
      
      case ButtonType.icon:
        return Material(
          color: colors.backgroundColor,
          elevation: colors.elevation,
          borderRadius: BorderRadius.circular(borderRadius),
          child: InkWell(
            onTap: isLoading ? null : onPressed,
            borderRadius: BorderRadius.circular(borderRadius),
            child: Container(
              width: sizeProps.height,
              height: sizeProps.height,
              decoration: BoxDecoration(
                borderRadius: BorderRadius.circular(borderRadius),
              ),
              child: Center(child: content),
            ),
          ),
        );
    }
  }
}

class _ButtonSizeProperties {
  final double height;
  final EdgeInsetsGeometry padding;
  final TextStyle textStyle;
  final double iconSize;
  final double spacing;
  
  const _ButtonSizeProperties({
    required this.height,
    required this.padding,
    required this.textStyle,
    required this.iconSize,
    required this.spacing,
  });
}

class _ButtonColors {
  final Color backgroundColor;
  final Color foregroundColor;
  final Color borderColor;
  final double elevation;
  
  const _ButtonColors({
    required this.backgroundColor,
    required this.foregroundColor,
    required this.borderColor,
    required this.elevation,
  });
}