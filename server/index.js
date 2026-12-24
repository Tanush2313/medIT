import 'dotenv/config';
import express from 'express';
import http from 'node:http';
import path from 'node:path';
import fs from 'node:fs';
import crypto from 'node:crypto';
import { fileURLToPath, pathToFileURL } from 'node:url';
import cors from 'cors';
import multer from 'multer';
import { Server as SocketIOServer } from 'socket.io';
import {
  initDatabase,
  getDbMode,
  getAllData,
  getProducts,
  createProduct,
  updateProductById,
  deleteProductById,
  getOrders,
  getOrderById,
  saveNewOrderAndDecrementStock,
  updateOrderById,
  updatePharmacyToggle,
  updatePartnerStatusById,
  resetAllData,
  findCustomerByEmail,
  findCustomerByPhone,
  findCustomerByIdentifier,
  findCustomerById,
  createCustomer,
  updateCustomerById,
} from './db.js';
import {
  hashPassword,
  verifyPassword,
  signJwt,
  verifyJwt,
  sanitizeCustomer,
} from './auth.js';
import {
  issueOtp,
  verifyOtpCode,
  normalizeTarget,
  getOtpProviderStatus,
  inspectEmailHealth,
} from './otp.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const UPLOADS_DIR = path.join(__dirname, 'uploads', 'prescriptions');
fs.mkdirSync(UPLOADS_DIR, { recursive: true });

const PORT = Number(process.env.PORT || 5001);
const DELIVERY_FEE = 29;
const FREE_DELIVERY_THRESHOLD = 499;

const app = express();
const server = http.createServer(app);
let io = new SocketIOServer(server, {
  cors: { origin: '*', methods: ['GET', 'POST', 'PATCH', 'DELETE'] },
});

export function attachSocketIO(httpServer) {
  if (!httpServer) return io;
  io = new SocketIOServer(httpServer, {
    cors: { origin: '*', methods: ['GET', 'POST', 'PATCH', 'DELETE'] },
  });
  io.on('connection', (socket) => {
    socket.emit('connected', { dbMode: getDbMode() });
  });
  return io;
}

