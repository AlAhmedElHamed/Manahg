import 'package:get_it/get_it.dart';
import '../network/api_client.dart';
import '../storage/secure_storage_service.dart';
import '../services/firebase_messaging_service.dart';
import '../services/localization_service.dart';
import '../../data/services/auth_service.dart';
import '../../presentation/providers/auth_provider.dart';
import '../../presentation/providers/language_provider.dart';
import '../../presentation/providers/theme_provider.dart';

final GetIt getIt = GetIt.instance;

Future<void> setupServiceLocator() async {
  // Core Services
  getIt.registerLazySingleton<SecureStorageService>(() => SecureStorageService());
  
  getIt.registerLazySingleton<ApiClient>(
    () => ApiClient(storageService: getIt<SecureStorageService>()),
  );
  
  getIt.registerLazySingleton<FirebaseMessagingService>(() => FirebaseMessagingService());

  // Data Services
  getIt.registerLazySingleton<AuthService>(
    () => AuthService(apiClient: getIt<ApiClient>()),
  );

  // Providers
  getIt.registerFactory<AuthProvider>(
    () => AuthProvider(
      authService: getIt<AuthService>(),
      storageService: getIt<SecureStorageService>(),
    ),
  );
  
  // Language and Theme Providers
  getIt.registerFactory<LanguageProvider>(() => LanguageProvider());
  getIt.registerFactory<ThemeProvider>(() => ThemeProvider());
}

Future<void> resetServiceLocator() async {
  await getIt.reset();
  await setupServiceLocator();
}