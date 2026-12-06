import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  MapPin,
  Upload,
  FileCheck2,
  CreditCard,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Smartphone,
  Banknote,
  Plus,
  Loader2,
  ExternalLink,
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';
import { useToast } from '../context/ToastContext';
import { EmptyState } from '../components/EmptyState';
import { GoogleAddressPicker } from '../components/GoogleAddressPicker';
import { api, loadRazorpayCheckoutScript } from '../services/api';
import { formatINR } from '../utils/formatters';
import { validatePhone, validatePincode, validateRequired } from '../utils/validators';

export function CheckoutPage() {
  const {
    items,
    subtotal,
    deliveryFee,
    totalAmount,
    hasPrescriptionItems,
    clearCart,
  } = useCart();
  const { user, addAddress } = useAuth();
  const {
    selectedLocation,
    placeOrder,
    uploadPrescription,
    backendConnected,
    dbMode,
    razorpayConfigured,
  } = useStore();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const savedAddresses = user?.addresses || [];
  const defaultAddr = savedAddresses.find((a) => a.isDefault) || savedAddresses[0];

  const [customerName, setCustomerName] = useState(user?.name || '');
  const [customerPhone, setCustomerPhone] = useState(user?.phone || '');
  const [selectedAddressId, setSelectedAddressId] = useState(defaultAddr?.id || 'NEW');

  useEffect(() => {
    if (user) {
      setCustomerName((prev) => prev || user.name || '');
      setCustomerPhone((prev) => prev || user.phone || '');
      if (user.addresses?.length && selectedAddressId === 'NEW') {
        const def = user.addresses.find((a) => a.isDefault) || user.addresses[0];
        if (def) setSelectedAddressId(def.id);
      }
    }
  }, [user]);
  const [newAddress, setNewAddress] = useState({
    label: 'Home',
    line1: selectedLocation.line1 || '',
    area: selectedLocation.area,
    city: selectedLocation.city,
    pincode: selectedLocation.pincode,
    lat: selectedLocation.lat || null,
    lng: selectedLocation.lng || null,
  });

  const [prescriptionFile, setPrescriptionFile] = useState(null);
  const [uploadingRx, setUploadingRx] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('Cash on Delivery');
  const [errors, setErrors] = useState({});

  if (items.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-14">
        <EmptyState
          icon={CheckCircle2}
          title="Nothing to checkout"
          description="Your cart is empty. Add healthcare items before proceeding to checkout."
          actionLabel="Explore Catalog"
          actionTo="/products"
        />
      </div>
    );
  }

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingRx(true);
    try {
      const uploaded = await uploadPrescription(file);
      setPrescriptionFile(uploaded);
      setErrors((prev) => ({ ...prev, prescription: '' }));
      showToast(`Prescription uploaded: ${uploaded.name}`, 'success');
    } catch (err) {
      showToast(err.message || 'Failed to upload prescription file', 'error');
    } finally {
      setUploadingRx(false);
    }
  };

  const finalizeOrder = async ({ finalAddress, finalPaymentMethod, finalPaymentStatus, razorpayPaymentId, razorpayOrderId }) => {
    const createdOrder = await placeOrder({
      customer: {
        id: user?.id || 'GUEST',
        name: customerName.trim(),
        phone: customerPhone.trim(),
      },
      deliveryAddress: finalAddress,
      items,
      subtotal,
      deliveryFee,
      totalAmount,
      paymentMethod: finalPaymentMethod,
      paymentStatus: finalPaymentStatus,
      razorpayPaymentId,
      razorpayOrderId,
      requiresPrescription: hasPrescriptionItems,
      prescriptionFile,
    });

    clearCart();
    showToast(`Order ${createdOrder.id} placed and saved!`, 'success');
    navigate(`/track-order/${createdOrder.id}`);
  };

  const handleSubmitOrder = async (e) => {
    e.preventDefault();
    const newErrors = {};

    const nameErr = validateRequired(customerName, 'Full name');
    if (nameErr) newErrors.customerName = nameErr;

    const phoneErr = validatePhone(customerPhone);
    if (phoneErr) newErrors.customerPhone = phoneErr;

    let finalAddress = savedAddresses.find((a) => a.id === selectedAddressId);
    if (selectedAddressId === 'NEW' || !finalAddress) {
      const lineErr = validateRequired(newAddress.line1, 'Street address');
      const areaErr = validateRequired(newAddress.area, 'Area / Locality');
      const pinErr = validatePincode(newAddress.pincode);
      if (lineErr) newErrors.line1 = lineErr;
      if (areaErr) newErrors.area = areaErr;
      if (pinErr) newErrors.pincode = pinErr;

      if (!lineErr && !areaErr && !pinErr) {
        finalAddress = { ...newAddress };
      }
    }

    if (hasPrescriptionItems && !prescriptionFile) {
      newErrors.prescription =
        'A valid prescription upload is mandatory because your cart contains Rx items.';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      showToast('Please fix the highlighted fields to place your order', 'error');
      return;
    }

    if (user && selectedAddressId === 'NEW') {
      addAddress({ ...newAddress, isDefault: savedAddresses.length === 0 });
    }

    setSubmitting(true);
    try {
      if (paymentMethod.startsWith('Razorpay')) {
        if (!razorpayConfigured) {
          showToast(
            'Razorpay keys are not set in .env — placing order as Pay on Delivery (UPI / Cash at Doorstep).',
            'info'
          );
          await finalizeOrder({
            finalAddress,
            finalPaymentMethod: 'UPI / Cash on Delivery',
            finalPaymentStatus: 'Pay on Delivery',
          });
          return;
        }

        const loaded = await loadRazorpayCheckoutScript();
        if (!loaded || !window.Razorpay) {
          throw new Error('Could not load Razorpay Checkout SDK.');
        }

        const rzpOrder = await api.createRazorpayOrder(totalAmount);
        const options = {
          key: rzpOrder.keyId,
          amount: rzpOrder.amount,
          currency: rzpOrder.currency,
          name: 'MedIT Pharmacy',
          description: `Medicine & Healthcare Order (${items.length} items)`,
          order_id: rzpOrder.id,
          prefill: {
            name: customerName.trim(),
            contact: customerPhone.trim(),
            email: user?.email || '',
          },
          theme: { color: '#087C50' },
          handler: async (response) => {
            try {
              await api.verifyRazorpayPayment(response);
              await finalizeOrder({
                finalAddress,
                finalPaymentMethod: paymentMethod,
                finalPaymentStatus: 'Paid (Razorpay Verified)',
                razorpayPaymentId: response.razorpay_payment_id,
                razorpayOrderId: response.razorpay_order_id,
              });
            } catch (verifyErr) {
              showToast(verifyErr.message || 'Payment verification failed', 'error');
              setSubmitting(false);
            }
          },
          modal: {
            ondismiss: () => {
              setSubmitting(false);
              showToast('Payment cancelled', 'warning');
            },
          },
        };
        const rzp = new window.Razorpay(options);
        rzp.open();
        return;
      }

      await finalizeOrder({
        finalAddress,
        finalPaymentMethod: 'Cash on Delivery',
        finalPaymentStatus: 'Pay on Delivery',
      });
    } catch (err) {
      showToast(err.message || 'Could not place order. Please try again.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#183D30]">Secure Checkout</h1>
          <p className="text-sm text-[#4B6B5F]">
            Place your order for licensed pharmacy fulfillment and live order tracking.
          </p>
        </div>
        <span
          className={`px-3 py-1.5 rounded-full text-xs font-bold border ${
            backendConnected
              ? 'bg-emerald-50 border-emerald-200 text-[#087C50]'
              : 'bg-amber-50 border-amber-200 text-amber-800'
          }`}
        >
          {backendConnected ? `Live Order Server Connected (${dbMode})` : 'Offline Local Mode'}
        </span>
      </div>

      <form onSubmit={handleSubmitOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Form Steps */}
        <div className="lg:col-span-8 space-y-6">
          {!user && (
            <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-2xl bg-white border border-emerald-200">
              <p className="text-xs sm:text-sm text-[#183D30]">
                <strong>Have a MedIT account?</strong> Sign in to auto-fill saved addresses and save this order to your history.
              </p>
              <Link
                to="/login"
                className="px-4 py-2 rounded-xl bg-[#E6F4EE] text-[#087C50] text-xs font-bold hover:bg-[#087C50] hover:text-white transition-colors"
              >
                Sign In / Register
              </Link>
            </div>
          )}
          {/* 1. Customer Details */}
          <section className="bg-white rounded-3xl border border-emerald-100 p-6 shadow-2xs space-y-4">
            <h2 className="text-base font-extrabold text-[#183D30] flex items-center gap-2">
              <span className="w-7 h-7 rounded-full bg-[#087C50] text-white text-xs font-bold flex items-center justify-center">
                1
              </span>
              Patient / Customer Details
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-[#183D30] mb-1.5">
                  Full Name *
                </label>
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => {
                    setCustomerName(e.target.value);
                    setErrors((p) => ({ ...p, customerName: '' }));
                  }}
                  placeholder="Enter recipient full name"
                  className="w-full px-4 py-2.5 rounded-xl border border-emerald-200 bg-[#F0F8F3]/40 text-sm focus:outline-none focus:bg-white focus:border-[#087C50]"
                />
                {errors.customerName && (
                  <p className="text-xs text-rose-600 mt-1">{errors.customerName}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-[#183D30] mb-1.5">
                  10-Digit Mobile Number *
                </label>
                <input
                  type="tel"
                  value={customerPhone}
                  onChange={(e) => {
                    setCustomerPhone(e.target.value);
                    setErrors((p) => ({ ...p, customerPhone: '' }));
                  }}
                  placeholder="e.g., 9845012345"
                  className="w-full px-4 py-2.5 rounded-xl border border-emerald-200 bg-[#F0F8F3]/40 text-sm focus:outline-none focus:bg-white focus:border-[#087C50]"
                />
                {errors.customerPhone && (
                  <p className="text-xs text-rose-600 mt-1">{errors.customerPhone}</p>
                )}
              </div>
            </div>
          </section>

          {/* 2. Delivery Address */}
          <section className="bg-white rounded-3xl border border-emerald-100 p-6 shadow-2xs space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-extrabold text-[#183D30] flex items-center gap-2">
                <span className="w-7 h-7 rounded-full bg-[#087C50] text-white text-xs font-bold flex items-center justify-center">
                  2
                </span>
                Delivery Address
              </h2>
              <span className="text-xs font-medium text-[#087C50] inline-flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5" /> {selectedLocation.area}
              </span>
            </div>

            {savedAddresses.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {savedAddresses.map((addr) => (
                  <label
                    key={addr.id}
                    className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                      selectedAddressId === addr.id
                        ? 'border-[#087C50] bg-[#E6F4EE]/60'
                        : 'border-emerald-100 hover:border-emerald-300'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-bold uppercase tracking-wider text-[#087C50]">
                        {addr.label}
                      </span>
                      <input
                        type="radio"
                        name="deliveryAddress"
                        checked={selectedAddressId === addr.id}
                        onChange={() => setSelectedAddressId(addr.id)}
                        className="accent-[#087C50]"
                      />
                    </div>
                    <p className="text-sm font-semibold text-[#183D30]">{addr.line1}</p>
                    <p className="text-xs text-[#4B6B5F] mt-0.5">
                      {addr.area}, {addr.city} – {addr.pincode}
                    </p>
                  </label>
                ))}

                <button
                  type="button"
                  onClick={() => setSelectedAddressId('NEW')}
                  className={`p-4 rounded-2xl border border-dashed flex items-center justify-center gap-2 text-sm font-bold transition-all cursor-pointer ${
                    selectedAddressId === 'NEW'
                      ? 'border-[#087C50] bg-[#E6F4EE]/40 text-[#087C50]'
                      : 'border-emerald-200 text-[#4B6B5F] hover:border-[#087C50]'
                  }`}
                >
                  <Plus className="w-4 h-4" /> Deliver to New Address
                </button>
              </div>
            )}

            {(selectedAddressId === 'NEW' || savedAddresses.length === 0) && (
              <div className="space-y-4 pt-2">
                <GoogleAddressPicker
                  onSelectAddress={(addr) => {
                    setNewAddress((prev) => ({
                      ...prev,
                      line1: addr.line1 || prev.line1,
                      area: addr.area || prev.area,
                      city: addr.city || prev.city,
                      pincode: addr.pincode || prev.pincode,
                      lat: addr.lat,
                      lng: addr.lng,
                    }));
                    setErrors((p) => ({ ...p, line1: '', area: '', pincode: '' }));
                  }}
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-[#183D30] mb-1.5">
                    House / Flat / Street Address *
                  </label>
                  <input
                    type="text"
                    value={newAddress.line1}
                    onChange={(e) => {
                      setNewAddress({ ...newAddress, line1: e.target.value });
                      setErrors((p) => ({ ...p, line1: '' }));
                    }}
                    placeholder="e.g., Flat 302, Greenview Apartments, 12th Main"
                    className="w-full px-4 py-2.5 rounded-xl border border-emerald-200 bg-[#F0F8F3]/40 text-sm focus:outline-none focus:bg-white focus:border-[#087C50]"
                  />
                  {errors.line1 && <p className="text-xs text-rose-600 mt-1">{errors.line1}</p>}
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#183D30] mb-1.5">
                    Area / Locality *
                  </label>
                  <input
                    type="text"
                    value={newAddress.area}
                    onChange={(e) => {
                      setNewAddress({ ...newAddress, area: e.target.value });
                      setErrors((p) => ({ ...p, area: '' }));
                    }}
                    className="w-full px-4 py-2.5 rounded-xl border border-emerald-200 bg-[#F0F8F3]/40 text-sm focus:outline-none focus:bg-white focus:border-[#087C50]"
                  />
                  {errors.area && <p className="text-xs text-rose-600 mt-1">{errors.area}</p>}
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-[#183D30] mb-1.5">City</label>
                    <input
                      type="text"
                      value={newAddress.city}
                      onChange={(e) => setNewAddress({ ...newAddress, city: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl border border-emerald-200 bg-[#F0F8F3]/40 text-sm focus:outline-none focus:bg-white focus:border-[#087C50]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#183D30] mb-1.5">
                      PIN Code *
                    </label>
                    <input
                      type="text"
                      maxLength={6}
                      value={newAddress.pincode}
                      onChange={(e) => {
                        setNewAddress({ ...newAddress, pincode: e.target.value });
                        setErrors((p) => ({ ...p, pincode: '' }));
                      }}
                      className="w-full px-4 py-2.5 rounded-xl border border-emerald-200 bg-[#F0F8F3]/40 text-sm focus:outline-none focus:bg-white focus:border-[#087C50]"
                    />
                    {errors.pincode && (
                      <p className="text-xs text-rose-600 mt-1">{errors.pincode}</p>
                    )}
                  </div>
                </div>
                </div>
              </div>
            )}
          </section>

          {/* 3. Prescription Upload */}
          <section
            className={`rounded-3xl border p-6 shadow-2xs space-y-4 ${
              hasPrescriptionItems
                ? 'bg-amber-50/60 border-amber-200'
                : 'bg-white border-emerald-100'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-extrabold text-[#183D30] flex items-center gap-2">
                <span className="w-7 h-7 rounded-full bg-[#087C50] text-white text-xs font-bold flex items-center justify-center">
                  3
                </span>
                Prescription Upload {hasPrescriptionItems ? '(Mandatory for Rx Items)' : '(Optional)'}
              </h2>
              {hasPrescriptionItems && (
                <span className="px-2.5 py-1 rounded-full bg-amber-100 text-amber-900 text-xs font-bold">
                  Rx Verification Required
                </span>
              )}
            </div>

            <p className="text-xs sm:text-sm text-[#4B6B5F] leading-relaxed">
              {hasPrescriptionItems
                ? 'Your order includes prescription medicines. Upload a clear image or PDF of a valid medical prescription. Our licensed pharmacist will verify it before dispensing.'
                : 'Your cart currently contains only OTC/wellness items. You may optionally attach a prescription for pharmacist reference.'}
            </p>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <label className="flex-1 flex items-center justify-center gap-2.5 px-5 py-4 rounded-2xl border-2 border-dashed border-emerald-300 bg-white hover:bg-[#F0F8F3] cursor-pointer transition-colors">
                {uploadingRx ? (
                  <Loader2 className="w-5 h-5 text-[#087C50] animate-spin" />
                ) : (
                  <Upload className="w-5 h-5 text-[#087C50]" />
                )}
                <span className="text-sm font-bold text-[#183D30]">
                  {uploadingRx
                    ? 'Uploading prescription to server...'
                    : prescriptionFile
                    ? 'Replace Prescription File'
                    : 'Upload Prescription (JPG, PNG, PDF)'}
                </span>
                <input
                  type="file"
                  accept="image/*,.pdf"
                  onChange={handleFileUpload}
                  disabled={uploadingRx}
                  className="hidden"
                />
              </label>
            </div>

            {prescriptionFile && (
              <div className="flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-white border border-emerald-200">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-[#E6F4EE] text-[#087C50] flex items-center justify-center">
                    <FileCheck2 className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-sm font-bold text-[#183D30] flex items-center gap-2">
                      <span>{prescriptionFile.name}</span>
                      {prescriptionFile.url && (
                        <a
                          href={prescriptionFile.url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-xs text-[#087C50] hover:underline"
                        >
                          View <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                    <div className="text-xs text-[#4B6B5F]">
                      {prescriptionFile.size || 'Uploaded'} • Ready for pharmacist verification
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setPrescriptionFile(null)}
                  className="text-xs font-semibold text-rose-600 hover:underline cursor-pointer"
                >
                  Remove
                </button>
              </div>
            )}

            {errors.prescription && (
              <div className="flex items-center gap-2 text-xs font-semibold text-rose-700">
                <AlertCircle className="w-4 h-4 shrink-0" />
                {errors.prescription}
              </div>
            )}
          </section>

          {/* 4. Payment Method */}
          <section className="bg-white rounded-3xl border border-emerald-100 p-6 shadow-2xs space-y-4">
            <h2 className="text-base font-extrabold text-[#183D30] flex items-center gap-2">
              <span className="w-7 h-7 rounded-full bg-[#087C50] text-white text-xs font-bold flex items-center justify-center">
                4
              </span>
              Payment Method
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {[
                { id: 'Cash on Delivery', label: 'Cash / UPI on Delivery', icon: Banknote },
                { id: 'Razorpay UPI', label: 'UPI / QR (Razorpay)', icon: Smartphone },
                { id: 'Razorpay Card', label: 'Credit / Debit Card', icon: CreditCard },
              ].map((opt) => {
                const Icon = opt.icon;
                const active = paymentMethod === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setPaymentMethod(opt.id)}
                    className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                      active
                        ? 'border-[#087C50] bg-[#E6F4EE]/70'
                        : 'border-emerald-100 hover:border-emerald-300'
                    }`}
                  >
                    <Icon className="w-5 h-5 text-[#087C50] mb-2" />
                    <div className="text-xs font-bold text-[#183D30]">{opt.label}</div>
                  </button>
                );
              })}
            </div>
            {!razorpayConfigured && paymentMethod.startsWith('Razorpay') && (
              <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-xl p-3">
                Online Razorpay checkout activates automatically once <code>RAZORPAY_KEY_ID</code> and{' '}
                <code>RAZORPAY_KEY_SECRET</code> are set in <code>.env</code>. Orders placed now will be recorded as Pay on Delivery.
              </p>
            )}
          </section>
        </div>

        {/* Right Summary */}
        <aside className="lg:col-span-4 bg-white rounded-3xl border border-emerald-100 p-6 shadow-xs sticky top-28 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-extrabold text-[#183D30]">Order Summary</h2>
            <Link to="/cart" className="text-xs font-bold text-[#087C50] hover:underline">
              Edit Cart
            </Link>
          </div>

          <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
            {items.map((item) => (
              <div key={item.id} className="flex justify-between gap-3 text-xs">
                <div>
                  <p className="font-bold text-[#183D30]">{item.name}</p>
                  <p className="text-[#4B6B5F]">
                    Qty: {item.quantity} {item.requiresPrescription ? '• Rx' : ''}
                  </p>
                </div>
                <span className="font-bold text-[#183D30] shrink-0">
                  {formatINR(item.price * item.quantity)}
                </span>
              </div>
            ))}
          </div>

          <div className="pt-4 border-t border-emerald-100 space-y-2.5 text-sm">
            <div className="flex justify-between text-[#4B6B5F]">
              <span>Subtotal</span>
              <span className="font-semibold text-[#183D30]">{formatINR(subtotal)}</span>
            </div>
            <div className="flex justify-between text-[#4B6B5F]">
              <span>Delivery Fee</span>
              <span className="font-semibold text-[#183D30]">
                {deliveryFee === 0 ? <span className="text-[#087C50]">FREE</span> : formatINR(deliveryFee)}
              </span>
            </div>
            <div className="pt-2.5 border-t border-emerald-100 flex justify-between items-baseline">
              <span className="font-bold text-[#183D30]">Total Payable</span>
              <span className="text-2xl font-extrabold text-[#087C50]">{formatINR(totalAmount)}</span>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting || uploadingRx}
            className="w-full py-3.5 px-6 rounded-2xl bg-[#087C50] hover:bg-[#066340] disabled:opacity-60 text-white text-sm font-bold shadow-sm transition-colors cursor-pointer inline-flex items-center justify-center gap-2"
          >
            {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
            {submitting ? 'Placing Order...' : `Place Order • ${formatINR(totalAmount)}`}
          </button>

          <div className="flex items-start gap-2 text-xs text-[#4B6B5F] bg-[#F0F8F3] p-3 rounded-xl">
            <ShieldCheck className="w-4 h-4 text-[#087C50] shrink-0 mt-0.5" />
            <span>
              Est. window: <strong>{selectedLocation.etaEstimate}</strong>. Rx items are dispensed only after licensed pharmacist prescription approval.
            </span>
          </div>
        </aside>
      </form>
    </div>
  );
}
