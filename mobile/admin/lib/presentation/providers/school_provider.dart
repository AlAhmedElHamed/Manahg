import 'package:flutter/foundation.dart';
import '../../core/errors/api_exceptions.dart';
import '../../data/models/school_model.dart';
import '../../data/services/school_service.dart';

enum SchoolLoadingStatus { idle, loading, success, error }

class SchoolProvider extends ChangeNotifier {
  final SchoolService _schoolService;

  SchoolProvider(this._schoolService);

  // State variables
  List<SchoolModel> _schools = [];
  PaginationMeta? _paginationMeta;
  SchoolLoadingStatus _loadingStatus = SchoolLoadingStatus.idle;
  String? _errorMessage;
  SchoolModel? _selectedSchool;
  List<SubscriptionPlan> _subscriptionPlans = [];
  bool _isLoadingPlans = false;
  bool _isCreatingSchool = false;
  bool _isUpdatingSchool = false;
  bool _isChangingStatus = false;
  bool _isDeletingSchool = false;
  bool _isUpdatingSubscription = false;

  // Search and filter parameters
  String _searchQuery = '';
  String _statusFilter = '';
  String _subscriptionTierFilter = '';
  String _sortBy = 'createdAt';
  String _sortOrder = 'desc';
  int _currentPage = 1;
  int _itemsPerPage = 10;

  // Getters
  List<SchoolModel> get schools => _schools;
  PaginationMeta? get paginationMeta => _paginationMeta;
  SchoolLoadingStatus get loadingStatus => _loadingStatus;
  String? get errorMessage => _errorMessage;
  SchoolModel? get selectedSchool => _selectedSchool;
  List<SubscriptionPlan> get subscriptionPlans => _subscriptionPlans;
  bool get isLoadingPlans => _isLoadingPlans;
  bool get isCreatingSchool => _isCreatingSchool;
  bool get isUpdatingSchool => _isUpdatingSchool;
  bool get isChangingStatus => _isChangingStatus;
  bool get isDeletingSchool => _isDeletingSchool;
  bool get isUpdatingSubscription => _isUpdatingSubscription;
  String get searchQuery => _searchQuery;
  String get statusFilter => _statusFilter;
  String get subscriptionTierFilter => _subscriptionTierFilter;
  String get sortBy => _sortBy;
  String get sortOrder => _sortOrder;
  int get currentPage => _currentPage;
  int get itemsPerPage => _itemsPerPage;
  bool get hasNextPage => _paginationMeta != null && _currentPage < _paginationMeta!.totalPages;
  bool get hasPreviousPage => _currentPage > 1;

  // Load schools with pagination and filters
  Future<void> loadSchools({bool refresh = false}) async {
    if (refresh) {
      _currentPage = 1;
    }

    _loadingStatus = SchoolLoadingStatus.loading;
    _errorMessage = null;
    notifyListeners();

    try {
      final response = await _schoolService.getSchools(
        page: _currentPage,
        limit: _itemsPerPage,
        searchQuery: _searchQuery,
        status: _statusFilter,
        subscriptionTier: _subscriptionTierFilter,
        sortBy: _sortBy,
        sortOrder: _sortOrder,
      );

      if (refresh || _currentPage == 1) {
        _schools = response.schools;
      } else {
        _schools = [..._schools, ...response.schools];
      }

      _paginationMeta = response.meta;
      _loadingStatus = SchoolLoadingStatus.success;
    } catch (e) {
      _loadingStatus = SchoolLoadingStatus.error;
      _errorMessage = e.toString();
    }

    notifyListeners();
  }

  // Refresh the school list
  Future<void> refreshSchools() async {
    await loadSchools(refresh: true);
  }

  // Load next page
  Future<void> loadNextPage() async {
    if (hasNextPage) {
      _currentPage++;
      await loadSchools();
    }
  }

  // Load previous page
  Future<void> loadPreviousPage() async {
    if (hasPreviousPage) {
      _currentPage--;
      await loadSchools(refresh: true);
    }
  }

  // Set search query
  void setSearchQuery(String query) {
    _searchQuery = query;
    notifyListeners();
  }

  // Set status filter
  void setStatusFilter(String status) {
    _statusFilter = status;
    notifyListeners();
  }

  // Set subscription tier filter
  void setSubscriptionTierFilter(String tier) {
    _subscriptionTierFilter = tier;
    notifyListeners();
  }

  // Set sort parameters
  void setSortParameters(String sortBy, String sortOrder) {
    _sortBy = sortBy;
    _sortOrder = sortOrder;
    notifyListeners();
  }

  // Set items per page
  void setItemsPerPage(int itemsPerPage) {
    _itemsPerPage = itemsPerPage;
    notifyListeners();
  }

  // Get school details
  Future<void> getSchoolDetails(String id) async {
    _loadingStatus = SchoolLoadingStatus.loading;
    _errorMessage = null;
    notifyListeners();

    try {
      _selectedSchool = await _schoolService.getSchoolById(id);
      _loadingStatus = SchoolLoadingStatus.success;
    } catch (e) {
      _loadingStatus = SchoolLoadingStatus.error;
      _errorMessage = e.toString();
    }

    notifyListeners();
  }

