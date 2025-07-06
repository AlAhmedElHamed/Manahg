import 'package:equatable/equatable.dart';
import 'package:hive/hive.dart';

part 'payment_model.g.dart';

/// Payment model for transactions
@HiveType(typeId: 70)
class PaymentModel extends Equatable {
  @HiveField(0)
  final String id;
  
  @HiveField(1)
  final String userId;
  
  @HiveField(2)
  final PaymentType type;
  
  @HiveField(3)
  final PaymentStatus status;
  
  @HiveField(4)
  final double amount;
  
  @HiveField(5)
  final String currency;
  
  @HiveField(6)
  final String? courseId;
  
  @HiveField(7)
  final String? subscriptionId;
  
  @HiveField(8)
  final String? planId;
  
  @HiveField(9)
  final PaymentMethod method;
  
  @HiveField(10)
  final String? paymentMethodId;
  
  @HiveField(11)
  final String? transactionId;
  
  @HiveField(12)
  final String? gatewayTransactionId;
  
  @HiveField(13)
  final PaymentGateway gateway;
  
  @HiveField(14)
  final String description;
  
  @HiveField(15)
  final DateTime createdAt;
  
  @HiveField(16)
  final DateTime? processedAt;
  
  @HiveField(17)
  final DateTime? failedAt;
  
  @HiveField(18)
  final DateTime? refundedAt;
  
  @HiveField(19)
  final String? failureReason;
  
  @HiveField(20)
  final String? refundReason;
  
  @HiveField(21)
  final double? refundAmount;
  
  @HiveField(22)
  final double? feeAmount;
  
  @HiveField(23)
  final double? taxAmount;
  
  @HiveField(24)
  final double? discountAmount;
  
  @HiveField(25)
  final String? couponCode;
  
  @HiveField(26)
  final Map<String, dynamic>? metadata;
  
  @HiveField(27)
  final String? receiptUrl;
  
  @HiveField(28)
  final String? invoiceId;
  
  @HiveField(29)
  final bool isRecurring;
  
  @HiveField(30)
  final DateTime? nextPaymentDate;
  
  @HiveField(31)
  final String? parentPaymentId;
  
  @HiveField(32)
  final List<String> childPaymentIds;

  const PaymentModel({
    required this.id,
    required this.userId,
    required this.type,
    required this.status,
    required this.amount,
    required this.currency,
    this.courseId,
    this.subscriptionId,
    this.planId,
    required this.method,
    this.paymentMethodId,
    this.transactionId,
    this.gatewayTransactionId,
    required this.gateway,
    required this.description,
    required this.createdAt,
    this.processedAt,
    this.failedAt,
    this.refundedAt,
    this.failureReason,
    this.refundReason,
    this.refundAmount,
    this.feeAmount,
    this.taxAmount,
    this.discountAmount,
    this.couponCode,
    this.metadata,
    this.receiptUrl,
    this.invoiceId,
    this.isRecurring = false,
    this.nextPaymentDate,
    this.parentPaymentId,
    this.childPaymentIds = const [],
  });

  /// Check if payment is successful
  bool get isSuccessful => status == PaymentStatus.completed;

  /// Check if payment is pending
  bool get isPending => status == PaymentStatus.pending;

  /// Check if payment has failed
  bool get hasFailed => status == PaymentStatus.failed;

  /// Check if payment is refunded
  bool get isRefunded => status == PaymentStatus.refunded;

  /// Check if payment can be refunded
  bool get canRefund {
    return isSuccessful && 
           refundedAt == null && 
           DateTime.now().difference(processedAt ?? createdAt).inDays <= 30;
  }

  /// Get net amount (amount - fees - taxes + discounts)
  double get netAmount {
    return amount - (feeAmount ?? 0) - (taxAmount ?? 0) + (discountAmount ?? 0);
  }

  /// Get total amount including fees and taxes
  double get totalAmount {
    return amount + (feeAmount ?? 0) + (taxAmount ?? 0) - (discountAmount ?? 0);
  }

  /// Get formatted amount
  String get formattedAmount {
    return '${_getCurrencySymbol(currency)}${amount.toStringAsFixed(2)}';
  }

  /// Get formatted total amount
  String get formattedTotalAmount {
    return '${_getCurrencySymbol(currency)}${totalAmount.toStringAsFixed(2)}';
  }