app.use(cors());
app.use(express.json({ limit: '5mb' }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOADS_DIR),
  filename: (_req, file, cb) => {
    const safeName = file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_');
    cb(null, `rx_${Date.now()}_${safeName}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
});

function hasRazorpayKeys() {
  return Boolean(process.env.RAZORPAY_KEY_ID?.trim() && process.env.RAZORPAY_KEY_SECRET?.trim());
}

// Health & Bootstrap
app.get('/api/v1/health', async (_req, res) => {
  const otpProviders = getOtpProviderStatus();
  const email = await inspectEmailHealth();
  res.json({
    ok: true,
    service: 'MedIT Backend API',
    dbMode: getDbMode(),
    razorpayConfigured: hasRazorpayKeys(),
    email,
    otpProviders,
  });
});

// Send OTP (Email or Phone)
app.post('/api/v1/auth/otp/send', async (req, res) => {
  try {
    const { target, targetType = 'email', purpose = 'login' } = req.body || {};
    if (!['email', 'phone'].includes(targetType)) {
      return res.status(400).json({ error: 'targetType must be "email" or "phone".' });
    }
    if (!['signup', 'login', 'reset', 'verify'].includes(purpose)) {
      return res.status(400).json({ error: 'Invalid OTP purpose.' });
    }

    const normalized = normalizeTarget(target, targetType);
    const existing =
      targetType === 'phone'
        ? await findCustomerByPhone(normalized)
        : await findCustomerByEmail(normalized);

    if (purpose === 'signup' && existing) {
      return res.status(409).json({
        error: `An account with this ${targetType} already exists. Please sign in instead.`,
      });
    }
    if ((purpose === 'login' || purpose === 'reset') && !existing) {
      return res.status(404).json({
        error: `No registered account found for this ${targetType}. Please create an account first.`,
      });
    }

    const result = await issueOtp({ target: normalized, targetType, purpose });
    res.json({
      ok: true,
      ...result,
      message: `6-digit verification code sent to ${normalized} via ${result.provider}. Valid for 5 minutes.`,
    });
  } catch (err) {
    res.status(err.status || 400).json({ error: err.message || 'Could not send OTP.' });
  }
});

// Verify OTP (returns short-lived verification token)
app.post('/api/v1/auth/otp/verify', async (req, res) => {
  const { target, targetType = 'email', purpose = 'signup', otp } = req.body || {};
  const check = await verifyOtpCode({ target, targetType, purpose, otp });
  if (!check.ok) {
    return res.status(400).json({ error: check.error });
  }
  const verificationToken = signJwt({
    verifiedTarget: check.normalized,
    targetType,
    purpose,
  });
  res.json({ ok: true, verificationToken, verifiedTarget: check.normalized });
});

// Authentication Middleware
async function requireCustomerAuth(req, res, next) {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  const payload = verifyJwt(token);
  if (!payload?.sub) {
    return res.status(401).json({ error: 'Authentication required. Please sign in.' });
  }
  const customer = await findCustomerById(payload.sub);
  if (!customer) {
    return res.status(401).json({ error: 'Customer session no longer valid.' });
  }
  req.customer = customer;
  next();
}

// Customer Registration (OTP-verified)
app.post('/api/v1/auth/register', async (req, res) => {
  const {
    name,
    email,
    phone,
    password,
    city,
    verifyChannel = 'email',
    otp,
    verificationToken,
  } = req.body || {};

  if (!name?.trim() || !email?.trim() || !phone?.trim() || !password) {
    return res.status(400).json({ error: 'Name, email, mobile number, and password are required.' });
  }
  if (String(password).length < 6) {
    return res.status(400).json({ error: 'Password must be at least 6 characters.' });
  }

  const normalizedEmail = normalizeTarget(email, 'email');
  const normalizedPhone = normalizeTarget(phone, 'phone');

  if (!/^\d{10}$/.test(normalizedPhone)) {
    return res.status(400).json({ error: 'Enter a valid 10-digit mobile number.' });
  }

  const existingByEmail = await findCustomerByEmail(normalizedEmail);
  if (existingByEmail) {
    return res.status(409).json({
      error: 'An account with this email already exists. Please sign in.',
    });
  }
  const existingByPhone = await findCustomerByPhone(normalizedPhone);
  if (existingByPhone) {
    return res.status(409).json({
      error: 'An account with this mobile number already exists. Please sign in.',
    });
  }

  // Enforce OTP verification via verificationToken OR inline otp
  const expectedTarget = verifyChannel === 'phone' ? normalizedPhone : normalizedEmail;
  let verifiedChannelOk = false;

  if (verificationToken) {
    const decoded = verifyJwt(verificationToken);
    if (
      decoded &&
      decoded.purpose === 'signup' &&
      decoded.targetType === verifyChannel &&
      decoded.verifiedTarget === expectedTarget
    ) {
      verifiedChannelOk = true;
    }
  } else if (otp) {
    const check = await verifyOtpCode({
      target: expectedTarget,
      targetType: verifyChannel,
      purpose: 'signup',
      otp,
    });
    if (!check.ok) {
      return res.status(400).json({ error: check.error });
    }
    verifiedChannelOk = true;
  }

  if (!verifiedChannelOk) {
    return res.status(400).json({
      error: `Please verify your ${verifyChannel === 'phone' ? 'mobile number' : 'email'} with the 6-digit OTP first.`,
    });
  }

  const newCustomer = {
    id: `CUST-${Date.now().toString().slice(-5)}`,
    name: name.trim(),
    email: normalizedEmail,
    phone: normalizedPhone,
    passwordHash: hashPassword(password),
    emailVerified: verifyChannel === 'email',
    phoneVerified: verifyChannel === 'phone',
    city: city?.trim() || 'Bengaluru',
    joinedAt: new Date().toISOString(),
    ordersCount: 0,
    addresses: [],
  };

  const saved = await createCustomer(newCustomer);
  const safeUser = sanitizeCustomer(saved);
  const token = signJwt({ sub: safeUser.id, email: safeUser.email });
  io.emit('catalog:updated');
  res.status(201).json({ token, user: safeUser });
});

// Passwordless OTP Login (Email or Phone)
app.post('/api/v1/auth/login-otp', async (req, res) => {
  const { target, targetType = 'email', otp } = req.body || {};
  const check = await verifyOtpCode({ target, targetType, purpose: 'login', otp });
  if (!check.ok) {
    return res.status(400).json({ error: check.error });
  }

  const customer =
    targetType === 'phone'
      ? await findCustomerByPhone(check.normalized)
      : await findCustomerByEmail(check.normalized);

  if (!customer) {
    return res.status(404).json({
      error: 'No account found for this credential. Please sign up first.',
    });
  }

  // Mark channel as verified upon successful OTP login
  const updates =
    targetType === 'phone' ? { phoneVerified: true } : { emailVerified: true };
  const updated = await updateCustomerById(customer.id, updates);

  const safeUser = sanitizeCustomer(updated || customer);
  const token = signJwt({ sub: safeUser.id, email: safeUser.email });
  res.json({ token, user: safeUser });
});

// Customer Login (Email or Phone + Password)
app.post('/api/v1/auth/login', async (req, res) => {
  const { email, identifier, password } = req.body || {};
  const loginId = (identifier || email || '').trim();
  if (!loginId || !password) {
    return res.status(400).json({ error: 'Email or phone number and password are required.' });
  }
  const customer = await findCustomerByIdentifier(loginId);
  if (!customer) {
    return res.status(401).json({
      error: 'No account found with this email or mobile number. Please sign up first.',
    });
  }
  const isValid = verifyPassword(password, customer.passwordHash);
  if (!isValid) {
    return res.status(401).json({ error: 'Incorrect credentials. Try signing in with OTP or resetting password.' });
  }
  const safeUser = sanitizeCustomer(customer);
  const token = signJwt({ sub: safeUser.id, email: safeUser.email });
  res.json({ token, user: safeUser });
});

// Verify secondary contact (email or phone) for logged-in customer
app.post('/api/v1/auth/verify-contact', requireCustomerAuth, async (req, res) => {
  const { targetType = 'phone', otp } = req.body || {};
  const target = targetType === 'phone' ? req.customer.phone : req.customer.email;
  const check = await verifyOtpCode({ target, targetType, purpose: 'verify', otp });
  if (!check.ok) {
    return res.status(400).json({ error: check.error });
  }
  const updates =
    targetType === 'phone' ? { phoneVerified: true } : { emailVerified: true };
  const updated = await updateCustomerById(req.customer.id, updates);
  res.json({ ok: true, user: sanitizeCustomer(updated) });
});

// Current Authenticated Customer
app.get('/api/v1/auth/me', requireCustomerAuth, (req, res) => {
  res.json({ user: sanitizeCustomer(req.customer) });
});

// Update Customer Profile
app.patch('/api/v1/auth/profile', requireCustomerAuth, async (req, res) => {
  const { name, phone, city } = req.body || {};
  const updates = {};
  if (name?.trim()) updates.name = name.trim();
  if (phone?.trim()) {
    const digits = phone.replace(/\D/g, '').slice(-10);
    if (digits && digits !== req.customer.phone) {
      updates.phone = digits;
      updates.phoneVerified = false;
    }
  }
  if (city?.trim()) updates.city = city.trim();

  const updated = await updateCustomerById(req.customer.id, updates);
  res.json({ user: sanitizeCustomer(updated) });
});

// Save Customer Addresses
app.put('/api/v1/auth/addresses', requireCustomerAuth, async (req, res) => {
  const addresses = Array.isArray(req.body?.addresses) ? req.body.addresses : [];
  const updated = await updateCustomerById(req.customer.id, { addresses });
  res.json({ user: sanitizeCustomer(updated) });
});

// Reset Password (OTP-verified)
app.post('/api/v1/auth/reset-password', async (req, res) => {
  const { target, email, targetType = 'email', otp, newPassword } = req.body || {};
  const loginTarget = target || email;
  if (!loginTarget?.trim() || !newPassword || String(newPassword).length < 6) {
    return res.status(400).json({
      error: 'Registered email/phone, OTP, and a new password (min 6 characters) are required.',
    });
  }

  const check = await verifyOtpCode({
    target: loginTarget,
    targetType,
    purpose: 'reset',
    otp,
  });
  if (!check.ok) {
    return res.status(400).json({ error: check.error });
  }

  const customer =
    targetType === 'phone'
      ? await findCustomerByPhone(check.normalized)
      : await findCustomerByEmail(check.normalized);

  if (!customer) {
    return res.status(404).json({ error: 'No registered account found for this credential.' });
  }

  await updateCustomerById(customer.id, {
    passwordHash: hashPassword(newPassword),
  });
  res.json({ ok: true, message: 'Password updated successfully.' });
});

app.get('/api/v1/bootstrap', async (_req, res) => {
  const data = await getAllData();
  res.json({
    ...data,
    dbMode: getDbMode(),
    razorpayConfigured: hasRazorpayKeys(),
    razorpayKeyId: process.env.RAZORPAY_KEY_ID || '',
  });
});

// Products CRUD
app.get('/api/v1/products', async (_req, res) => {
  res.json(await getProducts());
});

app.post('/api/v1/products', async (req, res) => {
  const body = req.body;
  if (!body?.name || body.price === undefined) {
    return res.status(400).json({ error: 'Product name and price are required.' });
  }
  const product = {
    ...body,
    id: body.id || `QM-${Math.floor(700 + Math.random() * 299)}`,
    price: Number(body.price),
    mrp: Number(body.mrp || body.price),
    stock: Number(body.stock || 0),
    lowStockThreshold: Number(body.lowStockThreshold || 10),
  };
  const created = await createProduct(product);
  io.emit('catalog:updated');
  res.status(201).json(created);
});

app.patch('/api/v1/products/:id', async (req, res) => {
  const updated = await updateProductById(req.params.id, req.body);
  if (!updated) return res.status(404).json({ error: 'Product not found.' });
  io.emit('catalog:updated');
  res.json(updated);
});

app.post('/api/v1/products/:id/restock', async (req, res) => {
  const units = Number(req.body?.units || 25);
  const list = await getProducts();
  const current = list.find((p) => p.id === req.params.id);
  if (!current) return res.status(404).json({ error: 'Product not found.' });
  const updated = await updateProductById(req.params.id, {
    stock: Math.max(0, current.stock + units),
  });
  io.emit('catalog:updated');
  res.json(updated);
});

app.delete('/api/v1/products/:id', async (req, res) => {
  await deleteProductById(req.params.id);
  io.emit('catalog:updated');
  res.json({ ok: true });
});

// Real Prescription File Upload
app.post('/api/v1/prescriptions/upload', upload.single('prescription'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No prescription file uploaded.' });
  }
  res.status(201).json({
    name: req.file.originalname,
    storedFilename: req.file.filename,
    url: `/uploads/prescriptions/${req.file.filename}`,
    size: `${Math.max(1, Math.round(req.file.size / 1024))} KB`,
    uploadedAt: new Date().toISOString(),
    notes: 'Uploaded to MedIT server — awaiting licensed pharmacist verification.',
  });
});

// Razorpay Order Creation & Signature Verification
app.post('/api/v1/payments/razorpay/order', async (req, res) => {
  if (!hasRazorpayKeys()) {
    return res.status(400).json({
      error: 'RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET are not configured on server.',
    });
  }

  const amountPaise = Math.round(Number(req.body?.amount || 0) * 100);
  if (amountPaise <= 0) {
    return res.status(400).json({ error: 'Invalid payment amount.' });
  }

  const auth = Buffer.from(
    `${process.env.RAZORPAY_KEY_ID}:${process.env.RAZORPAY_KEY_SECRET}`
  ).toString('base64');

  const rzpResp = await fetch('https://api.razorpay.com/v1/orders', {
    method: 'POST',
    headers: {
      Authorization: `Basic ${auth}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      amount: amountPaise,
      currency: 'INR',
      receipt: `rcpt_${Date.now()}`,
    }),
  });

  const data = await rzpResp.json();
  if (!rzpResp.ok) {
    return res.status(400).json({ error: data?.error?.description || 'Razorpay order failed.' });
  }
  res.json({ ...data, keyId: process.env.RAZORPAY_KEY_ID });
});

