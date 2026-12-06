import React from 'react';
import { Building2, ShieldCheck, Phone, Clock, Truck, Star } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { useToast } from '../../context/ToastContext';

export function AdminPharmacies() {
  const { pharmacies, togglePharmacyStatus } = useStore();
  const { showToast } = useToast();

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-2xl border border-emerald-100 p-5">
        <h2 className="text-lg font-extrabold text-[#183D30]">
          Partnered Licensed Pharmacies ({pharmacies.length})
        </h2>
        <p className="text-xs text-[#4B6B5F]">
          Verify retail drug licenses and pharmacist-in-charge credentials before enabling store dispatch.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {pharmacies.map((ph) => {
          const isActive = ph.status === 'Active';
          return (
            <div
              key={ph.id}
              className="bg-white rounded-2xl border border-emerald-100 p-5 shadow-2xs space-y-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className="w-11 h-11 rounded-xl bg-[#E6F4EE] text-[#087C50] flex items-center justify-center shrink-0">
                    <Building2 className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-extrabold text-[#183D30]">{ph.name}</h3>
                    <p className="text-xs text-[#4B6B5F]">
                      {ph.area} • {ph.pincode}
                    </p>
                  </div>
                </div>
                <span
                  className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                    isActive
                      ? 'bg-emerald-50 text-[#087C50] border border-emerald-200'
                      : 'bg-amber-50 text-amber-800 border border-amber-200'
                  }`}
                >
                  {ph.status}
                </span>
              </div>

              <div className="p-3.5 rounded-xl bg-[#F0F8F3] space-y-1.5 text-xs text-[#183D30]">
                <p className="flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-[#087C50]" />
                  <strong>License:</strong> {ph.licenseNumber}
                </p>
                <p>
                  <strong>Pharmacist:</strong> {ph.pharmacistInCharge}
                </p>
                <p className="flex items-center gap-4 text-[#4B6B5F]">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" /> {ph.hours}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Phone className="w-3.5 h-3.5" /> {ph.phone}
                  </span>
                </p>
              </div>

              <div className="flex items-center justify-between pt-1">
                <span className="text-xs font-semibold text-[#4B6B5F]">
                  {ph.ordersFulfilled} orders fulfilled
                </span>
                <button
                  onClick={() => {
                    togglePharmacyStatus(ph.id);
                    showToast(`Updated status for ${ph.name}`, 'info');
                  }}
                  className="px-3.5 py-2 rounded-xl border border-emerald-200 text-xs font-bold text-[#087C50] hover:bg-[#E6F4EE] cursor-pointer"
                >
                  {isActive ? 'Mark Pending Review' : 'Activate Pharmacy'}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function AdminDeliveryPartners() {
  const { deliveryPartners, orders, togglePartnerStatus } = useStore();
  const { showToast } = useToast();

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-2xl border border-emerald-100 p-5">
        <h2 className="text-lg font-extrabold text-[#183D30]">
          Delivery Partner Fleet ({deliveryPartners.length})
        </h2>
        <p className="text-xs text-[#4B6B5F]">
          Monitor rider availability, service zones, and active assigned orders.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {deliveryPartners.map((dp) => {
          const activeAssigned = orders.filter(
            (o) => o.deliveryPartnerId === dp.id && o.status !== 'DELIVERED'
          ).length;

          return (
            <div
              key={dp.id}
              className="bg-white rounded-2xl border border-emerald-100 p-5 shadow-2xs space-y-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className="w-11 h-11 rounded-xl bg-[#E6F4EE] text-[#087C50] flex items-center justify-center shrink-0">
                    <Truck className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-extrabold text-[#183D30]">{dp.name}</h3>
                    <p className="text-xs text-[#4B6B5F]">
                      {dp.id} • {dp.zone}
                    </p>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-50 text-amber-800 text-xs font-bold">
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" /> {dp.rating}
                </span>
              </div>

              <div className="p-3.5 rounded-xl bg-[#F0F8F3] text-xs space-y-1 text-[#183D30]">
                <p>
                  <strong>Vehicle:</strong> {dp.vehicle}
                </p>
                <p>
                  <strong>Phone:</strong> +91 {dp.phone}
                </p>
                <p>
                  <strong>Active Assigned Orders:</strong> {activeAssigned} •{' '}
                  <strong>Completed:</strong> {dp.completedCount}
                </p>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#4B6B5F]">Availability Status</span>
                <select
                  value={dp.status}
                  onChange={(e) => {
                    togglePartnerStatus(dp.id, e.target.value);
                    showToast(`${dp.name} is now ${e.target.value}`, 'info');
                  }}
                  className="px-3 py-1.5 rounded-xl border border-emerald-200 text-xs font-bold text-[#183D30]"
                >
                  <option value="Active">Active</option>
                  <option value="On Delivery">On Delivery</option>
                  <option value="Offline">Offline</option>
                </select>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
