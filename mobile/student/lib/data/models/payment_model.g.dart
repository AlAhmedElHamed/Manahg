// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'payment_model.dart';

// **************************************************************************
// TypeAdapterGenerator
// **************************************************************************

class PaymentModelAdapter extends TypeAdapter<PaymentModel> {
  @override
  final int typeId = 70;

  @override
  PaymentModel read(BinaryReader reader) {
    final numOfFields = reader.readByte();
    final fields = <int, dynamic>{
      for (int i = 0; i < numOfFields; i++) reader.readByte(): reader.read(),
    };
    return PaymentModel(
      id: fields[0] as String,
      userId: fields[1] as String,
      type: fields[2] as PaymentType,
      status: fields[3] as PaymentStatus,
      amount: fields[4] as double,
      currency: fields[5] as String,
      courseId: fields[6] as String?,
      subscriptionId: fields[7] as String?,
      planId: fields[8] as String?,
      method: fields[9] as PaymentMethod,
      paymentMethodId: fields[10] as String?,
      transactionId: fields[11] as String?,
      gatewayTransactionId: fields[12] as String?,
      gateway: fields[13] as PaymentGateway,
      description: fields[14] as String,
      createdAt: fields[15] as DateTime,
      processedAt: fields[16] as DateTime?,
      failedAt: fields[17] as DateTime?,
      refundedAt: fields[18] as DateTime?,
      failureReason: fields[19] as String?,
      refundReason: fields[20] as String?,
      refundAmount: fields[21] as double?,
      feeAmount: fields[22] as double?,
      taxAmount: fields[23] as double?,
      discountAmount: fields[24] as double?,
      couponCode: fields[25] as String?,
      metadata: (fields[26] as Map?)?.cast<String, dynamic>(),
      receiptUrl: fields[27] as String?,
      invoiceId: fields[28] as String?,
      isRecurring: fields[29] as bool,
      nextPaymentDate: fields[30] as DateTime?,
      parentPaymentId: fields[31] as String?,
      childPaymentIds: (fields[32] as List).cast<String>(),
    );
  }

  @override
  void write(BinaryWriter writer, PaymentModel obj) {
    writer
      ..writeByte(33)
      ..writeByte(0)
      ..write(obj.id)
      ..writeByte(1)
      ..write(obj.userId)
      ..writeByte(2)
      ..write(obj.type)
      ..writeByte(3)
      ..write(obj.status)
      ..writeByte(4)
      ..write(obj.amount)
      ..writeByte(5)
      ..write(obj.currency)
      ..writeByte(6)
      ..write(obj.courseId)
      ..writeByte(7)
      ..write(obj.subscriptionId)
      ..writeByte(8)
      ..write(obj.planId)
      ..writeByte(9)
      ..write(obj.method)
      ..writeByte(10)
      ..write(obj.paymentMethodId)
      ..writeByte(11)
      ..write(obj.transactionId)
      ..writeByte(12)
      ..write(obj.gatewayTransactionId)
      ..writeByte(13)
      ..write(obj.gateway)
      ..writeByte(14)
      ..write(obj.description)
      ..writeByte(15)
      ..write(obj.createdAt)
      ..writeByte(16)
      ..write(obj.processedAt)
      ..writeByte(17)
      ..write(obj.failedAt)
      ..writeByte(18)
      ..write(obj.refundedAt)
      ..writeByte(19)
      ..write(obj.failureReason)
      ..writeByte(20)
      ..write(obj.refundReason)
      ..writeByte(21)
      ..write(obj.refundAmount)
      ..writeByte(22)
      ..write(obj.feeAmount)
      ..writeByte(23)
      ..write(obj.taxAmount)
      ..writeByte(24)
      ..write(obj.discountAmount)
      ..writeByte(25)
      ..write(obj.couponCode)
      ..writeByte(26)
      ..write(obj.metadata)
      ..writeByte(27)
      ..write(obj.receiptUrl)
      ..writeByte(28)
      ..write(obj.invoiceId)
      ..writeByte(29)
      ..write(obj.isRecurring)
      ..writeByte(30)
      ..write(obj.nextPaymentDate)
      ..writeByte(31)
      ..write(obj.parentPaymentId)
      ..writeByte(32)
      ..write(obj.childPaymentIds);
  }

