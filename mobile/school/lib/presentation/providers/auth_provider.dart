import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../core/services/auth_service.dart';
import '../../core/di/injection_container.dart';
import '../../data/models/auth_models.dart';
import '../../core/errors/exceptions.dart';

// Auth service provider
final authServiceProvider = Provider<AuthService>((ref) {
  return sl<AuthService>();
});

// Auth state provider
final authProvider = StateNotifierProvider<AuthNotifier, AuthState>((ref) {
  return AuthNotifier(ref.read(authServiceProvider));
});

// Current user provider
final currentUserProvider = Provider<User?>((ref) {
  final authState = ref.watch(authProvider);
  return authState.user;
});

// Authentication status provider
final isAuthenticatedProvider = Provider<bool>((ref) {
  final authState = ref.watch(authProvider);
  return authState.isAuthenticated;
});

// Loading state provider
final isAuthLoadingProvider = Provider<bool>((ref) {
  final authState = ref.watch(authProvider);
  return authState.isLoading;
});

// User role providers
final userRoleProvider = Provider<String?>((ref) {
  final user = ref.watch(currentUserProvider);
  return user?.role;
});

final isSchoolOwnerProvider = Provider<bool>((ref) {
  final user = ref.watch(currentUserProvider);
  return user?.isSchoolOwner ?? false;
});

final isInstructorProvider = Provider<bool>((ref) {
  final user = ref.watch(currentUserProvider);
  return user?.isInstructor ?? false;
});

// School and instructor ID providers
final schoolIdProvider = Provider<String?>((ref) {
  final user = ref.watch(currentUserProvider);
  return user?.schoolId;
});

final instructorIdProvider = Provider<String?>((ref) {
  final user = ref.watch(currentUserProvider);
  return user?.instructorId;
});

class AuthNotifier extends StateNotifier<AuthState> {
  final AuthService _authService;

  AuthNotifier(this._authService) : super(AuthState.initial()) {
    _checkAuthStatus();
  }

  // Check initial authentication status
  Future<void> _checkAuthStatus() async {
    state = AuthState.loading();
    
    try {
      final isAuthenticated = await _authService.isAuthenticated();
      
      if (isAuthenticated) {
        final user = await _authService.getCurrentUser();
        if (user != null) {
          state = AuthState.authenticated(user);
        } else {
          state = AuthState.unauthenticated('Failed to get user data');
        }
      } else {
        state = AuthState.unauthenticated();
      }
    } catch (e) {
      state = AuthState.unauthenticated(e.toString());
    }
  }

  // Login method
  Future<bool> login({
    required String email,
    required String password,
    String? schoolCode,
  }) async {
    state = state.copyWith(isLoading: true, error: null);
    
    try {
      final loginResponse = await _authService.login(
        email: email,
        password: password,
        schoolCode: schoolCode,
      );
      
      state = AuthState.authenticated(loginResponse.user);
      return true;
    } on ValidationException catch (e) {
      state = state.copyWith(
        isLoading: false,
        error: e.message,
      );
      return false;
    } on AuthenticationException catch (e) {
      state = state.copyWith(
        isLoading: false,
        error: e.message,
      );
      return false;
    } on NetworkException catch (e) {
      state = state.copyWith(
        isLoading: false,
        error: 'Network error: ${e.message}',
      );
      return false;
    } catch (e) {
      state = state.copyWith(
        isLoading: false,
        error: 'Login failed: ${e.toString()}',
      );
      return false;
    }
  }

  // Register method
  Future<bool> register({
    required String firstName,
    required String lastName,
    required String email,
    required String password,
    required String confirmPassword,
    String? schoolCode,
    String? phoneNumber,
  }) async {
    state = state.copyWith(isLoading: true, error: null);
    
    try {
      final registerResponse = await _authService.register(
        firstName: firstName,
        lastName: lastName,
        email: email,
        password: password,
        confirmPassword: confirmPassword,
        schoolCode: schoolCode,
        phoneNumber: phoneNumber,
      );
      
      state = state.copyWith(
        isLoading: false,
        error: null,
      );
      
      return true;
    } on ValidationException catch (e) {
      state = state.copyWith(
        isLoading: false,
        error: e.message,
      );
      return false;
    } on AuthenticationException catch (e) {
      state = state.copyWith(
        isLoading: false,
        error: e.message,
      );
      return false;
    } on NetworkException catch (e) {
      state = state.copyWith(
        isLoading: false,
        error: 'Network error: ${e.message}',
      );
      return false;
    } catch (e) {
      state = state.copyWith(
        isLoading: false,
        error: 'Registration failed: ${e.toString()}',
      );
      return false;
    }
  }

