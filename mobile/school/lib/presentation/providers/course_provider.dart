import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../data/models/course_models.dart';
import '../../data/repositories/course_repository.dart';
import '../../core/errors/exceptions.dart';
import '../../core/di/injection_container.dart';

// Course repository provider
final courseRepositoryProvider = Provider<CourseRepository>((ref) {
  return sl<CourseRepository>();
});

// Course state provider
final courseProvider = StateNotifierProvider<CourseNotifier, CourseState>((ref) {
  return CourseNotifier(ref.read(courseRepositoryProvider));
});

// Specific providers for easier access
final coursesProvider = Provider<List<Course>>((ref) {
  return ref.watch(courseProvider).courses;
});

final selectedCourseProvider = Provider<Course?>((ref) {
  return ref.watch(courseProvider).selectedCourse;
});

final categoriesProvider = Provider<List<Category>>((ref) {
  return ref.watch(courseProvider).categories;
});

final levelsProvider = Provider<List<Level>>((ref) {
  return ref.watch(courseProvider).levels;
});

final courseAnalyticsProvider = Provider<CourseAnalyticsData?>((ref) {
  return ref.watch(courseProvider).courseAnalytics;
});

final courseLoadingProvider = Provider<bool>((ref) {
  return ref.watch(courseProvider).isLoading;
});

final courseErrorProvider = Provider<String?>((ref) {
  return ref.watch(courseProvider).error;
});

// Course state class
class CourseState {
  final List<Course> courses;
  final List<Category> categories;
  final List<Level> levels;
  final Course? selectedCourse;
  final CourseAnalyticsData? courseAnalytics;
  final bool isLoading;
  final String? error;

  const CourseState({
    this.courses = const [],
    this.categories = const [],
    this.levels = const [],
    this.selectedCourse,
    this.courseAnalytics,
    this.isLoading = false,
    this.error,
  });

  CourseState copyWith({
    List<Course>? courses,
    List<Category>? categories,
    List<Level>? levels,
    Course? selectedCourse,
    CourseAnalyticsData? courseAnalytics,
    bool? isLoading,
    String? error,
    bool clearSelectedCourse = false,
    bool clearCourseAnalytics = false,
  }) {
    return CourseState(
      courses: courses ?? this.courses,
      categories: categories ?? this.categories,
      levels: levels ?? this.levels,
      selectedCourse: clearSelectedCourse ? null : (selectedCourse ?? this.selectedCourse),
      courseAnalytics: clearCourseAnalytics ? null : (courseAnalytics ?? this.courseAnalytics),
      isLoading: isLoading ?? this.isLoading,
      error: error,
    );
  }
}

class CourseNotifier extends StateNotifier<CourseState> {
  final CourseRepository _courseRepository;

  CourseNotifier(this._courseRepository) : super(const CourseState());

  // Load courses (convenience method for home page)
  Future<void> loadCourses() async {
    await fetchCourses();
  }

  // Fetch courses with pagination and filters
  Future<void> fetchCourses({
    int page = 1,
    int limit = 20,
    String? search,
    String? category,
    String? level,
    String? status,
  }) async {
    try {
      state = state.copyWith(isLoading: true, error: null);
      
      final fetchedCourses = await _courseRepository.getCourses(
        page: page,
        limit: limit,
        search: search,
        category: category,
        level: level,
        status: status,
      );
      
      List<Course> updatedCourses;
      if (page == 1) {
        updatedCourses = fetchedCourses;
      } else {
        updatedCourses = [...state.courses, ...fetchedCourses];
      }
      
      state = state.copyWith(
        courses: updatedCourses,
        isLoading: false,
      );
    } catch (e) {
      state = state.copyWith(
        isLoading: false,
        error: e.toString(),
      );
    }
  }

