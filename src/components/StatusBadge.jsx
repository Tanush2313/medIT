import React from 'react';

const ORDER_STATUS_STYLES = {
  ORDER_PLACED: { label: 'Order Placed', cls: 'bg-slate-100 text-slate-700 border-slate-200' },
  PHARMACY_CONFIRMED: { label: 'Pharmacy Confirmed', cls: 'bg-emerald-50 text-[#087C50] border-emerald-200' },
  PREPARING_ORDER: { label: 'Preparing Order', cls: 'bg-teal-50 text-teal-800 border-teal-200' },
  PARTNER_ASSIGNED: { label: 'Partner Assigned', cls: 'bg-sky-50 text-sky-800 border-sky-200' },
  OUT_FOR_DELIVERY: { label: 'Out for Delivery', cls: 'bg-indigo-50 text-indigo-800 border-indigo-200' },
  DELIVERED: { label: 'Delivered', cls: 'bg-[#087C50] text-white border-[#087C50]' },
};

const RX_STATUS_STYLES = {
  NOT_REQUIRED: { label: 'OTC Order', cls: 'bg-slate-50 text-slate-600 border-slate-200' },
  PENDING_REVIEW: { label: 'Rx Pending Review', cls: 'bg-amber-50 text-amber-800 border-amber-200' },
  APPROVED: { label: 'Rx Verified', cls: 'bg-emerald-50 text-[#087C50] border-emerald-200' },
  REJECTED: { label: 'Rx Rejected', cls: 'bg-rose-50 text-rose-700 border-rose-200' },
};

export function OrderStatusBadge({ status }) {
  const cfg = ORDER_STATUS_STYLES[status] || ORDER_STATUS_STYLES.ORDER_PLACED;
  return (
    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold border ${cfg.cls}`}>
      {cfg.label}
    </span>
  );
}

export function RxStatusBadge({ status }) {
  const cfg = RX_STATUS_STYLES[status] || RX_STATUS_STYLES.NOT_REQUIRED;
  return (
    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold border ${cfg.cls}`}>
      {cfg.label}
    </span>
  );
}
