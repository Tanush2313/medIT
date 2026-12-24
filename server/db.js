import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import mongoose from 'mongoose';
import {
  INITIAL_PRODUCTS,
  INITIAL_ORDERS,
  INITIAL_PHARMACIES,
  INITIAL_DELIVERY_PARTNERS,
  INITIAL_CUSTOMERS,
} from '../src/data/mockData.js';
import { ProductModel, OrderModel, CustomerModel, OtpModel } from './models/schemas.js';
import { hashPassword, sanitizeCustomer } from './auth.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');

let useMongo = false;

function getSeedState() {
  const defaultPasswordHash = hashPassword('medit123');
  return {
    products: structuredClone(INITIAL_PRODUCTS),
    orders: structuredClone(INITIAL_ORDERS),
    pharmacies: structuredClone(INITIAL_PHARMACIES),
    deliveryPartners: structuredClone(INITIAL_DELIVERY_PARTNERS),
    customers: structuredClone(INITIAL_CUSTOMERS).map((c) => ({
      ...c,
      email: c.email.toLowerCase(),
      passwordHash: defaultPasswordHash,
    })),
    otps: {},
  };
}

function readDiskDb() {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(DB_FILE)) {
    const seed = getSeedState();
    fs.writeFileSync(DB_FILE, JSON.stringify(seed, null, 2));
    return seed;
  }
  const raw = fs.readFileSync(DB_FILE, 'utf8');
  const parsed = JSON.parse(raw);
  // Ensure any legacy seeded customers have a passwordHash
  let mutated = false;
  parsed.customers = (parsed.customers || []).map((c) => {
    if (!c.passwordHash) {
      mutated = true;
      return { ...c, email: c.email.toLowerCase(), passwordHash: hashPassword('medit123') };
    }
    return c;
  });
  if (mutated) writeDiskDb(parsed);
  return parsed;
}

function writeDiskDb(data) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
}

export async function initDatabase() {
  const mongoUri = process.env.MONGODB_URI?.trim();
  if (mongoUri) {
    try {
      await mongoose.connect(mongoUri);
      useMongo = true;
      const prodCount = await ProductModel.countDocuments();
      if (prodCount === 0) {
        await ProductModel.insertMany(INITIAL_PRODUCTS);
      }
      const orderCount = await OrderModel.countDocuments();
      if (orderCount === 0) {
        await OrderModel.insertMany(INITIAL_ORDERS);
      }
      const customerCount = await CustomerModel.countDocuments();
      if (customerCount === 0) {
        await CustomerModel.insertMany(getSeedState().customers);
      }
      console.log('Connected to MongoDB database');
      return 'mongodb';
    } catch (err) {
      console.warn('MongoDB connection failed, falling back to local disk DB:', err.message);
      useMongo = false;
    }
  }
  readDiskDb();
  console.log(`Using persistent local JSON store at ${DB_FILE}`);
  return 'local-json';
}

export function getDbMode() {
  return useMongo ? 'mongodb' : 'local-json';
}

export async function getAllData() {
  const disk = readDiskDb();
  if (!useMongo) {
    return {
      ...disk,
      customers: (disk.customers || []).map(sanitizeCustomer),
    };
  }

  const [products, orders, customers] = await Promise.all([
    ProductModel.find().lean(),
    OrderModel.find().sort({ createdAt: -1 }).lean(),
    CustomerModel.find().lean(),
  ]);
  return {
    products,
    orders,
    pharmacies: disk.pharmacies,
    deliveryPartners: disk.deliveryPartners,
    customers: customers.map(sanitizeCustomer),
  };
}

export async function findCustomerByEmail(email) {
  const normalized = String(email || '').trim().toLowerCase();
  if (!normalized) return null;
  if (useMongo) {
    return CustomerModel.findOne({ email: normalized }).lean();
  }
  return (
    readDiskDb().customers.find((c) => c.email.toLowerCase() === normalized) || null
  );
}

export async function findCustomerByPhone(phone) {
  const digits = String(phone || '').replace(/\D/g, '').slice(-10);
  if (digits.length !== 10) return null;
  if (useMongo) {
    return CustomerModel.findOne({ phone: digits }).lean();
  }
  return (
    readDiskDb().customers.find(
      (c) => String(c.phone || '').replace(/\D/g, '').slice(-10) === digits
    ) || null
  );
}

export async function findCustomerByIdentifier(identifier, typeHint) {
  const raw = String(identifier || '').trim();
  if (!raw) return null;
  if (typeHint === 'phone' || (!raw.includes('@') && /^\+?[\d\s-]{10,}$/.test(raw))) {
    return findCustomerByPhone(raw);
  }
  return findCustomerByEmail(raw);
}

export async function findCustomerById(customerId) {
  if (!customerId) return null;
  if (useMongo) {
    return CustomerModel.findOne({ id: customerId }).lean();
  }
  return readDiskDb().customers.find((c) => c.id === customerId) || null;
}

export async function createCustomer(customerDoc) {
  if (useMongo) {
    const created = await CustomerModel.create(customerDoc);
    return created.toObject();
  }
  const db = readDiskDb();
  db.customers.unshift(customerDoc);
  writeDiskDb(db);
  return customerDoc;
}