  /// Get formatted refund amount
  String get formattedRefundAmount {
    if (refundAmount == null) return '';
    return '${_getCurrencySymbol(currency)}${refundAmount!.toStringAsFixed(2)}';
  }

  /// Get payment duration
  Duration? get paymentDuration {
    if (processedAt == null) return null;
    return processedAt!.difference(createdAt);
  }

  /// Get time since payment
  String get timeAgo {
    final now = DateTime.now();
    final difference = now.difference(processedAt ?? createdAt);

    if (difference.inDays > 0) {
      return '${difference.inDays} day${difference.inDays == 1 ? '' : 's'} ago';
    } else if (difference.inHours > 0) {
      return '${difference.inHours} hour${difference.inHours == 1 ? '' : 's'} ago';
    } else if (difference.inMinutes > 0) {
      return '${difference.inMinutes} minute${difference.inMinutes == 1 ? '' : 's'} ago';
    } else {
      return 'Just now';
    }
  }

  String _getCurrencySymbol(String currency) {
    switch (currency.toUpperCase()) {
      case 'USD':
        return r'$';
      case 'EUR':
        return '€';
      case 'GBP':
        return '£';
      case 'JPY':
        return '¥';
      case 'INR':
        return '₹';
      case 'CAD':
        return 'C\$';
      case 'AUD':
        return 'A\$';
      default:
        return currency.toUpperCase() + ' ';
    }
  }

  factory PaymentModel.fromJson(Map<String, dynamic> json) {
    return PaymentModel(
      id: json['id'] as String,
      userId: json['user_id'] as String,
      type: PaymentType.fromString(json['type'] as String),
      status: PaymentStatus.fromString(json['status'] as String),
      amount: (json['amount'] as num).toDouble(),
      currency: json['currency'] as String,
      courseId: json['course_id'] as String?,
      subscriptionId: json['subscription_id'] as String?,
      planId: json['plan_id'] as String?,
      method: PaymentMethod.fromString(json['method'] as String),
      paymentMethodId: json['payment_method_id'] as String?,
      transactionId: json['transaction_id'] as String?,
      gatewayTransactionId: json['gateway_transaction_id'] as String?,
      gateway: PaymentGateway.fromString(json['gateway'] as String),
      description: json['description'] as String,
      createdAt: DateTime.parse(json['created_at'] as String),
      processedAt: json['processed_at'] != null
          ? DateTime.parse(json['processed_at'] as String)
          : null,
      failedAt: json['failed_at'] != null
          ? DateTime.parse(json['failed_at'] as String)
          : null,
      refundedAt: json['refunded_at'] != null
          ? DateTime.parse(json['refunded_at'] as String)
          : null,
      failureReason: json['failure_reason'] as String?,
      refundReason: json['refund_reason'] as String?,
      refundAmount: (json['refund_amount'] as num?)?.toDouble(),
      feeAmount: (json['fee_amount'] as num?)?.toDouble(),
      taxAmount: (json['tax_amount'] as num?)?.toDouble(),
      discountAmount: (json['discount_amount'] as num?)?.toDouble(),
      couponCode: json['coupon_code'] as String?,
      metadata: json['metadata'] as Map<String, dynamic>?,
      receiptUrl: json['receipt_url'] as String?,
      invoiceId: json['invoice_id'] as String?,
      isRecurring: json['is_recurring'] as bool? ?? false,
      nextPaymentDate: json['next_payment_date'] != null
          ? DateTime.parse(json['next_payment_date'] as String)
          : null,
      parentPaymentId: json['parent_payment_id'] as String?,
      childPaymentIds: (json['child_payment_ids'] as List<dynamic>?)
          ?.map((id) => id as String)
          .toList() ?? [],
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'user_id': userId,
      'type': type.value,
      'status': status.value,
      'amount': amount,
      'currency': currency,
      'course_id': courseId,
      'subscription_id': subscriptionId,
      'plan_id': planId,
      'method': method.value,
      'payment_method_id': paymentMethodId,
      'transaction_id': transactionId,
      'gateway_transaction_id': gatewayTransactionId,
      'gateway': gateway.value,
      'description': description,
      'created_at': createdAt.toIso8601String(),
      'processed_at': processedAt?.toIso8601String(),
      'failed_at': failedAt?.toIso8601String(),
      'refunded_at': refundedAt?.toIso8601String(),
      'failure_reason': failureReason,
      'refund_reason': refundReason,
      'refund_amount': refundAmount,
      'fee_amount': feeAmount,
      'tax_amount': taxAmount,
      'discount_amount': discountAmount,
      'coupon_code': couponCode,
      'metadata': metadata,
      'receipt_url': receiptUrl,
      'invoice_id': invoiceId,
      'is_recurring': isRecurring,
      'next_payment_date': nextPaymentDate?.toIso8601String(),
      'parent_payment_id': parentPaymentId,
      'child_payment_ids': childPaymentIds,
    };
  }