  // Create new school
  Future<bool> createSchool(Map<String, dynamic> schoolData) async {
    _isCreatingSchool = true;
    _errorMessage = null;
    notifyListeners();

    try {
      final newSchool = await _schoolService.createSchool(schoolData);
      _schools = [newSchool, ..._schools];
      _isCreatingSchool = false;
      notifyListeners();
      return true;
    } catch (e) {
      _isCreatingSchool = false;
      _errorMessage = e.toString();
      notifyListeners();
      return false;
    }
  }

  // Update school
  Future<bool> updateSchool(String id, Map<String, dynamic> schoolData) async {
    _isUpdatingSchool = true;
    _errorMessage = null;
    notifyListeners();

    try {
      final updatedSchool = await _schoolService.updateSchool(id, schoolData);
      
      // Update in the list if present
      final index = _schools.indexWhere((school) => school.id == id);
      if (index != -1) {
        _schools[index] = updatedSchool;
      }
      
      // Update selected school if it's the one being edited
      if (_selectedSchool?.id == id) {
        _selectedSchool = updatedSchool;
      }
      
      _isUpdatingSchool = false;
      notifyListeners();
      return true;
    } catch (e) {
      _isUpdatingSchool = false;
      _errorMessage = e.toString();
      notifyListeners();
      return false;
    }
  }

  // Change school status
  Future<bool> changeSchoolStatus(String id, bool isActive) async {
    _isChangingStatus = true;
    _errorMessage = null;
    notifyListeners();

    try {
      await _schoolService.changeSchoolStatus(id, isActive);
      
      // Update in the list if present
      final index = _schools.indexWhere((school) => school.id == id);
      if (index != -1) {
        final updatedSchool = _schools[index];
        _schools[index] = SchoolModel(
          id: updatedSchool.id,
          name: updatedSchool.name,
          domain: updatedSchool.domain,
          description: updatedSchool.description,
          logo: updatedSchool.logo,
          contactInfo: updatedSchool.contactInfo,
          isActive: isActive,
          subscriptionTier: updatedSchool.subscriptionTier,
          subscriptionStartDate: updatedSchool.subscriptionStartDate,
          subscriptionEndDate: updatedSchool.subscriptionEndDate,
          usageStatistics: updatedSchool.usageStatistics,
          createdAt: updatedSchool.createdAt,
          updatedAt: DateTime.now(),
        );
      }
      
      // Update selected school if it's the one being changed
      if (_selectedSchool?.id == id) {
        _selectedSchool = SchoolModel(
          id: _selectedSchool!.id,
          name: _selectedSchool!.name,
          domain: _selectedSchool!.domain,
          description: _selectedSchool!.description,
          logo: _selectedSchool!.logo,
          contactInfo: _selectedSchool!.contactInfo,
          isActive: isActive,
          subscriptionTier: _selectedSchool!.subscriptionTier,
          subscriptionStartDate: _selectedSchool!.subscriptionStartDate,
          subscriptionEndDate: _selectedSchool!.subscriptionEndDate,
          usageStatistics: _selectedSchool!.usageStatistics,
          createdAt: _selectedSchool!.createdAt,
          updatedAt: DateTime.now(),
        );
      }
      
      _isChangingStatus = false;
      notifyListeners();
      return true;
    } catch (e) {
      _isChangingStatus = false;
      _errorMessage = e.toString();
      notifyListeners();
      return false;
    }
  }

  // Delete school
  Future<bool> deleteSchool(String id) async {
    _isDeletingSchool = true;
    _errorMessage = null;
    notifyListeners();

    try {
      await _schoolService.deleteSchool(id);
      
      // Remove from the list
      _schools.removeWhere((school) => school.id == id);
      
      // Clear selected school if it's the one being deleted
      if (_selectedSchool?.id == id) {
        _selectedSchool = null;
      }
      
      _isDeletingSchool = false;
      notifyListeners();
      return true;
    } catch (e) {
      _isDeletingSchool = false;
      _errorMessage = e.toString();
      notifyListeners();
      return false;
    }
  }

  // Load subscription plans
  Future<void> loadSubscriptionPlans() async {
    _isLoadingPlans = true;
    _errorMessage = null;
    notifyListeners();

    try {
      _subscriptionPlans = await _schoolService.getSubscriptionPlans();
      _isLoadingPlans = false;
    } catch (e) {
      _isLoadingPlans = false;
      _errorMessage = e.toString();
    }

    notifyListeners();
  }

  // Update subscription
  Future<bool> updateSubscription(String schoolId, String planId, Map<String, dynamic> billingInfo) async {
    _isUpdatingSubscription = true;
    _errorMessage = null;
    notifyListeners();

    try {
      final updatedSchool = await _schoolService.updateSubscription(schoolId, planId, billingInfo);
      
      // Update in the list if present
      final index = _schools.indexWhere((school) => school.id == schoolId);
      if (index != -1) {
        _schools[index] = updatedSchool;
      }
      
      // Update selected school if it's the one being updated
      if (_selectedSchool?.id == schoolId) {
        _selectedSchool = updatedSchool;
      }
      
      _isUpdatingSubscription = false;
      notifyListeners();
      return true;
    } catch (e) {
      _isUpdatingSubscription = false;
      _errorMessage = e.toString();
      notifyListeners();
      return false;
    }
  }

  // Clear selected school
  void clearSelectedSchool() {
    _selectedSchool = null;
    notifyListeners();
  }

  // Clear error message
  void clearErrorMessage() {
    _errorMessage = null;
    notifyListeners();
  }
}