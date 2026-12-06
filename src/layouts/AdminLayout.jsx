import React, { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import {
  LayoutDashboard,
  Pill,
  Boxes,
  ClipboardList,
  FileCheck2,
  Building2,
  Truck,
  BarChart3,
  ArrowLeft,
  Menu,
  X,
  RotateCcw,
} from 'lucide-react';
import { MedITLogo } from '../assets/ProductIllustrations';
import { useStore } from '../context/StoreContext';
import { useToast } from '../context/ToastContext';

const ADMIN_NAV = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/products', label: 'Products', icon: Pill },
  { to: '/admin/inventory', label: 'Inventory & Alerts', icon: Boxes },
  { to: '/admin/orders', label: 'Orders', icon: ClipboardList },
  { to: '/admin/prescriptions', label: 'Rx Verification', icon: FileCheck2 },
  { to: '/admin/pharmacies', label: 'Pharmacies', icon: Building2 },
  { to: '/admin/delivery-partners', label: 'Delivery Partners', icon: Truck },
  { to: '/admin/analytics', label: 'Analytics & Reports', icon: BarChart3 },
];

export function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { orders, products, resetDemoData } = useStore();
  const { showToast } = useToast();

  const pendingRxCount = orders.filter(
    (o) => o.requiresPrescription && o.prescriptionStatus === 'PENDING_REVIEW'
  ).length;
  const lowStockCount = products.filter(
    (p) => p.stock <= (p.lowStockThreshold || 10)
  ).length;

  const handleReset = () => {
    resetDemoData();
    showToast('Demo catalog & orders restored to defaults', 'info');
  };

  return (
    <div className="min-h-screen bg-[#F0F8F3] text-[#183D30] flex">
      {/* Mobile Backdrop */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-[#183D30]/40 lg:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-50 w-68 bg-white border-r border-emerald-100 flex flex-col transition-transform duration-200 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="px-5 py-5 border-b border-emerald-100 flex items-center justify-between">
          <Link to="/">
            <MedITLogo />
          </Link>
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-1.5 rounded-lg text-[#4B6B5F] hover:bg-[#F0F8F3]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-4 py-3 bg-[#E6F4EE]/60 border-b border-emerald-100">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#087C50]">
            Admin & Pharmacy Console
          </p>
          <p className="text-xs text-[#4B6B5F]">Operations & Compliance MVP</p>
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {ADMIN_NAV.map((item) => {
            const Icon = item.icon;
            const badge =
              item.to === '/admin/prescriptions' && pendingRxCount > 0
                ? pendingRxCount
                : item.to === '/admin/inventory' && lowStockCount > 0
                ? lowStockCount
                : null;

            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                    isActive
                      ? 'bg-[#087C50] text-white shadow-xs'
                      : 'text-[#183D30] hover:bg-[#F0F8F3] hover:text-[#087C50]'
                  }`
                }
              >
                <span className="flex items-center gap-3">
                  <Icon className="w-4 h-4 shrink-0" />
                  {item.label}
                </span>
                {badge !== null && (
                  <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800">
                    {badge}
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>

        <div className="p-4 border-t border-emerald-100 space-y-2">
          <button
            onClick={handleReset}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl border border-emerald-200 text-xs font-semibold text-[#4B6B5F] hover:bg-[#F0F8F3] transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Demo Data
          </button>
          <Link
            to="/"
            className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-[#F0F8F3] text-xs font-bold text-[#087C50] hover:bg-[#E6F4EE] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Customer Store
          </Link>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-white border-b border-emerald-100 px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-xl border border-emerald-100 text-[#183D30]"
              aria-label="Open sidebar"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h1 className="text-base sm:text-lg font-bold text-[#183D30]">
              MedIT Operations Dashboard
            </h1>
          </div>
          <div className="flex items-center gap-3">
            <Link
              to="/delivery"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#F0F8F3] text-xs font-semibold text-[#087C50] hover:bg-[#E6F4EE]"
            >
              <Truck className="w-3.5 h-3.5" /> Delivery View
            </Link>
            <div className="px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-semibold text-[#087C50]">
              Admin Mode
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