  @override
  int get hashCode => typeId.hashCode;

  @override
  bool operator ==(Object other) =>
      identical(this, other) ||
      other is PaymentModelAdapter &&
          runtimeType == other.runtimeType &&
          typeId == other.typeId;
}

class SavedPaymentMethodModelAdapter
    extends TypeAdapter<SavedPaymentMethodModel> {
  @override
  final int typeId = 75;

  @override
  SavedPaymentMethodModel read(BinaryReader reader) {
    final numOfFields = reader.readByte();
    final fields = <int, dynamic>{
      for (int i = 0; i < numOfFields; i++) reader.readByte(): reader.read(),
    };
    return SavedPaymentMethodModel(
      id: fields[0] as String,
      userId: fields[1] as String,
      type: fields[2] as PaymentMethod,
      last4: fields[3] as String?,
      brand: fields[4] as String?,
      expiryMonth: fields[5] as String?,
      expiryYear: fields[6] as String?,
      holderName: fields[7] as String?,
      email: fields[8] as String?,
      gateway: fields[9] as PaymentGateway,
      gatewayMethodId: fields[10] as String,
      isDefault: fields[11] as bool,
      isActive: fields[12] as bool,
      createdAt: fields[13] as DateTime,
      lastUsedAt: fields[14] as DateTime?,
      metadata: (fields[15] as Map?)?.cast<String, dynamic>(),
    );
  }

  @override
  void write(BinaryWriter writer, SavedPaymentMethodModel obj) {
    writer
      ..writeByte(16)
      ..writeByte(0)
      ..write(obj.id)
      ..writeByte(1)
      ..write(obj.userId)
      ..writeByte(2)
      ..write(obj.type)
      ..writeByte(3)
      ..write(obj.last4)
      ..writeByte(4)
      ..write(obj.brand)
      ..writeByte(5)
      ..write(obj.expiryMonth)
      ..writeByte(6)
      ..write(obj.expiryYear)
      ..writeByte(7)
      ..write(obj.holderName)
      ..writeByte(8)
      ..write(obj.email)
      ..writeByte(9)
      ..write(obj.gateway)
      ..writeByte(10)
      ..write(obj.gatewayMethodId)
      ..writeByte(11)
      ..write(obj.isDefault)
      ..writeByte(12)
      ..write(obj.isActive)
      ..writeByte(13)
      ..write(obj.createdAt)
      ..writeByte(14)
      ..write(obj.lastUsedAt)
      ..writeByte(15)
      ..write(obj.metadata);
  }

  @override
  int get hashCode => typeId.hashCode;

  @override
  bool operator ==(Object other) =>
      identical(this, other) ||
      other is SavedPaymentMethodModelAdapter &&
          runtimeType == other.runtimeType &&
          typeId == other.typeId;
}

class InvoiceModelAdapter extends TypeAdapter<InvoiceModel> {
  @override
  final int typeId = 76;

  @override
  InvoiceModel read(BinaryReader reader) {
    final numOfFields = reader.readByte();
    final fields = <int, dynamic>{
      for (int i = 0; i < numOfFields; i++) reader.readByte(): reader.read(),
    };
    return InvoiceModel(
      id: fields[0] as String,
      userId: fields[1] as String,
      invoiceNumber: fields[2] as String,
      paymentIds: (fields[3] as List).cast<String>(),
      subtotal: fields[4] as double,
      taxAmount: fields[5] as double,
      discountAmount: fields[6] as double,
      total: fields[7] as double,
      currency: fields[8] as String,
      status: fields[9] as InvoiceStatus,
      issuedAt: fields[10] as DateTime,
      dueAt: fields[11] as DateTime?,
      paidAt: fields[12] as DateTime?,
      pdfUrl: fields[13] as String?,
      billingAddress: (fields[14] as Map?)?.cast<String, dynamic>(),
      metadata: (fields[15] as Map?)?.cast<String, dynamic>(),
    );
  }

