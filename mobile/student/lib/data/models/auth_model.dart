import 'package:equatable/equatable.dart';
import 'package:hive/hive.dart';

part 'auth_model.g.dart';

/// Authentication response model
@HiveType(typeId: 30)
class AuthResponseModel extends Equatable {
  @HiveField(0)
  final String accessToken;
  
  @HiveField(1)
  final String refreshToken;
  
  @HiveField(2)
  final String tokenType;
  
  @HiveField(3)
  final int expiresIn; // in seconds
  
  @HiveField(4)
  final UserModel user;
  
  @HiveField(5)
  final DateTime issuedAt;

  const AuthResponseModel({
    required this.accessToken,
    required this.refreshToken,
    this.tokenType = 'Bearer',
    required this.expiresIn,
    required this.user,
    required this.issuedAt,
  });

  /// Get token expiry date
  DateTime get expiresAt => issuedAt.add(Duration(seconds: expiresIn));

  /// Check if token is expired
  bool get isExpired => DateTime.now().isAfter(expiresAt);

  /// Check if token will expire soon (within 5 minutes)
  bool get willExpireSoon {
    final fiveMinutesFromNow = DateTime.now().add(const Duration(minutes: 5));
    return fiveMinutesFromNow.isAfter(expiresAt);
  }

  /// Get remaining time until expiry
  Duration get timeUntilExpiry {
    final now = DateTime.now();
    if (now.isAfter(expiresAt)) {
      return Duration.zero;
    }
    return expiresAt.difference(now);
  }

  factory AuthResponseModel.fromJson(Map<String, dynamic> json) {
    return AuthResponseModel(
      accessToken: json['access_token'] as String,
      refreshToken: json['refresh_token'] as String,
      tokenType: json['token_type'] as String? ?? 'Bearer',
      expiresIn: json['expires_in'] as int,
      user: UserModel.fromJson(json['user'] as Map<String, dynamic>),
      issuedAt: json['issued_at'] != null
          ? DateTime.parse(json['issued_at'] as String)
          : DateTime.now(),
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'access_token': accessToken,
      'refresh_token': refreshToken,
      'token_type': tokenType,
      'expires_in': expiresIn,
      'user': user.toJson(),
      'issued_at': issuedAt.toIso8601String(),
    };
  }

  AuthResponseModel copyWith({
    String? accessToken,
    String? refreshToken,
    String? tokenType,
    int? expiresIn,
    UserModel? user,
    DateTime? issuedAt,
  }) {
    return AuthResponseModel(
      accessToken: accessToken ?? this.accessToken,
      refreshToken: refreshToken ?? this.refreshToken,
      tokenType: tokenType ?? this.tokenType,
      expiresIn: expiresIn ?? this.expiresIn,
      user: user ?? this.user,
      issuedAt: issuedAt ?? this.issuedAt,
    );
  }

  @override
  List<Object?> get props => [
        accessToken,
        refreshToken,
        tokenType,
        expiresIn,
        user,
        issuedAt,
      ];
}

/// Login request model
class LoginRequestModel extends Equatable {
  final String email;
  final String password;
  final bool rememberMe;
  final String? deviceId;
  final String? deviceName;
  final String? fcmToken;

  const LoginRequestModel({
    required this.email,
    required this.password,
    this.rememberMe = false,
    this.deviceId,
    this.deviceName,
    this.fcmToken,
  });

  Map<String, dynamic> toJson() {
    return {
      'email': email,
      'password': password,
      'remember_me': rememberMe,
      'device_id': deviceId,
      'device_name': deviceName,
      'fcm_token': fcmToken,
    };
  }

  @override
  List<Object?> get props => [
        email,
        password,
        rememberMe,
        deviceId,
        deviceName,
        fcmToken,
      ];
}

/// Registration request model
class RegisterRequestModel extends Equatable {
  final String email;
  final String password;
  final String confirmPassword;
  final String? firstName;
  final String? lastName;
  final String? username;
  final String? phoneNumber;
  final DateTime? dateOfBirth;
  final String? gender;
  final String? country;
  final bool agreeToTerms;
  final bool subscribeToNewsletter;
  final String? referralCode;
  final String? deviceId;
  final String? deviceName;
  final String? fcmToken;

