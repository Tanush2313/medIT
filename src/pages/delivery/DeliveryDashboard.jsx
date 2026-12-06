import React, { useState } from 'react';
import {
  Truck,
  MapPin,
  Store,
  Phone,
  CheckCircle2,
  Eye,
  EyeOff,
  PackageCheck,
  Clock,
  ShieldAlert,
  ExternalLink,
} from 'lucide-react';
import { getGoogleMapsExternalUrl } from '../../services/googleMaps';
import { useAuth } from '../../context/AuthContext';
import { useStore } from '../../context/StoreContext';
import { useToast } from '../../context/ToastContext';
import { OrderStatusBadge, RxStatusBadge } from '../../components/StatusBadge';
import { formatINR, formatDateTime, getNextOrderStatus } from '../../utils/formatters';
import { validateEmail, validatePassword } from '../../utils/validators';

export function DeliveryDashboard() {
  const { deliveryPartner, loginDeliveryPartner } = useAuth();
  const { orders, deliveryPartners, updateOrderStatus } = useStore();
  const { showToast } = useToast();

  const [email, setEmail] = useState('arjun.rider@medit.demo');
  const [password, setPassword] = useState('rider123');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [activeTab, setActiveTab] = useState('assigned');

  const handleLogin = (e) => {
    e.preventDefault();
    const errs = {
      email: validateEmail(email),
      password: validatePassword(password),
    };
    if (errs.email || errs.password) {
      setErrors(errs);
      return;
    }
    const res = loginDeliveryPartner({ email });
    if (res.ok) {
      showToast(`Signed in as ${res.partner.name}`, 'success');
    }
  };

  if (!deliveryPartner) {
    return (
      <div className="max-w-md mx-auto py-8">
        <div className="bg-white rounded-3xl border border-emerald-100 p-7 sm:p-9 shadow-sm space-y-6">
          <div className="text-center space-y-2">
            <div className="w-14 h-14 rounded-2xl bg-[#087C50] text-white flex items-center justify-center mx-auto">
              <Truck className="w-7 h-7" />
            </div>
            <h1 className="text-2xl font-extrabold text-[#183D30]">Delivery Partner Login</h1>
            <p className="text-xs text-[#4B6B5F]">
              Access assigned pharmacy pickups, customer routes, and delivery history.
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-[#183D30] mb-1.5">Partner Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setErrors((p) => ({ ...p, email: '' }));
                }}
                className="w-full px-4 py-2.5 rounded-xl border border-emerald-200 bg-[#F0F8F3]/40 text-sm focus:outline-none focus:border-[#087C50]"
              />
              {errors.email && <p className="text-xs text-rose-600 mt-1">{errors.email}</p>}
            </div>

            <div>
              <label className="block text-xs font-bold text-[#183D30] mb-1.5">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setErrors((p) => ({ ...p, password: '' }));
                  }}
                  className="w-full px-4 pr-10 py-2.5 rounded-xl border border-emerald-200 bg-[#F0F8F3]/40 text-sm focus:outline-none focus:border-[#087C50]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#4B6B5F] cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.password && <p className="text-xs text-rose-600 mt-1">{errors.password}</p>}
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-[#087C50] hover:bg-[#066340] text-white text-sm font-bold cursor-pointer"
            >
              Sign In to Partner Portal
            </button>
          </form>

          <div className="pt-4 border-t border-emerald-100 space-y-2">
            <p className="text-xs font-bold text-[#4B6B5F]">Quick Demo Partner Switch:</p>
            <div className="grid grid-cols-1 gap-2">
              {deliveryPartners.slice(0, 3).map((dp) => (
                <button
                  key={dp.id}
                  type="button"
                  onClick={() => {
                    loginDeliveryPartner({ partnerId: dp.id });
                    showToast(`Signed in as ${dp.name}`, 'success');
                  }}
                  className="px-3.5 py-2.5 rounded-xl bg-[#F0F8F3] hover:bg-[#E6F4EE] border border-emerald-100 text-left text-xs font-bold text-[#183D30] flex items-center justify-between cursor-pointer"
                >
                  <span>{dp.name}</span>
                  <span className="text-[#087C50] font-medium">{dp.zone}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  const partnerOrders = orders.filter((o) => o.deliveryPartnerId === deliveryPartner.id);
  const assignedOrders = partnerOrders.filter((o) => o.status !== 'DELIVERED');
  const completedOrders = partnerOrders.filter((o) => o.status === 'DELIVERED');

  const handleAdvanceDelivery = (order) => {
    if (order.requiresPrescription && order.prescriptionStatus !== 'APPROVED') {
      showToast(
        'Hold pickup: Pharmacist Rx verification is still pending in Admin Console.',
        'warning'
      );
      return;
    }

    const next = getNextOrderStatus(order.status);
    if (!next) return;
    updateOrderStatus(order.id, next);
    showToast(`Order ${order.id} updated to ${next.replaceAll('_', ' ')}`, 'success');
  };

  const displayed = activeTab === 'assigned' ? assignedOrders : completedOrders;

  return (
    <div className="space-y-6">
      {/* Partner Header */}
      <div className="bg-white rounded-3xl border border-emerald-100 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-2xs">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#087C50]">
            Active Fleet Partner
          </span>
          <h1 className="text-2xl font-extrabold text-[#183D30]">{deliveryPartner.name}</h1>
          <p className="text-xs text-[#4B6B5F] mt-0.5">
            {deliveryPartner.vehicle} • Zone: {deliveryPartner.zone}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="px-4 py-2.5 rounded-2xl bg-[#F0F8F3] text-center">
            <div className="text-lg font-extrabold text-[#087C50]">{assignedOrders.length}</div>
            <div className="text-[11px] font-semibold text-[#4B6B5F]">Assigned</div>
          </div>
          <div className="px-4 py-2.5 rounded-2xl bg-[#F0F8F3] text-center">
            <div className="text-lg font-extrabold text-[#183D30]">
              {deliveryPartner.completedCount + completedOrders.length}
            </div>
            <div className="text-[11px] font-semibold text-[#4B6B5F]">Completed</div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2">
        <button
          onClick={() => setActiveTab('assigned')}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold cursor-pointer transition-colors ${
            activeTab === 'assigned'
              ? 'bg-[#087C50] text-white'
              : 'bg-white text-[#183D30] border border-emerald-100'
          }`}
        >
          Assigned Orders ({assignedOrders.length})
        </button>
        <button
          onClick={() => setActiveTab('completed')}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold cursor-pointer transition-colors ${
            activeTab === 'completed'
              ? 'bg-[#087C50] text-white'
              : 'bg-white text-[#183D30] border border-emerald-100'
          }`}
        >
          Completed & Delivery History ({completedOrders.length})
        </button>
      </div>

      {/* Orders List */}
      {displayed.length === 0 ? (
        <div className="bg-white rounded-3xl border border-emerald-100 p-10 text-center space-y-2">
          <PackageCheck className="w-10 h-10 text-[#087C50] mx-auto" />
          <h3 className="text-base font-bold text-[#183D30]">
            {activeTab === 'assigned' ? 'No active deliveries assigned' : 'No completed deliveries yet'}
          </h3>
          <p className="text-xs text-[#4B6B5F]">
            New orders assigned to {deliveryPartner.name} will appear here automatically.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {displayed.map((order) => {
            const blockedByRx =
              order.requiresPrescription && order.prescriptionStatus !== 'APPROVED';
            const nextStatus = getNextOrderStatus(order.status);

            return (
              <div
                key={order.id}
                className="bg-white rounded-3xl border border-emerald-100 p-6 shadow-2xs space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-emerald-50">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-base font-extrabold text-[#183D30]">{order.id}</span>
                      <OrderStatusBadge status={order.status} />
                      {order.requiresPrescription && (
                        <RxStatusBadge status={order.prescriptionStatus} />
                      )}
                    </div>
                    <p className="text-xs text-[#4B6B5F] mt-1 flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" /> {formatDateTime(order.createdAt)} •{' '}
                      {order.paymentMethod} ({formatINR(order.totalAmount)})
                    </p>
                  </div>

                  {activeTab === 'assigned' && nextStatus && (
                    <button
                      onClick={() => handleAdvanceDelivery(order)}
                      disabled={blockedByRx}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#087C50] hover:bg-[#066340] disabled:bg-slate-200 disabled:text-slate-500 text-white text-xs font-bold cursor-pointer"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      Update to: {nextStatus.replaceAll('_', ' ')}
                    </button>
                  )}
                </div>

                {blockedByRx && (
                  <div className="flex items-center gap-2 p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs font-semibold text-amber-900">
                    <ShieldAlert className="w-4 h-4 shrink-0" />
                    Pickup locked: Pharmacy cannot hand over Rx order until pharmacist approves prescription.
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Pickup */}
                  <div className="p-4 rounded-2xl bg-[#F0F8F3] border border-emerald-100 space-y-1.5">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-[#087C50] flex items-center justify-between">
                      <span className="inline-flex items-center gap-1.5">
                        <Store className="w-3.5 h-3.5" /> Pickup Location
                      </span>
                      <a
                        href={getGoogleMapsExternalUrl({ addressText: `${order.pharmacyName}, ${order.pharmacyAddress}` })}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 hover:underline"
                      >
                        Maps <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                    <p className="text-sm font-bold text-[#183D30]">{order.pharmacyName}</p>
                    <p className="text-xs text-[#4B6B5F]">{order.pharmacyAddress}</p>
                  </div>

                  {/* Dropoff */}
                  <div className="p-4 rounded-2xl bg-[#F0F8F3] border border-emerald-100 space-y-1.5">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-[#087C50] flex items-center justify-between">
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5" /> Customer Delivery Address
                      </span>
                      <a
                        href={getGoogleMapsExternalUrl({
                          lat: order.deliveryAddress.lat,
                          lng: order.deliveryAddress.lng,
                          addressText: `${order.deliveryAddress.line1}, ${order.deliveryAddress.area}, ${order.deliveryAddress.city} ${order.deliveryAddress.pincode}`,
                        })}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 hover:underline"
                      >
                        Directions <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                    <p className="text-sm font-bold text-[#183D30]">{order.customerName}</p>
                    <p className="text-xs text-[#4B6B5F]">
                      {order.deliveryAddress.line1}, {order.deliveryAddress.area},{' '}
                      {order.deliveryAddress.city} – {order.deliveryAddress.pincode}
                    </p>
                    <p className="text-xs font-semibold text-[#087C50] flex items-center gap-1 pt-0.5">
                      <Phone className="w-3 h-3" /> +91 {order.customerPhone}
                    </p>
                  </div>
                </div>

                {/* Order Items */}
                <div className="text-xs text-[#4B6B5F] pt-1">
                  <strong className="text-[#183D30]">Order Contents:</strong>{' '}
                  {order.items.map((i) => `${i.name} (×${i.quantity})`).join(', ')}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
