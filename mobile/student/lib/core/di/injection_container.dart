import 'package:dio/dio.dart';
import 'package:get_it/get_it.dart';
import 'package:hive/hive.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:connectivity_plus/connectivity_plus.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';

// Core Services
import '../services/network_service.dart';
import '../services/storage_service.dart';
import '../services/auth_service.dart';
import '../services/quiz_service.dart';
import '../services/assignment_service.dart';
// import '../services/firebase_messaging_service.dart';
import '../services/localization_service.dart';
import '../services/analytics_service.dart';

// Network
import '../network/api_client.dart';
import '../network/network_info.dart';
// import '../services/offline_service.dart';
// import '../services/download_service.dart';
// import '../services/notification_service.dart';

// Data Sources
// import '../../data/datasources/auth_remote_datasource.dart';
// import '../../data/datasources/auth_local_datasource.dart';
// import '../../data/datasources/course_remote_datasource.dart';
// import '../../data/datasources/course_local_datasource.dart';
// import '../../data/datasources/progress_remote_datasource.dart';
// import '../../data/datasources/progress_local_datasource.dart';
// import '../../data/datasources/assessment_remote_datasource.dart';
// import '../../data/datasources/assessment_local_datasource.dart';
// import '../../data/datasources/social_remote_datasource.dart';
// import '../../data/datasources/social_local_datasource.dart';

// Repositories
import '../../data/repositories/quiz_repository.dart';
import '../../data/repositories/assignment_repository.dart';
// import '../../data/repositories/auth_repository_impl.dart';
// import '../../data/repositories/course_repository_impl.dart';
// import '../../data/repositories/progress_repository_impl.dart';
// import '../../data/repositories/assessment_repository_impl.dart';
// import '../../data/repositories/social_repository_impl.dart';
// import '../../domain/repositories/auth_repository.dart';
// import '../../domain/repositories/course_repository.dart';
// import '../../domain/repositories/progress_repository.dart';
// import '../../domain/repositories/assessment_repository.dart';
// import '../../domain/repositories/social_repository.dart';

// Use Cases
// import '../../domain/usecases/auth/login_usecase.dart';
// import '../../domain/usecases/auth/logout_usecase.dart';
// import '../../domain/usecases/auth/register_usecase.dart';
// import '../../domain/usecases/auth/refresh_token_usecase.dart';
// import '../../domain/usecases/auth/get_current_user_usecase.dart';
// import '../../domain/usecases/course/get_enrolled_courses_usecase.dart';
// import '../../domain/usecases/course/get_course_details_usecase.dart';
// import '../../domain/usecases/course/enroll_course_usecase.dart';
// import '../../domain/usecases/course/search_courses_usecase.dart';
// import '../../domain/usecases/course/get_course_content_usecase.dart';
// import '../../domain/usecases/progress/get_course_progress_usecase.dart';
// import '../../domain/usecases/progress/update_lesson_progress_usecase.dart';
// import '../../domain/usecases/progress/get_overall_progress_usecase.dart';
// import '../../domain/usecases/assessment/get_quiz_usecase.dart';
// import '../../domain/usecases/assessment/submit_quiz_usecase.dart';
// import '../../domain/usecases/assessment/get_quiz_results_usecase.dart';
// import '../../domain/usecases/social/get_discussions_usecase.dart';
// import '../../domain/usecases/social/post_discussion_usecase.dart';
// import '../../domain/usecases/social/join_study_group_usecase.dart';

final sl = GetIt.instance;

Future<void> init() async {
  // External dependencies
  final sharedPreferences = await SharedPreferences.getInstance();
  sl.registerLazySingleton(() => sharedPreferences);
  
  sl.registerLazySingleton(() => Dio());
  sl.registerLazySingleton(() => Connectivity());
  sl.registerLazySingleton(() => const FlutterSecureStorage());
  
  // Network Info
  sl.registerLazySingleton<NetworkInfo>(
    () => NetworkInfo(),
  );
  
  // API Client
  sl.registerLazySingleton<ApiClient>(
    () => ApiClient(
      storageService: sl(),
      networkInfo: sl(),
    ),
  );
  
  // Hive boxes
  await _initHiveBoxes();
  
  // Core Services
  sl.registerLazySingleton<NetworkService>(
    () => NetworkServiceImpl(sl(), sl()),
  );
  
  sl.registerLazySingleton<StorageService>(
    () => StorageServiceImpl(sl(), sl()),
  );
  
  sl.registerLazySingleton<AuthService>(
    () => AuthServiceImpl(sl(), sl()),
  );
  
  // sl.registerLazySingleton<FirebaseMessagingService>(
  //   () => FirebaseMessagingService(),
  // );
  
  sl.registerLazySingleton<LocalizationService>(
    () => LocalizationService(),
  );
  
  sl.registerLazySingleton<AnalyticsService>(
    () => AnalyticsServiceImpl(),
  );
  
  // Assessment Services
  sl.registerLazySingleton<QuizService>(
    () => QuizService(),
  );
  
  sl.registerLazySingleton<AssignmentService>(
    () => AssignmentService(),
  );
  
  // sl.registerLazySingleton<OfflineService>(
  //   () => OfflineServiceImpl(sl()),
  // );
  
  // sl.registerLazySingleton<DownloadService>(
  //   () => DownloadServiceImpl(sl(), sl()),
  // );
  
  // sl.registerLazySingleton<NotificationService>(
  //   () => NotificationServiceImpl(sl()),
  // );
  
  // Data Sources
  _registerDataSources();
  
  // Repositories
  _registerRepositories();
  
  // Use Cases
  _registerUseCases();
}

