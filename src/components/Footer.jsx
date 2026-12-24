import React from 'react';
import { Link } from 'react-router-dom';
import { MedITLogo } from '../assets/ProductIllustrations';

export function Footer() {
  return (
    <footer className="bg-[#F5F8F6] border-t border-black/[0.06] text-[#5B6E66] mt-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 pb-12 border-b border-black/[0.06]">
          <div className="space-y-4">
            <MedITLogo />
            <p className="text-xs leading-relaxed max-w-xs">
              Healthcare at Your Doorstep. Connecting patients with licensed neighbourhood pharmacies for safe medicine delivery.
            </p>
          </div>

          <div>
            <h4 className="text-xs font-semibold text-[#12211B] uppercase tracking-wider mb-4">
              Shop
            </h4>
            <ul className="space-y-2.5 text-xs">
              <li><Link to="/products?category=medicines" className="hover:text-[#12211B] transition-colors">Medicines</Link></li>
              <li><Link to="/products?category=first-aid" className="hover:text-[#12211B] transition-colors">First Aid</Link></li>
              <li><Link to="/products?category=healthcare-devices" className="hover:text-[#12211B] transition-colors">Healthcare Devices</Link></li>
              <li><Link to="/products?category=personal-care" className="hover:text-[#12211B] transition-colors">Personal Care</Link></li>
              <li><Link to="/products?category=health-wellness" className="hover:text-[#12211B] transition-colors">Health &amp; Wellness</Link></li>
              <li><Link to="/products?category=medical-supplies" className="hover:text-[#12211B] transition-colors">Medical Supplies</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold text-[#12211B] uppercase tracking-wider mb-4">
              Platform
            </h4>
            <ul className="space-y-2.5 text-xs">
              <li><Link to="/track-order" className="hover:text-[#12211B] transition-colors">Track Order</Link></li>
              <li><Link to="/cart" className="hover:text-[#12211B] transition-colors">Shopping Bag</Link></li>
              <li><Link to="/account" className="hover:text-[#12211B] transition-colors">My Account</Link></li>
              <li><Link to="/login" className="hover:text-[#12211B] transition-colors">Sign In</Link></li>
              <li><Link to="/admin" className="hover:text-[#12211B] transition-colors">Admin Console</Link></li>
              <li><Link to="/delivery" className="hover:text-[#12211B] transition-colors">Delivery Portal</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold text-[#12211B] uppercase tracking-wider mb-4">
              Contact
            </h4>
            <ul className="space-y-2.5 text-xs">
              <li>+91 80 4000 9100</li>
              <li>care@medit.demo</li>
              <li>Indiranagar, Bengaluru 560038</li>
            </ul>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-[11px] text-[#5B6E66]/80">
          <p className="max-w-2xl leading-relaxed">
            Prescription medicines require valid prescription upload and licensed pharmacist verification prior to dispatch. MedIT does not provide automated diagnosis or medical advice.
          </p>
          <p className="shrink-0">© {new Date().getFullYear()} MedIT</p>
        </div>
      </div>
    </footer>
  );
}