app.post('/api/v1/payments/razorpay/verify', (req, res) => {
  if (!hasRazorpayKeys()) {
    return res.status(400).json({ error: 'Razorpay not configured.' });
  }
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body || {};
  const expected = crypto
    .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
    .update(`${razorpay_order_id}|${razorpay_payment_id}`)
    .digest('hex');

  if (expected !== razorpay_signature) {
    return res.status(400).json({ ok: false, error: 'Invalid payment signature.' });
  }
  res.json({ ok: true });
});

// Real Orders API
app.get('/api/v1/orders', async (_req, res) => {
  res.json(await getOrders());
});

app.get('/api/v1/orders/:id', async (req, res) => {
  const order = await getOrderById(req.params.id);
  if (!order) return res.status(404).json({ error: 'Order not found.' });
  res.json(order);
});

app.post('/api/v1/orders', async (req, res) => {
  const {
    customer,
    deliveryAddress,
    items,
    paymentMethod,
    paymentStatus,
    razorpayPaymentId,
    razorpayOrderId,
    prescriptionFile,
    estimatedWindow,
  } = req.body || {};

  if (!customer?.name || !customer?.phone) {
    return res.status(400).json({ error: 'Customer name and phone number are required.' });
  }
  if (!deliveryAddress?.line1 || !deliveryAddress?.area || !deliveryAddress?.pincode) {
    return res.status(400).json({ error: 'Complete delivery address is required.' });
  }
  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: 'Order must contain at least one item.' });
  }

  const allData = await getAllData();
  const catalog = allData.products;

  // Authoritative server-side item lookup, stock validation & price computation
  const verifiedItems = [];
  let subtotal = 0;
  let requiresPrescription = false;

  for (const reqItem of items) {
    const productId = reqItem.productId || reqItem.id;
    const product = catalog.find((p) => p.id === productId);
    if (!product) {
      return res.status(400).json({ error: `Product ${productId} no longer exists.` });
    }
    const qty = Math.max(1, Number(reqItem.quantity || 1));
    if (product.stock < qty) {
      return res.status(400).json({
        error: `Insufficient stock for ${product.name} (${product.stock} available).`,
      });
    }
    if (product.requiresPrescription) requiresPrescription = true;

    subtotal += product.price * qty;
    verifiedItems.push({
      productId: product.id,
      name: product.name,
      price: product.price,
      quantity: qty,
      requiresPrescription: product.requiresPrescription,
      visualType: product.visualType,
      image: product.image,
    });
  }

  if (requiresPrescription && !prescriptionFile?.name) {
    return res.status(400).json({
      error: 'A valid prescription upload is required for prescription medicines.',
    });
  }

  const deliveryFee = subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_FEE;
  const totalAmount = subtotal + deliveryFee;

  const activePharmacy =
    allData.pharmacies.find((ph) => ph.status === 'Active') || allData.pharmacies[0];
  const availablePartner =
    allData.deliveryPartners.find((dp) => dp.status === 'Active') ||
    allData.deliveryPartners[0];

  const now = new Date().toISOString();
  const orderId = `ORD-${Math.floor(91000 + Math.random() * 8999)}`;

  const newOrder = {
    id: orderId,
    customerId: customer.id || 'GUEST',
    customerName: customer.name.trim(),
    customerPhone: customer.phone.trim(),
    deliveryAddress,
    pharmacyId: activePharmacy.id,
    pharmacyName: activePharmacy.name,
    pharmacyAddress: `${activePharmacy.area} ${activePharmacy.pincode}`,
    deliveryPartnerId: availablePartner.id,
    deliveryPartnerName: availablePartner.name,
    items: verifiedItems,
    subtotal,
    deliveryFee,
    totalAmount,
    paymentMethod: paymentMethod || 'Cash on Delivery',
    paymentStatus:
      paymentStatus ||
      (String(paymentMethod).includes('Cash') ? 'Pay on Delivery' : 'Paid'),
    razorpayPaymentId: razorpayPaymentId || undefined,
    razorpayOrderId: razorpayOrderId || undefined,
    requiresPrescription,
    prescriptionStatus: requiresPrescription ? 'PENDING_REVIEW' : 'NOT_REQUIRED',
    prescriptionFile: requiresPrescription ? prescriptionFile : null,
    status: 'ORDER_PLACED',
    estimatedWindow: requiresPrescription
      ? `${estimatedWindow || '30–40 mins (est.)'} (post Rx verification)`
      : estimatedWindow || '25–35 mins (est.)',
    createdAt: now,
    updatedAt: now,
  };

  const saved = await saveNewOrderAndDecrementStock(newOrder);
  io.emit('order:created', saved);
  io.emit('catalog:updated');
  res.status(201).json(saved);
});

