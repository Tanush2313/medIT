import React from 'react';
import { Link, Outlet } from 'react-router-dom';
import { ArrowLeft, LogOut, Shield, Truck } from 'lucide-react';
import { MedITLogo } from '../assets/ProductIllustrations';
import { useAuth } from '../context/AuthContext';

export function DeliveryLayout() {
  const { deliveryPartner, logoutDeliveryPartner } = useAuth();

  return (
    <div className="min-h-screen bg-[#F0F8F3] text-[#183D30] flex flex-col">
      <header className="bg-white border-b border-emerald-100 sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link to="/">
              <MedITLogo />
            </Link>
            <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E6F4EE] text-[#087C50] text-xs font-bold">
              <Truck className="w-3.5 h-3.5" /> Delivery Partner Portal
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              to="/admin"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-emerald-200 text-xs font-semibold text-[#183D30] hover:bg-[#F0F8F3]"
            >
              <Shield className="w-3.5 h-3.5 text-[#087C50]" /> Admin Console
            </Link>
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#F0F8F3] text-xs font-bold text-[#087C50] hover:bg-[#E6F4EE]"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Storefront
            </Link>
            {deliveryPartner && (
              <button
                onClick={logoutDeliveryPartner}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-rose-200 text-xs font-semibold text-rose-700 hover:bg-rose-50 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" /> Sign Out
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
        <Outlet />
      </main>
    </div>
  );
}
