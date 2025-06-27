import 'package:get_it/get_it.dart';
import 'package:dio/dio.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';

import '../network/api_client.dart';
import '../services/auth_service.dart';
import '../services/course_service.dart';
import '../services/student_service.dart';
import '../services/analytics_service.dart';
import '../services/notification_service.dart';
import '../services/firebase_messaging_service.dart';
import '../storage/secure_storage_service.dart';
import '../storage/local_storage_service.dart';
import '../../data/repositories/auth_repository.dart';
import '../../data/repositories/course_repository.dart';
import '../../data/repositories/student_repository.dart';
import '../../data/repositories/analytics_repository.dart';
import '../../presentation/providers/auth_provider.dart';
import '../../presentation/providers/course_provider.dart';
import '../../presentation/providers/student_provider.dart';
import '../../presentation/providers/analytics_provider.dart';

final sl = GetIt.instance;

Future<void> init() async {
  // External dependencies
  final sharedPreferences = await SharedPreferences.getInstance();
  sl.registerLazySingleton(() => sharedPreferences);
  sl.registerLazySingleton(() => const FlutterSecureStorage());
  
  // Core services
  sl.registerLazySingleton<Dio>(() {
    final dio = Dio();
    dio.options.baseUrl = 'https://api.coursefunnels.com/api/v1';
    dio.options.connectTimeout = const Duration(seconds: 30);
    dio.options.receiveTimeout = const Duration(seconds: 30);
    return dio;
  });
  
  sl.registerLazySingleton<ApiClient>(() => ApiClient(sl()));
  
  // Storage services
  sl.registerLazySingleton<SecureStorageService>(
    () => SecureStorageService(sl()),
  );
  sl.registerLazySingleton<LocalStorageService>(
    () => LocalStorageService(sl()),
  );
  
  // Business services
  sl.registerLazySingleton<AuthService>(
    () => AuthService(sl(), sl()),
  );
  sl.registerLazySingleton<CourseService>(
    () => CourseService(sl()),
  );
  sl.registerLazySingleton<StudentService>(
    () => StudentService(sl()),
  );
  sl.registerLazySingleton<AnalyticsService>(
    () => AnalyticsService(sl()),
  );
  sl.registerLazySingleton<NotificationService>(
    () => NotificationService(),
  );
  sl.registerLazySingleton<FirebaseMessagingService>(
    () => FirebaseMessagingService(),
  );
  
  // Repositories
  sl.registerLazySingleton<AuthRepository>(
    () => AuthRepository(sl()),
  );
  sl.registerLazySingleton<CourseRepository>(
    () => CourseRepository(sl()),
  );
  sl.registerLazySingleton<StudentRepository>(
    () => StudentRepository(sl()),
  );
  sl.registerLazySingleton<AnalyticsRepository>(
    () => AnalyticsRepository(sl()),
  );
  
  // Providers
  sl.registerFactory<AuthProvider>(
    () => AuthProvider(sl()),
  );
  sl.registerFactory<CourseProvider>(
    () => CourseProvider(sl()),
  );
  sl.registerFactory<StudentProvider>(
    () => StudentProvider(sl()),
  );
  sl.registerFactory<AnalyticsProvider>(
    () => AnalyticsProvider(sl()),
  );
}