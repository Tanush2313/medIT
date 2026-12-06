import React, { useState } from 'react';
import { FileCheck2, CheckCircle2, XCircle, ShieldAlert, ExternalLink } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { useToast } from '../../context/ToastContext';
import { RxStatusBadge } from '../../components/StatusBadge';
import { formatDateTime } from '../../utils/formatters';

export function AdminPrescriptions() {
  const { orders, verifyPrescription } = useStore();
  const { showToast } = useToast();
  const [notesMap, setNotesMap] = useState({});

  const rxOrders = orders.filter((o) => o.requiresPrescription);

  const handleDecision = (orderId, decision) => {
    verifyPrescription(orderId, decision, notesMap[orderId] || '');
    showToast(
      decision === 'APPROVED'
        ? `Prescription for ${orderId} approved. Pharmacy notified to prepare order.`
        : `Prescription for ${orderId} rejected.`,
      decision === 'APPROVED' ? 'success' : 'warning'
    );
  };

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-2xl border border-emerald-100 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-extrabold text-[#183D30] flex items-center gap-2">
            <FileCheck2 className="w-5 h-5 text-[#087C50]" />
            Pharmacist Prescription Verification Queue
          </h2>
          <p className="text-xs text-[#4B6B5F]">
            Schedule H / Rx items remain locked at &quot;Order Placed&quot; until approved by a licensed pharmacist.
          </p>
        </div>
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-amber-50 border border-amber-200 text-xs font-bold text-amber-900">
          <ShieldAlert className="w-4 h-4" />
          Human Pharmacist Review Only
        </div>
      </div>

      {rxOrders.length === 0 ? (
        <div className="bg-white rounded-2xl border border-emerald-100 p-10 text-center text-sm text-[#4B6B5F]">
          No prescription orders in queue.
        </div>
      ) : (
        <div className="space-y-4">
          {rxOrders.map((order) => (
            <div
              key={order.id}
              className="bg-white rounded-2xl border border-emerald-100 p-5 sm:p-6 shadow-2xs space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2.5">
                    <span className="text-base font-extrabold text-[#183D30]">{order.id}</span>
                    <RxStatusBadge status={order.prescriptionStatus} />
                  </div>
                  <p className="text-xs text-[#4B6B5F] mt-1">
                    Patient: <strong>{order.customerName}</strong> • {formatDateTime(order.createdAt)} • Assigned Pharmacy: {order.pharmacyName}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-[#F0F8F3] border border-emerald-100 space-y-2">
                  <p className="text-xs font-bold uppercase text-[#087C50]">
                    Uploaded Prescription Document
                  </p>
                  <p className="text-sm font-bold text-[#183D30] flex items-center gap-2">
                    <span>{order.prescriptionFile?.name || 'No file attached'}</span>
                    {order.prescriptionFile?.url && (
                      <a
                        href={order.prescriptionFile.url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-xs text-[#087C50] hover:underline"
                      >
                        View Rx <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </p>
                  <p className="text-xs text-[#4B6B5F]">
                    {order.prescriptionFile?.notes || 'Pending verification'}
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-amber-50/60 border border-amber-200 space-y-2">
                  <p className="text-xs font-bold uppercase text-amber-900">
                    Prescription Items Requested
                  </p>
                  <ul className="space-y-1 text-xs text-[#183D30]">
                    {order.items
                      .filter((i) => i.requiresPrescription)
                      .map((item) => (
                        <li key={item.productId} className="font-semibold">
                          • {item.name} (Qty: {item.quantity})
                        </li>
                      ))}
                  </ul>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                <input
                  type="text"
                  value={notesMap[order.id] ?? ''}
                  onChange={(e) =>
                    setNotesMap((prev) => ({ ...prev, [order.id]: e.target.value }))
                  }
                  placeholder="Optional pharmacist verification note (e.g., Reg # & dosage verified)..."
                  className="flex-1 px-4 py-2.5 rounded-xl border border-emerald-200 text-xs focus:outline-none focus:border-[#087C50]"
                />
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => handleDecision(order.id, 'APPROVED')}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#087C50] hover:bg-[#066340] text-white text-xs font-bold cursor-pointer"
                  >
                    <CheckCircle2 className="w-4 h-4" /> Approve Rx
                  </button>
                  <button
                    onClick={() => handleDecision(order.id, 'REJECTED')}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-rose-200 text-rose-700 hover:bg-rose-50 text-xs font-bold cursor-pointer"
                  >
                    <XCircle className="w-4 h-4" /> Reject
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
