import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  MapPin,
  Search,
  ShoppingCart,
  User,
  ChevronDown,
  Menu,
  X,
  Shield,
  Truck,
  PackageSearch,
} from 'lucide-react';
import { MedITLogo } from '../assets/ProductIllustrations';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';
import { LocationModal } from './LocationModal';

export function Navbar() {
  const { itemCount } = useCart();
  const { user, isAuthenticated } = useAuth();
  const { selectedLocation } = useStore();
  const navigate = useNavigate();
  const location = useLocation();

  const [searchTerm, setSearchTerm] = useState('');
  const [isLocationOpen, setIsLocationOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const q = searchTerm.trim();
    navigate(q ? `/products?q=${encodeURIComponent(q)}` : '/products');
    setMobileMenuOpen(false);
  };

  const navLinkCls = (path) =>
    `text-sm font-semibold transition-colors ${
      location.pathname === path ? 'text-[#087C50]' : 'text-[#183D30] hover:text-[#087C50]'
    }`;

  return (
    <>
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-emerald-100 shadow-2xs">
        {/* Top Compliance & Portal Strip */}
        <div className="bg-[#183D30] text-emerald-50 text-xs">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-8 flex items-center justify-between gap-4">
            <p className="truncate">
              Licensed partner pharmacy network • Prescription verification enforced • Demo MVP
            </p>
            <div className="hidden md:flex items-center gap-4 shrink-0">
              <Link to="/track-order" className="hover:text-white inline-flex items-center gap-1 transition-colors">
                <PackageSearch className="w-3.5 h-3.5" /> Track Order
              </Link>
              <Link to="/admin" className="hover:text-white inline-flex items-center gap-1 transition-colors">
                <Shield className="w-3.5 h-3.5" /> Admin Console
              </Link>
              <Link to="/delivery" className="hover:text-white inline-flex items-center gap-1 transition-colors">
                <Truck className="w-3.5 h-3.5" /> Delivery Partner
              </Link>
            </div>
          </div>
        </div>

        {/* Main Nav Row */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
          <div className="flex items-center justify-between gap-3 lg:gap-6">
            <div className="flex items-center gap-4 shrink-0">
              <Link to="/" aria-label="MedIT Home">
                <MedITLogo />
              </Link>

              {/* Location Selector */}
              <button
                onClick={() => setIsLocationOpen(true)}
                className="hidden sm:flex items-center gap-2 px-3 py-2 rounded-xl bg-[#F0F8F3] hover:bg-[#E6F4EE] border border-emerald-100 text-left transition-colors cursor-pointer"
              >
                <MapPin className="w-4 h-4 text-[#087C50] shrink-0" />
                <div className="leading-tight">
                  <div className="text-[11px] font-medium text-[#4B6B5F]">
                    Deliver to • <span className="text-[#087C50] font-semibold">{selectedLocation.etaEstimate}</span>
                  </div>
                  <div className="text-xs font-bold text-[#183D30] flex items-center gap-1">
                    {selectedLocation.area}, {selectedLocation.pincode}
                    <ChevronDown className="w-3.5 h-3.5 text-[#4B6B5F]" />
                  </div>
                </div>
              </button>
            </div>

            {/* Search Bar */}
            <form onSubmit={handleSearchSubmit} className="hidden md:flex flex-1 max-w-xl relative">
              <Search className="w-4 h-4 text-[#4B6B5F] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search medicines, oximeters, first-aid, vitamins..."
                className="w-full pl-10 pr-24 py-2.5 rounded-xl bg-[#F0F8F3] border border-emerald-100 text-sm text-[#183D30] placeholder:text-[#4B6B5F]/75 focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#087C50]/20 focus:border-[#087C50] transition-all"
              />
              <button
                type="submit"
                className="absolute right-1.5 top-1/2 -translate-y-1/2 px-3.5 py-1.5 rounded-lg bg-[#087C50] text-white text-xs font-semibold hover:bg-[#066340] transition-colors cursor-pointer"
              >
                Search
              </button>
            </form>

            {/* Right Actions */}
            <div className="flex items-center gap-2 sm:gap-3 shrink-0">
              <nav className="hidden xl:flex items-center gap-5 mr-2">
                <Link to="/products" className={navLinkCls('/products')}>
                  Catalog
                </Link>
                <Link to="/track-order" className={navLinkCls('/track-order')}>
                  Orders
                </Link>
              </nav>

              <Link
                to={isAuthenticated ? '/account' : '/login'}
                className="hidden sm:inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl border border-emerald-200 bg-white hover:bg-[#F0F8F3] text-xs font-bold text-[#183D30] transition-colors"
              >
                <User className="w-4 h-4 text-[#087C50]" />
                <span className="max-w-[100px] truncate">
                  {isAuthenticated ? user.name.split(' ')[0] : 'Sign In'}
                </span>
              </Link>

              <Link
                to="/cart"
                className="relative inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#087C50] hover:bg-[#066340] text-white text-xs font-bold shadow-xs transition-colors"
              >
                <ShoppingCart className="w-4 h-4" />
                <span>Cart</span>
                {itemCount > 0 && (
                  <span className="px-1.5 py-0.5 min-w-[20px] text-center rounded-full bg-white text-[#087C50] text-[11px] font-extrabold leading-none">
                    {itemCount}
                  </span>
                )}
              </Link>

              <button
                onClick={() => setMobileMenuOpen((v) => !v)}
                className="xl:hidden p-2.5 rounded-xl border border-emerald-100 text-[#183D30] hover:bg-[#F0F8F3] cursor-pointer"
                aria-label="Toggle menu"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>

          {/* Mobile Search & Location */}
          <div className="mt-3 flex flex-col gap-2 md:hidden">
            <form onSubmit={handleSearchSubmit} className="relative">
              <Search className="w-4 h-4 text-[#4B6B5F] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search medicines & healthcare essentials..."
                className="w-full pl-10 pr-20 py-2.5 rounded-xl bg-[#F0F8F3] border border-emerald-100 text-sm text-[#183D30] focus:outline-none focus:border-[#087C50]"
              />
              <button
                type="submit"
                className="absolute right-1.5 top-1/2 -translate-y-1/2 px-3 py-1.5 rounded-lg bg-[#087C50] text-white text-xs font-semibold"
              >
                Go
              </button>
            </form>
            <button
              onClick={() => setIsLocationOpen(true)}
              className="sm:hidden flex items-center justify-between px-3 py-2 rounded-xl bg-[#F0F8F3] border border-emerald-100 text-xs"
            >
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#183D30]">
                <MapPin className="w-3.5 h-3.5 text-[#087C50]" />
                {selectedLocation.area}, {selectedLocation.city} ({selectedLocation.pincode})
              </span>
              <span className="text-[#087C50] font-semibold">Change</span>
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="xl:hidden border-t border-emerald-100 bg-white px-4 py-4 space-y-2">
            <Link
              to="/products"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2.5 rounded-xl text-sm font-semibold text-[#183D30] hover:bg-[#F0F8F3]"
            >
              Browse All Products
            </Link>
            <Link
              to="/track-order"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2.5 rounded-xl text-sm font-semibold text-[#183D30] hover:bg-[#F0F8F3]"
            >
              Track Order
            </Link>
            <Link
              to={isAuthenticated ? '/account' : '/login'}
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2.5 rounded-xl text-sm font-semibold text-[#183D30] hover:bg-[#F0F8F3]"
            >
              {isAuthenticated ? `My Account (${user.name})` : 'Login / Sign Up'}
            </Link>
            <div className="pt-2 border-t border-emerald-100 grid grid-cols-2 gap-2">
              <Link
                to="/admin"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-[#F0F8F3] text-xs font-bold text-[#087C50]"
              >
                <Shield className="w-3.5 h-3.5" /> Admin Dashboard
              </Link>
              <Link
                to="/delivery"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-[#F0F8F3] text-xs font-bold text-[#087C50]"
              >
                <Truck className="w-3.5 h-3.5" /> Delivery Portal
              </Link>
            </div>
          </div>
        )}
      </header>

      <LocationModal isOpen={isLocationOpen} onClose={() => setIsLocationOpen(false)} />
    </>
  );
}
