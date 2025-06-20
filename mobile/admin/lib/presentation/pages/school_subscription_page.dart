import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../data/models/school_model.dart';
import '../providers/school_provider.dart';
import '../widgets/custom_app_bar.dart';
import '../widgets/custom_button.dart';
import '../widgets/loading_indicator.dart';
import '../widgets/error_message.dart';

class SchoolSubscriptionPage extends StatefulWidget {
  final SchoolModel school;

  const SchoolSubscriptionPage({Key? key, required this.school}) : super(key: key);

  @override
  _SchoolSubscriptionPageState createState() => _SchoolSubscriptionPageState();
}

class _SchoolSubscriptionPageState extends State<SchoolSubscriptionPage> {
  bool _isLoading = false;
  String? _selectedPlanId;
  DateTime? _selectedRenewalDate;

  @override
  void initState() {
    super.initState();
    _selectedPlanId = widget.school.subscriptionPlanId;
    _selectedRenewalDate = widget.school.subscriptionRenewalDate;
    WidgetsBinding.instance.addPostFrameCallback((_) {
      _loadSubscriptionPlans();
    });
  }

  Future<void> _loadSubscriptionPlans() async {
    final schoolProvider = Provider.of<SchoolProvider>(context, listen: false);
    await schoolProvider.loadSubscriptionPlans();
  }

