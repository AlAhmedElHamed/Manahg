class User {
  final String id;
  final String firstName;
  final String lastName;
  final String email;
  final String role;
  final String? phoneNumber;
  final String? profileImage;
  final String? schoolId;
  final String? instructorId;
  final bool isEmailVerified;
  final bool isActive;
  final DateTime createdAt;
  final DateTime updatedAt;
  final School? school;
  final Instructor? instructor;

  User({
    required this.id,
    required this.firstName,
    required this.lastName,
    required this.email,
    required this.role,
    this.phoneNumber,
    this.profileImage,
    this.schoolId,
    this.instructorId,
    required this.isEmailVerified,
    required this.isActive,
    required this.createdAt,
    required this.updatedAt,
    this.school,
    this.instructor,
  });

  factory User.fromJson(Map<String, dynamic> json) {
    return User(
      id: json['id'] as String,
      firstName: json['first_name'] as String,
      lastName: json['last_name'] as String,
      email: json['email'] as String,
      role: json['role'] as String,
      phoneNumber: json['phone_number'] as String?,
      profileImage: json['profile_image'] as String?,
      schoolId: json['school_id'] as String?,
      instructorId: json['instructor_id'] as String?,
      isEmailVerified: json['is_email_verified'] as bool? ?? false,
      isActive: json['is_active'] as bool? ?? true,
      createdAt: DateTime.parse(json['created_at'] as String),
      updatedAt: DateTime.parse(json['updated_at'] as String),
      school: json['school'] != null ? School.fromJson(json['school']) : null,
      instructor: json['instructor'] != null ? Instructor.fromJson(json['instructor']) : null,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'first_name': firstName,
      'last_name': lastName,
      'email': email,
      'role': role,
      'phone_number': phoneNumber,
      'profile_image': profileImage,
      'school_id': schoolId,
      'instructor_id': instructorId,
      'is_email_verified': isEmailVerified,
      'is_active': isActive,
      'created_at': createdAt.toIso8601String(),
      'updated_at': updatedAt.toIso8601String(),
      'school': school?.toJson(),
      'instructor': instructor?.toJson(),
    };
  }

  String get fullName => '$firstName $lastName';
  
  bool get isSchoolOwner => role == 'school_owner';
  bool get isInstructor => role == 'instructor';
}

class School {
  final String id;
  final String name;
  final String? description;
  final String? logo;
  final String? website;
  final String? address;
  final String? phoneNumber;
  final String? email;
  final bool isActive;
  final DateTime createdAt;
  final DateTime updatedAt;

  School({
    required this.id,
    required this.name,
    this.description,
    this.logo,
    this.website,
    this.address,
    this.phoneNumber,
    this.email,
    required this.isActive,
    required this.createdAt,
    required this.updatedAt,
  });

  factory School.fromJson(Map<String, dynamic> json) {
    return School(
      id: json['id'] as String,
      name: json['name'] as String,
      description: json['description'] as String?,
      logo: json['logo'] as String?,
      website: json['website'] as String?,
      address: json['address'] as String?,
      phoneNumber: json['phone_number'] as String?,
      email: json['email'] as String?,
      isActive: json['is_active'] as bool? ?? true,
      createdAt: DateTime.parse(json['created_at'] as String),
      updatedAt: DateTime.parse(json['updated_at'] as String),
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'name': name,
      'description': description,
      'logo': logo,
      'website': website,
      'address': address,
      'phone_number': phoneNumber,
      'email': email,
      'is_active': isActive,
      'created_at': createdAt.toIso8601String(),
      'updated_at': updatedAt.toIso8601String(),
    };
  }
}

class Instructor {
  final String id;
  final String userId;
  final String schoolId;
  final String? bio;
  final String? expertise;
  final List<String> subjects;
  final double rating;
  final int totalStudents;
  final int totalCourses;
  final bool isActive;
  final DateTime createdAt;
  final DateTime updatedAt;

  Instructor({
    required this.id,
    required this.userId,
    required this.schoolId,
    this.bio,
    this.expertise,
    required this.subjects,
    required this.rating,
    required this.totalStudents,
    required this.totalCourses,
    required this.isActive,
    required this.createdAt,
    required this.updatedAt,
  });

  factory Instructor.fromJson(Map<String, dynamic> json) {
    return Instructor(
      id: json['id'] as String,
      userId: json['user_id'] as String,
      schoolId: json['school_id'] as String,
      bio: json['bio'] as String?,
      expertise: json['expertise'] as String?,
      subjects: List<String>.from(json['subjects'] ?? []),
      rating: (json['rating'] as num?)?.toDouble() ?? 0.0,
      totalStudents: json['total_students'] as int? ?? 0,
      totalCourses: json['total_courses'] as int? ?? 0,
      isActive: json['is_active'] as bool? ?? true,
      createdAt: DateTime.parse(json['created_at'] as String),
      updatedAt: DateTime.parse(json['updated_at'] as String),
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'user_id': userId,
      'school_id': schoolId,
      'bio': bio,
      'expertise': expertise,
      'subjects': subjects,
      'rating': rating,
      'total_students': totalStudents,
      'total_courses': totalCourses,
      'is_active': isActive,
      'created_at': createdAt.toIso8601String(),
      'updated_at': updatedAt.toIso8601String(),
    };
  }
}