  PaymentModel copyWith({
    String? id,
    String? userId,
    PaymentType? type,
    PaymentStatus? status,
    double? amount,
    String? currency,
    String? courseId,
    String? subscriptionId,
    String? planId,
    PaymentMethod? method,
    String? paymentMethodId,
    String? transactionId,
    String? gatewayTransactionId,
    PaymentGateway? gateway,
    String? description,
    DateTime? createdAt,
    DateTime? processedAt,
    DateTime? failedAt,
    DateTime? refundedAt,
    String? failureReason,
    String? refundReason,
    double? refundAmount,
    double? feeAmount,
    double? taxAmount,
    double? discountAmount,
    String? couponCode,
    Map<String, dynamic>? metadata,
    String? receiptUrl,
    String? invoiceId,
    bool? isRecurring,
    DateTime? nextPaymentDate,
    String? parentPaymentId,
    List<String>? childPaymentIds,
  }) {
    return PaymentModel(
      id: id ?? this.id,
      userId: userId ?? this.userId,
      type: type ?? this.type,
      status: status ?? this.status,
      amount: amount ?? this.amount,
      currency: currency ?? this.currency,
      courseId: courseId ?? this.courseId,
      subscriptionId: subscriptionId ?? this.subscriptionId,
      planId: planId ?? this.planId,
      method: method ?? this.method,
      paymentMethodId: paymentMethodId ?? this.paymentMethodId,
      transactionId: transactionId ?? this.transactionId,
      gatewayTransactionId: gatewayTransactionId ?? this.gatewayTransactionId,
      gateway: gateway ?? this.gateway,
      description: description ?? this.description,
      createdAt: createdAt ?? this.createdAt,
      processedAt: processedAt ?? this.processedAt,
      failedAt: failedAt ?? this.failedAt,
      refundedAt: refundedAt ?? this.refundedAt,
      failureReason: failureReason ?? this.failureReason,
      refundReason: refundReason ?? this.refundReason,
      refundAmount: refundAmount ?? this.refundAmount,
      feeAmount: feeAmount ?? this.feeAmount,
      taxAmount: taxAmount ?? this.taxAmount,
      discountAmount: discountAmount ?? this.discountAmount,
      couponCode: couponCode ?? this.couponCode,
      metadata: metadata ?? this.metadata,
      receiptUrl: receiptUrl ?? this.receiptUrl,
      invoiceId: invoiceId ?? this.invoiceId,
      isRecurring: isRecurring ?? this.isRecurring,
      nextPaymentDate: nextPaymentDate ?? this.nextPaymentDate,
      parentPaymentId: parentPaymentId ?? this.parentPaymentId,
      childPaymentIds: childPaymentIds ?? this.childPaymentIds,
    );
  }

  @override
  List<Object?> get props => [
        id,
        userId,
        type,
        status,
        amount,
        currency,
        courseId,
        subscriptionId,
        planId,
        method,
        paymentMethodId,
        transactionId,
        gatewayTransactionId,
        gateway,
        description,
        createdAt,
        processedAt,
        failedAt,
        refundedAt,
        failureReason,
        refundReason,
        refundAmount,
        feeAmount,
        taxAmount,
        discountAmount,
        couponCode,
        metadata,
        receiptUrl,
        invoiceId,
        isRecurring,
        nextPaymentDate,
        parentPaymentId,
        childPaymentIds,
      ];
}

/// Payment type enum
@HiveType(typeId: 71)
enum PaymentType {
  @HiveField(0)
  coursePurchase('course_purchase'),
  @HiveField(1)
  subscription('subscription'),
  @HiveField(2)
  subscriptionRenewal('subscription_renewal'),
  @HiveField(3)
  oneTimePurchase('one_time_purchase'),
  @HiveField(4)
  refund('refund'),
  @HiveField(5)
  partialRefund('partial_refund'),
  @HiveField(6)
  chargeback('chargeback'),
  @HiveField(7)
  tip('tip'),
  @HiveField(8)
  donation('donation'),
  @HiveField(9)
  upgrade('upgrade'),
  @HiveField(10)
  downgrade('downgrade');

