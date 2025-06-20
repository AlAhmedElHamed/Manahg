enum Environment {
  development,
  staging,
  production,
}

class EnvironmentConfig {
  static Environment _environment = Environment.development;
  
  static Environment get environment => _environment;
  
  static void setEnvironment(Environment env) {
    _environment = env;
  }
  
  static String get apiBaseUrl {
    switch (_environment) {
      case Environment.development:
        return 'http://localhost:3000/api';
      case Environment.staging:
        return 'https://staging-api.coursefunnels.com/api';
      case Environment.production:
        return 'https://api.coursefunnels.com/api';
    }
  }
  
  static String get appName {
    switch (_environment) {
      case Environment.development:
        return 'Admin App (Dev)';
      case Environment.staging:
        return 'Admin App (Staging)';
      case Environment.production:
        return 'Admin App';
    }
  }
  
  static bool get isDebugMode {
    switch (_environment) {
      case Environment.development:
        return true;
      case Environment.staging:
        return true;
      case Environment.production:
        return false;
    }
  }
  
  static String get firebaseProjectId {
    switch (_environment) {
      case Environment.development:
        return 'coursefunnels-dev';
      case Environment.staging:
        return 'coursefunnels-staging';
      case Environment.production:
        return 'coursefunnels-prod';
    }
  }
  
  static Duration get apiTimeout {
    switch (_environment) {
      case Environment.development:
        return const Duration(seconds: 30);
      case Environment.staging:
        return const Duration(seconds: 20);
      case Environment.production:
        return const Duration(seconds: 15);
    }
  }
  
  static int get maxRetryAttempts {
    switch (_environment) {
      case Environment.development:
        return 5;
      case Environment.staging:
        return 3;
      case Environment.production:
        return 3;
    }
  }
  
  static bool get enableLogging {
    switch (_environment) {
      case Environment.development:
        return true;
      case Environment.staging:
        return true;
      case Environment.production:
        return false;
    }
  }
}