app.patch('/api/v1/orders/:id/status', async (req, res) => {
  const { status } = req.body || {};
  if (!status) return res.status(400).json({ error: 'Status is required.' });

  const existing = await getOrderById(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Order not found.' });

  if (
    existing.requiresPrescription &&
    existing.prescriptionStatus !== 'APPROVED' &&
    status !== 'ORDER_PLACED'
  ) {
    return res.status(403).json({
      error: 'Prescription must be approved by a licensed pharmacist before advancing this order.',
    });
  }

  const updated = await updateOrderById(req.params.id, (order) => ({
    ...order,
    status,
    updatedAt: new Date().toISOString(),
    estimatedWindow: status === 'DELIVERED' ? 'Delivered' : order.estimatedWindow,
  }));

  io.emit('order:updated', updated);
  res.json(updated);
});

app.patch('/api/v1/orders/:id/verify-rx', async (req, res) => {
  const { decision, notes } = req.body || {};
  if (!['APPROVED', 'REJECTED'].includes(decision)) {
    return res.status(400).json({ error: 'Decision must be APPROVED or REJECTED.' });
  }

  const updated = await updateOrderById(req.params.id, (order) => ({
    ...order,
    prescriptionStatus: decision,
    status:
      decision === 'APPROVED' && order.status === 'ORDER_PLACED'
        ? 'PHARMACY_CONFIRMED'
        : order.status,
    prescriptionFile: {
      ...(order.prescriptionFile || {}),
      notes:
        notes ||
        (decision === 'APPROVED'
          ? 'Verified by licensed pharmacist.'
          : 'Prescription unclear or invalid. Please contact pharmacy.'),
      reviewedAt: new Date().toISOString(),
    },
    updatedAt: new Date().toISOString(),
  }));

  if (!updated) return res.status(404).json({ error: 'Order not found.' });
  io.emit('order:updated', updated);
  res.json(updated);
});

app.patch('/api/v1/orders/:id/assign-partner', async (req, res) => {
  const { partnerId } = req.body || {};
  const allData = await getAllData();
  const partner = allData.deliveryPartners.find((p) => p.id === partnerId);
  if (!partner) return res.status(404).json({ error: 'Delivery partner not found.' });

  const updated = await updateOrderById(req.params.id, (order) => ({
    ...order,
    deliveryPartnerId: partner.id,
    deliveryPartnerName: partner.name,
    updatedAt: new Date().toISOString(),
  }));

  if (!updated) return res.status(404).json({ error: 'Order not found.' });
  io.emit('order:updated', updated);
  res.json(updated);
});

app.patch('/api/v1/pharmacies/:id/toggle', async (req, res) => {
  const updated = await updatePharmacyToggle(req.params.id);
  if (!updated) return res.status(404).json({ error: 'Pharmacy not found.' });
  res.json(updated);
});

app.patch('/api/v1/partners/:id/status', async (req, res) => {
  const updated = await updatePartnerStatusById(req.params.id, req.body?.status);
  if (!updated) return res.status(404).json({ error: 'Partner not found.' });
  res.json(updated);
});

app.post('/api/v1/admin/reset', async (_req, res) => {
  const seed = await resetAllData();
  io.emit('catalog:updated');
  res.json(seed);
});

// Global Express error handler so API errors always return JSON
app.use((err, _req, res, _next) => {
  console.error('[MedIT API Error]', err);
  res.status(err?.status || 500).json({
    error: err?.message || 'Internal server error.',
  });
});

io.on('connection', (socket) => {
  socket.emit('connected', { dbMode: getDbMode() });
});

export { app, initDatabase };

const isMain =
  process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;

if (isMain) {
  initDatabase().then(() => {
    server.listen(PORT, () => {
      console.log(`MedIT Backend API + Socket.IO listening on http://localhost:${PORT}`);
    });
  });
}
