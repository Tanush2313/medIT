import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Search,
  Sparkles,
  ShieldCheck,
  FileCheck2,
  Truck,
  Clock,
  BadgeCheck,
  Building2,
  Pill,
  Headphones,
  Tag,
} from 'lucide-react';
import {
  BotanicalLeavesBackdrop,
  HeroPhoneShowcase,
  ProductMedia,
} from '../assets/ProductIllustrations';
import { CATEGORIES } from '../data/mockData';
import { useStore } from '../context/StoreContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { ProductCard } from '../components/ProductCard';
import { formatINR } from '../utils/formatters';

const CATEGORY_VISUALS = {
  medicines: 'tablets',
  'first-aid': 'firstaid',
  'healthcare-devices': 'oximeter',
  'personal-care': 'personalcare',
  'health-wellness': 'wellness',
  'medical-supplies': 'supplies',
};

export function HomePage() {
  const { products, selectedLocation } = useStore();
  const { addToCart } = useCart();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [heroSearch, setHeroSearch] = useState('');

  const popularProducts = products.filter((p) => p.popular).slice(0, 4);
  const featuredProducts = products.filter((p) => p.featured).slice(0, 4);
  const phoneFeaturedItem = popularProducts[0] || products[0];

  const handleHeroSearch = (e) => {
    e.preventDefault();
    const q = heroSearch.trim();
    navigate(q ? `/products?q=${encodeURIComponent(q)}` : '/products');
  };

  const handleQuickAdd = (product) => {
    addToCart(product, 1);
    showToast(`${product.name} added to cart`, 'success');
  };

  const trustHighlights = [
    {
      label: 'Local Delivery',
      icon: Truck,
      to: '/track-order',
    },
    {
      label: '24/7 Support',
      icon: Headphones,
      to: '/account',
    },
    {
      label: 'Genuine Meds',
      icon: ShieldCheck,
      to: '/products?rx=otc',
    },
    {
      label: 'Vitamins',
      icon: Pill,
      to: '/products?category=health-wellness',
    },
    {
      label: 'Best Prices',
      icon: Tag,
      to: '/products?sort=price-asc',
    },
  ];

  return (
    <div className="space-y-14 pb-8">
      {/* Luminous Botanical Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#F3FAF6] via-[#FFFFFF] to-[#EBF7F0] border-b border-emerald-100">
        <BotanicalLeavesBackdrop />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-6 items-center">
            {/* Left Column */}
            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/90 border border-emerald-200 shadow-2xs text-xs font-semibold text-[#087C50]">
                <ShieldCheck className="w-4 h-4" />
                Licensed Partner Pharmacy Network • Est. {selectedLocation.etaEstimate}
              </div>

              <h1 className="text-4xl sm:text-5xl font-extrabold text-[#183D30] tracking-tight leading-[1.1]">
                Your Trusted
                <span className="block text-[#087C50] mt-1">Online Pharmacy</span>
              </h1>

              <p className="text-sm sm:text-base font-medium text-[#4B6B5F]">
                Healthcare at Your Doorstep — {selectedLocation.area}, {selectedLocation.city}
              </p>

              {/* Integrated Hero Search + Upload Prescription Bar */}
              <form
                onSubmit={handleHeroSearch}
                className="bg-white p-1.5 rounded-2xl border border-emerald-100 shadow-[0_12px_30px_-10px_rgba(8,124,80,0.14)] flex flex-col sm:flex-row items-stretch sm:items-center gap-2 max-w-xl"
              >
                <div className="relative flex-1 flex items-center">
                  <Search className="w-4 h-4 text-[#4B6B5F] ml-3.5 shrink-0" />
                  <input
                    type="text"
                    value={heroSearch}
                    onChange={(e) => setHeroSearch(e.target.value)}
                    placeholder="Search medicines..."
                    className="w-full px-3 py-2.5 bg-transparent text-sm text-[#183D30] placeholder:text-[#4B6B5F]/75 focus:outline-none"
                  />
                </div>
                <Link
                  to="/products?rx=rx"
                  className="inline-flex items-center justify-center gap-1.5 px-5 py-3 rounded-xl bg-[#087C50] hover:bg-[#066340] text-white text-xs sm:text-sm font-bold shadow-xs transition-colors shrink-0"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  Upload Prescription
                </Link>
              </form>

              {/* 5 Micro Feature Tiles */}
              <div className="grid grid-cols-3 sm:grid-cols-5 gap-2.5 max-w-xl pt-1">
                {trustHighlights.map((item) => {
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.label}
                      to={item.to}
                      className="group bg-white/95 hover:bg-white rounded-2xl border border-emerald-100 hover:border-[#087C50]/50 p-3 text-center shadow-2xs hover:shadow-sm transition-all flex flex-col items-center gap-2"
                    >
                      <div className="w-9 h-9 rounded-full bg-[#087C50] text-white flex items-center justify-center group-hover:scale-105 transition-transform">
                        <Icon className="w-4 h-4" />
                      </div>
                      <span className="text-[11px] font-bold text-[#183D30] leading-tight">
                        {item.label}
                      </span>
                    </Link>
                  );
                })}
              </div>
            </div>

            {/* Right Column: Interactive Phone & Pharmacy Showcase */}
            <div className="lg:col-span-6">
              <HeroPhoneShowcase
                featuredItem={phoneFeaturedItem}
                onQuickAdd={handleQuickAdd}
                onNavigateCatalog={() => navigate('/products')}
              />
            </div>
          </div>

          {/* Centered Popular Categories Strip inside Hero Base */}
          <div className="mt-12 pt-8 border-t border-emerald-100/80">
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#183D30] text-center mb-6">
              Popular Categories
            </h2>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
              {CATEGORIES.map((cat) => (
                <Link
                  key={cat.id}
                  to={`/products?category=${cat.id}`}
                  className="group bg-white/95 rounded-2xl border border-emerald-100 hover:border-[#087C50] p-3 shadow-2xs hover:shadow-md transition-all flex flex-col items-center text-center"
                >
                  <div className="w-full aspect-[4/3] rounded-xl bg-[#F5FAF7] overflow-hidden mb-3">
                    <ProductMedia
                      image={cat.image}
                      visualType={CATEGORY_VISUALS[cat.id] || 'tablets'}
                      alt={cat.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                  <h3 className="text-xs sm:text-sm font-bold text-[#183D30] group-hover:text-[#087C50] transition-colors">
                    {cat.name}
                  </h3>
                  <p className="text-[11px] text-[#4B6B5F] mt-0.5 line-clamp-1">
                    {cat.subtitle}
                  </p>
                </Link>
              ))}
            </div>

            {/* Quick-add Price Pill Row */}
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              {popularProducts.slice(0, 3).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleQuickAdd(item)}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white hover:bg-[#E6F4EE] border border-emerald-200 text-xs font-bold text-[#183D30] shadow-2xs transition-colors cursor-pointer"
                >
                  <span className="px-2 py-0.5 rounded-full bg-[#087C50] text-white font-extrabold">
                    {formatINR(item.price)}
                  </span>
                  <span className="truncate max-w-[160px]">{item.name}</span>
                  <span className="text-[#087C50]">+ Add</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Popular Products */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#087C50]">
              Most Ordered
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#183D30] mt-1">
              Popular Healthcare Products
            </h2>
          </div>
          <Link
            to="/products?sort=popular"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-[#087C50] hover:underline"
          >
            Explore all popular <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {popularProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* Featured Healthcare Essentials */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#087C50]">
              Curated Care
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#183D30] mt-1">
              Featured Healthcare Essentials
            </h2>
          </div>
          <Link
            to="/products?category=healthcare-devices"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-[#087C50] hover:underline"
          >
            Shop home devices <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {featuredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* Delivery Information Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-[#087C50] text-white rounded-3xl p-7 sm:p-10 shadow-md overflow-hidden relative">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 text-xs font-semibold text-emerald-100">
                <Clock className="w-3.5 h-3.5" />
                Delivery Information & Service Availability
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold leading-tight">
                Reliable Neighbourhood Pharmacy Dispatch in {selectedLocation.city}
              </h2>
              <p className="text-sm sm:text-base text-emerald-100/90 leading-relaxed max-w-2xl">
                Current illustrative estimate for <strong>{selectedLocation.area} ({selectedLocation.pincode})</strong> is{' '}
                <strong>{selectedLocation.etaEstimate}</strong>, subject to partner pharmacy confirmation, prescription verification, and delivery partner availability.
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <Link
                  to="/track-order"
                  className="px-5 py-3 rounded-xl bg-white text-[#087C50] text-sm font-bold hover:bg-emerald-50 transition-colors"
                >
                  Track an Existing Order
                </Link>
                <Link
                  to="/products"
                  className="px-5 py-3 rounded-xl bg-[#066340] border border-emerald-400/30 text-white text-sm font-bold hover:bg-[#055234] transition-colors"
                >
                  Start Ordering
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5 grid grid-cols-2 gap-3.5">
              <div className="bg-white/10 backdrop-blur-xs rounded-2xl p-4 border border-white/15">
                <Truck className="w-6 h-6 text-[#7CE8B5] mb-2" />
                <div className="text-sm font-bold">Tamper-Evident Bags</div>
                <p className="text-xs text-emerald-100/80 mt-1">
                  Sealed at the partner pharmacy before rider handover.
                </p>
              </div>
              <div className="bg-white/10 backdrop-blur-xs rounded-2xl p-4 border border-white/15">
                <Building2 className="w-6 h-6 text-[#7CE8B5] mb-2" />
                <div className="text-sm font-bold">{selectedLocation.partnerCount} Local Pharmacies</div>
                <p className="text-xs text-emerald-100/80 mt-1">
                  Active demo partners serving your selected PIN code.
                </p>
              </div>
              <div className="bg-white/10 backdrop-blur-xs rounded-2xl p-4 border border-white/15">
                <FileCheck2 className="w-6 h-6 text-[#7CE8B5] mb-2" />
                <div className="text-sm font-bold">Strict Rx Gate</div>
                <p className="text-xs text-emerald-100/80 mt-1">
                  Rx products never leave without pharmacist approval.
                </p>
              </div>
              <div className="bg-white/10 backdrop-blur-xs rounded-2xl p-4 border border-white/15">
                <BadgeCheck className="w-6 h-6 text-[#7CE8B5] mb-2" />
                <div className="text-sm font-bold">Free Over ₹499</div>
                <p className="text-xs text-emerald-100/80 mt-1">
                  Flat ₹29 delivery fee on smaller healthcare baskets.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