  const PaymentType(this.value);
  final String value;

  static PaymentType fromString(String value) {
    return PaymentType.values.firstWhere(
      (type) => type.value == value,
      orElse: () => PaymentType.coursePurchase,
    );
  }

  /// Get display name for payment type
  String get displayName {
    switch (this) {
      case PaymentType.coursePurchase:
        return 'Course Purchase';
      case PaymentType.subscription:
        return 'Subscription';
      case PaymentType.subscriptionRenewal:
        return 'Subscription Renewal';
      case PaymentType.oneTimePurchase:
        return 'One-time Purchase';
      case PaymentType.refund:
        return 'Refund';
      case PaymentType.partialRefund:
        return 'Partial Refund';
      case PaymentType.chargeback:
        return 'Chargeback';
      case PaymentType.tip:
        return 'Tip';
      case PaymentType.donation:
        return 'Donation';
      case PaymentType.upgrade:
        return 'Upgrade';
      case PaymentType.downgrade:
        return 'Downgrade';
    }
  }

  /// Get icon for payment type
  String get icon {
    switch (this) {
      case PaymentType.coursePurchase:
        return 'school';
      case PaymentType.subscription:
        return 'subscriptions';
      case PaymentType.subscriptionRenewal:
        return 'autorenew';
      case PaymentType.oneTimePurchase:
        return 'shopping_cart';
      case PaymentType.refund:
        return 'undo';
      case PaymentType.partialRefund:
        return 'undo';
      case PaymentType.chargeback:
        return 'report_problem';
      case PaymentType.tip:
        return 'volunteer_activism';
      case PaymentType.donation:
        return 'favorite';
      case PaymentType.upgrade:
        return 'trending_up';
      case PaymentType.downgrade:
        return 'trending_down';
    }
  }
}

/// Payment status enum
@HiveType(typeId: 72)
enum PaymentStatus {
  @HiveField(0)
  pending('pending'),
  @HiveField(1)
  processing('processing'),
  @HiveField(2)
  completed('completed'),
  @HiveField(3)
  failed('failed'),
  @HiveField(4)
  cancelled('cancelled'),
  @HiveField(5)
  refunded('refunded'),
  @HiveField(6)
  partiallyRefunded('partially_refunded'),
  @HiveField(7)
  disputed('disputed'),
  @HiveField(8)
  expired('expired');

  const PaymentStatus(this.value);
  final String value;

  static PaymentStatus fromString(String value) {
    return PaymentStatus.values.firstWhere(
      (status) => status.value == value,
      orElse: () => PaymentStatus.pending,
    );
  }

  /// Get display name for status
  String get displayName {
    switch (this) {
      case PaymentStatus.pending:
        return 'Pending';
      case PaymentStatus.processing:
        return 'Processing';
      case PaymentStatus.completed:
        return 'Completed';
      case PaymentStatus.failed:
        return 'Failed';
      case PaymentStatus.cancelled:
        return 'Cancelled';
      case PaymentStatus.refunded:
        return 'Refunded';
      case PaymentStatus.partiallyRefunded:
        return 'Partially Refunded';
      case PaymentStatus.disputed:
        return 'Disputed';
      case PaymentStatus.expired:
        return 'Expired';
    }
  }

  /// Get color for status
  String get color {
    switch (this) {
      case PaymentStatus.pending:
        return '#FF9800'; // Orange
      case PaymentStatus.processing:
        return '#2196F3'; // Blue
      case PaymentStatus.completed:
        return '#4CAF50'; // Green
      case PaymentStatus.failed:
        return '#F44336'; // Red
      case PaymentStatus.cancelled:
        return '#9E9E9E'; // Grey
      case PaymentStatus.refunded:
        return '#FF5722'; // Deep Orange
      case PaymentStatus.partiallyRefunded:
        return '#FF9800'; // Orange
      case PaymentStatus.disputed:
        return '#E91E63'; // Pink
      case PaymentStatus.expired:
        return '#795548'; // Brown
    }
  }
}