  const RegisterRequestModel({
    required this.email,
    required this.password,
    required this.confirmPassword,
    this.firstName,
    this.lastName,
    this.username,
    this.phoneNumber,
    this.dateOfBirth,
    this.gender,
    this.country,
    this.agreeToTerms = false,
    this.subscribeToNewsletter = false,
    this.referralCode,
    this.deviceId,
    this.deviceName,
    this.fcmToken,
  });

  /// Validate registration data
  List<String> validate() {
    final errors = <String>[];

    if (email.isEmpty) {
      errors.add('Email is required');
    } else if (!_isValidEmail(email)) {
      errors.add('Please enter a valid email address');
    }

    if (password.isEmpty) {
      errors.add('Password is required');
    } else if (password.length < 8) {
      errors.add('Password must be at least 8 characters long');
    }

    if (confirmPassword.isEmpty) {
      errors.add('Password confirmation is required');
    } else if (password != confirmPassword) {
      errors.add('Passwords do not match');
    }

    if (!agreeToTerms) {
      errors.add('You must agree to the terms and conditions');
    }

    if (username != null && username!.isNotEmpty && username!.length < 3) {
      errors.add('Username must be at least 3 characters long');
    }

    if (phoneNumber != null && phoneNumber!.isNotEmpty && !_isValidPhoneNumber(phoneNumber!)) {
      errors.add('Please enter a valid phone number');
    }

    return errors;
  }

  bool _isValidEmail(String email) {
    return RegExp(r'^[\w-\.]+@([\w-]+\.)+[\w-]{2,4}$').hasMatch(email);
  }

  bool _isValidPhoneNumber(String phone) {
    return RegExp(r'^[\+]?[1-9][\d]{1,14}$').hasMatch(phone.replaceAll(RegExp(r'[\s\-\(\)]'), ''));
  }

  Map<String, dynamic> toJson() {
    return {
      'email': email,
      'password': password,
      'confirm_password': confirmPassword,
      'first_name': firstName,
      'last_name': lastName,
      'username': username,
      'phone_number': phoneNumber,
      'date_of_birth': dateOfBirth?.toIso8601String(),
      'gender': gender,
      'country': country,
      'agree_to_terms': agreeToTerms,
      'subscribe_to_newsletter': subscribeToNewsletter,
      'referral_code': referralCode,
      'device_id': deviceId,
      'device_name': deviceName,
      'fcm_token': fcmToken,
    };
  }

  @override
  List<Object?> get props => [
        email,
        password,
        confirmPassword,
        firstName,
        lastName,
        username,
        phoneNumber,
        dateOfBirth,
        gender,
        country,
        agreeToTerms,
        subscribeToNewsletter,
        referralCode,
        deviceId,
        deviceName,
        fcmToken,
      ];
}

/// Forgot password request model
class ForgotPasswordRequestModel extends Equatable {
  final String email;

  const ForgotPasswordRequestModel({
    required this.email,
  });

  Map<String, dynamic> toJson() {
    return {
      'email': email,
    };
  }

  @override
  List<Object?> get props => [email];
}

/// Reset password request model
class ResetPasswordRequestModel extends Equatable {
  final String email;
  final String token;
  final String password;
  final String confirmPassword;

  const ResetPasswordRequestModel({
    required this.email,
    required this.token,
    required this.password,
    required this.confirmPassword,
  });

  /// Validate reset password data
  List<String> validate() {
    final errors = <String>[];

    if (email.isEmpty) {
      errors.add('Email is required');
    }

    if (token.isEmpty) {
      errors.add('Reset token is required');
    }

    if (password.isEmpty) {
      errors.add('Password is required');
    } else if (password.length < 8) {
      errors.add('Password must be at least 8 characters long');
    }

    if (confirmPassword.isEmpty) {
      errors.add('Password confirmation is required');
    } else if (password != confirmPassword) {
      errors.add('Passwords do not match');
    }

    return errors;
  }

  Map<String, dynamic> toJson() {
    return {
      'email': email,
      'token': token,
      'password': password,
      'confirm_password': confirmPassword,
    };
  }

  @override
  List<Object?> get props => [email, token, password, confirmPassword];
}