  // Fetch course by ID
  Future<void> fetchCourseById(String courseId) async {
    try {
      state = state.copyWith(isLoading: true, error: null);
      
      final course = await _courseRepository.getCourseById(courseId);
      
      state = state.copyWith(
        selectedCourse: course,
        isLoading: false,
      );
    } catch (e) {
      state = state.copyWith(
        isLoading: false,
        error: e.toString(),
      );
    }
  }

  // Create new course
  Future<bool> createCourse(Course course) async {
    try {
      state = state.copyWith(isLoading: true, error: null);
      
      final newCourse = await _courseRepository.createCourse(course);
      
      state = state.copyWith(
        courses: [newCourse, ...state.courses],
        isLoading: false,
      );
      
      return true;
    } catch (e) {
      state = state.copyWith(
        isLoading: false,
        error: e.toString(),
      );
      return false;
    }
  }

  // Update course
  Future<bool> updateCourse(String courseId, Course course) async {
    try {
      state = state.copyWith(isLoading: true, error: null);
      
      final updatedCourse = await _courseRepository.updateCourse(courseId, course);
      
      final updatedCourses = state.courses.map((c) {
        return c.id == courseId ? updatedCourse : c;
      }).toList();
      
      state = state.copyWith(
        courses: updatedCourses,
        selectedCourse: state.selectedCourse?.id == courseId ? updatedCourse : state.selectedCourse,
        isLoading: false,
      );
      
      return true;
    } catch (e) {
      state = state.copyWith(
        isLoading: false,
        error: e.toString(),
      );
      return false;
    }
  }

  // Delete course
  Future<bool> deleteCourse(String courseId) async {
    try {
      state = state.copyWith(isLoading: true, error: null);
      
      await _courseRepository.deleteCourse(courseId);
      
      final updatedCourses = state.courses.where((c) => c.id != courseId).toList();
      
      state = state.copyWith(
        courses: updatedCourses,
        isLoading: false,
        clearSelectedCourse: state.selectedCourse?.id == courseId,
      );
      
      return true;
    } catch (e) {
      state = state.copyWith(
        isLoading: false,
        error: e.toString(),
      );
      return false;
    }
  }

  // Archive course
  Future<bool> archiveCourse(String courseId) async {
    try {
      state = state.copyWith(isLoading: true, error: null);
      
      await _courseRepository.archiveCourse(courseId);
      
      final updatedCourses = state.courses.map((c) {
        if (c.id == courseId) {
          return Course(
            id: c.id,
            title: c.title,
            description: c.description,
            shortDescription: c.shortDescription,
            instructorId: c.instructorId,
            schoolId: c.schoolId,
            categoryId: c.categoryId,
            levelId: c.levelId,
            languageCode: c.languageCode,
            price: c.price,
            isFree: c.isFree,
            thumbnailUrl: c.thumbnailUrl,
            previewVideoUrl: c.previewVideoUrl,
            duration: c.duration,
            learningObjectives: c.learningObjectives,
            requirements: c.requirements,
            tags: c.tags,
            status: CourseStatus.archived,
            isPublished: c.isPublished,
            isFeatured: c.isFeatured,
            rating: c.rating,
            totalRatings: c.totalRatings,
            enrolledStudents: c.enrolledStudents,
            totalLessons: c.totalLessons,
            createdAt: c.createdAt,
            updatedAt: DateTime.now(),
            publishedAt: c.publishedAt,
            instructor: c.instructor,
            category: c.category,
            level: c.level,
            lessons: c.lessons,
          );
        }
        return c;
      }).toList();
      
      state = state.copyWith(
        courses: updatedCourses,
        isLoading: false,
      );
      
      return true;
    } catch (e) {
      state = state.copyWith(
        isLoading: false,
        error: e.toString(),
      );
      return false;
    }
  }

  // Duplicate course
  Future<bool> duplicateCourse(String courseId) async {
    try {
      state = state.copyWith(isLoading: true, error: null);
      
      final duplicatedCourse = await _courseRepository.duplicateCourse(courseId);
      
      state = state.copyWith(
        courses: [duplicatedCourse, ...state.courses],
        isLoading: false,
      );
      
      return true;
    } catch (e) {
      state = state.copyWith(
        isLoading: false,
        error: e.toString(),
      );
      return false;
    }
  }