/// Payment method enum
@HiveType(typeId: 73)
enum PaymentMethod {
  @HiveField(0)
  creditCard('credit_card'),
  @HiveField(1)
  debitCard('debit_card'),
  @HiveField(2)
  paypal('paypal'),
  @HiveField(3)
  applePay('apple_pay'),
  @HiveField(4)
  googlePay('google_pay'),
  @HiveField(5)
  bankTransfer('bank_transfer'),
  @HiveField(6)
  cryptocurrency('cryptocurrency'),
  @HiveField(7)
  wallet('wallet'),
  @HiveField(8)
  giftCard('gift_card'),
  @HiveField(9)
  coupon('coupon'),
  @HiveField(10)
  other('other');

  const PaymentMethod(this.value);
  final String value;

  static PaymentMethod fromString(String value) {
    return PaymentMethod.values.firstWhere(
      (method) => method.value == value,
      orElse: () => PaymentMethod.creditCard,
    );
  }

  /// Get display name for payment method
  String get displayName {
    switch (this) {
      case PaymentMethod.creditCard:
        return 'Credit Card';
      case PaymentMethod.debitCard:
        return 'Debit Card';
      case PaymentMethod.paypal:
        return 'PayPal';
      case PaymentMethod.applePay:
        return 'Apple Pay';
      case PaymentMethod.googlePay:
        return 'Google Pay';
      case PaymentMethod.bankTransfer:
        return 'Bank Transfer';
      case PaymentMethod.cryptocurrency:
        return 'Cryptocurrency';
      case PaymentMethod.wallet:
        return 'Wallet';
      case PaymentMethod.giftCard:
        return 'Gift Card';
      case PaymentMethod.coupon:
        return 'Coupon';
      case PaymentMethod.other:
        return 'Other';
    }
  }

  /// Get icon for payment method
  String get icon {
    switch (this) {
      case PaymentMethod.creditCard:
        return 'credit_card';
      case PaymentMethod.debitCard:
        return 'credit_card';
      case PaymentMethod.paypal:
        return 'paypal';
      case PaymentMethod.applePay:
        return 'apple';
      case PaymentMethod.googlePay:
        return 'google';
      case PaymentMethod.bankTransfer:
        return 'account_balance';
      case PaymentMethod.cryptocurrency:
        return 'currency_bitcoin';
      case PaymentMethod.wallet:
        return 'account_balance_wallet';
      case PaymentMethod.giftCard:
        return 'card_giftcard';
      case PaymentMethod.coupon:
        return 'local_offer';
      case PaymentMethod.other:
        return 'payment';
    }
  }
}

/// Payment gateway enum
@HiveType(typeId: 74)
enum PaymentGateway {
  @HiveField(0)
  stripe('stripe'),
  @HiveField(1)
  paypal('paypal'),
  @HiveField(2)
  razorpay('razorpay'),
  @HiveField(3)
  square('square'),
  @HiveField(4)
  braintree('braintree'),
  @HiveField(5)
  adyen('adyen'),
  @HiveField(6)
  worldpay('worldpay'),
  @HiveField(7)
  authorize('authorize'),
  @HiveField(8)
  payu('payu'),
  @HiveField(9)
  mollie('mollie'),
  @HiveField(10)
  flutterwave('flutterwave'),
  @HiveField(11)
  paystack('paystack'),
  @HiveField(12)
  other('other');

  const PaymentGateway(this.value);
  final String value;

  static PaymentGateway fromString(String value) {
    return PaymentGateway.values.firstWhere(
      (gateway) => gateway.value == value,
      orElse: () => PaymentGateway.stripe,
    );
  }

  /// Get display name for payment gateway
  String get displayName {
    switch (this) {
      case PaymentGateway.stripe:
        return 'Stripe';
      case PaymentGateway.paypal:
        return 'PayPal';
      case PaymentGateway.razorpay:
        return 'Razorpay';
      case PaymentGateway.square:
        return 'Square';
      case PaymentGateway.braintree:
        return 'Braintree';
      case PaymentGateway.adyen:
        return 'Adyen';
      case PaymentGateway.worldpay:
        return 'Worldpay';
      case PaymentGateway.authorize:
        return 'Authorize.Net';
      case PaymentGateway.payu:
        return 'PayU';
      case PaymentGateway.mollie:
        return 'Mollie';
      case PaymentGateway.flutterwave:
        return 'Flutterwave';
      case PaymentGateway.paystack:
        return 'Paystack';
      case PaymentGateway.other:
        return 'Other';
    }
  }
}

