import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../../data/models/user_model.dart';
import '../../providers/user_provider.dart';
import '../../widgets/custom_button.dart';

class UserRoleManagementPage extends StatefulWidget {
  final String userId;
  final String userName;

  const UserRoleManagementPage({
    Key? key,
    required this.userId,
    required this.userName,
  }) : super(key: key);

  @override
  State<UserRoleManagementPage> createState() => _UserRoleManagementPageState();
}

class _UserRoleManagementPageState extends State<UserRoleManagementPage> {
  final List<String> _availableRoles = [
    'Admin',
    'Manager',
    'Instructor',
    'Support',
    'Analyst',
    'Viewer',
  ];

  List<String> _selectedRoles = [];
  bool _isLoading = false;
  String? _errorMessage;

  @override
  void initState() {
    super.initState();
    _loadUserRoles();
  }

  Future<void> _loadUserRoles() async {
    setState(() {
      _isLoading = true;
      _errorMessage = null;
    });

    try {
      final userProvider = context.read<UserProvider>();
      await userProvider.getUserDetails(widget.userId);
      
      setState(() {
        _selectedRoles = List<String>.from(userProvider.selectedUser?.roles ?? []);
        _isLoading = false;
      });
    } catch (e) {
      setState(() {
        _errorMessage = 'Failed to load user roles: $e';
        _isLoading = false;
      });
    }
  }

  Future<void> _saveRoles() async {
    setState(() {
      _isLoading = true;
      _errorMessage = null;
    });

    try {
      final userProvider = context.read<UserProvider>();
      final userData = {
        'roles': _selectedRoles,
      };

      final success = await userProvider.updateUser(widget.userId, userData);

      if (success) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text('User roles updated successfully')),
        );
        Navigator.pop(context, true); // Return success
      } else {
        setState(() {
          _errorMessage = 'Failed to update user roles';
          _isLoading = false;
        });
      }
    } catch (e) {
      setState(() {
        _errorMessage = 'Error updating user roles: $e';
        _isLoading = false;
      });
    }
  }

  void _toggleRole(String role) {
    setState(() {
      if (_selectedRoles.contains(role)) {
        _selectedRoles.remove(role);
      } else {
        _selectedRoles.add(role);
      }
    });
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: Text('Manage Roles: ${widget.userName}'),
      ),
      body: _isLoading
          ? const Center(child: CircularProgressIndicator())
          : _errorMessage != null
              ? _buildErrorView()
              : _buildRoleSelectionView(),
      bottomNavigationBar: Padding(
        padding: const EdgeInsets.all(16.0),
        child: CustomButton(
          text: 'Save Changes',
          onPressed: _selectedRoles.isEmpty ? null : _saveRoles,
          isLoading: _isLoading,
          width: double.infinity,
        ),
      ),
    );
  }

  Widget _buildErrorView() {
    return Center(
      child: Column(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          Text(
            _errorMessage ?? 'An error occurred',
            style: const TextStyle(color: Colors.red),
            textAlign: TextAlign.center,
          ),
          const SizedBox(height: 16),
          CustomButton(
            text: 'Retry',
            onPressed: _loadUserRoles,
          ),
        ],
      ),
    );
  }

  Widget _buildRoleSelectionView() {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Padding(
          padding: const EdgeInsets.all(16.0),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                'Assign Roles',
                style: Theme.of(context).textTheme.headlineSmall,
              ),
              const SizedBox(height: 8),
              Text(
                'Select one or more roles for this user. Each role provides different permissions and access levels.',
                style: Theme.of(context).textTheme.bodyMedium,
              ),
              if (_selectedRoles.isEmpty) ...[  
                const SizedBox(height: 16),
                Text(
                  'Warning: User will have no access without assigned roles',
                  style: TextStyle(color: Colors.orange[800], fontWeight: FontWeight.bold),
                ),
              ],
            ],
          ),
        ),
        const Divider(),
        Expanded(
          child: ListView.builder(
            itemCount: _availableRoles.length,
            itemBuilder: (context, index) {
              final role = _availableRoles[index];
              final isSelected = _selectedRoles.contains(role);
              
              return ListTile(
                title: Text(role),
                subtitle: Text(_getRoleDescription(role)),
                leading: Icon(
                  _getRoleIcon(role),
                  color: isSelected ? Theme.of(context).colorScheme.primary : Colors.grey,
                ),
                trailing: Checkbox(
                  value: isSelected,
                  onChanged: (value) => _toggleRole(role),
                ),
                onTap: () => _toggleRole(role),
              );
            },
          ),
        ),
      ],
    );
  }

  String _getRoleDescription(String role) {
    switch (role) {
      case 'Admin':
        return 'Full access to all system features';
      case 'Manager':
        return 'Can manage users and content, but cannot modify system settings';
      case 'Instructor':
        return 'Can create and manage courses and content';
      case 'Support':
        return 'Can assist users and manage support tickets';
      case 'Analyst':
        return 'Can view and analyze system data and reports';
      case 'Viewer':
        return 'Read-only access to content and data';
      default:
        return 'Custom role with specific permissions';
    }
  }

  IconData _getRoleIcon(String role) {
    switch (role) {
      case 'Admin':
        return Icons.admin_panel_settings;
      case 'Manager':
        return Icons.manage_accounts;
      case 'Instructor':
        return Icons.school;
      case 'Support':
        return Icons.support_agent;
      case 'Analyst':
        return Icons.analytics;
      case 'Viewer':
        return Icons.visibility;
      default:
        return Icons.person;
    }
  }
}