  @override
  void write(BinaryWriter writer, InvoiceModel obj) {
    writer
      ..writeByte(16)
      ..writeByte(0)
      ..write(obj.id)
      ..writeByte(1)
      ..write(obj.userId)
      ..writeByte(2)
      ..write(obj.invoiceNumber)
      ..writeByte(3)
      ..write(obj.paymentIds)
      ..writeByte(4)
      ..write(obj.subtotal)
      ..writeByte(5)
      ..write(obj.taxAmount)
      ..writeByte(6)
      ..write(obj.discountAmount)
      ..writeByte(7)
      ..write(obj.total)
      ..writeByte(8)
      ..write(obj.currency)
      ..writeByte(9)
      ..write(obj.status)
      ..writeByte(10)
      ..write(obj.issuedAt)
      ..writeByte(11)
      ..write(obj.dueAt)
      ..writeByte(12)
      ..write(obj.paidAt)
      ..writeByte(13)
      ..write(obj.pdfUrl)
      ..writeByte(14)
      ..write(obj.billingAddress)
      ..writeByte(15)
      ..write(obj.metadata);
  }

  @override
  int get hashCode => typeId.hashCode;

  @override
  bool operator ==(Object other) =>
      identical(this, other) ||
      other is InvoiceModelAdapter &&
          runtimeType == other.runtimeType &&
          typeId == other.typeId;
}

class PaymentTypeAdapter extends TypeAdapter<PaymentType> {
  @override
  final int typeId = 71;

  @override
  PaymentType read(BinaryReader reader) {
    switch (reader.readByte()) {
      case 0:
        return PaymentType.coursePurchase;
      case 1:
        return PaymentType.subscription;
      case 2:
        return PaymentType.subscriptionRenewal;
      case 3:
        return PaymentType.oneTimePurchase;
      case 4:
        return PaymentType.refund;
      case 5:
        return PaymentType.partialRefund;
      case 6:
        return PaymentType.chargeback;
      case 7:
        return PaymentType.tip;
      case 8:
        return PaymentType.donation;
      case 9:
        return PaymentType.upgrade;
      case 10:
        return PaymentType.downgrade;
      default:
        return PaymentType.coursePurchase;
    }
  }

  @override
  void write(BinaryWriter writer, PaymentType obj) {
    switch (obj) {
      case PaymentType.coursePurchase:
        writer.writeByte(0);
        break;
      case PaymentType.subscription:
        writer.writeByte(1);
        break;
      case PaymentType.subscriptionRenewal:
        writer.writeByte(2);
        break;
      case PaymentType.oneTimePurchase:
        writer.writeByte(3);
        break;
      case PaymentType.refund:
        writer.writeByte(4);
        break;
      case PaymentType.partialRefund:
        writer.writeByte(5);
        break;
      case PaymentType.chargeback:
        writer.writeByte(6);
        break;
      case PaymentType.tip:
        writer.writeByte(7);
        break;
      case PaymentType.donation:
        writer.writeByte(8);
        break;
      case PaymentType.upgrade:
        writer.writeByte(9);
        break;
      case PaymentType.downgrade:
        writer.writeByte(10);
        break;
    }
  }

  @override
  int get hashCode => typeId.hashCode;

  @override
  bool operator ==(Object other) =>
      identical(this, other) ||
      other is PaymentTypeAdapter &&
          runtimeType == other.runtimeType &&
          typeId == other.typeId;
}

