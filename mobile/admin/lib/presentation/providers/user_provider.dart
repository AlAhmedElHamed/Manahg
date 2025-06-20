import 'package:flutter/material.dart';
import '../../../data/models/user_model.dart';
import '../../../data/services/user_service.dart';

enum UserListStatus { initial, loading, loaded, error }

class UserProvider extends ChangeNotifier {
  final UserService _userService;

  // User list state
  List<UserModel> _users = [];
  int _currentPage = 1;
  int _totalPages = 1;
  int _totalUsers = 0;
  UserListStatus _status = UserListStatus.initial;
  String? _errorMessage;

  // Filters
  String _searchQuery = '';
  String? _roleFilter;
  bool? _activeFilter;
  String _sortBy = 'name';
  bool _sortAscending = true;

  // Selected user for detail view
  UserModel? _selectedUser;

  // Getters
  List<UserModel> get users => _users;
  int get currentPage => _currentPage;
  int get totalPages => _totalPages;
  int get totalUsers => _totalUsers;
  UserListStatus get status => _status;
  String? get errorMessage => _errorMessage;
  String get searchQuery => _searchQuery;
  String? get roleFilter => _roleFilter;
  bool? get activeFilter => _activeFilter;
  String get sortBy => _sortBy;
  bool get sortAscending => _sortAscending;
  UserModel? get selectedUser => _selectedUser;

  UserProvider({required UserService userService}) : _userService = userService;

  /// Load users with current filters
  Future<void> loadUsers({bool refresh = false}) async {
    if (refresh) {
      _currentPage = 1;
      _users = [];
    }

    if (_status == UserListStatus.loading) return;

    _status = UserListStatus.loading;
    _errorMessage = null;
    notifyListeners();

    try {
      final response = await _userService.getUsers(
        page: _currentPage,
        limit: 20,
        searchQuery: _searchQuery.isNotEmpty ? _searchQuery : null,
        role: _roleFilter.isNotEmpty ? _roleFilter : null,
        isActive: _isActiveFilter,
        sortBy: _sortBy,
        sortOrder: _sortOrder,
      );

      if (refresh) {
        _users = response.users;
      } else {
        _users = [..._users, ...response.users];
      }

      _paginationMeta = response.pagination;
      _hasMorePages = _currentPage < _paginationMeta.pages;
      _status = UserListStatus.loaded;
    } catch (e) {
      _status = UserListStatus.error;
      _errorMessage = e is ApiException ? e.message : 'Failed to load users';
    }

    notifyListeners();
  }

  /// Load next page of users
  Future<void> loadMoreUsers() async {
    if (!_hasMorePages || _status == UserListStatus.loading) return;
    _currentPage++;
    await loadUsers();
  }

  /// Refresh the user list
  Future<void> refreshUsers() async {
    await loadUsers(refresh: true);
  }

  /// Set search query and refresh users
  Future<void> setSearchQuery(String query) async {
    if (_searchQuery == query) return;
    _searchQuery = query;
    await loadUsers(refresh: true);
  }

  /// Set role filter and refresh users
  Future<void> setRoleFilter(String role) async {
    if (_roleFilter == role) return;
    _roleFilter = role;
    await loadUsers(refresh: true);
  }

  /// Set active status filter and refresh users
  Future<void> setActiveFilter(bool? isActive) async {
    if (_isActiveFilter == isActive) return;
    _isActiveFilter = isActive;
    await loadUsers(refresh: true);
  }

  /// Set sort options and refresh users
  Future<void> setSorting(String sortBy, String sortOrder) async {
    if (_sortBy == sortBy && _sortOrder == sortOrder) return;
    _sortBy = sortBy;
    _sortOrder = sortOrder;
    await loadUsers(refresh: true);
  }

  /// Get user details by ID
  Future<void> getUserDetails(String userId) async {
    try {
      _selectedUser = await _userService.getUserById(userId);
      notifyListeners();
    } catch (e) {
      _errorMessage = e is ApiException ? e.message : 'Failed to load user details';
      notifyListeners();
    }
  }

  /// Update user
  Future<bool> updateUser(String userId, Map<String, dynamic> userData) async {
    try {
      final updatedUser = await _userService.updateUser(userId, userData);
      
      // Update in the list if present
      final index = _users.indexWhere((user) => user.id == userId);
      if (index != -1) {
        _users[index] = updatedUser;
      }
      
      // Update selected user if it's the same
      if (_selectedUser?.id == userId) {
        _selectedUser = updatedUser;
      }
      
      notifyListeners();
      return true;
    } catch (e) {
      _errorMessage = e is ApiException ? e.message : 'Failed to update user';
      notifyListeners();
      return false;
    }
  }

  /// Change user status (activate/deactivate)
  Future<bool> changeUserStatus(String userId, bool isActive) async {
    try {
      final updatedUser = await _userService.changeUserStatus(userId, isActive);
      
      // Update in the list if present
      final index = _users.indexWhere((user) => user.id == userId);
      if (index != -1) {
        _users[index] = updatedUser;
      }
      
      // Update selected user if it's the same
      if (_selectedUser?.id == userId) {
        _selectedUser = updatedUser;
      }
      
      notifyListeners();
      return true;
    } catch (e) {
      _errorMessage = e is ApiException ? e.message : 'Failed to change user status';
      notifyListeners();
      return false;
    }
  }

  /// Delete user
  Future<bool> deleteUser(String userId) async {
    try {
      await _userService.deleteUser(userId);
      
      // Remove from the list if present
      _users.removeWhere((user) => user.id == userId);
      
      // Clear selected user if it's the same
      if (_selectedUser?.id == userId) {
        _selectedUser = null;
      }
      
      notifyListeners();
      return true;
    } catch (e) {
      _errorMessage = e is ApiException ? e.message : 'Failed to delete user';
      notifyListeners();
      return false;
    }
  }

  /// Reset user password
  Future<bool> resetUserPassword(String userId) async {
    try {
      await _userService.resetUserPassword(userId);
      return true;
    } catch (e) {
      _errorMessage = e is ApiException ? e.message : 'Failed to reset user password';
      notifyListeners();
      return false;
    }
  }

  /// Clear selected user
  void clearSelectedUser() {
    _selectedUser = null;
    notifyListeners();
  }

  /// Clear error message
  void clearError() {
    _errorMessage = null;
    notifyListeners();
  }
}