  Future<void> _updateSubscription() async {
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
      await schoolProvider.updateSubscription(
        widget.school.id,
        _selectedPlanId!,
        _selectedRenewalDate,
      );
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Subscription updated successfully')),
      );
      Navigator.pop(context);
    } catch (e) {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text('Failed to update subscription: $e')),
      );
    } finally {
      setState(() {
        _isLoading = false;
      });
    }
  }

  Future<void> _selectRenewalDate() async {
    final DateTime? picked = await showDatePicker(
      context: context,
      initialDate: _selectedRenewalDate ?? DateTime.now().add(const Duration(days: 30)),
      firstDate: DateTime.now(),
      lastDate: DateTime.now().add(const Duration(days: 365 * 5)),
    );

    if (picked != null && picked != _selectedRenewalDate) {
      setState(() {
        _selectedRenewalDate = picked;
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: CustomAppBar(
        title: 'Subscription Management',
        showBackButton: true,
      ),
      body: Stack(
        children: [
          Consumer<SchoolProvider>(builder: (context, provider, _) {
            if (provider.loadingStatus == SchoolLoadingStatus.loading && provider.subscriptionPlans.isEmpty) {
              return const Center(child: LoadingIndicator());
            }

            if (provider.loadingStatus == SchoolLoadingStatus.error && provider.subscriptionPlans.isEmpty) {
              return Center(
                child: ErrorMessage(
                  message: provider.errorMessage ?? 'Failed to load subscription plans',
                  onRetry: _loadSubscriptionPlans,
                ),
              );
            }

            return SingleChildScrollView(
              padding: const EdgeInsets.all(16.0),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  _buildCurrentSubscriptionCard(),
                  const SizedBox(height: 24),
                  const Text(
                    'Available Plans',
                    style: TextStyle(fontSize: 20, fontWeight: FontWeight.bold),
                  ),
                  const SizedBox(height: 16),
                  _buildSubscriptionPlans(provider),
                  const SizedBox(height: 24),
                  _buildRenewalDateSection(),
                  const SizedBox(height: 24),
                  _buildBillingHistorySection(),
                ],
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
      bottomNavigationBar: BottomAppBar(
        child: Padding(
          padding: const EdgeInsets.symmetric(horizontal: 16.0, vertical: 8.0),
          child: CustomButton(
            text: 'Update Subscription',
            icon: Icons.save,
            color: Theme.of(context).primaryColor,
            onPressed: _updateSubscription,
          ),
        ),
      ),
    );
  }

  Widget _buildCurrentSubscriptionCard() {
    return Card(
      elevation: 2,
      child: Padding(
        padding: const EdgeInsets.all(16.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                Icon(
                  Icons.card_membership,
                  color: Theme.of(context).primaryColor,
                  size: 28,
                ),
                const SizedBox(width: 8),
                const Text(
                  'Current Subscription',
                  style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
                ),
              ],
            ),
            const Divider(height: 24),
            _buildInfoRow('School', widget.school.name),
            _buildInfoRow('Plan', widget.school.subscriptionTier),
            _buildInfoRow(
              'Renewal Date',
              widget.school.subscriptionRenewalDate != null
                  ? '${widget.school.subscriptionRenewalDate!.day}/${widget.school.subscriptionRenewalDate!.month}/${widget.school.subscriptionRenewalDate!.year}'
                  : 'Not set',
            ),
            _buildInfoRow('Status', widget.school.isActive ? 'Active' : 'Inactive'),
          ],
        ),
      ),
    );
  }

  Widget _buildSubscriptionPlans(SchoolProvider provider) {
    return Column(
      children: provider.subscriptionPlans.map((plan) {
        final isSelected = _selectedPlanId == plan.id;
        return Card(
          elevation: isSelected ? 4 : 1,
          margin: const EdgeInsets.only(bottom: 12),
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(12),
            side: BorderSide(
              color: isSelected ? Theme.of(context).primaryColor : Colors.transparent,
              width: 2,
            ),
          ),
          child: InkWell(
            onTap: () {
              setState(() {
                _selectedPlanId = plan.id;
              });
            },
            borderRadius: BorderRadius.circular(12),
            child: Padding(
              padding: const EdgeInsets.all(16.0),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Text(
                        plan.name,
                        style: const TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
                      ),
                      Text(
                        '\$${plan.price.toStringAsFixed(2)}/${plan.billingCycle}',
                        style: TextStyle(
                          fontSize: 16,
                          fontWeight: FontWeight.bold,
                          color: Theme.of(context).primaryColor,
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 8),
                  Text(
                    plan.description,
                    style: TextStyle(color: Colors.grey[600]),
                  ),
                  const SizedBox(height: 16),
                  const Divider(height: 1),
                  const SizedBox(height: 16),
                  _buildPlanFeatures(plan),
                  const SizedBox(height: 8),
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Text(
                        isSelected ? 'Selected Plan' : '',
                        style: TextStyle(
                          color: Theme.of(context).primaryColor,
                          fontWeight: FontWeight.bold,
                        ),
                      ),
                      Radio<String>(
                        value: plan.id,
                        groupValue: _selectedPlanId,
                        onChanged: (value) {
                          setState(() {
                            _selectedPlanId = value;
                          });
                        },
                        activeColor: Theme.of(context).primaryColor,
                      ),
                    ],
                  ),
                ],
              ),
            ),
          ),
        );
      }).toList(),
    );
  }

  Widget _buildPlanFeatures(SubscriptionPlan plan) {
    return Column(
      children: [
        _buildFeatureRow('Storage', '${plan.storageLimit} MB'),
        _buildFeatureRow('Bandwidth', '${plan.bandwidthLimit} GB'),
        _buildFeatureRow('Users', '${plan.userLimit}'),
        _buildFeatureRow('Courses', plan.courseLimit.toString()),
        _buildFeatureRow('Support', plan.supportLevel),
      ],
    );
  }

  Widget _buildFeatureRow(String feature, String value) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 8.0),
      child: Row(
        children: [
          const Icon(Icons.check_circle, size: 16, color: Colors.green),
          const SizedBox(width: 8),
          Expanded(
            child: Text(feature),
          ),
          Text(
            value,
            style: const TextStyle(fontWeight: FontWeight.bold),
          ),
        ],
      ),
    );
  }

  Widget _buildRenewalDateSection() {
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(16.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Text(
              'Renewal Date',
              style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold),
            ),
            const SizedBox(height: 16),
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Text(
                  _selectedRenewalDate != null
                      ? '${_selectedRenewalDate!.day}/${_selectedRenewalDate!.month}/${_selectedRenewalDate!.year}'
                      : 'Not set',
                  style: const TextStyle(fontSize: 16),
                ),
                ElevatedButton(
                  onPressed: _selectRenewalDate,
                  child: const Text('Change Date'),
                ),
              ],
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildBillingHistorySection() {
    // This would typically fetch billing history from an API
    // For now, we'll use placeholder data
    final billingHistory = [
      {
        'date': '15/05/2023',
        'amount': '\$99.99',
        'plan': widget.school.subscriptionTier,
        'status': 'Paid',
      },
      {
        'date': '15/04/2023',
        'amount': '\$99.99',
        'plan': widget.school.subscriptionTier,
        'status': 'Paid',
      },
      {
        'date': '15/03/2023',
        'amount': '\$79.99',
        'plan': 'Standard',
        'status': 'Paid',
      },
    ];

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        const Text(
          'Billing History',
          style: TextStyle(fontSize: 20, fontWeight: FontWeight.bold),
        ),
        const SizedBox(height: 16),
        Card(
          child: ListView.separated(
            shrinkWrap: true,
            physics: const NeverScrollableScrollPhysics(),
            itemCount: billingHistory.length,
            separatorBuilder: (context, index) => const Divider(height: 1),
            itemBuilder: (context, index) {
              final billing = billingHistory[index];
              return ListTile(
                title: Text(billing['date']!),
                subtitle: Text('${billing['plan']} Plan'),
                trailing: Column(
                  mainAxisAlignment: MainAxisAlignment.center,
                  crossAxisAlignment: CrossAxisAlignment.end,
                  children: [
                    Text(
                      billing['amount']!,
                      style: const TextStyle(fontWeight: FontWeight.bold),
                    ),
                    Text(
                      billing['status']!,
                      style: TextStyle(
                        color: billing['status'] == 'Paid' ? Colors.green : Colors.red,
                        fontSize: 12,
                      ),
                    ),
                  ],
                ),
                onTap: () {
                  // Navigate to billing details
                  ScaffoldMessenger.of(context).showSnackBar(
                    const SnackBar(content: Text('Billing details coming soon')),
                  );
                },
              );
            },
          ),
        ),
      ],
    );
  }

  Widget _buildInfoRow(String label, String value) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 8.0),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Text(
            label,
            style: TextStyle(color: Colors.grey[600]),
          ),
          Text(
            value,
            style: const TextStyle(fontWeight: FontWeight.bold),
          ),
        ],
      ),
    );
  }
}