Future<void> _initHiveBoxes() async {
  // Register Hive adapters if needed
  // Hive.registerAdapter(UserAdapter());
  // Hive.registerAdapter(CourseAdapter());
  
  // Open Hive boxes
  sl.registerLazySingleton<Box>(
    () => Hive.box('student_app_box'),
    instanceName: 'app_box',
  );
  
  await Hive.openBox('student_app_box');
}

void _registerDataSources() {
  // Auth Data Sources
  // sl.registerLazySingleton<AuthRemoteDataSource>(
  //   () => AuthRemoteDataSourceImpl(sl()),
  // );
  
  // sl.registerLazySingleton<AuthLocalDataSource>(
  //   () => AuthLocalDataSourceImpl(sl()),
  // );
  
  // Course Data Sources
  // sl.registerLazySingleton<CourseRemoteDataSource>(
  //   () => CourseRemoteDataSourceImpl(sl()),
  // );
  
  // sl.registerLazySingleton<CourseLocalDataSource>(
  //   () => CourseLocalDataSourceImpl(sl()),
  // );
  
  // Progress Data Sources
  // sl.registerLazySingleton<ProgressRemoteDataSource>(
  //   () => ProgressRemoteDataSourceImpl(sl()),
  // );
  
  // sl.registerLazySingleton<ProgressLocalDataSource>(
  //   () => ProgressLocalDataSourceImpl(sl()),
  // );
  
  // Assessment Data Sources
  // sl.registerLazySingleton<AssessmentRemoteDataSource>(
  //   () => AssessmentRemoteDataSourceImpl(sl()),
  // );
  
  // sl.registerLazySingleton<AssessmentLocalDataSource>(
  //   () => AssessmentLocalDataSourceImpl(sl()),
  // );
  
  // Social Data Sources
  // sl.registerLazySingleton<SocialRemoteDataSource>(
  //   () => SocialRemoteDataSourceImpl(sl()),
  // );
  
  // sl.registerLazySingleton<SocialLocalDataSource>(
  //   () => SocialLocalDataSourceImpl(sl()),
  // );
}

void _registerRepositories() {
  // Assessment Repositories
  sl.registerLazySingleton<QuizRepository>(
    () => QuizRepository(
      apiClient: sl(),
      localStorage: sl(),
    ),
  );
  
  sl.registerLazySingleton<AssignmentRepository>(
    () => AssignmentRepository(
      apiClient: sl(),
      localStorage: sl(),
    ),
  );
  
  // sl.registerLazySingleton<AuthRepository>(
  //   () => AuthRepositoryImpl(
  //     remoteDataSource: sl(),
  //     localDataSource: sl(),
  //     networkService: sl(),
  //   ),
  // );
  
  // sl.registerLazySingleton<CourseRepository>(
  //   () => CourseRepositoryImpl(
  //     remoteDataSource: sl(),
  //     localDataSource: sl(),
  //     networkService: sl(),
  //   ),
  // );
  
  // sl.registerLazySingleton<ProgressRepository>(
  //   () => ProgressRepositoryImpl(
  //     remoteDataSource: sl(),
  //     localDataSource: sl(),
  //     networkService: sl(),
  //   ),
  // );
  
  // sl.registerLazySingleton<AssessmentRepository>(
  //   () => AssessmentRepositoryImpl(
  //     remoteDataSource: sl(),
  //     localDataSource: sl(),
  //     networkService: sl(),
  //   ),
  // );
  
  // sl.registerLazySingleton<SocialRepository>(
  //   () => SocialRepositoryImpl(
  //     remoteDataSource: sl(),
  //     localDataSource: sl(),
  //     networkService: sl(),
  //   ),
  // );
}

void _registerUseCases() {
  // Auth Use Cases
  // sl.registerLazySingleton(() => LoginUseCase(sl()));
  // sl.registerLazySingleton(() => LogoutUseCase(sl()));
  // sl.registerLazySingleton(() => RegisterUseCase(sl()));
  // sl.registerLazySingleton(() => RefreshTokenUseCase(sl()));
  // sl.registerLazySingleton(() => GetCurrentUserUseCase(sl()));}]}}}
  
  // Use cases
  // sl.registerLazySingleton(() => GetEnrolledCoursesUseCase(sl()));
  // sl.registerLazySingleton(() => GetCourseDetailsUseCase(sl()));
  // sl.registerLazySingleton(() => EnrollCourseUseCase(sl()));
  // sl.registerLazySingleton(() => SearchCoursesUseCase(sl()));
  // sl.registerLazySingleton(() => GetCourseContentUseCase(sl()));
  
  // Progress Use Cases
  // sl.registerLazySingleton(() => GetCourseProgressUseCase(sl()));
  // sl.registerLazySingleton(() => UpdateLessonProgressUseCase(sl()));
  // sl.registerLazySingleton(() => GetOverallProgressUseCase(sl()));
  
  // Assessment Use Cases
  // sl.registerLazySingleton(() => GetQuizUseCase(sl()));
  // sl.registerLazySingleton(() => SubmitQuizUseCase(sl()));
  // sl.registerLazySingleton(() => GetQuizResultsUseCase(sl()));
  
  // Social Use Cases
  // sl.registerLazySingleton(() => GetDiscussionsUseCase(sl()));
  // sl.registerLazySingleton(() => PostDiscussionUseCase(sl()));
  // sl.registerLazySingleton(() => JoinStudyGroupUseCase(sl()));
}

/// Clean up resources when app is disposed
Future<void> dispose() async {
  await Hive.close();
  await sl.reset();
}