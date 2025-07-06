import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../data/models/models.dart';
import '../../providers/course_provider.dart';
import '../../../core/theme/app_theme.dart';
import '../../../core/utils/app_logger.dart';

class CourseEnrollmentWidget extends ConsumerStatefulWidget {
  final CourseModel course;
  final VoidCallback? onEnrollmentChanged;

  const CourseEnrollmentWidget({
    super.key,
    required this.course,
    this.onEnrollmentChanged,
  });

  @override
  ConsumerState<CourseEnrollmentWidget> createState() => _CourseEnrollmentWidgetState();
}

class _CourseEnrollmentWidgetState extends ConsumerState<CourseEnrollmentWidget> {
  final AppLogger _logger = AppLogger();
  bool _isProcessing = false;

  @override
  Widget build(BuildContext context) {
    final courseState = ref.watch(courseProvider);
    final isLoading = courseState.isLoading || _isProcessing;

    if (widget.course.isEnrolled) {
      return _buildEnrolledActions();
    }

    return _buildEnrollmentButton(isLoading);
  }

  Widget _buildEnrolledActions() {
    return Row(
      children: [
        // Continue Learning button
        Expanded(
          flex: 2,
          child: ElevatedButton.icon(
            onPressed: _continueLearning,
            icon: const Icon(Icons.play_arrow),
            label: const Text('Continue Learning'),
            style: ElevatedButton.styleFrom(
              backgroundColor: AppTheme.primaryColor,
              foregroundColor: Colors.white,
              minimumSize: const Size(0, 48),
              shape: RoundedRectangleBorder(
                borderRadius: BorderRadius.circular(8),
              ),
            ),
          ),
        ),
        const SizedBox(width: 8),
        
        // Unenroll button
        Expanded(
          child: OutlinedButton(
            onPressed: _showUnenrollDialog,
            style: OutlinedButton.styleFrom(
              foregroundColor: Colors.red,
              side: const BorderSide(color: Colors.red),
              minimumSize: const Size(0, 48),
              shape: RoundedRectangleBorder(
                borderRadius: BorderRadius.circular(8),
              ),
            ),
            child: const Text('Unenroll'),
          ),
        ),
      ],
    );
  }

