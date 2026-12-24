import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  MapPin,
  Search,
  ShoppingBag,
  User,
  ChevronDown,
  Menu,
  X,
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
    `text-[13px] font-medium transition-colors ${
      location.pathname === path
        ? 'text-[#087C50] font-semibold'
        : 'text-[#5B6E66] hover:text-[#12211B]'
    }`;

  return (
    <>
      <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-xl border-b border-black/[0.06]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="h-16 flex items-center justify-between gap-4">
            {/* Left: Brand & Minimal Location */}
            <div className="flex items-center gap-4 shrink-0">
              <Link to="/" aria-label="MedIT Home">
                <MedITLogo />
              </Link>

              <button
                onClick={() => setIsLocationOpen(true)}
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#F5F8F6] hover:bg-[#ECF3EF] text-xs font-medium text-[#12211B] transition-colors cursor-pointer"
              >
                <MapPin className="w-3.5 h-3.5 text-[#087C50]" />
                <span className="max-w-[140px] truncate">{selectedLocation.area}</span>
                <ChevronDown className="w-3.5 h-3.5 text-[#5B6E66]" />
              </button>
            </div>

            {/* Center: Quiet Links & Pill Search */}
            <div className="hidden lg:flex items-center gap-7 flex-1 justify-center">
              <nav className="flex items-center gap-6 shrink-0">
                <Link to="/products" className={navLinkCls('/products')}>
                  Catalog
                </Link>
                <Link to="/track-order" className={navLinkCls('/track-order')}>
                  Track
                </Link>
                <Link to="/admin" className={navLinkCls('/admin')}>
                  Admin
                </Link>
                <Link to="/delivery" className={navLinkCls('/delivery')}>
                  Delivery
                </Link>
              </nav>

              <form onSubmit={handleSearchSubmit} className="relative w-64 xl:w-72">
                <Search className="w-3.5 h-3.5 text-[#5B6E66] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search medicines..."
                  className="w-full pl-9 pr-4 py-1.5 rounded-full bg-[#F5F8F6] border border-transparent text-xs text-[#12211B] placeholder:text-[#5B6E66]/80 focus:outline-none focus:bg-white focus:border-black/10 transition-all"
                />
              </form>
            </div>

            {/* Right: Account & Cart */}
            <div className="flex items-center gap-2 shrink-0">
              <Link
                to={isAuthenticated ? '/account' : '/login'}
                className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-medium text-[#12211B] hover:bg-[#F5F8F6] transition-colors"
              >
                <User className="w-3.5 h-3.5 text-[#5B6E66]" />
                <span className="max-w-[90px] truncate">
                  {isAuthenticated ? user.name.split(' ')[0] : 'Sign In'}
                </span>
              </Link>

              <Link
                to="/cart"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#12211B] hover:bg-[#087C50] text-white text-xs font-semibold transition-colors"
              >
                <ShoppingBag className="w-3.5 h-3.5" />
                <span>Bag</span>
                {itemCount > 0 && (
                  <span className="px-1.5 py-0.5 min-w-[18px] text-center rounded-full bg-white text-[#12211B] text-[10px] font-bold leading-none">
                    {itemCount}
                  </span>
                )}
              </Link>

              <button
                onClick={() => setMobileMenuOpen((v) => !v)}
                className="lg:hidden p-2 rounded-full text-[#12211B] hover:bg-[#F5F8F6] cursor-pointer"
                aria-label="Toggle menu"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>

          {/* Mobile Search */}
          <div className="pb-3 flex items-center gap-2 lg:hidden">
            <form onSubmit={handleSearchSubmit} className="relative flex-1">
              <Search className="w-3.5 h-3.5 text-[#5B6E66] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search medicines & care..."
                className="w-full pl-9 pr-4 py-2 rounded-full bg-[#F5F8F6] text-xs text-[#12211B] focus:outline-none"
              />
            </form>
            <button
              onClick={() => setIsLocationOpen(true)}
              className="sm:hidden inline-flex items-center gap-1 px-3 py-2 rounded-full bg-[#F5F8F6] text-xs font-medium text-[#12211B] shrink-0"
            >
              <MapPin className="w-3.5 h-3.5 text-[#087C50]" />
              {selectedLocation.pincode}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-black/[0.06] bg-white px-4 py-4 space-y-1">
            <Link
              to="/products"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2.5 rounded-xl text-sm font-medium text-[#12211B] hover:bg-[#F5F8F6]"
            >
              Catalog
            </Link>
            <Link
              to="/track-order"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2.5 rounded-xl text-sm font-medium text-[#12211B] hover:bg-[#F5F8F6]"
            >
              Track Order
            </Link>
            <Link
              to={isAuthenticated ? '/account' : '/login'}
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2.5 rounded-xl text-sm font-medium text-[#12211B] hover:bg-[#F5F8F6]"
            >
              {isAuthenticated ? `My Account (${user.name})` : 'Sign In / Register'}
            </Link>
            <div className="pt-2 mt-2 border-t border-black/[0.06] grid grid-cols-2 gap-2">
              <Link
                to="/admin"
                onClick={() => setMobileMenuOpen(false)}
                className="text-center py-2.5 rounded-xl bg-[#F5F8F6] text-xs font-semibold text-[#12211B]"
              >
                Admin Console
              </Link>
              <Link
                to="/delivery"
                onClick={() => setMobileMenuOpen(false)}
                className="text-center py-2.5 rounded-xl bg-[#F5F8F6] text-xs font-semibold text-[#12211B]"
              >
                Delivery Portal
              </Link>
            </div>
          </div>
        )}
      </header>

      <LocationModal isOpen={isLocationOpen} onClose={() => setIsLocationOpen(false)} />
    </>
  );
}