class LoginResponse {
  final String accessToken;
  final String refreshToken;
  final String tokenType;
  final int expiresIn;
  final User user;

  LoginResponse({
    required this.accessToken,
    required this.refreshToken,
    required this.tokenType,
    required this.expiresIn,
    required this.user,
  });

  factory LoginResponse.fromJson(Map<String, dynamic> json) {
    return LoginResponse(
      accessToken: json['access_token'] as String,
      refreshToken: json['refresh_token'] as String,
      tokenType: json['token_type'] as String? ?? 'Bearer',
      expiresIn: json['expires_in'] as int,
      user: User.fromJson(json['user']),
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'access_token': accessToken,
      'refresh_token': refreshToken,
      'token_type': tokenType,
      'expires_in': expiresIn,
      'user': user.toJson(),
    };
  }
}

class RegisterResponse {
  final String message;
  final User? user;
  final bool requiresVerification;

  RegisterResponse({
    required this.message,
    this.user,
    required this.requiresVerification,
  });

  factory RegisterResponse.fromJson(Map<String, dynamic> json) {
    return RegisterResponse(
      message: json['message'] as String,
      user: json['user'] != null ? User.fromJson(json['user']) : null,
      requiresVerification: json['requires_verification'] as bool? ?? true,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'message': message,
      'user': user?.toJson(),
      'requires_verification': requiresVerification,
    };
  }
}

class AuthResponse {
  final String accessToken;
  final String refreshToken;
  final String tokenType;
  final int expiresIn;
  final User user;

  AuthResponse({
    required this.accessToken,
    required this.refreshToken,
    required this.tokenType,
    required this.expiresIn,
    required this.user,
  });

  factory AuthResponse.fromJson(Map<String, dynamic> json) {
    return AuthResponse(
      accessToken: json['access_token'] as String,
      refreshToken: json['refresh_token'] as String,
      tokenType: json['token_type'] as String? ?? 'Bearer',
      expiresIn: json['expires_in'] as int,
      user: User.fromJson(json['user']),
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'access_token': accessToken,
      'refresh_token': refreshToken,
      'token_type': tokenType,
      'expires_in': expiresIn,
      'user': user.toJson(),
    };
  }
}

class TwoFactorSetupData {
  final String secret;
  final String qrCodeUrl;
  final List<String> backupCodes;

  TwoFactorSetupData({
    required this.secret,
    required this.qrCodeUrl,
    required this.backupCodes,
  });

  factory TwoFactorSetupData.fromJson(Map<String, dynamic> json) {
    return TwoFactorSetupData(
      secret: json['secret'] as String,
      qrCodeUrl: json['qr_code_url'] as String,
      backupCodes: List<String>.from(json['backup_codes'] ?? []),
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'secret': secret,
      'qr_code_url': qrCodeUrl,
      'backup_codes': backupCodes,
    };
  }
}

class UserSession {
  final String id;
  final String deviceName;
  final String deviceType;
  final String ipAddress;
  final String location;
  final bool isCurrent;
  final DateTime lastActivity;
  final DateTime createdAt;

  UserSession({
    required this.id,
    required this.deviceName,
    required this.deviceType,
    required this.ipAddress,
    required this.location,
    required this.isCurrent,
    required this.lastActivity,
    required this.createdAt,
  });

  factory UserSession.fromJson(Map<String, dynamic> json) {
    return UserSession(
      id: json['id'] as String,
      deviceName: json['device_name'] as String,
      deviceType: json['device_type'] as String,
      ipAddress: json['ip_address'] as String,
      location: json['location'] as String,
      isCurrent: json['is_current'] as bool? ?? false,
      lastActivity: DateTime.parse(json['last_activity'] as String),
      createdAt: DateTime.parse(json['created_at'] as String),
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'device_name': deviceName,
      'device_type': deviceType,
      'ip_address': ipAddress,
      'location': location,
      'is_current': isCurrent,
      'last_activity': lastActivity.toIso8601String(),
      'created_at': createdAt.toIso8601String(),
    };
  }
}

class AuthState {
  final bool isAuthenticated;
  final bool isLoading;
  final User? user;
  final String? error;

  AuthState({
    required this.isAuthenticated,
    required this.isLoading,
    this.user,
    this.error,
  });

  AuthState copyWith({
    bool? isAuthenticated,
    bool? isLoading,
    User? user,
    String? error,
  }) {
    return AuthState(
      isAuthenticated: isAuthenticated ?? this.isAuthenticated,
      isLoading: isLoading ?? this.isLoading,
      user: user ?? this.user,
      error: error ?? this.error,
    );
  }

  factory AuthState.initial() {
    return AuthState(
      isAuthenticated: false,
      isLoading: false,
      user: null,
      error: null,
    );
  }

  factory AuthState.loading() {
    return AuthState(
      isAuthenticated: false,
      isLoading: true,
      user: null,
      error: null,
    );
  }

  factory AuthState.authenticated(User user) {
    return AuthState(
      isAuthenticated: true,
      isLoading: false,
      user: user,
      error: null,
    );
  }

  factory AuthState.unauthenticated([String? error]) {
    return AuthState(
      isAuthenticated: false,
      isLoading: false,
      user: null,
      error: error,
    );
  }
}