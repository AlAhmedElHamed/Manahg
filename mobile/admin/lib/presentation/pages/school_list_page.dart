import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../data/models/school_model.dart';
import '../providers/school_provider.dart';
import '../widgets/custom_app_bar.dart';
import '../widgets/custom_drawer.dart';
import '../widgets/custom_text_field.dart';
import '../widgets/custom_button.dart';
import '../widgets/loading_indicator.dart';
import '../widgets/error_message.dart';
import 'school_detail_page.dart';
import 'create_school_page.dart';

class SchoolListPage extends StatefulWidget {
  const SchoolListPage({Key? key}) : super(key: key);

  @override
  _SchoolListPageState createState() => _SchoolListPageState();
}

class _SchoolListPageState extends State<SchoolListPage> {
  final TextEditingController _searchController = TextEditingController();
  final ScrollController _scrollController = ScrollController();
  bool _isSearching = false;
  String _statusFilter = '';
  String _subscriptionFilter = '';

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) {
      _loadInitialData();
      _setupScrollListener();
    });
  }

  void _loadInitialData() {
    final schoolProvider = Provider.of<SchoolProvider>(context, listen: false);
    schoolProvider.loadSchools(refresh: true);
  }

  void _setupScrollListener() {
    _scrollController.addListener(() {
      if (_scrollController.position.pixels >= _scrollController.position.maxScrollExtent - 200) {
        final schoolProvider = Provider.of<SchoolProvider>(context, listen: false);
        if (schoolProvider.hasNextPage && 
            schoolProvider.loadingStatus != SchoolLoadingStatus.loading) {
          schoolProvider.loadNextPage();
        }
      }
    });
  }

  void _performSearch() {
    final schoolProvider = Provider.of<SchoolProvider>(context, listen: false);
    schoolProvider.setSearchQuery(_searchController.text);
    schoolProvider.loadSchools(refresh: true);
  }

  void _clearSearch() {
    _searchController.clear();
    final schoolProvider = Provider.of<SchoolProvider>(context, listen: false);
    schoolProvider.setSearchQuery('');
    schoolProvider.loadSchools(refresh: true);
    setState(() {
      _isSearching = false;
    });
  }

  void _applyFilters() {
    final schoolProvider = Provider.of<SchoolProvider>(context, listen: false);
    schoolProvider.setStatusFilter(_statusFilter);
    schoolProvider.setSubscriptionTierFilter(_subscriptionFilter);
    schoolProvider.loadSchools(refresh: true);
  }

  void _clearFilters() {
    setState(() {
      _statusFilter = '';
      _subscriptionFilter = '';
    });
    final schoolProvider = Provider.of<SchoolProvider>(context, listen: false);
    schoolProvider.setStatusFilter('');
    schoolProvider.setSubscriptionTierFilter('');
    schoolProvider.loadSchools(refresh: true);
  }

  void _navigateToSchoolDetail(BuildContext context, String schoolId) {
    Navigator.push(
      context,
      MaterialPageRoute(
        builder: (context) => SchoolDetailPage(schoolId: schoolId),
      ),
    ).then((_) {
      // Refresh the list when returning from detail page
      Provider.of<SchoolProvider>(context, listen: false).refreshSchools();
    });
  }

  void _navigateToCreateSchool(BuildContext context) {
    Navigator.push(
      context,
      MaterialPageRoute(
        builder: (context) => const CreateSchoolPage(),
      ),
    ).then((_) {
      // Refresh the list when returning from create page
      Provider.of<SchoolProvider>(context, listen: false).refreshSchools();
    });
  }

  @override
  void dispose() {
    _searchController.dispose();
    _scrollController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: CustomAppBar(
        title: 'Schools & Tenants',
        actions: [
          IconButton(
            icon: Icon(_isSearching ? Icons.close : Icons.search),
            onPressed: () {
              setState(() {
                _isSearching = !_isSearching;
                if (!_isSearching) {
                  _clearSearch();
                }
              });
            },
          ),
          IconButton(
            icon: const Icon(Icons.filter_list),
            onPressed: () {
              _showFilterDialog(context);
            },
          ),
        ],
      ),
      drawer: const CustomDrawer(),
      body: Column(
        children: [
          if (_isSearching)
            Padding(
              padding: const EdgeInsets.all(8.0),
              child: Row(
                children: [
                  Expanded(
                    child: CustomTextField(
                      controller: _searchController,
                      hintText: 'Search by name or domain',
                      prefixIcon: const Icon(Icons.search),
                      onSubmitted: (_) => _performSearch(),
                    ),
                  ),
                  IconButton(
                    icon: const Icon(Icons.search),
                    onPressed: _performSearch,
                  ),
                ],
              ),
            ),
          _buildFilterChips(),
          Expanded(
            child: _buildSchoolList(),
          ),
        ],
      ),
      floatingActionButton: FloatingActionButton(
        onPressed: () => _navigateToCreateSchool(context),
        child: const Icon(Icons.add),
      ),
    );
  }

  Widget _buildFilterChips() {
    return Consumer<SchoolProvider>(builder: (context, provider, _) {
      final hasFilters = provider.statusFilter.isNotEmpty || provider.subscriptionTierFilter.isNotEmpty;
      
      if (!hasFilters) return const SizedBox.shrink();
      
      return Container(
        padding: const EdgeInsets.symmetric(horizontal: 8.0),
        height: 50,
        child: ListView(
          scrollDirection: Axis.horizontal,
          children: [
            if (provider.statusFilter.isNotEmpty)
              Padding(
                padding: const EdgeInsets.symmetric(horizontal: 4.0),
                child: Chip(
                  label: Text('Status: ${provider.statusFilter}'),
                  onDeleted: () {
                    setState(() {
                      _statusFilter = '';
                    });
                    provider.setStatusFilter('');
                    provider.loadSchools(refresh: true);
                  },
                ),
              ),
            if (provider.subscriptionTierFilter.isNotEmpty)
              Padding(
                padding: const EdgeInsets.symmetric(horizontal: 4.0),
                child: Chip(
                  label: Text('Plan: ${provider.subscriptionTierFilter}'),
                  onDeleted: () {
                    setState(() {
                      _subscriptionFilter = '';
                    });
                    provider.setSubscriptionTierFilter('');
                    provider.loadSchools(refresh: true);
                  },
                ),
              ),
            Padding(
              padding: const EdgeInsets.symmetric(horizontal: 4.0),
              child: ActionChip(
                label: const Text('Clear All'),
                onPressed: _clearFilters,
              ),
            ),
          ],
        ),
      );
    });
  }

  Widget _buildSchoolList() {
    return Consumer<SchoolProvider>(builder: (context, provider, _) {
      if (provider.loadingStatus == SchoolLoadingStatus.loading && provider.schools.isEmpty) {
        return const Center(child: LoadingIndicator());
      }

      if (provider.loadingStatus == SchoolLoadingStatus.error && provider.schools.isEmpty) {
        return Center(
          child: ErrorMessage(
            message: provider.errorMessage ?? 'Failed to load schools',
            onRetry: () => provider.loadSchools(refresh: true),
          ),
        );
      }

      if (provider.schools.isEmpty) {
        return const Center(
          child: Text('No schools found. Try adjusting your filters.'),
        );
      }

      return RefreshIndicator(
        onRefresh: () => provider.refreshSchools(),
        child: ListView.builder(
          controller: _scrollController,
          itemCount: provider.schools.length + (provider.hasNextPage ? 1 : 0),
          itemBuilder: (context, index) {
            if (index == provider.schools.length) {
              return const Center(child: Padding(
                padding: EdgeInsets.all(8.0),
                child: CircularProgressIndicator(),
              ));
            }

            final school = provider.schools[index];
            return _buildSchoolListItem(context, school);
          },
        ),
      );
    });
  }

  Widget _buildSchoolListItem(BuildContext context, SchoolModel school) {
    return Card(
      margin: const EdgeInsets.symmetric(horizontal: 8.0, vertical: 4.0),
      child: ListTile(
        leading: CircleAvatar(
          backgroundColor: Theme.of(context).primaryColor,
          child: school.logo != null && school.logo!.isNotEmpty
              ? Image.network(school.logo!)
              : Text(school.name.substring(0, 1).toUpperCase()),
        ),
        title: Text(school.name),
        subtitle: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(school.domain),
            const SizedBox(height: 4),
            Row(
              children: [
                Container(
                  padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
                  decoration: BoxDecoration(
                    color: school.isActive ? Colors.green[100] : Colors.red[100],
                    borderRadius: BorderRadius.circular(10),
                  ),
                  child: Text(
                    school.isActive ? 'Active' : 'Inactive',
                    style: TextStyle(
                      color: school.isActive ? Colors.green[800] : Colors.red[800],
                      fontSize: 12,
                    ),
                  ),
                ),
                const SizedBox(width: 8),
                Container(
                  padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
                  decoration: BoxDecoration(
                    color: Colors.blue[100],
                    borderRadius: BorderRadius.circular(10),
                  ),
                  child: Text(
                    school.subscriptionTier,
                    style: TextStyle(
                      color: Colors.blue[800],
                      fontSize: 12,
                    ),
                  ),
                ),
              ],
            ),
          ],
        ),
        trailing: IconButton(
          icon: const Icon(Icons.chevron_right),
          onPressed: () => _navigateToSchoolDetail(context, school.id),
        ),
        onTap: () => _navigateToSchoolDetail(context, school.id),
      ),
    );
  }

  void _showFilterDialog(BuildContext context) {
    showDialog(
      context: context,
      builder: (context) {
        return StatefulBuilder(
          builder: (context, setState) {
            return AlertDialog(
              title: const Text('Filter Schools'),
              content: Column(
                mainAxisSize: MainAxisSize.min,
                children: [
                  const Text('Status'),
                  const SizedBox(height: 8),
                  SegmentedButton<String>(
                    segments: const [
                      ButtonSegment(value: '', label: Text('All')),
                      ButtonSegment(value: 'active', label: Text('Active')),
                      ButtonSegment(value: 'inactive', label: Text('Inactive')),
                    ],
                    selected: {_statusFilter},
                    onSelectionChanged: (Set<String> selection) {
                      setState(() {
                        _statusFilter = selection.first;
                      });
                    },
                  ),
                  const SizedBox(height: 16),
                  const Text('Subscription Tier'),
                  const SizedBox(height: 8),
                  DropdownButtonFormField<String>(
                    value: _subscriptionFilter.isEmpty ? null : _subscriptionFilter,
                    decoration: const InputDecoration(
                      hintText: 'Select subscription tier',
                      border: OutlineInputBorder(),
                    ),
                    items: const [
                      DropdownMenuItem(value: '', child: Text('All')),
                      DropdownMenuItem(value: 'Basic', child: Text('Basic')),
                      DropdownMenuItem(value: 'Standard', child: Text('Standard')),
                      DropdownMenuItem(value: 'Premium', child: Text('Premium')),
                      DropdownMenuItem(value: 'Enterprise', child: Text('Enterprise')),
                    ],
                    onChanged: (value) {
                      setState(() {
                        _subscriptionFilter = value ?? '';
                      });
                    },
                  ),
                ],
              ),
              actions: [
                TextButton(
                  onPressed: () {
                    Navigator.pop(context);
                  },
                  child: const Text('Cancel'),
                ),
                TextButton(
                  onPressed: () {
                    Navigator.pop(context);
                    _clearFilters();
                  },
                  child: const Text('Clear'),
                ),
                ElevatedButton(
                  onPressed: () {
                    Navigator.pop(context);
                    _applyFilters();
                  },
                  child: const Text('Apply'),
                ),
              ],
            );
          },
        );
      },
    );
  }
}