/// Change password request model
class ChangePasswordRequestModel extends Equatable {
  final String currentPassword;
  final String newPassword;
  final String confirmPassword;

  const ChangePasswordRequestModel({
    required this.currentPassword,
    required this.newPassword,
    required this.confirmPassword,
  });

  /// Validate change password data
  List<String> validate() {
    final errors = <String>[];

    if (currentPassword.isEmpty) {
      errors.add('Current password is required');
    }

    if (newPassword.isEmpty) {
      errors.add('New password is required');
    } else if (newPassword.length < 8) {
      errors.add('New password must be at least 8 characters long');
    }

    if (confirmPassword.isEmpty) {
      errors.add('Password confirmation is required');
    } else if (newPassword != confirmPassword) {
      errors.add('Passwords do not match');
    }

    if (currentPassword == newPassword) {
      errors.add('New password must be different from current password');
    }

    return errors;
  }

  Map<String, dynamic> toJson() {
    return {
      'current_password': currentPassword,
      'new_password': newPassword,
      'confirm_password': confirmPassword,
    };
  }

  @override
  List<Object?> get props => [currentPassword, newPassword, confirmPassword];
}

/// Email verification request model
class EmailVerificationRequestModel extends Equatable {
  final String email;
  final String? token;

  const EmailVerificationRequestModel({
    required this.email,
    this.token,
  });

  Map<String, dynamic> toJson() {
    return {
      'email': email,
      'token': token,
    };
  }

  @override
  List<Object?> get props => [email, token];
}

/// Phone verification request model
class PhoneVerificationRequestModel extends Equatable {
  final String phoneNumber;
  final String? code;

  const PhoneVerificationRequestModel({
    required this.phoneNumber,
    this.code,
  });

  Map<String, dynamic> toJson() {
    return {
      'phone_number': phoneNumber,
      'code': code,
    };
  }

  @override
  List<Object?> get props => [phoneNumber, code];
}

/// Social login request model
class SocialLoginRequestModel extends Equatable {
  final SocialProvider provider;
  final String accessToken;
  final String? idToken;
  final String? deviceId;
  final String? deviceName;
  final String? fcmToken;

  const SocialLoginRequestModel({
    required this.provider,
    required this.accessToken,
    this.idToken,
    this.deviceId,
    this.deviceName,
    this.fcmToken,
  });

  Map<String, dynamic> toJson() {
    return {
      'provider': provider.value,
      'access_token': accessToken,
      'id_token': idToken,
      'device_id': deviceId,
      'device_name': deviceName,
      'fcm_token': fcmToken,
    };
  }

  @override
  List<Object?> get props => [
        provider,
        accessToken,
        idToken,
        deviceId,
        deviceName,
        fcmToken,
      ];
}

/// Social provider enum
enum SocialProvider {
  google('google'),
  facebook('facebook'),
  apple('apple'),
  twitter('twitter'),
  linkedin('linkedin');

  const SocialProvider(this.value);
  final String value;

  static SocialProvider fromString(String value) {
    return SocialProvider.values.firstWhere(
      (provider) => provider.value == value,
      orElse: () => SocialProvider.google,
    );
  }
}

/// Refresh token request model
class RefreshTokenRequestModel extends Equatable {
  final String refreshToken;
  final String? deviceId;

  const RefreshTokenRequestModel({
    required this.refreshToken,
    this.deviceId,
  });

  Map<String, dynamic> toJson() {
    return {
      'refresh_token': refreshToken,
      'device_id': deviceId,
    };
  }

  @override
  List<Object?> get props => [refreshToken, deviceId];
}

/// Logout request model
class LogoutRequestModel extends Equatable {
  final String? deviceId;
  final bool logoutAllDevices;

  const LogoutRequestModel({
    this.deviceId,
    this.logoutAllDevices = false,
  });

  Map<String, dynamic> toJson() {
    return {
      'device_id': deviceId,
      'logout_all_devices': logoutAllDevices,
    };
  }

  @override
  List<Object?> get props => [deviceId, logoutAllDevices];
}

/// Biometric authentication model
@HiveType(typeId: 31)
class BiometricAuthModel extends Equatable {
  @HiveField(0)
  final bool isEnabled;
  
