import React, { useState } from 'react';
import { MapPin, Check, X, Clock, ShieldCheck } from 'lucide-react';
import { DELIVERY_LOCATIONS } from '../data/mockData';
import { useStore } from '../context/StoreContext';
import { useToast } from '../context/ToastContext';
import { GoogleAddressPicker } from './GoogleAddressPicker';

export function LocationModal({ isOpen, onClose }) {
  const { selectedLocation, setSelectedLocation } = useStore();
  const { showToast } = useToast();
  const [pincodeQuery, setPincodeQuery] = useState('');

  if (!isOpen) return null;

  const filtered = DELIVERY_LOCATIONS.filter(
    (loc) =>
      loc.area.toLowerCase().includes(pincodeQuery.toLowerCase()) ||
      loc.city.toLowerCase().includes(pincodeQuery.toLowerCase()) ||
      loc.pincode.includes(pincodeQuery)
  );

  const handleSelect = (loc) => {
    setSelectedLocation(loc);
    showToast(`Delivery area set to ${loc.area}, ${loc.city} (${loc.pincode})`, 'success');
    onClose();
  };

  const handleLiveAddressSelect = (addr) => {
    const customLoc = {
      id: `loc-live-${Date.now()}`,
      area: addr.area || 'Live Location',
      city: addr.city || 'India',
      pincode: addr.pincode || '560001',
      line1: addr.line1,
      lat: addr.lat,
      lng: addr.lng,
      formattedAddress: addr.formattedAddress,
      etaEstimate: '30–45 mins (est.)',
      partnerCount: 3,
    };
    setSelectedLocation(customLoc);
    showToast(`Live delivery address set: ${customLoc.area}, ${customLoc.city}`, 'success');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#183D30]/40 backdrop-blur-xs p-4">
      <div className="bg-white rounded-3xl border border-emerald-100 shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="px-6 py-5 border-b border-emerald-100 flex items-center justify-between bg-[#F0F8F3]/70 sticky top-0 z-10">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#087C50] text-white flex items-center justify-center">
              <MapPin className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-[#183D30]">Select Delivery Location</h3>
              <p className="text-xs text-[#4B6B5F]">Use live GPS / Google Maps or pick a quick zone</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-[#4B6B5F] hover:bg-emerald-100/60 transition-colors cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* Real-Time Google Maps / GPS Address Picker */}
          <GoogleAddressPicker onSelectAddress={handleLiveAddressSelect} compact />

          <div className="space-y-3">
            <p className="text-xs font-bold uppercase tracking-wider text-[#4B6B5F]">
              Or Choose Popular Service Zones
            </p>
            <input
              type="text"
              value={pincodeQuery}
              onChange={(e) => setPincodeQuery(e.target.value)}
              placeholder="Filter zones by area, city, or 6-digit PIN..."
              className="w-full px-4 py-2.5 rounded-xl border border-emerald-200 bg-[#F0F8F3]/50 text-sm text-[#183D30] placeholder:text-[#4B6B5F]/70 focus:outline-none focus:ring-2 focus:ring-[#087C50]/25 focus:border-[#087C50]"
            />

            <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
              {filtered.length === 0 ? (
                <p className="text-sm text-center text-[#4B6B5F] py-4">
                  No preset zones matched &quot;{pincodeQuery}&quot;. Use the real-time search above!
                </p>
              ) : (
                filtered.map((loc) => {
                  const active = selectedLocation?.id === loc.id;
                  return (
                    <button
                      key={loc.id}
                      onClick={() => handleSelect(loc)}
                      className={`w-full text-left p-3.5 rounded-2xl border transition-all flex items-center justify-between cursor-pointer ${
                        active
                          ? 'border-[#087C50] bg-[#E6F4EE]/70'
                          : 'border-emerald-100 hover:border-emerald-300 bg-white'
                      }`}
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-sm text-[#183D30]">
                            {loc.area}, {loc.city}
                          </span>
                          <span className="text-xs px-2 py-0.5 rounded-full bg-white border border-emerald-200 text-[#4B6B5F] font-medium">
                            {loc.pincode}
                          </span>
                        </div>
                        <div className="flex items-center gap-3 mt-1 text-xs text-[#4B6B5F]">
                          <span className="inline-flex items-center gap-1 text-[#087C50] font-medium">
                            <Clock className="w-3.5 h-3.5" />
                            {loc.etaEstimate}
                          </span>
                          <span>•</span>
                          <span>{loc.partnerCount} licensed pharmacies nearby</span>
                        </div>
                      </div>
                      {active && (
                        <div className="w-7 h-7 rounded-full bg-[#087C50] text-white flex items-center justify-center shrink-0">
                          <Check className="w-4 h-4" />
                        </div>
                      )}
                    </button>
                  );
                })
              )}
            </div>
          </div>

          <div className="flex items-start gap-2.5 p-3 rounded-xl bg-[#F0F8F3] text-xs text-[#4B6B5F]">
            <ShieldCheck className="w-4 h-4 text-[#087C50] shrink-0 mt-0.5" />
            <span>
              Delivery windows are illustrative estimates based on partner pharmacy verification and rider availability.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