class PaymentStatusAdapter extends TypeAdapter<PaymentStatus> {
  @override
  final int typeId = 72;

  @override
  PaymentStatus read(BinaryReader reader) {
    switch (reader.readByte()) {
      case 0:
        return PaymentStatus.pending;
      case 1:
        return PaymentStatus.processing;
      case 2:
        return PaymentStatus.completed;
      case 3:
        return PaymentStatus.failed;
      case 4:
        return PaymentStatus.cancelled;
      case 5:
        return PaymentStatus.refunded;
      case 6:
        return PaymentStatus.partiallyRefunded;
      case 7:
        return PaymentStatus.disputed;
      case 8:
        return PaymentStatus.expired;
      default:
        return PaymentStatus.pending;
    }
  }

  @override
  void write(BinaryWriter writer, PaymentStatus obj) {
    switch (obj) {
      case PaymentStatus.pending:
        writer.writeByte(0);
        break;
      case PaymentStatus.processing:
        writer.writeByte(1);
        break;
      case PaymentStatus.completed:
        writer.writeByte(2);
        break;
      case PaymentStatus.failed:
        writer.writeByte(3);
        break;
      case PaymentStatus.cancelled:
        writer.writeByte(4);
        break;
      case PaymentStatus.refunded:
        writer.writeByte(5);
        break;
      case PaymentStatus.partiallyRefunded:
        writer.writeByte(6);
        break;
      case PaymentStatus.disputed:
        writer.writeByte(7);
        break;
      case PaymentStatus.expired:
        writer.writeByte(8);
        break;
    }
  }

  @override
  int get hashCode => typeId.hashCode;

  @override
  bool operator ==(Object other) =>
      identical(this, other) ||
      other is PaymentStatusAdapter &&
          runtimeType == other.runtimeType &&
          typeId == other.typeId;
}

class PaymentMethodAdapter extends TypeAdapter<PaymentMethod> {
  @override
  final int typeId = 73;

  @override
  PaymentMethod read(BinaryReader reader) {
    switch (reader.readByte()) {
      case 0:
        return PaymentMethod.creditCard;
      case 1:
        return PaymentMethod.debitCard;
      case 2:
        return PaymentMethod.paypal;
      case 3:
        return PaymentMethod.applePay;
      case 4:
        return PaymentMethod.googlePay;
      case 5:
        return PaymentMethod.bankTransfer;
      case 6:
        return PaymentMethod.cryptocurrency;
      case 7:
        return PaymentMethod.wallet;
      case 8:
        return PaymentMethod.giftCard;
      case 9:
        return PaymentMethod.coupon;
      case 10:
        return PaymentMethod.other;
      default:
        return PaymentMethod.creditCard;
    }
  }

  @override
  void write(BinaryWriter writer, PaymentMethod obj) {
    switch (obj) {
      case PaymentMethod.creditCard:
        writer.writeByte(0);
        break;
      case PaymentMethod.debitCard:
        writer.writeByte(1);
        break;
      case PaymentMethod.paypal:
        writer.writeByte(2);
        break;
      case PaymentMethod.applePay:
        writer.writeByte(3);
        break;
      case PaymentMethod.googlePay:
        writer.writeByte(4);
        break;
      case PaymentMethod.bankTransfer:
        writer.writeByte(5);
        break;
      case PaymentMethod.cryptocurrency:
        writer.writeByte(6);
        break;
      case PaymentMethod.wallet:
        writer.writeByte(7);
        break;
      case PaymentMethod.giftCard:
        writer.writeByte(8);
        break;
      case PaymentMethod.coupon:
        writer.writeByte(9);
        break;
      case PaymentMethod.other:
        writer.writeByte(10);
        break;
    }
  }

  @override
  int get hashCode => typeId.hashCode;

  @override
  bool operator ==(Object other) =>
      identical(this, other) ||
      other is PaymentMethodAdapter &&
          runtimeType == other.runtimeType &&
          typeId == other.typeId;
}

