import React, { useState } from 'react';
import { useStore } from '../../context/StoreContext';
import { useToast } from '../../context/ToastContext';
import { OrderStatusBadge, RxStatusBadge } from '../../components/StatusBadge';
import { ORDER_STEPS, formatINR, formatDateTime } from '../../utils/formatters';

export function AdminOrders() {
  const { orders, deliveryPartners, updateOrderStatus, assignDeliveryPartner } = useStore();
  const { showToast } = useToast();
  const [statusFilter, setStatusFilter] = useState('ALL');

  const filtered =
    statusFilter === 'ALL'
      ? orders
      : orders.filter((o) => o.status === statusFilter);

  const handleStatusChange = (order, newStatus) => {
    if (
      order.requiresPrescription &&
      order.prescriptionStatus !== 'APPROVED' &&
      newStatus !== 'ORDER_PLACED'
    ) {
      showToast(
        'Cannot advance Rx order until prescription is verified in Rx Verification tab.',
        'error'
      );
      return;
    }
    updateOrderStatus(order.id, newStatus);
    showToast(`Order ${order.id} set to ${newStatus.replaceAll('_', ' ')}`, 'success');
  };

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-2xl border border-emerald-100 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-extrabold text-[#183D30]">
            Order Management ({filtered.length})
          </h2>
          <p className="text-xs text-[#4B6B5F]">
            Assign delivery partners and manage fulfillment milestones.
          </p>
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3.5 py-2 rounded-xl border border-emerald-200 bg-[#F0F8F3] text-xs font-bold text-[#183D30]"
        >
          <option value="ALL">All Order Statuses</option>
          {ORDER_STEPS.map((s) => (
            <option key={s.key} value={s.key}>
              {s.label}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-3">
        {filtered.map((order) => (
          <div
            key={order.id}
            className="bg-white rounded-2xl border border-emerald-100 p-5 shadow-2xs space-y-4"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-base font-extrabold text-[#183D30]">{order.id}</span>
                  <OrderStatusBadge status={order.status} />
                  {order.requiresPrescription && (
                    <RxStatusBadge status={order.prescriptionStatus} />
                  )}
                </div>
                <p className="text-xs text-[#4B6B5F] mt-1">
                  {order.customerName} ({order.customerPhone}) • {order.deliveryAddress.line1},{' '}
                  {order.deliveryAddress.area} – {order.deliveryAddress.pincode}
                </p>
                <p className="text-xs text-[#4B6B5F]">
                  Placed {formatDateTime(order.createdAt)} • Pharmacy: {order.pharmacyName}
                </p>
              </div>
              <div className="text-right">
                <div className="text-lg font-extrabold text-[#087C50]">
                  {formatINR(order.totalAmount)}
                </div>
                <div className="text-xs text-[#4B6B5F]">{order.paymentMethod}</div>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-[#F0F8F3] text-xs text-[#183D30]">
              <strong>Items:</strong>{' '}
              {order.items.map((i) => `${i.name} × ${i.quantity}`).join(' | ')}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-emerald-50">
              <div className="flex flex-wrap items-center gap-3">
                <label className="text-xs font-bold text-[#4B6B5F]">
                  Order Status:
                  <select
                    value={order.status}
                    onChange={(e) => handleStatusChange(order, e.target.value)}
                    className="ml-2 px-3 py-1.5 rounded-xl border border-emerald-200 bg-white text-xs font-bold text-[#183D30]"
                  >
                    {ORDER_STEPS.map((s) => (
                      <option key={s.key} value={s.key}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="text-xs font-bold text-[#4B6B5F]">
                  Delivery Partner:
                  <select
                    value={order.deliveryPartnerId}
                    onChange={(e) => {
                      assignDeliveryPartner(order.id, e.target.value);
                      showToast(`Updated rider for ${order.id}`, 'success');
                    }}
                    className="ml-2 px-3 py-1.5 rounded-xl border border-emerald-200 bg-white text-xs font-bold text-[#183D30]"
                  >
                    {deliveryPartners.map((dp) => (
                      <option key={dp.id} value={dp.id}>
                        {dp.name} ({dp.zone})
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
