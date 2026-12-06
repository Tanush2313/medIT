import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { io } from 'socket.io-client';
import {
  INITIAL_PRODUCTS,
  INITIAL_ORDERS,
  INITIAL_PHARMACIES,
  INITIAL_DELIVERY_PARTNERS,
  INITIAL_CUSTOMERS,
  DELIVERY_LOCATIONS,
} from '../data/mockData';
import { api, readStorage, writeStorage, STORAGE_KEYS } from '../services/api';

const StoreContext = createContext(null);

export function StoreProvider({ children }) {
  const [products, setProducts] = useState(() =>
    readStorage(STORAGE_KEYS.PRODUCTS, INITIAL_PRODUCTS)
  );
  const [orders, setOrders] = useState(() =>
    readStorage(STORAGE_KEYS.ORDERS, INITIAL_ORDERS)
  );
  const [pharmacies, setPharmacies] = useState(() =>
    readStorage(STORAGE_KEYS.PHARMACIES, INITIAL_PHARMACIES)
  );
  const [deliveryPartners, setDeliveryPartners] = useState(() =>
    readStorage(STORAGE_KEYS.PARTNERS, INITIAL_DELIVERY_PARTNERS)
  );
  const [customers, setCustomers] = useState(() =>
    readStorage(STORAGE_KEYS.CUSTOMERS, INITIAL_CUSTOMERS)
  );
  const [selectedLocation, setSelectedLocation] = useState(() =>
    readStorage(STORAGE_KEYS.LOCATION, DELIVERY_LOCATIONS[0])
  );

  const [backendConnected, setBackendConnected] = useState(false);
  const [dbMode, setDbMode] = useState('local-cache');
  const [razorpayConfigured, setRazorpayConfigured] = useState(false);

  const syncFromBackend = useCallback(async () => {
    try {
      const data = await api.bootstrap();
      setProducts(data.products);
      setOrders(data.orders);
      setPharmacies(data.pharmacies);
      setDeliveryPartners(data.deliveryPartners);
      setCustomers(data.customers);
      setBackendConnected(true);
      setDbMode(data.dbMode || 'local-json');
      setRazorpayConfigured(Boolean(data.razorpayConfigured));
    } catch {
      setBackendConnected(false);
    }
  }, []);

  useEffect(() => {
    syncFromBackend();

    const socket = io('/', {
      transports: ['websocket', 'polling'],
      reconnectionAttempts: 3,
    });

    socket.on('connected', (info) => {
      setBackendConnected(true);
      if (info?.dbMode) setDbMode(info.dbMode);
    });

    socket.on('order:created', (newOrder) => {
      setOrders((prev) => {
        if (prev.some((o) => o.id === newOrder.id)) return prev;
        return [newOrder, ...prev];
      });
    });

    socket.on('order:updated', (updatedOrder) => {
      setOrders((prev) =>
        prev.map((o) => (o.id === updatedOrder.id ? updatedOrder : o))
      );
    });

    socket.on('catalog:updated', () => {
      syncFromBackend();
    });

    return () => {
      socket.disconnect();
    };
  }, [syncFromBackend]);

  useEffect(() => writeStorage(STORAGE_KEYS.PRODUCTS, products), [products]);
  useEffect(() => writeStorage(STORAGE_KEYS.ORDERS, orders), [orders]);
  useEffect(() => writeStorage(STORAGE_KEYS.PHARMACIES, pharmacies), [pharmacies]);
  useEffect(() => writeStorage(STORAGE_KEYS.PARTNERS, deliveryPartners), [deliveryPartners]);
  useEffect(() => writeStorage(STORAGE_KEYS.LOCATION, selectedLocation), [selectedLocation]);

  // Product Management (Admin)
  const addProduct = async (productData) => {
    const payload = {
      ...productData,
      id: `QM-${Math.floor(700 + Math.random() * 299)}`,
      price: Number(productData.price),
      mrp: Number(productData.mrp || productData.price),
      stock: Number(productData.stock),
      lowStockThreshold: Number(productData.lowStockThreshold || 10),
    };
    if (backendConnected) {
      const created = await api.createProduct(payload);
      setProducts((prev) => [created, ...prev]);
      return created;
    }
    setProducts((prev) => [payload, ...prev]);
    return payload;
  };

  const updateProduct = async (productId, updates) => {
    if (backendConnected) {
      const updated = await api.updateProduct(productId, updates);
      setProducts((prev) => prev.map((p) => (p.id === productId ? updated : p)));
      return;
    }
    setProducts((prev) =>
      prev.map((p) => (p.id === productId ? { ...p, ...updates } : p))
    );
  };

  const deleteProduct = async (productId) => {
    if (backendConnected) {
      await api.deleteProduct(productId);
    }
    setProducts((prev) => prev.filter((p) => p.id !== productId));
  };

  const restockProduct = async (productId, addUnits = 25) => {
    if (backendConnected) {
      const updated = await api.restockProduct(productId, addUnits);
      setProducts((prev) => prev.map((p) => (p.id === productId ? updated : p)));
      return;
    }
    setProducts((prev) =>
      prev.map((p) => (p.id === productId ? { ...p, stock: p.stock + addUnits } : p))
    );
  };

  // Real Prescription Upload
  const uploadPrescription = async (file) => {
    if (backendConnected) {
      return api.uploadPrescription(file);
    }
    return {
      name: file.name,
      size: `${Math.max(12, Math.round(file.size / 1024))} KB`,
      uploadedAt: new Date().toISOString(),
      notes: 'Attached at checkout — awaiting pharmacist verification.',
    };
  };

  // Real Order Placement (Customer Checkout)
  const placeOrder = async ({
    customer,
    deliveryAddress,
    items,
    subtotal,
    deliveryFee,
    totalAmount,
    paymentMethod,
    paymentStatus,
    razorpayPaymentId,
    razorpayOrderId,
    requiresPrescription,
    prescriptionFile,
  }) => {
    if (backendConnected) {
      const createdOrder = await api.createOrder({
        customer,
        deliveryAddress,
        items: items.map((i) => ({ productId: i.id, quantity: i.quantity })),
        paymentMethod,
        paymentStatus,
        razorpayPaymentId,
        razorpayOrderId,
        prescriptionFile,
        estimatedWindow: selectedLocation.etaEstimate,
      });
      setOrders((prev) => {
        if (prev.some((o) => o.id === createdOrder.id)) return prev;
        return [createdOrder, ...prev];
      });
      // Refresh catalog stock
      syncFromBackend();
      return createdOrder;
    }

    const activePharmacy =
      pharmacies.find((ph) => ph.status === 'Active') || pharmacies[0];
    const availablePartner =
      deliveryPartners.find((dp) => dp.status === 'Active') || deliveryPartners[0];

    const orderId = `ORD-${Math.floor(91000 + Math.random() * 8999)}`;
    const now = new Date().toISOString();

    const newOrder = {
      id: orderId,
      customerId: customer?.id || 'GUEST',
      customerName: customer?.name || 'Customer',
      customerPhone: customer?.phone || '9876543210',
      deliveryAddress,
      pharmacyId: activePharmacy.id,
      pharmacyName: activePharmacy.name,
      pharmacyAddress: `${activePharmacy.area} ${activePharmacy.pincode}`,
      deliveryPartnerId: availablePartner.id,
      deliveryPartnerName: availablePartner.name,
      items: items.map((item) => ({
        productId: item.id,
        name: item.name,
        price: item.price,
        quantity: item.quantity,
        requiresPrescription: item.requiresPrescription,
        visualType: item.visualType,
        image: item.image,
      })),
      subtotal,
      deliveryFee,
      totalAmount,
      paymentMethod,
      paymentStatus:
        paymentStatus ||
        (String(paymentMethod).includes('Cash') ? 'Pay on Delivery' : 'Paid'),
      requiresPrescription,
      prescriptionStatus: requiresPrescription ? 'PENDING_REVIEW' : 'NOT_REQUIRED',
      prescriptionFile: requiresPrescription ? prescriptionFile : null,
      status: 'ORDER_PLACED',
      estimatedWindow: requiresPrescription
        ? `${selectedLocation.etaEstimate} (post Rx review)`
        : selectedLocation.etaEstimate,
      createdAt: now,
      updatedAt: now,
    };

    setOrders((prev) => [newOrder, ...prev]);
    setProducts((prev) =>
      prev.map((p) => {
        const ordered = items.find((i) => i.id === p.id);
        if (!ordered) return p;
        return { ...p, stock: Math.max(0, p.stock - ordered.quantity) };
      })
    );

    return newOrder;
  };

  // Order Status Updates
  const updateOrderStatus = async (orderId, nextStatus) => {
    if (backendConnected) {
      const updated = await api.updateOrderStatus(orderId, nextStatus);
      setOrders((prev) => prev.map((o) => (o.id === orderId ? updated : o)));
      return updated;
    }

    setOrders((prev) =>
      prev.map((order) => {
        if (order.id !== orderId) return order;
        if (
          order.requiresPrescription &&
          order.prescriptionStatus !== 'APPROVED' &&
          nextStatus !== 'ORDER_PLACED'
        ) {
          return order;
        }
        return {
          ...order,
          status: nextStatus,
          updatedAt: new Date().toISOString(),
          estimatedWindow:
            nextStatus === 'DELIVERED' ? 'Delivered' : order.estimatedWindow,
        };
      })
    );
  };

  // Prescription Verification (Admin / Pharmacist)
  const verifyPrescription = async (orderId, decision, notes = '') => {
    if (backendConnected) {
      const updated = await api.verifyPrescription(orderId, decision, notes);
      setOrders((prev) => prev.map((o) => (o.id === orderId ? updated : o)));
      return updated;
    }

    setOrders((prev) =>
      prev.map((order) => {
        if (order.id !== orderId) return order;
        const isApproved = decision === 'APPROVED';
        return {
          ...order,
          prescriptionStatus: decision,
          status:
            isApproved && order.status === 'ORDER_PLACED'
              ? 'PHARMACY_CONFIRMED'
              : order.status,
          prescriptionFile: {
            ...(order.prescriptionFile || {}),
            notes:
              notes ||
              (isApproved
                ? 'Verified by licensed pharmacist.'
                : 'Prescription unclear or invalid. Please re-upload.'),
            reviewedAt: new Date().toISOString(),
          },
          updatedAt: new Date().toISOString(),
        };
      })
    );
  };

  const assignDeliveryPartner = async (orderId, partnerId) => {
    if (backendConnected) {
      const updated = await api.assignPartner(orderId, partnerId);
      setOrders((prev) => prev.map((o) => (o.id === orderId ? updated : o)));
      return;
    }
    const partner = deliveryPartners.find((p) => p.id === partnerId);
    if (!partner) return;
    setOrders((prev) =>
      prev.map((order) =>
        order.id === orderId
          ? {
              ...order,
              deliveryPartnerId: partner.id,
              deliveryPartnerName: partner.name,
              updatedAt: new Date().toISOString(),
            }
          : order
      )
    );
  };

  const togglePharmacyStatus = async (pharmacyId) => {
    if (backendConnected) {
      const updated = await api.togglePharmacy(pharmacyId);
      setPharmacies((prev) => prev.map((ph) => (ph.id === pharmacyId ? updated : ph)));
      return;
    }
    setPharmacies((prev) =>
      prev.map((ph) =>
        ph.id === pharmacyId
          ? { ...ph, status: ph.status === 'Active' ? 'Verification Pending' : 'Active' }
          : ph
      )
    );
  };

  const togglePartnerStatus = async (partnerId, status) => {
    if (backendConnected) {
      const updated = await api.updatePartnerStatus(partnerId, status);
      setDeliveryPartners((prev) =>
        prev.map((dp) => (dp.id === partnerId ? updated : dp))
      );
      return;
    }
    setDeliveryPartners((prev) =>
      prev.map((dp) => (dp.id === partnerId ? { ...dp, status } : dp))
    );
  };

  const resetDemoData = async () => {
    if (backendConnected) {
      const seed = await api.resetAdminData();
      setProducts(seed.products);
      setOrders(seed.orders);
      setPharmacies(seed.pharmacies);
      setDeliveryPartners(seed.deliveryPartners);
      return;
    }
    setProducts(INITIAL_PRODUCTS);
    setOrders(INITIAL_ORDERS);
    setPharmacies(INITIAL_PHARMACIES);
    setDeliveryPartners(INITIAL_DELIVERY_PARTNERS);
  };

  return (
    <StoreContext.Provider
      value={{
        products,
        orders,
        pharmacies,
        deliveryPartners,
        customers,
        selectedLocation,
        setSelectedLocation,
        backendConnected,
        dbMode,
        razorpayConfigured,
        addProduct,
        updateProduct,
        deleteProduct,
        restockProduct,
        uploadPrescription,
        placeOrder,
        updateOrderStatus,
        verifyPrescription,
        assignDeliveryPartner,
        togglePharmacyStatus,
        togglePartnerStatus,
        resetDemoData,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used within StoreProvider');
  return ctx;
}
