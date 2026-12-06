export const DELIVERY_FEE = 29;
export const FREE_DELIVERY_THRESHOLD = 499;

export const ORDER_STEPS = [
  {
    key: 'ORDER_PLACED',
    label: 'Order Placed',
    description: 'Order received by MedIT platform',
  },
  {
    key: 'PHARMACY_CONFIRMED',
    label: 'Pharmacy Confirmation',
    description: 'Licensed partner pharmacy accepted & verified items',
  },
  {
    key: 'PREPARING_ORDER',
    label: 'Preparing Order',
    description: 'Pharmacist packing & sealing temperature-safe bag',
  },
  {
    key: 'PARTNER_ASSIGNED',
    label: 'Delivery Partner Assigned',
    description: 'Verified rider heading to partner pharmacy',
  },
  {
    key: 'OUT_FOR_DELIVERY',
    label: 'Out for Delivery',
    description: 'Order picked up and en route to your address',
  },
  {
    key: 'DELIVERED',
    label: 'Delivered',
    description: 'Handed over safely at your doorstep',
  },
];

export const ORDER_STATUS_INDEX = ORDER_STEPS.reduce((acc, step, idx) => {
  acc[step.key] = idx;
  return acc;
}, {});

export function formatINR(amount) {
  const num = Number(amount || 0);
  return `₹${num.toLocaleString('en-IN', {
    minimumFractionDigits: num % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
}

export function formatDateTime(isoString) {
  if (!isoString) return '—';
  const date = new Date(isoString);
  return date.toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatShortDate(isoString) {
  if (!isoString) return '—';
  return new Date(isoString).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function getNextOrderStatus(currentStatus) {
  const idx = ORDER_STATUS_INDEX[currentStatus];
  if (idx === undefined || idx >= ORDER_STEPS.length - 1) return null;
  return ORDER_STEPS[idx + 1].key;
}
