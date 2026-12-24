import React, { createContext, useContext, useState, useEffect } from 'react';
import { INITIAL_DELIVERY_PARTNERS } from '../data/mockData';
import {
  api,
  readStorage,
  writeStorage,
  getAuthToken,
  setAuthToken,
  STORAGE_KEYS,
} from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const token = getAuthToken();
    return token ? readStorage(STORAGE_KEYS.CUSTOMER_AUTH, null) : null;
  });
  const [authLoading, setAuthLoading] = useState(() => Boolean(getAuthToken()));
  const [deliveryPartner, setDeliveryPartner] = useState(() =>
    readStorage(STORAGE_KEYS.PARTNER_AUTH, null)
  );

  // Validate stored JWT session on mount
  useEffect(() => {
    const token = getAuthToken();
    if (!token) {
      setAuthLoading(false);
      return;
    }
    api
      .getMe()
      .then((res) => {
        if (res?.user) {
          setUser(res.user);
        }
      })
      .catch((err) => {
        // Clear session only on explicit 401/invalid token; keep local cache if offline
        if (String(err.message).toLowerCase().includes('session') || String(err.message).toLowerCase().includes('sign in')) {
          setAuthToken('');
          setUser(null);
        }
      })
      .finally(() => setAuthLoading(false));
  }, []);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.CUSTOMER_AUTH, user);
  }, [user]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.PARTNER_AUTH, deliveryPartner);
  }, [deliveryPartner]);

  const loginCustomer = async ({ email, identifier, password }) => {
    try {
      const res = await api.loginCustomer({ identifier: identifier || email, password });
      setAuthToken(res.token);
      setUser(res.user);
      return { ok: true, user: res.user };
    } catch (err) {
      return {
        ok: false,
        error: err.message || 'Invalid credentials.',
      };
    }
  };

  const sendOtp = async ({ target, targetType, purpose }) => {
    try {
      const res = await api.sendOtp({ target, targetType, purpose });
      return { ok: true, ...res };
    } catch (err) {
      return { ok: false, error: err.message || 'Could not send OTP.' };
    }
  };

  const loginWithOtp = async ({ target, targetType, otp }) => {
    try {
      const res = await api.loginWithOtp({ target, targetType, otp });
      setAuthToken(res.token);
      setUser(res.user);
      return { ok: true, user: res.user };
    } catch (err) {
      return { ok: false, error: err.message || 'OTP verification failed.' };
    }
  };

  const signupCustomer = async ({
    name,
    email,
    phone,
    password,
    city = 'Bengaluru',
    verifyChannel = 'email',
    otp,
    verificationToken,
  }) => {
    try {
      const res = await api.registerCustomer({
        name,
        email,
        phone,
        password,
        city,
        verifyChannel,
        otp,
        verificationToken,
      });
      setAuthToken(res.token);
      setUser(res.user);
      return { ok: true, user: res.user };
    } catch (err) {
      return {
        ok: false,
        error: err.message || 'Could not create account.',
      };
    }
  };

  const verifySecondaryContact = async ({ targetType, otp }) => {
    const res = await api.verifyContact({ targetType, otp });
    if (res?.user) setUser(res.user);
    return res;
  };

  const logoutCustomer = () => {
    setAuthToken('');
    setUser(null);
  };

  const updateProfile = async (updates) => {
    if (!user) return;
    if (getAuthToken()) {
      const res = await api.updateProfile(updates);
      setUser(res.user);
      return res.user;
    }
    setUser((prev) => (prev ? { ...prev, ...updates } : prev));
  };

  const persistAddresses = async (nextAddresses) => {
    setUser((prev) => (prev ? { ...prev, addresses: nextAddresses } : prev));
    if (getAuthToken()) {
      try {
        const res = await api.saveAddresses(nextAddresses);
        if (res?.user) setUser(res.user);
      } catch {
        // Keep optimistic state if backend unavailable
      }
    }
  };

  const addAddress = (address) => {
    const newAddr = {
      ...address,
      id: `ADDR-${Date.now().toString().slice(-5)}`,
    };
    const existing = user?.addresses || [];
    const shouldBeDefault = address.isDefault || existing.length === 0;
    const updated = existing.map((a) => (shouldBeDefault ? { ...a, isDefault: false } : a));
    const nextAddresses = [...updated, { ...newAddr, isDefault: shouldBeDefault }];
    persistAddresses(nextAddresses);
    return newAddr;
  };

  const setDefaultAddress = (addressId) => {
    const nextAddresses = (user?.addresses || []).map((a) => ({
      ...a,
      isDefault: a.id === addressId,
    }));
    persistAddresses(nextAddresses);
  };

  const deleteAddress = (addressId) => {
    const filtered = (user?.addresses || []).filter((a) => a.id !== addressId);
    if (filtered.length > 0 && !filtered.some((a) => a.isDefault)) {
      filtered[0].isDefault = true;
    }
    persistAddresses(filtered);
  };

  const loginDeliveryPartner = ({ email, partnerId }) => {
    const partner = partnerId
      ? INITIAL_DELIVERY_PARTNERS.find((p) => p.id === partnerId)
      : INITIAL_DELIVERY_PARTNERS.find(
          (p) => p.email.toLowerCase() === String(email || '').trim().toLowerCase()
        ) || INITIAL_DELIVERY_PARTNERS[0];
    if (!partner) return { ok: false, error: 'Delivery partner not found.' };
    setDeliveryPartner(partner);
    return { ok: true, partner };
  };

  const logoutDeliveryPartner = () => {
    setDeliveryPartner(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        authLoading,
        isAuthenticated: Boolean(user),
        loginCustomer,
        loginWithOtp,
        sendOtp,
        signupCustomer,
        verifySecondaryContact,
        logoutCustomer,
        updateProfile,
        addAddress,
        setDefaultAddress,
        deleteAddress,
        deliveryPartner,
        loginDeliveryPartner,
        logoutDeliveryPartner,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
