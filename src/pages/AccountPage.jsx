import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  User,
  MapPin,
  Package,
  LogOut,
  Plus,
  Trash2,
  CheckCircle2,
  ExternalLink,
  X,
  Pencil,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';
import { useToast } from '../context/ToastContext';
import { EmptyState } from '../components/EmptyState';
import { GoogleAddressPicker } from '../components/GoogleAddressPicker';
import { OrderStatusBadge, RxStatusBadge } from '../components/StatusBadge';
import { formatINR, formatDateTime } from '../utils/formatters';
import { validatePincode, validateRequired } from '../utils/validators';

export function AccountPage() {
  const {
    user,
    isAuthenticated,
    logoutCustomer,
    updateProfile,
    sendOtp,
    verifySecondaryContact,
    addAddress,
    setDefaultAddress,
    deleteAddress,
  } = useAuth();
  const { orders } = useStore();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [showAddAddress, setShowAddAddress] = useState(false);
  const [addrForm, setAddrForm] = useState({
    label: 'Home',
    line1: '',
    area: '',
    city: 'Bengaluru',
    pincode: '',
  });
  const [addrError, setAddrError] = useState('');
  const [selectedOrderModal, setSelectedOrderModal] = useState(null);
  const [editingProfile, setEditingProfile] = useState(false);
  const [profileForm, setProfileForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    city: user?.city || 'Bengaluru',
  });
  const [verifyingChannel, setVerifyingChannel] = useState(null); // 'email' | 'phone' | null
  const [verifyOtpInput, setVerifyOtpInput] = useState('');

  if (!isAuthenticated) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-14">
        <EmptyState
          icon={User}
          title="Sign in to access My Account"
          description="View your customer profile, saved delivery addresses, and order history."
          actionLabel="Go to Sign In"
          actionTo="/login"
        />
      </div>
    );
  }

  const myOrders = orders.filter(
    (o) => o.customerId === user.id || o.customerName === user.name
  );

  const handleAddAddress = (e) => {
    e.preventDefault();
    const err =
      validateRequired(addrForm.line1, 'Address line') ||
      validateRequired(addrForm.area, 'Area') ||
      validatePincode(addrForm.pincode);
    if (err) {
      setAddrError(err);
      return;
    }
    addAddress(addrForm);
    setAddrForm({ label: 'Home', line1: '', area: '', city: 'Bengaluru', pincode: '' });
    setAddrError('');
    setShowAddAddress(false);
    showToast('Address saved to your account', 'success');
  };

  const handleLogout = () => {
    logoutCustomer();
    showToast('Signed out of MedIT', 'info');
    navigate('/');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Top Profile Banner */}
      <div className="bg-white rounded-3xl border border-emerald-100 p-6 sm:p-8 space-y-4 shadow-2xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-[#087C50] text-white text-2xl font-extrabold flex items-center justify-center shrink-0">
              {user.name.charAt(0).toUpperCase()}
            </div>
            <div>
              <h1 className="text-2xl font-extrabold text-[#183D30]">{user.name}</h1>
              <p className="text-sm text-[#4B6B5F]">
                {user.email} • +91 {user.phone} {user.city ? `• ${user.city}` : ''}
              </p>
              <div className="flex flex-wrap items-center gap-2 mt-2">
                {user.emailVerified ? (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-[11px] font-bold text-[#087C50]">
                    <CheckCircle2 className="w-3 h-3" /> Email Verified
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={async () => {
                      const res = await sendOtp({ target: user.email, targetType: 'email', purpose: 'verify' });
                      if (res.ok) {
                        setVerifyingChannel('email');
                        showToast('Email verification OTP sent', 'info');
                      } else showToast(res.error, 'error');
                    }}
                    className="px-2.5 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-[11px] font-bold text-amber-800 hover:bg-amber-100 cursor-pointer"
                  >
                    Verify Email via OTP
                  </button>
                )}

                {user.phoneVerified ? (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-[11px] font-bold text-[#087C50]">
                    <CheckCircle2 className="w-3 h-3" /> Mobile Verified
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={async () => {
                      const res = await sendOtp({ target: user.phone, targetType: 'phone', purpose: 'verify' });
                      if (res.ok) {
                        setVerifyingChannel('phone');
                        showToast('Mobile verification OTP sent', 'info');
                      } else showToast(res.error, 'error');
                    }}
                    className="px-2.5 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-[11px] font-bold text-amber-800 hover:bg-amber-100 cursor-pointer"
                  >
                    Verify Mobile via OTP
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto">
            <button
              onClick={() => {
                setProfileForm({
                  name: user.name || '',
                  phone: user.phone || '',
                  city: user.city || 'Bengaluru',
                });
                setEditingProfile((v) => !v);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-emerald-200 text-[#087C50] hover:bg-[#F0F8F3] text-xs font-bold transition-colors cursor-pointer"
            >
              <Pencil className="w-3.5 h-3.5" /> Edit Profile
            </button>
            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-rose-200 text-rose-700 hover:bg-rose-50 text-xs font-bold transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" /> Logout
            </button>
          </div>
        </div>

        {verifyingChannel && (
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              try {
                await verifySecondaryContact({
                  targetType: verifyingChannel,
                  otp: verifyOtpInput.trim(),
                });
                showToast(`${verifyingChannel === 'phone' ? 'Mobile number' : 'Email'} verified!`, 'success');
                setVerifyingChannel(null);
                setVerifyOtpInput('');
              } catch (err) {
                showToast(err.message || 'Invalid OTP', 'error');
              }
            }}
            className="pt-4 border-t border-emerald-100 flex flex-wrap items-center gap-3"
          >
            <span className="text-xs font-bold text-[#183D30]">
              Enter 6-digit {verifyingChannel} OTP:
            </span>
            <input
              type="text"
              maxLength={6}
              value={verifyOtpInput}
              onChange={(e) => setVerifyOtpInput(e.target.value.replace(/\D/g, ''))}
              placeholder="••••••"
              className="px-3 py-1.5 rounded-xl border border-emerald-200 text-xs font-bold tracking-widest w-28"
            />
            <button
              type="submit"
              className="px-4 py-1.5 rounded-xl bg-[#087C50] text-white text-xs font-bold cursor-pointer"
            >
              Verify
            </button>
            <button
              type="button"
              onClick={() => {
                setVerifyingChannel(null);
                setVerifyOtpInput('');
              }}
              className="text-xs text-[#4B6B5F] font-semibold cursor-pointer"
            >
              Cancel
            </button>
          </form>
        )}

        {editingProfile && (
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await updateProfile(profileForm);
              setEditingProfile(false);
              showToast('Profile updated and saved', 'success');
            }}
            className="pt-4 border-t border-emerald-100 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end"
          >
            <div>
              <label className="block text-xs font-bold mb-1">Full Name</label>
              <input
                type="text"
                required
                value={profileForm.name}
                onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-emerald-200 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Phone</label>
              <input
                type="tel"
                required
                value={profileForm.phone}
                onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-emerald-200 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">City</label>
              <input
                type="text"
                value={profileForm.city}
                onChange={(e) => setProfileForm({ ...profileForm, city: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-emerald-200 text-xs"
              />
            </div>
            <div className="flex gap-2">
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[#087C50] text-white text-xs font-bold cursor-pointer"
              >
                Save
              </button>
              <button
                type="button"
                onClick={() => setEditingProfile(false)}
                className="px-3 py-2 rounded-xl border border-emerald-200 text-xs font-semibold text-[#4B6B5F] cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </form>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Saved Addresses */}
        <section className="lg:col-span-5 bg-white rounded-3xl border border-emerald-100 p-6 shadow-2xs space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-extrabold text-[#183D30] flex items-center gap-2">
              <MapPin className="w-5 h-5 text-[#087C50]" />
              Saved Addresses
            </h2>
            <button
              onClick={() => setShowAddAddress((v) => !v)}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#E6F4EE] text-[#087C50] text-xs font-bold hover:bg-[#087C50] hover:text-white transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Add
            </button>
          </div>

          {showAddAddress && (
            <form
              onSubmit={handleAddAddress}
              className="p-4 rounded-2xl bg-[#F0F8F3] border border-emerald-200 space-y-3"
            >
              <GoogleAddressPicker
                compact
                onSelectAddress={(addr) => {
                  setAddrForm((prev) => ({
                    ...prev,
                    line1: addr.line1 || prev.line1,
                    area: addr.area || prev.area,
                    city: addr.city || prev.city,
                    pincode: addr.pincode || prev.pincode,
                    lat: addr.lat,
                    lng: addr.lng,
                  }));
                  setAddrError('');
                }}
              />
              <div className="flex gap-2">
                {['Home', 'Work', 'Family'].map((lbl) => (
                  <button
                    key={lbl}
                    type="button"
                    onClick={() => setAddrForm({ ...addrForm, label: lbl })}
                    className={`px-3 py-1 rounded-lg text-xs font-bold cursor-pointer ${
                      addrForm.label === lbl
                        ? 'bg-[#087C50] text-white'
                        : 'bg-white text-[#4B6B5F]'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
              <input
                type="text"
                placeholder="Street / Flat / Building"
                value={addrForm.line1}
                onChange={(e) => setAddrForm({ ...addrForm, line1: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-emerald-200 bg-white text-xs"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  placeholder="Area"
                  value={addrForm.area}
                  onChange={(e) => setAddrForm({ ...addrForm, area: e.target.value })}
                  className="px-3 py-2 rounded-xl border border-emerald-200 bg-white text-xs"
                />
                <input
                  type="text"
                  placeholder="6-digit PIN"
                  maxLength={6}
                  value={addrForm.pincode}
                  onChange={(e) => setAddrForm({ ...addrForm, pincode: e.target.value })}
                  className="px-3 py-2 rounded-xl border border-emerald-200 bg-white text-xs"
                />
              </div>
              {addrError && <p className="text-xs text-rose-600">{addrError}</p>}
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddAddress(false)}
                  className="px-3 py-1.5 text-xs font-semibold text-[#4B6B5F] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-xl bg-[#087C50] text-white text-xs font-bold cursor-pointer"
                >
                  Save Address
                </button>
              </div>
            </form>
          )}

          {(user.addresses || []).length === 0 ? (
            <p className="text-sm text-[#4B6B5F] py-4">No saved addresses yet.</p>
          ) : (
            <div className="space-y-3">
              {user.addresses.map((addr) => (
                <div
                  key={addr.id}
                  className={`p-4 rounded-2xl border ${
                    addr.isDefault
                      ? 'border-[#087C50] bg-[#E6F4EE]/50'
                      : 'border-emerald-100 bg-white'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#087C50]">
                      {addr.label} {addr.isDefault && '• Default'}
                    </span>
                    <div className="flex items-center gap-2">
                      {!addr.isDefault && (
                        <button
                          onClick={() => setDefaultAddress(addr.id)}
                          className="text-xs font-semibold text-[#087C50] hover:underline cursor-pointer"
                        >
                          Set Default
                        </button>
                      )}
                      <button
                        onClick={() => deleteAddress(addr.id)}
                        className="text-slate-400 hover:text-rose-600 cursor-pointer"
                        aria-label="Delete address"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <p className="text-sm font-semibold text-[#183D30]">{addr.line1}</p>
                  <p className="text-xs text-[#4B6B5F]">
                    {addr.area}, {addr.city} – {addr.pincode}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Order History */}
        <section className="lg:col-span-7 bg-white rounded-3xl border border-emerald-100 p-6 shadow-2xs space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-extrabold text-[#183D30] flex items-center gap-2">
              <Package className="w-5 h-5 text-[#087C50]" />
              Order History ({myOrders.length})
            </h2>
            <Link to="/products" className="text-xs font-bold text-[#087C50] hover:underline">
              Place New Order
            </Link>
          </div>

          {myOrders.length === 0 ? (
            <p className="text-sm text-[#4B6B5F] py-6">You haven&apos;t placed any orders yet.</p>
          ) : (
            <div className="space-y-3">
              {myOrders.map((order) => (
                <div
                  key={order.id}
                  className="p-4 sm:p-5 rounded-2xl border border-emerald-100 hover:border-emerald-300 transition-all space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="text-sm font-extrabold text-[#183D30]">{order.id}</span>
                      <span className="text-xs text-[#4B6B5F] ml-2">
                        {formatDateTime(order.createdAt)}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      {order.requiresPrescription && (
                        <RxStatusBadge status={order.prescriptionStatus} />
                      )}
                      <OrderStatusBadge status={order.status} />
                    </div>
                  </div>

                  <p className="text-xs text-[#4B6B5F]">
                    {order.items.map((i) => `${i.name} (x${i.quantity})`).join(', ')}
                  </p>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-emerald-50">
                    <div className="text-sm font-bold text-[#183D30]">
                      Total: {formatINR(order.totalAmount)}
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setSelectedOrderModal(order)}
                        className="px-3.5 py-1.5 rounded-xl border border-emerald-200 text-xs font-bold text-[#183D30] hover:bg-[#F0F8F3] cursor-pointer"
                      >
                        Order Details
                      </button>
                      <Link
                        to={`/track-order/${order.id}`}
                        className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-xl bg-[#087C50] text-white text-xs font-bold hover:bg-[#066340]"
                      >
                        Track <ExternalLink className="w-3 h-3" />
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Order Details Modal */}
      {selectedOrderModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#183D30]/40 p-4">
          <div className="bg-white rounded-3xl border border-emerald-100 max-w-lg w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-emerald-100 pb-3">
              <div>
                <h3 className="text-lg font-extrabold text-[#183D30]">
                  Order {selectedOrderModal.id}
                </h3>
                <p className="text-xs text-[#4B6B5F]">
                  Fulfilled by {selectedOrderModal.pharmacyName}
                </p>
              </div>
              <button
                onClick={() => setSelectedOrderModal(null)}
                className="p-2 rounded-xl hover:bg-[#F0F8F3] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2">
              {selectedOrderModal.items.map((item) => (
                <div key={item.productId} className="flex justify-between text-sm">
                  <span>
                    {item.name} × {item.quantity}
                  </span>
                  <span className="font-bold">{formatINR(item.price * item.quantity)}</span>
                </div>
              ))}
            </div>

            <div className="pt-3 border-t border-emerald-100 text-xs text-[#4B6B5F] space-y-1">
              <p>
                <strong>Address:</strong> {selectedOrderModal.deliveryAddress.line1},{' '}
                {selectedOrderModal.deliveryAddress.area} –{' '}
                {selectedOrderModal.deliveryAddress.pincode}
              </p>
              <p>
                <strong>Payment:</strong> {selectedOrderModal.paymentMethod} (
                {selectedOrderModal.paymentStatus})
              </p>
              {selectedOrderModal.prescriptionFile && (
                <p className="text-[#087C50] flex items-center gap-1 font-semibold">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Rx: {selectedOrderModal.prescriptionFile.name} ({selectedOrderModal.prescriptionStatus})
                </p>
              )}
            </div>

            <div className="pt-3 border-t border-emerald-100 flex justify-between items-center">
              <span className="font-bold text-[#183D30]">
                Total Paid: {formatINR(selectedOrderModal.totalAmount)}
              </span>
              <Link
                to={`/track-order/${selectedOrderModal.id}`}
                className="px-4 py-2 rounded-xl bg-[#087C50] text-white text-xs font-bold"
              >
                Live Status Tracking
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
