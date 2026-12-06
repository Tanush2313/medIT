import React, { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  Search,
  Building2,
  Truck,
  MapPin,
  FileCheck2,
  Play,
  PackageSearch,
  AlertTriangle,
  ExternalLink,
  Printer,
} from 'lucide-react';
import { getGoogleMapsExternalUrl } from '../services/googleMaps';
import { useStore } from '../context/StoreContext';
import { useToast } from '../context/ToastContext';
import { OrderStepper } from '../components/OrderStepper';
import { OrderStatusBadge, RxStatusBadge } from '../components/StatusBadge';
import { EmptyState } from '../components/EmptyState';
import { formatINR, formatDateTime, getNextOrderStatus } from '../utils/formatters';

export function OrderTrackingPage() {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const { orders, updateOrderStatus, backendConnected } = useStore();
  const { showToast } = useToast();

  const activeOrder =
    orders.find((o) => o.id === orderId) || (orderId ? null : orders[0]);
  const [lookupInput, setLookupInput] = useState(orderId || '');

  const handleLookup = (e) => {
    e.preventDefault();
    if (!lookupInput.trim()) return;
    navigate(`/track-order/${lookupInput.trim().toUpperCase()}`);
  };

  const nextStatus = activeOrder ? getNextOrderStatus(activeOrder.status) : null;
  const blockedByRx =
    activeOrder?.requiresPrescription &&
    activeOrder?.prescriptionStatus !== 'APPROVED';

  const handleSimulateNext = () => {
    if (!activeOrder || !nextStatus) return;
    if (blockedByRx) {
      showToast(
        'Pharmacist Rx verification is required in Admin Console before advancing this order.',
        'warning'
      );
      return;
    }
    updateOrderStatus(activeOrder.id, nextStatus);
    showToast(`Order ${activeOrder.id} updated to ${nextStatus.replaceAll('_', ' ')}`, 'success');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Top Order Selector & Lookup */}
      <div className="bg-white rounded-3xl border border-emerald-100 p-6 shadow-2xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#087C50]">
            {backendConnected ? 'Live Real-Time Order Tracking' : 'Order Tracking'}
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#183D30] mt-0.5">
            Track Your Order
          </h1>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <select
            value={activeOrder?.id || ''}
            onChange={(e) => navigate(`/track-order/${e.target.value}`)}
            className="px-3.5 py-2.5 rounded-xl border border-emerald-200 bg-[#F0F8F3] text-xs font-bold text-[#183D30]"
            aria-label="Select recent order"
          >
            {orders.map((o) => (
              <option key={o.id} value={o.id}>
                {o.id} — {o.customerName} ({o.status.replaceAll('_', ' ')})
              </option>
            ))}
          </select>

          <form onSubmit={handleLookup} className="relative flex">
            <input
              type="text"
              value={lookupInput}
              onChange={(e) => setLookupInput(e.target.value)}
              placeholder="Enter Order ID (e.g. ORD-90421)"
              className="pl-3.5 pr-10 py-2.5 rounded-xl border border-emerald-200 text-xs text-[#183D30] w-56 focus:outline-none focus:border-[#087C50]"
            />
            <button
              type="submit"
              className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-[#087C50] cursor-pointer"
              aria-label="Find order"
            >
              <Search className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>

      {!activeOrder ? (
        <EmptyState
          icon={PackageSearch}
          title={`Order "${orderId}" not found`}
          description="Check the Order ID or choose one of your recent demonstration orders above."
          actionLabel="View Latest Order"
          actionTo="/track-order"
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: 6-step Progress */}
          <div className="lg:col-span-7 bg-white rounded-3xl border border-emerald-100 p-6 sm:p-8 shadow-2xs space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-emerald-100">
              <div>
                <h2 className="text-xl font-extrabold text-[#183D30]">{activeOrder.id}</h2>
                <p className="text-xs text-[#4B6B5F]">
                  Placed {formatDateTime(activeOrder.createdAt)} • Est. Window:{' '}
                  <strong className="text-[#087C50]">{activeOrder.estimatedWindow}</strong>
                </p>
              </div>
              <div className="flex items-center gap-2">
                {activeOrder.requiresPrescription && (
                  <RxStatusBadge status={activeOrder.prescriptionStatus} />
                )}
                <OrderStatusBadge status={activeOrder.status} />
              </div>
            </div>

            {blockedByRx && (
              <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-start gap-2.5 text-xs text-amber-950">
                  <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold">Awaiting Pharmacist Prescription Verification</p>
                    <p className="text-amber-900/85 mt-0.5">
                      {activeOrder.prescriptionStatus === 'REJECTED'
                        ? 'Prescription was flagged in review. Contact partner pharmacy.'
                        : 'Prescription medicines cannot be packed until verified in the Admin Rx Console.'}
                    </p>
                  </div>
                </div>
                <Link
                  to="/admin/prescriptions"
                  className="px-3.5 py-2 rounded-xl bg-amber-700 text-white text-xs font-bold shrink-0 text-center"
                >
                  Review in Admin Rx
                </Link>
              </div>
            )}

            <OrderStepper currentStatus={activeOrder.status} />

            {/* MVP Simulation Control */}
            {nextStatus && (
              <div className="pt-4 border-t border-emerald-100 flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs text-[#4B6B5F]">
                  Frontend MVP Simulation: advance order to next milestone
                </span>
                <button
                  onClick={handleSimulateNext}
                  disabled={blockedByRx}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#087C50] hover:bg-[#066340] disabled:bg-slate-200 disabled:text-slate-500 text-white text-xs font-bold transition-colors cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5" />
                  Simulate: {nextStatus.replaceAll('_', ' ')}
                </button>
              </div>
            )}
          </div>

          {/* Right: Fulfillment & Items Details */}
          <div className="lg:col-span-5 space-y-5">
            <div className="bg-white rounded-3xl border border-emerald-100 p-6 shadow-2xs space-y-4">
              <h3 className="text-base font-extrabold text-[#183D30]">Fulfillment Details</h3>

              <div className="flex items-start gap-3 text-sm">
                <Building2 className="w-5 h-5 text-[#087C50] shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-[#183D30]">{activeOrder.pharmacyName}</p>
                  <p className="text-xs text-[#4B6B5F]">{activeOrder.pharmacyAddress}</p>
                </div>
              </div>

              <div className="flex items-start gap-3 text-sm">
                <Truck className="w-5 h-5 text-[#087C50] shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-[#183D30]">
                    Partner: {activeOrder.deliveryPartnerName}
                  </p>
                  <p className="text-xs text-[#4B6B5F]">Verified MedIT Delivery Fleet</p>
                </div>
              </div>

              <div className="flex items-start gap-3 text-sm">
                <MapPin className="w-5 h-5 text-[#087C50] shrink-0 mt-0.5" />
                <div className="flex-1">
                  <p className="font-bold text-[#183D30]">{activeOrder.customerName}</p>
                  <p className="text-xs text-[#4B6B5F]">
                    {activeOrder.deliveryAddress.line1}, {activeOrder.deliveryAddress.area},{' '}
                    {activeOrder.deliveryAddress.city} – {activeOrder.deliveryAddress.pincode}
                  </p>
                  <a
                    href={getGoogleMapsExternalUrl({
                      lat: activeOrder.deliveryAddress.lat,
                      lng: activeOrder.deliveryAddress.lng,
                      addressText: `${activeOrder.deliveryAddress.line1}, ${activeOrder.deliveryAddress.area}, ${activeOrder.deliveryAddress.city} ${activeOrder.deliveryAddress.pincode}`,
                    })}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-bold text-[#087C50] hover:underline mt-1"
                  >
                    View on Google Maps <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>

              {activeOrder.prescriptionFile && (
                <div className="p-3.5 rounded-2xl bg-[#F0F8F3] border border-emerald-100 flex items-start gap-2.5 text-xs">
                  <FileCheck2 className="w-4 h-4 text-[#087C50] shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <p className="font-bold text-[#183D30] flex items-center justify-between gap-2">
                      <span>Prescription: {activeOrder.prescriptionFile.name}</span>
                      {activeOrder.prescriptionFile.url && (
                        <a
                          href={activeOrder.prescriptionFile.url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-[#087C50] hover:underline shrink-0"
                        >
                          Open <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </p>
                    <p className="text-[#4B6B5F] mt-0.5">
                      {activeOrder.prescriptionFile.notes}
                    </p>
                  </div>
                </div>
              )}
            </div>

            <div className="bg-white rounded-3xl border border-emerald-100 p-6 shadow-2xs space-y-3">
              <h3 className="text-base font-extrabold text-[#183D30]">
                Items ({activeOrder.items.length})
              </h3>
              <div className="space-y-2.5">
                {activeOrder.items.map((item) => (
                  <div key={item.productId} className="flex justify-between text-sm">
                    <span className="text-[#183D30]">
                      {item.name}{' '}
                      <span className="text-xs text-[#4B6B5F]">× {item.quantity}</span>
                    </span>
                    <span className="font-bold text-[#183D30]">
                      {formatINR(item.price * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>
              <div className="pt-3 border-t border-emerald-100 flex justify-between font-extrabold text-[#087C50]">
                <span>Total ({activeOrder.paymentMethod})</span>
                <span>{formatINR(activeOrder.totalAmount)}</span>
              </div>
              <button
                type="button"
                onClick={() => window.print()}
                className="w-full mt-2 py-2.5 rounded-xl border border-emerald-200 hover:bg-[#F0F8F3] text-xs font-bold text-[#183D30] inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5 text-[#087C50]" />
                Print Order Receipt
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
