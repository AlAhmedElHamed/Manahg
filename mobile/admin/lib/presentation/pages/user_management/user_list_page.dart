import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../../data/models/user_model.dart';
import '../../providers/user_provider.dart';
import '../../widgets/custom_text_field.dart';
import '../../widgets/custom_button.dart';
import 'user_detail_page.dart';
import 'create_user_page.dart';

class UserListPage extends StatefulWidget {
  const UserListPage({Key? key}) : super(key: key);

  @override
  State<UserListPage> createState() => _UserListPageState();
}

class _UserListPageState extends State<UserListPage> {
  final TextEditingController _searchController = TextEditingController();
  final ScrollController _scrollController = ScrollController();
  String _roleFilter = '';
  bool? _isActiveFilter;

  @override
  void initState() {
    super.initState();
    // Load users when the page is first loaded
    WidgetsBinding.instance.addPostFrameCallback((_) {
      context.read<UserProvider>().loadUsers(refresh: true);
    });

    // Add scroll listener for pagination
    _scrollController.addListener(_onScroll);
  }

  @override
  void dispose() {
    _searchController.dispose();
    _scrollController.removeListener(_onScroll);
    _scrollController.dispose();
    super.dispose();
  }

  void _onScroll() {
    if (_scrollController.position.pixels >= _scrollController.position.maxScrollExtent * 0.8) {
      final userProvider = context.read<UserProvider>();
      if (userProvider.hasMorePages && userProvider.status != UserListStatus.loading) {
        userProvider.loadMoreUsers();
      }
    }
  }

  void _applySearch() {
    context.read<UserProvider>().setSearchQuery(_searchController.text);
  }

  void _applyRoleFilter(String role) {
    setState(() {
      _roleFilter = role;
    });
    context.read<UserProvider>().setRoleFilter(role);
  }

  void _applyActiveFilter(bool? isActive) {
    setState(() {
      _isActiveFilter = isActive;
    });
    context.read<UserProvider>().setActiveFilter(isActive);
  }

  void _navigateToUserDetail(BuildContext context, String userId) {
    Navigator.push(
      context,
      MaterialPageRoute(
        builder: (context) => UserDetailPage(userId: userId),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('User Management'),
        actions: [
          IconButton(
            icon: const Icon(Icons.refresh),
            onPressed: () => context.read<UserProvider>().refreshUsers(),
          ),
        ],
      ),
      body: Column(
        children: [
          _buildFilters(),
          Expanded(
            child: _buildUserList(),
          ),
        ],
      ),
      floatingActionButton: FloatingActionButton(
        onPressed: () async {
          final result = await Navigator.push(
            context,
            MaterialPageRoute(builder: (context) => const CreateUserPage()),
          );
          
          if (result == true) {
            // Refresh the user list if a new user was created
            context.read<UserProvider>().refreshUsers();
          }
        },
        child: const Icon(Icons.person_add),
      ),
    );
  }