  @HiveField(1)
  final BiometricType type;
  
  @HiveField(2)
  final DateTime? lastUsedAt;
  
  @HiveField(3)
  final String? encryptedCredentials;

  const BiometricAuthModel({
    this.isEnabled = false,
    this.type = BiometricType.none,
    this.lastUsedAt,
    this.encryptedCredentials,
  });

  factory BiometricAuthModel.fromJson(Map<String, dynamic> json) {
    return BiometricAuthModel(
      isEnabled: json['is_enabled'] as bool? ?? false,
      type: BiometricType.fromString(json['type'] as String? ?? 'none'),
      lastUsedAt: json['last_used_at'] != null
          ? DateTime.parse(json['last_used_at'] as String)
          : null,
      encryptedCredentials: json['encrypted_credentials'] as String?,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'is_enabled': isEnabled,
      'type': type.value,
      'last_used_at': lastUsedAt?.toIso8601String(),
      'encrypted_credentials': encryptedCredentials,
    };
  }

  BiometricAuthModel copyWith({
    bool? isEnabled,
    BiometricType? type,
    DateTime? lastUsedAt,
    String? encryptedCredentials,
  }) {
    return BiometricAuthModel(
      isEnabled: isEnabled ?? this.isEnabled,
      type: type ?? this.type,
      lastUsedAt: lastUsedAt ?? this.lastUsedAt,
      encryptedCredentials: encryptedCredentials ?? this.encryptedCredentials,
    );
  }

  @override
  List<Object?> get props => [
        isEnabled,
        type,
        lastUsedAt,
        encryptedCredentials,
      ];
}

/// Biometric type enum
@HiveType(typeId: 32)
enum BiometricType {
  @HiveField(0)
  none('none'),
  @HiveField(1)
  fingerprint('fingerprint'),
  @HiveField(2)
  faceId('face_id'),
  @HiveField(3)
  touchId('touch_id'),
  @HiveField(4)
  iris('iris'),
  @HiveField(5)
  voice('voice');

  const BiometricType(this.value);
  final String value;

  static BiometricType fromString(String value) {
    return BiometricType.values.firstWhere(
      (type) => type.value == value,
      orElse: () => BiometricType.none,
    );
  }
}

/// Device info model
@HiveType(typeId: 33)
class DeviceInfoModel extends Equatable {
  @HiveField(0)
  final String deviceId;
  
  @HiveField(1)
  final String deviceName;
  
  @HiveField(2)
  final String platform;
  
  @HiveField(3)
  final String osVersion;
  
  @HiveField(4)
  final String appVersion;
  
  @HiveField(5)
  final String? fcmToken;
  
  @HiveField(6)
  final DateTime lastActiveAt;
  
  @HiveField(7)
  final bool isCurrentDevice;

  const DeviceInfoModel({
    required this.deviceId,
    required this.deviceName,
    required this.platform,
    required this.osVersion,
    required this.appVersion,
    this.fcmToken,
    required this.lastActiveAt,
    this.isCurrentDevice = false,
  });

  factory DeviceInfoModel.fromJson(Map<String, dynamic> json) {
    return DeviceInfoModel(
      deviceId: json['device_id'] as String,
      deviceName: json['device_name'] as String,
      platform: json['platform'] as String,
      osVersion: json['os_version'] as String,
      appVersion: json['app_version'] as String,
      fcmToken: json['fcm_token'] as String?,
      lastActiveAt: DateTime.parse(json['last_active_at'] as String),
      isCurrentDevice: json['is_current_device'] as bool? ?? false,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'device_id': deviceId,
      'device_name': deviceName,
      'platform': platform,
      'os_version': osVersion,
      'app_version': appVersion,
      'fcm_token': fcmToken,
      'last_active_at': lastActiveAt.toIso8601String(),
      'is_current_device': isCurrentDevice,
    };
  }

  @override
  List<Object?> get props => [
        deviceId,
        deviceName,
        platform,
        osVersion,
        appVersion,
        fcmToken,
        lastActiveAt,
        isCurrentDevice,
      ];
}

// Import UserModel from user_model.dart
import 'user_model.dart';