import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../data/models/school_model.dart';
import '../providers/school_provider.dart';
import '../widgets/custom_app_bar.dart';
import '../widgets/custom_text_field.dart';
import '../widgets/custom_button.dart';
import '../widgets/loading_indicator.dart';
import '../widgets/error_message.dart';

class CreateSchoolPage extends StatefulWidget {
  const CreateSchoolPage({Key? key}) : super(key: key);

  @override
  _CreateSchoolPageState createState() => _CreateSchoolPageState();
}

class _CreateSchoolPageState extends State<CreateSchoolPage> {
  final _formKey = GlobalKey<FormState>();
  final _nameController = TextEditingController();
  final _domainController = TextEditingController();
  final _emailController = TextEditingController();
  final _phoneController = TextEditingController();
  final _addressController = TextEditingController();
  
  String? _selectedPlanId;
  bool _isActive = true;
  bool _isLoading = false;
  bool _sendWelcomeEmail = true;

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) {
      _loadSubscriptionPlans();
    });
  }

  Future<void> _loadSubscriptionPlans() async {
    final schoolProvider = Provider.of<SchoolProvider>(context, listen: false);
    await schoolProvider.loadSubscriptionPlans();
    
    // Set default plan if available
    if (schoolProvider.subscriptionPlans.isNotEmpty && _selectedPlanId == null) {
      setState(() {
        _selectedPlanId = schoolProvider.subscriptionPlans.first.id;
      });
    }
  }

  Future<void> _createSchool() async {
    if (!_formKey.currentState!.validate()) return;
    if (_selectedPlanId == null) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Please select a subscription plan')),
      );
      return;
    }

    setState(() {
      _isLoading = true;
    });

    try {
      final schoolProvider = Provider.of<SchoolProvider>(context, listen: false);
      
      // Create contact info object
      final contactInfo = ContactInfo(
        email: _emailController.text,
        phone: _phoneController.text,
        address: _addressController.text,
      );

      // Create school object
      await schoolProvider.createSchool(
        name: _nameController.text,
        domain: _domainController.text,
        contactInfo: contactInfo,
        isActive: _isActive,
        subscriptionPlanId: _selectedPlanId!,
        sendWelcomeEmail: _sendWelcomeEmail,
      );

      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('School created successfully')),
      );
      Navigator.pop(context, true); // Return success
    } catch (e) {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text('Failed to create school: $e')),
      );
    } finally {
      setState(() {
        _isLoading = false;
      });
    }
  }

  @override
  void dispose() {
    _nameController.dispose();
    _domainController.dispose();
    _emailController.dispose();
    _phoneController.dispose();
    _addressController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: CustomAppBar(
        title: 'Create New School',
        showBackButton: true,
      ),
      body: Stack(
        children: [
          Consumer<SchoolProvider>(builder: (context, provider, _) {
            if (provider.loadingStatus == SchoolLoadingStatus.loading && 
                provider.subscriptionPlans.isEmpty) {
              return const Center(child: LoadingIndicator());
            }

            if (provider.loadingStatus == SchoolLoadingStatus.error && 
                provider.subscriptionPlans.isEmpty) {
              return Center(
                child: ErrorMessage(
                  message: provider.errorMessage ?? 'Failed to load subscription plans',
                  onRetry: _loadSubscriptionPlans,
                ),
              );
            }

            return SingleChildScrollView(
              padding: const EdgeInsets.all(16.0),
              child: Form(
                key: _formKey,
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    _buildBasicInfoSection(),
                    const SizedBox(height: 24),
                    _buildContactInfoSection(),
                    const SizedBox(height: 24),
                    _buildSubscriptionSection(provider),
                    const SizedBox(height: 24),
                    _buildOptionsSection(),
                    const SizedBox(height: 32),
                    CustomButton(
                      text: 'Create School',
                      icon: Icons.add_business,
                      color: Theme.of(context).primaryColor,
                      onPressed: _createSchool,
                      isFullWidth: true,
                    ),
                  ],
                ),
              ),
            );
          }),
          if (_isLoading)
            Container(
              color: Colors.black.withOpacity(0.3),
              child: const Center(child: CircularProgressIndicator()),
            ),
        ],
      ),
    );
  }

  Widget _buildBasicInfoSection() {
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(16.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Text(
              'Basic Information',
              style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
            ),
            const SizedBox(height: 16),
            CustomTextField(
              controller: _nameController,
              labelText: 'School Name',
              hintText: 'Enter school name',
              prefixIcon: const Icon(Icons.business),
              validator: (value) {
                if (value == null || value.isEmpty) {
                  return 'Please enter school name';
                }
                return null;
              },
            ),
            const SizedBox(height: 16),
            CustomTextField(
              controller: _domainController,
              labelText: 'Domain',
              hintText: 'example.coursefunnels.com',
              prefixIcon: const Icon(Icons.language),
              validator: (value) {
                if (value == null || value.isEmpty) {
                  return 'Please enter domain';
                }
                if (!value.contains('.')) {
                  return 'Please enter a valid domain';
                }
                return null;
              },
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildContactInfoSection() {
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(16.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Text(
              'Contact Information',
              style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
            ),
            const SizedBox(height: 16),
            CustomTextField(
              controller: _emailController,
              labelText: 'Email',
              hintText: 'Enter contact email',
              prefixIcon: const Icon(Icons.email),
              keyboardType: TextInputType.emailAddress,
              validator: (value) {
                if (value == null || value.isEmpty) {
                  return 'Please enter email';
                }
                if (!value.contains('@') || !value.contains('.')) {
                  return 'Please enter a valid email';
                }
                return null;
              },
            ),
            const SizedBox(height: 16),
            CustomTextField(
              controller: _phoneController,
              labelText: 'Phone',
              hintText: 'Enter contact phone',
              prefixIcon: const Icon(Icons.phone),
              keyboardType: TextInputType.phone,
            ),
            const SizedBox(height: 16),
            CustomTextField(
              controller: _addressController,
              labelText: 'Address',
              hintText: 'Enter address',
              prefixIcon: const Icon(Icons.location_on),
              maxLines: 3,
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildSubscriptionSection(SchoolProvider provider) {
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(16.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Text(
              'Subscription Plan',
              style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
            ),
            const SizedBox(height: 16),
            if (provider.subscriptionPlans.isEmpty)
              const Center(child: Text('No subscription plans available')),
            if (provider.subscriptionPlans.isNotEmpty)
              Column(
                children: provider.subscriptionPlans.map((plan) {
                  return RadioListTile<String>(
                    title: Text(
                      plan.name,
                      style: const TextStyle(fontWeight: FontWeight.bold),
                    ),
                    subtitle: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(plan.description),
                        const SizedBox(height: 4),
                        Text(
                          '\$${plan.price.toStringAsFixed(2)}/${plan.billingCycle}',
                          style: TextStyle(color: Theme.of(context).primaryColor),
                        ),
                      ],
                    ),
                    value: plan.id,
                    groupValue: _selectedPlanId,
                    onChanged: (value) {
                      setState(() {
                        _selectedPlanId = value;
                      });
                    },
                    activeColor: Theme.of(context).primaryColor,
                    isThreeLine: true,
                  );
                }).toList(),
              ),
          ],
        ),
      ),
    );
  }

  Widget _buildOptionsSection() {
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(16.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Text(
              'Options',
              style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
            ),
            const SizedBox(height: 16),
            SwitchListTile(
              title: const Text('Active Status'),
              subtitle: const Text('School will be immediately available if active'),
              value: _isActive,
              onChanged: (value) {
                setState(() {
                  _isActive = value;
                });
              },
              activeColor: Theme.of(context).primaryColor,
            ),
            SwitchListTile(
              title: const Text('Send Welcome Email'),
              subtitle: const Text('Send onboarding instructions to the contact email'),
              value: _sendWelcomeEmail,
              onChanged: (value) {
                setState(() {
                  _sendWelcomeEmail = value;
                });
              },
              activeColor: Theme.of(context).primaryColor,
            ),
          ],
        ),
      ),
    );
  }
}