  // Logout method
  Future<void> logout() async {
    state = state.copyWith(isLoading: true);
    
    try {
      await _authService.logout();
      state = AuthState.unauthenticated();
    } catch (e) {
      // Even if logout fails on server, clear local state
      state = AuthState.unauthenticated();
    }
  }

  // Forgot password method
  Future<bool> forgotPassword(String email) async {
    state = state.copyWith(isLoading: true, error: null);
    
    try {
      await _authService.forgotPassword(email);
      state = state.copyWith(isLoading: false, error: null);
      return true;
    } on AuthenticationException catch (e) {
      state = state.copyWith(
        isLoading: false,
        error: e.message,
      );
      return false;
    } on NetworkException catch (e) {
      state = state.copyWith(
        isLoading: false,
        error: 'Network error: ${e.message}',
      );
      return false;
    } catch (e) {
      state = state.copyWith(
        isLoading: false,
        error: 'Failed to send reset email: ${e.toString()}',
      );
      return false;
    }
  }

  // Reset password method
  Future<bool> resetPassword({
    required String token,
    required String email,
    required String password,
    required String confirmPassword,
  }) async {
    state = state.copyWith(isLoading: true, error: null);
    
    try {
      await _authService.resetPassword(
        token: token,
        email: email,
        password: password,
        confirmPassword: confirmPassword,
      );
      
      state = state.copyWith(isLoading: false, error: null);
      return true;
    } on ValidationException catch (e) {
      state = state.copyWith(
        isLoading: false,
        error: e.message,
      );
      return false;
    } on AuthenticationException catch (e) {
      state = state.copyWith(
        isLoading: false,
        error: e.message,
      );
      return false;
    } on NetworkException catch (e) {
      state = state.copyWith(
        isLoading: false,
        error: 'Network error: ${e.message}',
      );
      return false;
    } catch (e) {
      state = state.copyWith(
        isLoading: false,
        error: 'Failed to reset password: ${e.toString()}',
      );
      return false;
    }
  }

  // Change password method
  Future<bool> changePassword({
    required String currentPassword,
    required String newPassword,
    required String confirmPassword,
  }) async {
    state = state.copyWith(isLoading: true, error: null);
    
    try {
      await _authService.changePassword(
        currentPassword: currentPassword,
        newPassword: newPassword,
        confirmPassword: confirmPassword,
      );
      
      state = state.copyWith(isLoading: false, error: null);
      return true;
    } on ValidationException catch (e) {
      state = state.copyWith(
        isLoading: false,
        error: e.message,
      );
      return false;
    } on AuthenticationException catch (e) {
      state = state.copyWith(
        isLoading: false,
        error: e.message,
      );
      return false;
    } on NetworkException catch (e) {
      state = state.copyWith(
        isLoading: false,
        error: 'Network error: ${e.message}',
      );
      return false;
    } catch (e) {
      state = state.copyWith(
        isLoading: false,
        error: 'Failed to change password: ${e.toString()}',
      );
      return false;
    }
  }

  // Refresh user data
  Future<void> refreshUser() async {
    if (!state.isAuthenticated) return;
    
    try {
      final user = await _authService.getCurrentUser();
      if (user != null) {
        state = state.copyWith(user: user);
      }
    } catch (e) {
      // If refresh fails, user might need to re-authenticate
      state = AuthState.unauthenticated('Session expired');
    }
  }

  // Clear error
  void clearError() {
    state = state.copyWith(error: null);
  }

  // Check if user has specific role
  bool hasRole(String role) {
    return state.user?.role == role;
  }

  // Check if user has permission (this would be expanded based on your permission system)
  bool hasPermission(String permission) {
    final user = state.user;
    if (user == null) return false;
    
    // Basic role-based permissions
    if (user.isSchoolOwner) {
      return true; // School owners have all permissions
    }
    
    if (user.isInstructor) {
      // Define instructor permissions
      const instructorPermissions = [
        'view_courses',
        'create_courses',
        'edit_courses',
        'view_students',
        'manage_assessments',
        'view_analytics',
      ];
      return instructorPermissions.contains(permission);
    }
    
    return false;
  }
}