/// Saved payment method model
@HiveType(typeId: 75)
class SavedPaymentMethodModel extends Equatable {
  @HiveField(0)
  final String id;
  
  @HiveField(1)
  final String userId;
  
  @HiveField(2)
  final PaymentMethod type;
  
  @HiveField(3)
  final String? last4;
  
  @HiveField(4)
  final String? brand;
  
  @HiveField(5)
  final String? expiryMonth;
  
  @HiveField(6)
  final String? expiryYear;
  
  @HiveField(7)
  final String? holderName;
  
  @HiveField(8)
  final String? email;
  
  @HiveField(9)
  final PaymentGateway gateway;
  
  @HiveField(10)
  final String gatewayMethodId;
  
  @HiveField(11)
  final bool isDefault;
  
  @HiveField(12)
  final bool isActive;
  
  @HiveField(13)
  final DateTime createdAt;
  
  @HiveField(14)
  final DateTime? lastUsedAt;
  
  @HiveField(15)
  final Map<String, dynamic>? metadata;

  const SavedPaymentMethodModel({
    required this.id,
    required this.userId,
    required this.type,
    this.last4,
    this.brand,
    this.expiryMonth,
    this.expiryYear,
    this.holderName,
    this.email,
    required this.gateway,
    required this.gatewayMethodId,
    this.isDefault = false,
    this.isActive = true,
    required this.createdAt,
    this.lastUsedAt,
    this.metadata,
  });

  /// Check if payment method is expired
  bool get isExpired {
    if (expiryMonth == null || expiryYear == null) return false;
    
    final now = DateTime.now();
    final expiry = DateTime(
      int.parse(expiryYear!),
      int.parse(expiryMonth!),
    );
    
    return now.isAfter(expiry);
  }

  /// Get masked card number
  String get maskedNumber {
    if (last4 == null) return '';
    return '**** **** **** $last4';
  }

  /// Get expiry string
  String get expiryString {
    if (expiryMonth == null || expiryYear == null) return '';
    return '$expiryMonth/$expiryYear';
  }

  /// Get display name
  String get displayName {
    if (type == PaymentMethod.creditCard || type == PaymentMethod.debitCard) {
      return '${brand ?? type.displayName} ending in $last4';
    } else if (type == PaymentMethod.paypal) {
      return 'PayPal ${email ?? ''}';
    } else {
      return type.displayName;
    }
  }

  factory SavedPaymentMethodModel.fromJson(Map<String, dynamic> json) {
    return SavedPaymentMethodModel(
      id: json['id'] as String,
      userId: json['user_id'] as String,
      type: PaymentMethod.fromString(json['type'] as String),
      last4: json['last4'] as String?,
      brand: json['brand'] as String?,
      expiryMonth: json['expiry_month'] as String?,
      expiryYear: json['expiry_year'] as String?,
      holderName: json['holder_name'] as String?,
      email: json['email'] as String?,
      gateway: PaymentGateway.fromString(json['gateway'] as String),
      gatewayMethodId: json['gateway_method_id'] as String,
      isDefault: json['is_default'] as bool? ?? false,
      isActive: json['is_active'] as bool? ?? true,
      createdAt: DateTime.parse(json['created_at'] as String),
      lastUsedAt: json['last_used_at'] != null
          ? DateTime.parse(json['last_used_at'] as String)
          : null,
      metadata: json['metadata'] as Map<String, dynamic>?,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'user_id': userId,
      'type': type.value,
      'last4': last4,
      'brand': brand,
      'expiry_month': expiryMonth,
      'expiry_year': expiryYear,
      'holder_name': holderName,
      'email': email,
      'gateway': gateway.value,
      'gateway_method_id': gatewayMethodId,
      'is_default': isDefault,
      'is_active': isActive,
      'created_at': createdAt.toIso8601String(),
      'last_used_at': lastUsedAt?.toIso8601String(),
      'metadata': metadata,
    };
  }