class PaymentGatewayAdapter extends TypeAdapter<PaymentGateway> {
  @override
  final int typeId = 74;

  @override
  PaymentGateway read(BinaryReader reader) {
    switch (reader.readByte()) {
      case 0:
        return PaymentGateway.stripe;
      case 1:
        return PaymentGateway.paypal;
      case 2:
        return PaymentGateway.razorpay;
      case 3:
        return PaymentGateway.square;
      case 4:
        return PaymentGateway.braintree;
      case 5:
        return PaymentGateway.adyen;
      case 6:
        return PaymentGateway.worldpay;
      case 7:
        return PaymentGateway.authorize;
      case 8:
        return PaymentGateway.payu;
      case 9:
        return PaymentGateway.mollie;
      case 10:
        return PaymentGateway.flutterwave;
      case 11:
        return PaymentGateway.paystack;
      case 12:
        return PaymentGateway.other;
      default:
        return PaymentGateway.stripe;
    }
  }

  @override
  void write(BinaryWriter writer, PaymentGateway obj) {
    switch (obj) {
      case PaymentGateway.stripe:
        writer.writeByte(0);
        break;
      case PaymentGateway.paypal:
        writer.writeByte(1);
        break;
      case PaymentGateway.razorpay:
        writer.writeByte(2);
        break;
      case PaymentGateway.square:
        writer.writeByte(3);
        break;
      case PaymentGateway.braintree:
        writer.writeByte(4);
        break;
      case PaymentGateway.adyen:
        writer.writeByte(5);
        break;
      case PaymentGateway.worldpay:
        writer.writeByte(6);
        break;
      case PaymentGateway.authorize:
        writer.writeByte(7);
        break;
      case PaymentGateway.payu:
        writer.writeByte(8);
        break;
      case PaymentGateway.mollie:
        writer.writeByte(9);
        break;
      case PaymentGateway.flutterwave:
        writer.writeByte(10);
        break;
      case PaymentGateway.paystack:
        writer.writeByte(11);
        break;
      case PaymentGateway.other:
        writer.writeByte(12);
        break;
    }
  }

  @override
  int get hashCode => typeId.hashCode;

  @override
  bool operator ==(Object other) =>
      identical(this, other) ||
      other is PaymentGatewayAdapter &&
          runtimeType == other.runtimeType &&
          typeId == other.typeId;
}

class InvoiceStatusAdapter extends TypeAdapter<InvoiceStatus> {
  @override
  final int typeId = 77;

  @override
  InvoiceStatus read(BinaryReader reader) {
    switch (reader.readByte()) {
      case 0:
        return InvoiceStatus.draft;
      case 1:
        return InvoiceStatus.sent;
      case 2:
        return InvoiceStatus.paid;
      case 3:
        return InvoiceStatus.overdue;
      case 4:
        return InvoiceStatus.cancelled;
      case 5:
        return InvoiceStatus.refunded;
      default:
        return InvoiceStatus.draft;
    }
  }

  @override
  void write(BinaryWriter writer, InvoiceStatus obj) {
    switch (obj) {
      case InvoiceStatus.draft:
        writer.writeByte(0);
        break;
      case InvoiceStatus.sent:
        writer.writeByte(1);
        break;
      case InvoiceStatus.paid:
        writer.writeByte(2);
        break;
      case InvoiceStatus.overdue:
        writer.writeByte(3);
        break;
      case InvoiceStatus.cancelled:
        writer.writeByte(4);
        break;
      case InvoiceStatus.refunded:
        writer.writeByte(5);
        break;
    }
  }

  @override
  int get hashCode => typeId.hashCode;

  @override
  bool operator ==(Object other) =>
      identical(this, other) ||
      other is InvoiceStatusAdapter &&
          runtimeType == other.runtimeType &&
          typeId == other.typeId;
}
