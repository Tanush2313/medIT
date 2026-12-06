import React from 'react';
import { Link } from 'react-router-dom';
import { Phone, Mail, MapPin, ShieldCheck, AlertCircle } from 'lucide-react';
import { MedITLogo } from '../assets/ProductIllustrations';

export function Footer() {
  return (
    <footer className="bg-[#183D30] text-emerald-50 mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 pb-10 border-b border-white/10">
          <div className="space-y-4">
            <MedITLogo darkText />
            <p className="text-sm text-emerald-100/80 leading-relaxed">
              Healthcare at Your Doorstep. Connecting patients with verified local pharmacies for safe, compliant delivery of medicines and wellness essentials.
            </p>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/10 text-xs font-medium text-emerald-100">
              <ShieldCheck className="w-4 h-4 text-[#7CE8B5]" />
              Pharmacist-Verified Rx Workflow
            </div>
          </div>

          <div>
            <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-4">Categories</h4>
            <ul className="space-y-2.5 text-sm text-emerald-100/80">
              <li><Link to="/products?category=medicines" className="hover:text-white transition-colors">Medicines (Demo Catalogue)</Link></li>
              <li><Link to="/products?category=first-aid" className="hover:text-white transition-colors">First Aid</Link></li>
              <li><Link to="/products?category=healthcare-devices" className="hover:text-white transition-colors">Healthcare Devices</Link></li>
              <li><Link to="/products?category=personal-care" className="hover:text-white transition-colors">Personal Care</Link></li>
              <li><Link to="/products?category=health-wellness" className="hover:text-white transition-colors">Health & Wellness</Link></li>
              <li><Link to="/products?category=medical-supplies" className="hover:text-white transition-colors">Medical Supplies</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-4">Quick Links</h4>
            <ul className="space-y-2.5 text-sm text-emerald-100/80">
              <li><Link to="/track-order" className="hover:text-white transition-colors">Track Your Order</Link></li>
              <li><Link to="/cart" className="hover:text-white transition-colors">Shopping Cart</Link></li>
              <li><Link to="/account" className="hover:text-white transition-colors">My Account & History</Link></li>
              <li><Link to="/login" className="hover:text-white transition-colors">Customer Sign In</Link></li>
              <li><Link to="/admin" className="hover:text-white transition-colors">Admin & Pharmacy Portal</Link></li>
              <li><Link to="/delivery" className="hover:text-white transition-colors">Delivery Partner Portal</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-4">Support & Contact</h4>
            <ul className="space-y-3 text-sm text-emerald-100/80">
              <li className="flex items-start gap-2.5">
                <Phone className="w-4 h-4 text-[#7CE8B5] shrink-0 mt-0.5" />
                <span>+91 80 4000 9100 (Demo Helpdesk)</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Mail className="w-4 h-4 text-[#7CE8B5] shrink-0 mt-0.5" />
                <span>care@medit.demo</span>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#7CE8B5] shrink-0 mt-0.5" />
                <span>Indiranagar, Bengaluru 560038, India</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-emerald-100/70">
          <div className="flex items-start gap-2 max-w-2xl">
            <AlertCircle className="w-4 h-4 text-[#7CE8B5] shrink-0 mt-0.5" />
            <p>
              <strong>Regulatory & MVP Notice:</strong> MedIT is a frontend demonstration platform. Products and orders shown are fictional demo records. No real medicines are dispensed or payments processed. Future operations align with licensed Indian pharmacies and Drugs & Cosmetics Act compliance.
            </p>
          </div>
          <p className="shrink-0">© {new Date().getFullYear()} MedIT HealthTech</p>
        </div>
      </div>
    </footer>
  );
}