  SavedPaymentMethodModel copyWith({
    String? id,
    String? userId,
    PaymentMethod? type,
    String? last4,
    String? brand,
    String? expiryMonth,
    String? expiryYear,
    String? holderName,
    String? email,
    PaymentGateway? gateway,
    String? gatewayMethodId,
    bool? isDefault,
    bool? isActive,
    DateTime? createdAt,
    DateTime? lastUsedAt,
    Map<String, dynamic>? metadata,
  }) {
    return SavedPaymentMethodModel(
      id: id ?? this.id,
      userId: userId ?? this.userId,
      type: type ?? this.type,
      last4: last4 ?? this.last4,
      brand: brand ?? this.brand,
      expiryMonth: expiryMonth ?? this.expiryMonth,
      expiryYear: expiryYear ?? this.expiryYear,
      holderName: holderName ?? this.holderName,
      email: email ?? this.email,
      gateway: gateway ?? this.gateway,
      gatewayMethodId: gatewayMethodId ?? this.gatewayMethodId,
      isDefault: isDefault ?? this.isDefault,
      isActive: isActive ?? this.isActive,
      createdAt: createdAt ?? this.createdAt,
      lastUsedAt: lastUsedAt ?? this.lastUsedAt,
      metadata: metadata ?? this.metadata,
    );
  }

  @override
  List<Object?> get props => [
        id,
        userId,
        type,
        last4,
        brand,
        expiryMonth,
        expiryYear,
        holderName,
        email,
        gateway,
        gatewayMethodId,
        isDefault,
        isActive,
        createdAt,
        lastUsedAt,
        metadata,
      ];
}

/// Invoice model
@HiveType(typeId: 76)
class InvoiceModel extends Equatable {
  @HiveField(0)
  final String id;
  
  @HiveField(1)
  final String userId;
  
  @HiveField(2)
  final String invoiceNumber;
  
  @HiveField(3)
  final List<String> paymentIds;
  
  @HiveField(4)
  final double subtotal;
  
  @HiveField(5)
  final double taxAmount;
  
  @HiveField(6)
  final double discountAmount;
  
  @HiveField(7)
  final double total;
  
  @HiveField(8)
  final String currency;
  
  @HiveField(9)
  final InvoiceStatus status;
  
  @HiveField(10)
  final DateTime issuedAt;
  
  @HiveField(11)
  final DateTime? dueAt;
  
  @HiveField(12)
  final DateTime? paidAt;
  
  @HiveField(13)
  final String? pdfUrl;
  
  @HiveField(14)
  final Map<String, dynamic>? billingAddress;
  
  @HiveField(15)
  final Map<String, dynamic>? metadata;

  const InvoiceModel({
    required this.id,
    required this.userId,
    required this.invoiceNumber,
    this.paymentIds = const [],
    required this.subtotal,
    required this.taxAmount,
    required this.discountAmount,
    required this.total,
    required this.currency,
    required this.status,
    required this.issuedAt,
    this.dueAt,
    this.paidAt,
    this.pdfUrl,
    this.billingAddress,
    this.metadata,
  });

  /// Check if invoice is paid
  bool get isPaid => status == InvoiceStatus.paid;

  /// Check if invoice is overdue
  bool get isOverdue {
    if (dueAt == null || isPaid) return false;
    return DateTime.now().isAfter(dueAt!);
  }

  /// Get formatted total
  String get formattedTotal {
    return '${_getCurrencySymbol(currency)}${total.toStringAsFixed(2)}';
  }

  String _getCurrencySymbol(String currency) {
    switch (currency.toUpperCase()) {
      case 'USD':
        return r'$';
      case 'EUR':
        return '€';
      case 'GBP':
        return '£';
      case 'JPY':
        return '¥';
      case 'INR':
        return '₹';
      default:
        return currency.toUpperCase() + ' ';
    }
  }