  Widget _buildFilters() {
    return Padding(
      padding: const EdgeInsets.all(16.0),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Expanded(
                child: CustomTextField(
                  controller: _searchController,
                  hintText: 'Search users...',
                  prefixIcon: Icons.search,
                  onSubmitted: (_) => _applySearch(),
                ),
              ),
              const SizedBox(width: 8),
              IconButton(
                icon: const Icon(Icons.search),
                onPressed: _applySearch,
              ),
            ],
          ),
          const SizedBox(height: 16),
          SingleChildScrollView(
            scrollDirection: Axis.horizontal,
            child: Row(
              children: [
                _buildFilterChip(
                  label: 'All Roles',
                  selected: _roleFilter.isEmpty,
                  onSelected: (_) => _applyRoleFilter(''),
                ),
                const SizedBox(width: 8),
                _buildFilterChip(
                  label: 'Admin',
                  selected: _roleFilter == 'admin',
                  onSelected: (_) => _applyRoleFilter('admin'),
                ),
                const SizedBox(width: 8),
                _buildFilterChip(
                  label: 'Instructor',
                  selected: _roleFilter == 'instructor',
                  onSelected: (_) => _applyRoleFilter('instructor'),
                ),
                const SizedBox(width: 8),
                _buildFilterChip(
                  label: 'Student',
                  selected: _roleFilter == 'student',
                  onSelected: (_) => _applyRoleFilter('student'),
                ),
                const SizedBox(width: 16),
                _buildFilterChip(
                  label: 'All Status',
                  selected: _isActiveFilter == null,
                  onSelected: (_) => _applyActiveFilter(null),
                ),
                const SizedBox(width: 8),
                _buildFilterChip(
                  label: 'Active',
                  selected: _isActiveFilter == true,
                  onSelected: (_) => _applyActiveFilter(true),
                ),
                const SizedBox(width: 8),
                _buildFilterChip(
                  label: 'Inactive',
                  selected: _isActiveFilter == false,
                  onSelected: (_) => _applyActiveFilter(false),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildFilterChip({
    required String label,
    required bool selected,
    required Function(bool) onSelected,
  }) {
    return FilterChip(
      label: Text(label),
      selected: selected,
      onSelected: onSelected,
      backgroundColor: Colors.grey[200],
      selectedColor: Theme.of(context).colorScheme.primary.withOpacity(0.2),
      checkmarkColor: Theme.of(context).colorScheme.primary,
    );
  }

  Widget _buildUserList() {
    return Consumer<UserProvider>(
      builder: (context, userProvider, child) {
        if (userProvider.status == UserListStatus.initial) {
          return const Center(child: Text('Search for users'));
        }

        if (userProvider.status == UserListStatus.error) {
          return Center(
            child: Column(
              mainAxisAlignment: MainAxisAlignment.center,
              children: [
                Text(
                  'Error: ${userProvider.errorMessage}',
                  style: const TextStyle(color: Colors.red),
                ),
                const SizedBox(height: 16),
                CustomButton(
                  text: 'Retry',
                  onPressed: () => userProvider.refreshUsers(),
                ),
              ],
            ),
          );
        }

        if (userProvider.users.isEmpty) {
          return const Center(
            child: Text('No users found'),
          );
        }

        return RefreshIndicator(
          onRefresh: () => userProvider.refreshUsers(),
          child: ListView.builder(
            controller: _scrollController,
            itemCount: userProvider.users.length + (userProvider.hasMorePages ? 1 : 0),
            itemBuilder: (context, index) {
              if (index == userProvider.users.length) {
                return const Center(
                  child: Padding(
                    padding: EdgeInsets.all(8.0),
                    child: CircularProgressIndicator(),
                  ),
                );
              }

              final user = userProvider.users[index];
              return _buildUserListItem(user);
            },
          ),
        );
      },
    );
  }

  Widget _buildUserListItem(UserModel user) {
    return Card(
      margin: const EdgeInsets.symmetric(horizontal: 16, vertical: 4),
      child: ListTile(
        leading: CircleAvatar(
          backgroundImage: user.avatar != null ? NetworkImage(user.avatar!) : null,
          child: user.avatar == null
              ? Text(user.name.isNotEmpty ? user.name[0].toUpperCase() : '?')
              : null,
        ),
        title: Text(user.name),
        subtitle: Text(user.email),
        trailing: Row(
          mainAxisSize: MainAxisSize.min,
          children: [
            Container(
              padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
              decoration: BoxDecoration(
                color: user.isActive ? Colors.green[100] : Colors.red[100],
                borderRadius: BorderRadius.circular(12),
              ),
              child: Text(
                user.isActive ? 'Active' : 'Inactive',
                style: TextStyle(
                  color: user.isActive ? Colors.green[800] : Colors.red[800],
                  fontSize: 12,
                ),
              ),
            ),
            const SizedBox(width: 8),
            IconButton(
              icon: const Icon(Icons.arrow_forward_ios, size: 16),
              onPressed: () => _navigateToUserDetail(context, user.id),
            ),
          ],
        ),
        onTap: () => _navigateToUserDetail(context, user.id),
      ),
    );
  }
}