export async function updateCustomerById(customerId, updates) {
  if (useMongo) {
    return CustomerModel.findOneAndUpdate({ id: customerId }, updates, { new: true }).lean();
  }
  const db = readDiskDb();
  const idx = db.customers.findIndex((c) => c.id === customerId);
  if (idx === -1) return null;
  db.customers[idx] = { ...db.customers[idx], ...updates };
  writeDiskDb(db);
  return db.customers[idx];
}

export async function getProducts() {
  if (useMongo) return ProductModel.find().lean();
  return readDiskDb().products;
}

export async function createProduct(payload) {
  if (useMongo) {
    const doc = await ProductModel.create(payload);
    return doc.toObject();
  }
  const db = readDiskDb();
  db.products.unshift(payload);
  writeDiskDb(db);
  return payload;
}

export async function updateProductById(productId, updates) {
  if (useMongo) {
    return ProductModel.findOneAndUpdate({ id: productId }, updates, { new: true }).lean();
  }
  const db = readDiskDb();
  const idx = db.products.findIndex((p) => p.id === productId);
  if (idx === -1) return null;
  db.products[idx] = { ...db.products[idx], ...updates };
  writeDiskDb(db);
  return db.products[idx];
}

export async function deleteProductById(productId) {
  if (useMongo) {
    await ProductModel.deleteOne({ id: productId });
    return true;
  }
  const db = readDiskDb();
  db.products = db.products.filter((p) => p.id !== productId);
  writeDiskDb(db);
  return true;
}

export async function getOrders() {
  if (useMongo) return OrderModel.find().sort({ createdAt: -1 }).lean();
  return readDiskDb().orders;
}

export async function getOrderById(orderId) {
  if (useMongo) return OrderModel.findOne({ id: orderId }).lean();
  return readDiskDb().orders.find((o) => o.id === orderId) || null;
}

export async function saveNewOrderAndDecrementStock(newOrder) {
  if (useMongo) {
    const created = await OrderModel.create(newOrder);
    for (const item of newOrder.items) {
      await ProductModel.updateOne(
        { id: item.productId },
        { $inc: { stock: -item.quantity } }
      );
    }
    if (newOrder.customerId && newOrder.customerId !== 'GUEST') {
      await CustomerModel.updateOne(
        { id: newOrder.customerId },
        { $inc: { ordersCount: 1 } }
      );
    }
    return created.toObject();
  }
  const db = readDiskDb();
  db.orders.unshift(newOrder);
  db.products = db.products.map((p) => {
    const ordered = newOrder.items.find((i) => i.productId === p.id);
    if (!ordered) return p;
    return { ...p, stock: Math.max(0, p.stock - ordered.quantity) };
  });
  if (newOrder.customerId && newOrder.customerId !== 'GUEST') {
    db.customers = db.customers.map((c) =>
      c.id === newOrder.customerId
        ? { ...c, ordersCount: (c.ordersCount || 0) + 1 }
        : c
    );
  }
  writeDiskDb(db);
  return newOrder;
}

export async function updateOrderById(orderId, updater) {
  if (useMongo) {
    const current = await OrderModel.findOne({ id: orderId }).lean();
    if (!current) return null;
    const next = updater(current);
    return OrderModel.findOneAndUpdate({ id: orderId }, next, { new: true }).lean();
  }
  const db = readDiskDb();
  const idx = db.orders.findIndex((o) => o.id === orderId);
  if (idx === -1) return null;
  db.orders[idx] = updater(db.orders[idx]);
  writeDiskDb(db);
  return db.orders[idx];
}

export async function updatePharmacyToggle(pharmacyId) {
  const db = readDiskDb();
  const idx = db.pharmacies.findIndex((ph) => ph.id === pharmacyId);
  if (idx === -1) return null;
  db.pharmacies[idx].status =
    db.pharmacies[idx].status === 'Active' ? 'Verification Pending' : 'Active';
  writeDiskDb(db);
  return db.pharmacies[idx];
}

export async function updatePartnerStatusById(partnerId, status) {
  const db = readDiskDb();
  const idx = db.deliveryPartners.findIndex((dp) => dp.id === partnerId);
  if (idx === -1) return null;
  db.deliveryPartners[idx].status = status;
  writeDiskDb(db);
  return db.deliveryPartners[idx];
}

export async function getOtpRecord(key) {
  if (useMongo) {
    return OtpModel.findOne({ key }).lean();
  }
  const db = readDiskDb();
  return db.otps?.[key] || null;
}

export async function upsertOtpRecord(key, record) {
  if (useMongo) {
    return OtpModel.findOneAndUpdate(
      { key },
      { ...record, key, expiresAtDate: new Date(record.expiresAt) },
      { upsert: true, new: true }
    ).lean();
  }
  const db = readDiskDb();
  if (!db.otps) db.otps = {};
  db.otps[key] = record;
  writeDiskDb(db);
  return record;
}

export async function deleteOtpRecord(key) {
  if (useMongo) {
    await OtpModel.deleteOne({ key });
    return;
  }
  const db = readDiskDb();
  if (db.otps && db.otps[key]) {
    delete db.otps[key];
    writeDiskDb(db);
  }
}

export async function resetAllData() {
  const seed = getSeedState();
  writeDiskDb(seed);
  if (useMongo) {
    await ProductModel.deleteMany({});
    await ProductModel.insertMany(seed.products);
    await OrderModel.deleteMany({});
    await OrderModel.insertMany(seed.orders);
  }
  return seed;
}
