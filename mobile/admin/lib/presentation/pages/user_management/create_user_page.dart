import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../providers/user_provider.dart';
import '../../widgets/custom_button.dart';
import '../../widgets/custom_text_field.dart';

class CreateUserPage extends StatefulWidget {
  const CreateUserPage({Key? key}) : super(key: key);

  @override
  State<CreateUserPage> createState() => _CreateUserPageState();
}

class _CreateUserPageState extends State<CreateUserPage> {
  final _formKey = GlobalKey<FormState>();
  final _nameController = TextEditingController();
  final _emailController = TextEditingController();
  final _phoneController = TextEditingController();
  final _passwordController = TextEditingController();
  final _confirmPasswordController = TextEditingController();
  
  final List<String> _availableRoles = [
    'Admin',
    'Manager',
    'Instructor',
    'Support',
    'Analyst',
    'Viewer',
  ];
  
  final List<String> _selectedRoles = [];
  bool _isLoading = false;
  String? _errorMessage;
  bool _sendWelcomeEmail = true;

  @override
  void dispose() {
    _nameController.dispose();
    _emailController.dispose();
    _phoneController.dispose();
    _passwordController.dispose();
    _confirmPasswordController.dispose();
    super.dispose();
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

  Future<void> _createUser() async {
    if (!_formKey.currentState!.validate()) return;
    
    if (_selectedRoles.isEmpty) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Please select at least one role')),
      );
      return;
    }

    setState(() {
      _isLoading = true;
      _errorMessage = null;
    });

    try {
      final userData = {
        'name': _nameController.text,
        'email': _emailController.text,
        'phone': _phoneController.text.isEmpty ? null : _phoneController.text,
        'password': _passwordController.text,
        'roles': _selectedRoles,
        'sendWelcomeEmail': _sendWelcomeEmail,
      };

      final success = await context.read<UserProvider>().createUser(userData);

      if (success) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text('User created successfully')),
        );
        Navigator.pop(context, true); // Return success
      } else {
        setState(() {
          _errorMessage = 'Failed to create user';
          _isLoading = false;
        });
      }
    } catch (e) {
      setState(() {
        _errorMessage = 'Error creating user: $e';
        _isLoading = false;
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Create New User'),
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(16.0),
        child: Form(
          key: _formKey,
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              if (_errorMessage != null)
                Container(
                  padding: const EdgeInsets.all(8.0),
                  margin: const EdgeInsets.only(bottom: 16.0),
                  decoration: BoxDecoration(
                    color: Colors.red[50],
                    borderRadius: BorderRadius.circular(8),
                    border: Border.all(color: Colors.red[300]!),
                  ),
                  child: Row(
                    children: [
                      const Icon(Icons.error_outline, color: Colors.red),
                      const SizedBox(width: 8),
                      Expanded(
                        child: Text(
                          _errorMessage!,
                          style: const TextStyle(color: Colors.red),
                        ),
                      ),
                    ],
                  ),
                ),
              Text(
                'Basic Information',
                style: Theme.of(context).textTheme.titleLarge,
              ),
              const SizedBox(height: 16),
              CustomTextField(
                controller: _nameController,
                labelText: 'Full Name',
                validator: (value) {
                  if (value == null || value.isEmpty) {
                    return 'Please enter a name';
                  }
                  return null;
                },
              ),
              const SizedBox(height: 16),
              CustomTextField(
                controller: _emailController,
                labelText: 'Email Address',
                keyboardType: TextInputType.emailAddress,
                validator: (value) {
                  if (value == null || value.isEmpty) {
                    return 'Please enter an email';
                  }
                  if (!value.contains('@')) {
                    return 'Please enter a valid email';
                  }
                  return null;
                },
              ),
              const SizedBox(height: 16),
              CustomTextField(
                controller: _phoneController,
                labelText: 'Phone Number (Optional)',
                keyboardType: TextInputType.phone,
              ),
              const SizedBox(height: 24),
              Text(
                'Security',
                style: Theme.of(context).textTheme.titleLarge,
              ),
              const SizedBox(height: 16),
              CustomTextField(
                controller: _passwordController,
                labelText: 'Password',
                obscureText: true,
                validator: (value) {
                  if (value == null || value.isEmpty) {
                    return 'Please enter a password';
                  }
                  if (value.length < 8) {
                    return 'Password must be at least 8 characters';
                  }
                  return null;
                },
              ),
              const SizedBox(height: 16),
              CustomTextField(
                controller: _confirmPasswordController,
                labelText: 'Confirm Password',
                obscureText: true,
                validator: (value) {
                  if (value == null || value.isEmpty) {
                    return 'Please confirm the password';
                  }
                  if (value != _passwordController.text) {
                    return 'Passwords do not match';
                  }
                  return null;
                },
              ),
              const SizedBox(height: 16),
              SwitchListTile(
                title: const Text('Send welcome email'),
                subtitle: const Text('User will receive login instructions'),
                value: _sendWelcomeEmail,
                onChanged: (value) {
                  setState(() {
                    _sendWelcomeEmail = value;
                  });
                },
              ),
              const SizedBox(height: 24),
              Text(
                'Roles',
                style: Theme.of(context).textTheme.titleLarge,
              ),
              const SizedBox(height: 8),
              const Text(
                'Select at least one role for this user',
                style: TextStyle(color: Colors.grey),
              ),
              const SizedBox(height: 16),
              ..._availableRoles.map((role) => _buildRoleCheckbox(role)),
              const SizedBox(height: 32),
              CustomButton(
                text: 'Create User',
                onPressed: _createUser,
                isLoading: _isLoading,
                width: double.infinity,
              ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildRoleCheckbox(String role) {
    return CheckboxListTile(
      title: Text(role),
      subtitle: Text(_getRoleDescription(role)),
      secondary: Icon(
        _getRoleIcon(role),
        color: _selectedRoles.contains(role)
            ? Theme.of(context).colorScheme.primary
            : Colors.grey,
      ),
      value: _selectedRoles.contains(role),
      onChanged: (bool? value) {
        if (value != null) {
          _toggleRole(role);
        }
      },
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