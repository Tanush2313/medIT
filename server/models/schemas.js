import mongoose from 'mongoose';

const productSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    category: { type: String, required: true },
    price: { type: Number, required: true },
    mrp: { type: Number, required: true },
    packSize: String,
    manufacturer: String,
    requiresPrescription: { type: Boolean, default: false },
    scheduleType: String,
    stock: { type: Number, default: 0 },
    lowStockThreshold: { type: Number, default: 10 },
    visualType: String,
    image: String,
    popular: Boolean,
    featured: Boolean,
    description: String,
    usageInfo: String,
    storageInfo: String,
  },
  { timestamps: true }
);

const orderSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true },
    customerId: String,
    customerName: { type: String, required: true },
    customerPhone: { type: String, required: true },
    deliveryAddress: {
      label: String,
      line1: String,
      area: String,
      city: String,
      pincode: String,
      lat: Number,
      lng: Number,
    },
    pharmacyId: String,
    pharmacyName: String,
    pharmacyAddress: String,
    deliveryPartnerId: String,
    deliveryPartnerName: String,
    items: [
      {
        productId: String,
        name: String,
        price: Number,
        quantity: Number,
        requiresPrescription: Boolean,
        visualType: String,
        image: String,
      },
    ],
    subtotal: Number,
    deliveryFee: Number,
    totalAmount: Number,
    paymentMethod: String,
    paymentStatus: String,
    razorpayPaymentId: String,
    razorpayOrderId: String,
    requiresPrescription: Boolean,
    prescriptionStatus: {
      type: String,
      enum: ['NOT_REQUIRED', 'PENDING_REVIEW', 'APPROVED', 'REJECTED'],
      default: 'NOT_REQUIRED',
    },
    prescriptionFile: {
      name: String,
      url: String,
      size: String,
      uploadedAt: String,
      notes: String,
      reviewedAt: String,
    },
    status: {
      type: String,
      default: 'ORDER_PLACED',
    },
    estimatedWindow: String,
    createdAt: String,
    updatedAt: String,
  },
  { timestamps: false }
);

const customerSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    phone: { type: String, required: true },
    passwordHash: { type: String, required: true },
    emailVerified: { type: Boolean, default: false },
    phoneVerified: { type: Boolean, default: false },
    city: { type: String, default: 'Bengaluru' },
    joinedAt: String,
    ordersCount: { type: Number, default: 0 },
    addresses: [
      {
        id: String,
        label: String,
        line1: String,
        area: String,
        city: String,
        pincode: String,
        lat: Number,
        lng: Number,
        isDefault: Boolean,
      },
    ],
  },
  { timestamps: false }
);

const otpSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true },
    hash: { type: String, required: true },
    expiresAt: { type: Number, required: true },
    expiresAtDate: { type: Date, required: true, expires: 0 },
    lastSentAt: { type: Number, required: true },
    attempts: { type: Number, default: 0 },
    requestTimestamps: { type: [Number], default: [] },
  },
  { timestamps: false }
);

export const ProductModel =
  mongoose.models.Product || mongoose.model('Product', productSchema);
export const OrderModel =
  mongoose.models.Order || mongoose.model('Order', orderSchema);
export const CustomerModel =
  mongoose.models.Customer || mongoose.model('Customer', customerSchema);
export const OtpModel =
  mongoose.models.Otp || mongoose.model('Otp', otpSchema);