  factory InvoiceModel.fromJson(Map<String, dynamic> json) {
    return InvoiceModel(
      id: json['id'] as String,
      userId: json['user_id'] as String,
      invoiceNumber: json['invoice_number'] as String,
      paymentIds: (json['payment_ids'] as List<dynamic>?)
          ?.map((id) => id as String)
          .toList() ?? [],
      subtotal: (json['subtotal'] as num).toDouble(),
      taxAmount: (json['tax_amount'] as num).toDouble(),
      discountAmount: (json['discount_amount'] as num).toDouble(),
      total: (json['total'] as num).toDouble(),
      currency: json['currency'] as String,
      status: InvoiceStatus.fromString(json['status'] as String),
      issuedAt: DateTime.parse(json['issued_at'] as String),
      dueAt: json['due_at'] != null
          ? DateTime.parse(json['due_at'] as String)
          : null,
      paidAt: json['paid_at'] != null
          ? DateTime.parse(json['paid_at'] as String)
          : null,
      pdfUrl: json['pdf_url'] as String?,
      billingAddress: json['billing_address'] as Map<String, dynamic>?,
      metadata: json['metadata'] as Map<String, dynamic>?,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'user_id': userId,
      'invoice_number': invoiceNumber,
      'payment_ids': paymentIds,
      'subtotal': subtotal,
      'tax_amount': taxAmount,
      'discount_amount': discountAmount,
      'total': total,
      'currency': currency,
      'status': status.value,
      'issued_at': issuedAt.toIso8601String(),
      'due_at': dueAt?.toIso8601String(),
      'paid_at': paidAt?.toIso8601String(),
      'pdf_url': pdfUrl,
      'billing_address': billingAddress,
      'metadata': metadata,
    };
  }

  InvoiceModel copyWith({
    String? id,
    String? userId,
    String? invoiceNumber,
    List<String>? paymentIds,
    double? subtotal,
    double? taxAmount,
    double? discountAmount,
    double? total,
    String? currency,
    InvoiceStatus? status,
    DateTime? issuedAt,
    DateTime? dueAt,
    DateTime? paidAt,
    String? pdfUrl,
    Map<String, dynamic>? billingAddress,
    Map<String, dynamic>? metadata,
  }) {
    return InvoiceModel(
      id: id ?? this.id,
      userId: userId ?? this.userId,
      invoiceNumber: invoiceNumber ?? this.invoiceNumber,
      paymentIds: paymentIds ?? this.paymentIds,
      subtotal: subtotal ?? this.subtotal,
      taxAmount: taxAmount ?? this.taxAmount,
      discountAmount: discountAmount ?? this.discountAmount,
      total: total ?? this.total,
      currency: currency ?? this.currency,
      status: status ?? this.status,
      issuedAt: issuedAt ?? this.issuedAt,
      dueAt: dueAt ?? this.dueAt,
      paidAt: paidAt ?? this.paidAt,
      pdfUrl: pdfUrl ?? this.pdfUrl,
      billingAddress: billingAddress ?? this.billingAddress,
      metadata: metadata ?? this.metadata,
    );
  }

  @override
  List<Object?> get props => [
        id,
        userId,
        invoiceNumber,
        paymentIds,
        subtotal,
        taxAmount,
        discountAmount,
        total,
        currency,
        status,
        issuedAt,
        dueAt,
        paidAt,
        pdfUrl,
        billingAddress,
        metadata,
      ];
}

/// Invoice status enum
@HiveType(typeId: 77)
enum InvoiceStatus {
  @HiveField(0)
  draft('draft'),
  @HiveField(1)
  sent('sent'),
  @HiveField(2)
  paid('paid'),
  @HiveField(3)
  overdue('overdue'),
  @HiveField(4)
  cancelled('cancelled'),
  @HiveField(5)
  refunded('refunded');

  const InvoiceStatus(this.value);
  final String value;

  static InvoiceStatus fromString(String value) {
    return InvoiceStatus.values.firstWhere(
      (status) => status.value == value,
      orElse: () => InvoiceStatus.draft,
    );
  }

  /// Get display name for status
  String get displayName {
    switch (this) {
      case InvoiceStatus.draft:
        return 'Draft';
      case InvoiceStatus.sent:
        return 'Sent';
      case InvoiceStatus.paid:
        return 'Paid';
      case InvoiceStatus.overdue:
        return 'Overdue';
      case InvoiceStatus.cancelled:
        return 'Cancelled';
      case InvoiceStatus.refunded:
        return 'Refunded';
    }
  }

  /// Get color for status
  String get color {
    switch (this) {
      case InvoiceStatus.draft:
        return '#9E9E9E'; // Grey
      case InvoiceStatus.sent:
        return '#2196F3'; // Blue
      case InvoiceStatus.paid:
        return '#4CAF50'; // Green
      case InvoiceStatus.overdue:
        return '#F44336'; // Red
      case InvoiceStatus.cancelled:
        return '#9E9E9E'; // Grey
      case InvoiceStatus.refunded:
        return '#FF9800'; // Orange
    }
  }
}