  Widget _buildEnrollmentButton(bool isLoading) {
    return ElevatedButton(
      onPressed: isLoading ? null : _enrollInCourse,
      style: ElevatedButton.styleFrom(
        backgroundColor: widget.course.isFree
            ? Colors.green
            : AppTheme.primaryColor,
        foregroundColor: Colors.white,
        minimumSize: const Size(double.infinity, 48),
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(8),
        ),
      ),
      child: isLoading
          ? const SizedBox(
              width: 20,
              height: 20,
              child: CircularProgressIndicator(
                strokeWidth: 2,
                valueColor: AlwaysStoppedAnimation<Color>(Colors.white),
              ),
            )
          : Row(
              mainAxisAlignment: MainAxisAlignment.center,
              children: [
                Icon(
                  widget.course.isFree ? Icons.download : Icons.shopping_cart,
                ),
                const SizedBox(width: 8),
                Text(
                  widget.course.isFree
                      ? 'Enroll for Free'
                      : 'Enroll Now - \$${widget.course.effectivePrice.toStringAsFixed(2)}',
                  style: const TextStyle(
                    fontWeight: FontWeight.w600,
                    fontSize: 16,
                  ),
                ),
              ],
            ),
    );
  }

  Future<void> _enrollInCourse() async {
    setState(() {
      _isProcessing = true;
    });

    try {
      final courseNotifier = ref.read(courseProvider.notifier);
      
      if (widget.course.isFree) {
        // Direct enrollment for free courses
        final success = await courseNotifier.enrollInCourse(widget.course.id);
        
        if (success) {
          _showSuccessMessage('Successfully enrolled in the course!');
          widget.onEnrollmentChanged?.call();
        } else {
          _showErrorMessage('Failed to enroll in the course. Please try again.');
        }
      } else {
        // Show payment dialog for paid courses
        _showPaymentDialog();
      }
    } catch (e) {
      _logger.error('Error enrolling in course: $e');
      _showErrorMessage('An error occurred. Please try again.');
    } finally {
      setState(() {
        _isProcessing = false;
      });
    }
  }

  void _showPaymentDialog() {
    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('Course Payment'),
        content: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text('Course: ${widget.course.title}'),
            const SizedBox(height: 8),
            if (widget.course.hasDiscount) ..[
              Text(
                'Original Price: \$${widget.course.price.toStringAsFixed(2)}',
                style: const TextStyle(
                  decoration: TextDecoration.lineThrough,
                  color: Colors.grey,
                ),
              ),
              const SizedBox(height: 4),
            ],
            Text(
              'Price: \$${widget.course.effectivePrice.toStringAsFixed(2)}',
              style: const TextStyle(
                fontWeight: FontWeight.bold,
                fontSize: 18,
                color: AppTheme.primaryColor,
              ),
            ),
            const SizedBox(height: 16),
            const Text(
              'Payment integration coming soon. For now, this course will be enrolled for free.',
              style: TextStyle(color: Colors.grey),
            ),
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
              _processPayment();
            },
            style: ElevatedButton.styleFrom(
              backgroundColor: AppTheme.primaryColor,
              foregroundColor: Colors.white,
            ),
            child: const Text('Proceed'),
          ),
        ],
      ),
    );
  }

  Future<void> _processPayment() async {
    setState(() {
      _isProcessing = true;
    });

    try {
      // TODO: Implement actual payment processing
      await Future.delayed(const Duration(seconds: 2)); // Simulate payment
      
      final courseNotifier = ref.read(courseProvider.notifier);
      final success = await courseNotifier.enrollInCourse(widget.course.id);
      
      if (success) {
        _showSuccessMessage('Payment successful! You are now enrolled in the course.');
        widget.onEnrollmentChanged?.call();
      } else {
        _showErrorMessage('Payment was successful but enrollment failed. Please contact support.');
      }
    } catch (e) {
      _logger.error('Error processing payment: $e');
      _showErrorMessage('Payment failed. Please try again.');
    } finally {
      setState(() {
        _isProcessing = false;
      });
    }
  }

  void _showUnenrollDialog() {
    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('Unenroll from Course'),
        content: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Text(
              'Are you sure you want to unenroll from this course?',
            ),
            const SizedBox(height: 12),
            Container(
              padding: const EdgeInsets.all(12),
              decoration: BoxDecoration(
                color: Colors.orange.withOpacity(0.1),
                borderRadius: BorderRadius.circular(8),
                border: Border.all(color: Colors.orange),
              ),
              child: const Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    'Warning:',
                    style: TextStyle(
                      fontWeight: FontWeight.bold,
                      color: Colors.orange,
                    ),
                  ),
                  SizedBox(height: 4),
                  Text(
                    '• Your progress will be lost\n• You will need to re-enroll to access the course\n• For paid courses, no refund will be provided',
                    style: TextStyle(fontSize: 12),
                  ),
                ],
              ),
            ),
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
              _unenrollFromCourse();
            },
            style: ElevatedButton.styleFrom(
              backgroundColor: Colors.red,
              foregroundColor: Colors.white,
            ),
            child: const Text('Unenroll'),
          ),
        ],
      ),
    );
  }

  Future<void> _unenrollFromCourse() async {
    setState(() {
      _isProcessing = true;
    });

    try {
      final courseNotifier = ref.read(courseProvider.notifier);
      final success = await courseNotifier.unenrollFromCourse(widget.course.id);
      
      if (success) {
        _showSuccessMessage('Successfully unenrolled from the course.');
        widget.onEnrollmentChanged?.call();
      } else {
        _showErrorMessage('Failed to unenroll from the course. Please try again.');
      }
    } catch (e) {
      _logger.error('Error unenrolling from course: $e');
      _showErrorMessage('An error occurred. Please try again.');
    } finally {
      setState(() {
        _isProcessing = false;
      });
    }
  }

  void _continueLearning() {
    final nextLesson = widget.course.nextLesson;
    
    if (nextLesson != null) {
      // Navigate to the next lesson
      Navigator.of(context).pushNamed(
        '/course/${widget.course.id}/lesson/${nextLesson.id}',
      );
    } else {
      // Course is completed or no lessons available
      _showSuccessMessage('Congratulations! You have completed this course.');
    }
  }

  void _showSuccessMessage(String message) {
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        content: Text(message),
        backgroundColor: Colors.green,
        behavior: SnackBarBehavior.floating,
      ),
    );
  }

  void _showErrorMessage(String message) {
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        content: Text(message),
        backgroundColor: Colors.red,
        behavior: SnackBarBehavior.floating,
      ),
    );
  }
}