  // Fetch course analytics
  Future<void> fetchCourseAnalytics(String courseId) async {
    try {
      state = state.copyWith(isLoading: true, error: null);
      
      final analytics = await _courseRepository.getCourseAnalytics(courseId);
      
      state = state.copyWith(
        courseAnalytics: analytics,
        isLoading: false,
      );
    } catch (e) {
      state = state.copyWith(
        isLoading: false,
        error: e.toString(),
      );
    }
  }

  // Fetch categories
  Future<void> fetchCategories() async {
    try {
      state = state.copyWith(isLoading: true, error: null);
      
      final categories = await _courseRepository.getCategories();
      
      state = state.copyWith(
        categories: categories,
        isLoading: false,
      );
    } catch (e) {
      state = state.copyWith(
        isLoading: false,
        error: e.toString(),
      );
    }
  }

  // Fetch levels
  Future<void> fetchLevels() async {
    try {
      state = state.copyWith(isLoading: true, error: null);
      
      final levels = await _courseRepository.getLevels();
      
      state = state.copyWith(
        levels: levels,
        isLoading: false,
      );
    } catch (e) {
      state = state.copyWith(
        isLoading: false,
        error: e.toString(),
      );
    }
  }

  // Upload thumbnail
  Future<bool> uploadThumbnail(String courseId, String filePath) async {
    try {
      state = state.copyWith(isLoading: true, error: null);
      
      final thumbnailUrl = await _courseRepository.uploadThumbnail(courseId, filePath);
      
      final updatedCourses = state.courses.map((c) {
        if (c.id == courseId) {
          return Course(
            id: c.id,
            title: c.title,
            description: c.description,
            shortDescription: c.shortDescription,
            instructorId: c.instructorId,
            schoolId: c.schoolId,
            categoryId: c.categoryId,
            levelId: c.levelId,
            languageCode: c.languageCode,
            price: c.price,
            isFree: c.isFree,
            thumbnailUrl: thumbnailUrl,
            previewVideoUrl: c.previewVideoUrl,
            duration: c.duration,
            learningObjectives: c.learningObjectives,
            requirements: c.requirements,
            tags: c.tags,
            status: c.status,
            isPublished: c.isPublished,
            isFeatured: c.isFeatured,
            rating: c.rating,
            totalRatings: c.totalRatings,
            enrolledStudents: c.enrolledStudents,
            totalLessons: c.totalLessons,
            createdAt: c.createdAt,
            updatedAt: DateTime.now(),
            publishedAt: c.publishedAt,
            instructor: c.instructor,
            category: c.category,
            level: c.level,
            lessons: c.lessons,
          );
        }
        return c;
      }).toList();
      
      Course? updatedSelectedCourse;
      if (state.selectedCourse?.id == courseId) {
        final c = state.selectedCourse!;
        updatedSelectedCourse = Course(
          id: c.id,
          title: c.title,
          description: c.description,
          shortDescription: c.shortDescription,
          instructorId: c.instructorId,
          schoolId: c.schoolId,
          categoryId: c.categoryId,
          levelId: c.levelId,
          languageCode: c.languageCode,
          price: c.price,
          isFree: c.isFree,
          thumbnailUrl: thumbnailUrl,
          previewVideoUrl: c.previewVideoUrl,
          duration: c.duration,
          learningObjectives: c.learningObjectives,
          requirements: c.requirements,
          tags: c.tags,
          status: c.status,
          isPublished: c.isPublished,
          isFeatured: c.isFeatured,
          rating: c.rating,
          totalRatings: c.totalRatings,
          enrolledStudents: c.enrolledStudents,
          totalLessons: c.totalLessons,
          createdAt: c.createdAt,
          updatedAt: DateTime.now(),
          publishedAt: c.publishedAt,
          instructor: c.instructor,
          category: c.category,
          level: c.level,
          lessons: c.lessons,
        );
      }
      
      state = state.copyWith(
        courses: updatedCourses,
        selectedCourse: updatedSelectedCourse,
        isLoading: false,
      );
      
      return true;
    } catch (e) {
      state = state.copyWith(
        isLoading: false,
        error: e.toString(),
      );
      return false;
    }
  }

  // Upload preview video
  Future<bool> uploadPreviewVideo(String courseId, String filePath) async {
    try {
      state = state.copyWith(isLoading: true, error: null);
      
      final videoUrl = await _courseRepository.uploadPreviewVideo(courseId, filePath);
      
      final updatedCourses = state.courses.map((c) {
        if (c.id == courseId) {
          return Course(
            id: c.id,
            title: c.title,
            description: c.description,
            shortDescription: c.shortDescription,
            instructorId: c.instructorId,
            schoolId: c.schoolId,
            categoryId: c.categoryId,
            levelId: c.levelId,
            languageCode: c.languageCode,
            price: c.price,
            isFree: c.isFree,
            thumbnailUrl: c.thumbnailUrl,
            previewVideoUrl: videoUrl,
            duration: c.duration,
            learningObjectives: c.learningObjectives,
            requirements: c.requirements,
            tags: c.tags,
            status: c.status,
            isPublished: c.isPublished,
            isFeatured: c.isFeatured,
            rating: c.rating,
            totalRatings: c.totalRatings,
            enrolledStudents: c.enrolledStudents,
            totalLessons: c.totalLessons,
            createdAt: c.createdAt,
            updatedAt: DateTime.now(),
            publishedAt: c.publishedAt,
            instructor: c.instructor,
            category: c.category,
            level: c.level,
            lessons: c.lessons,
          );
        }
        return c;
      }).toList();
      
      Course? updatedSelectedCourse;
      if (state.selectedCourse?.id == courseId) {
        final c = state.selectedCourse!;
        updatedSelectedCourse = Course(
          id: c.id,
          title: c.title,
          description: c.description,
          shortDescription: c.shortDescription,
          instructorId: c.instructorId,
          schoolId: c.schoolId,
          categoryId: c.categoryId,
          levelId: c.levelId,
          languageCode: c.languageCode,
          price: c.price,
          isFree: c.isFree,
          thumbnailUrl: c.thumbnailUrl,
          previewVideoUrl: videoUrl,
          duration: c.duration,
          learningObjectives: c.learningObjectives,
          requirements: c.requirements,
          tags: c.tags,
          status: c.status,
          isPublished: c.isPublished,
          isFeatured: c.isFeatured,
          rating: c.rating,
          totalRatings: c.totalRatings,
          enrolledStudents: c.enrolledStudents,
          totalLessons: c.totalLessons,
          createdAt: c.createdAt,
          updatedAt: DateTime.now(),
          publishedAt: c.publishedAt,
          instructor: c.instructor,
          category: c.category,
          level: c.level,
          lessons: c.lessons,
        );
      }
      
      state = state.copyWith(
        courses: updatedCourses,
        selectedCourse: updatedSelectedCourse,
        isLoading: false,
      );
      
      return true;
    } catch (e) {
      state = state.copyWith(
        isLoading: false,
        error: e.toString(),
      );
      return false;
    }
  }

  // Clear methods
  void clearSelectedCourse() {
    state = state.copyWith(clearSelectedCourse: true);
  }

  void clearCourseAnalytics() {
    state = state.copyWith(clearCourseAnalytics: true);
  }

  void clearCourses() {
    state = state.copyWith(courses: []);
  }

  void clearCategories() {
    state = state.copyWith(categories: []);
  }

  void clearLevels() {
    state = state.copyWith(levels: []);
  }

  void clearError() {
    state = state.copyWith(error: null);
  }
}