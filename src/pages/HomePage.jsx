import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Search, ArrowUpRight } from 'lucide-react';
import { ProductMedia } from '../assets/ProductIllustrations';
import { CATEGORIES } from '../data/mockData';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';
import { Tilt3D } from '../components/Tilt3D';
import { SpatialTitle } from '../components/SpatialTitle';
import { formatINR } from '../utils/formatters';

export function HomePage() {
  const { products, selectedLocation } = useStore();
  const navigate = useNavigate();
  const [heroSearch, setHeroSearch] = useState('');
  const [heroOffset, setHeroOffset] = useState({ x: 0, y: 0 });

  const popularProducts = products.filter((p) => p.popular).slice(0, 4);
  const featuredProducts = products.filter((p) => p.featured).slice(0, 4);
  const showcaseItems = products.slice(0, 3);

  const handleHeroPointer = (e) => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width - 0.5) * 18;
    const y = ((e.clientY - rect.top) / rect.height - 0.5) * 14;
    setHeroOffset({ x: Number(x.toFixed(1)), y: Number(y.toFixed(1)) });
  };

  const resetHeroPointer = () => setHeroOffset({ x: 0, y: 0 });

  const handleHeroSearch = (e) => {
    e.preventDefault();
    const q = heroSearch.trim();
    navigate(q ? `/products?q=${encodeURIComponent(q)}` : '/products');
  };

  return (
    <div className="space-y-24 pb-12">
      {/* Minimal Editorial Hero with Calm 3D Spatial Depth */}
      <section
        onMouseMove={handleHeroPointer}
        onMouseLeave={resetHeroPointer}
        className="relative overflow-hidden bg-[radial-gradient(ellipse_at_top,_rgba(8,124,80,0.06)_0%,_transparent_62%)] pt-14 pb-10 sm:pt-24 sm:pb-16"
      >
        {/* Subtle Antigravity ambient orbital depth */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          <div
            className="ag-orbit-glow absolute -top-20 left-1/2 -translate-x-1/2 w-[560px] h-[280px] rounded-full bg-gradient-to-b from-[#087C50]/[0.07] via-[#19A974]/[0.04] to-transparent blur-3xl transition-transform duration-700 ease-out"
            style={{
              transform: `translate3d(calc(-50% + ${heroOffset.x * 0.9}px), ${heroOffset.y * 0.7}px, 0)`,
            }}
          />
          <div
            className="hidden lg:flex ag-float-slow absolute top-24 left-[10%] w-24 h-24 rounded-full bg-gradient-to-br from-[#D4EFE2]/50 via-white/40 to-white/15 border border-[#087C50]/[0.08] backdrop-blur-md shadow-[inset_0_2px_8px_rgba(255,255,255,0.8),0_20px_50px_-20px_rgba(8,124,80,0.22)] transition-transform duration-700 ease-out items-center justify-center"
            style={{
              transform: `translate3d(${heroOffset.x * -0.7}px, ${heroOffset.y * -0.7}px, 0)`,
            }}
          >
            <div className="w-8 h-3 rounded-full bg-gradient-to-r from-[#087C50]/20 to-[#19A974]/10 border border-[#087C50]/10 -rotate-12" />
          </div>
          <div
            className="hidden lg:flex ag-float-delayed absolute top-32 right-[11%] w-16 h-16 rounded-2xl rotate-12 bg-gradient-to-br from-white/85 to-[#E6F4EE]/60 border border-black/[0.05] backdrop-blur-md shadow-[inset_0_1px_6px_rgba(255,255,255,0.9),0_18px_40px_-18px_rgba(18,33,27,0.18)] transition-transform duration-700 ease-out items-center justify-center text-[#087C50]/25 font-light text-2xl"
            style={{
              transform: `translate3d(${heroOffset.x * 0.8}px, ${heroOffset.y * 0.8}px, 0) rotate(12deg)`,
            }}
          >
            +
          </div>
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto text-center space-y-7">
            <Link
              to="/products"
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#F5F8F6]/90 backdrop-blur-md hover:bg-[#ECF3EF] border border-black/[0.05] text-xs font-medium text-[#5B6E66] shadow-[0_4px_16px_-8px_rgba(18,33,27,0.12)] transition-colors"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-[#087C50]" />
              {selectedLocation.area}, {selectedLocation.city} • Est. {selectedLocation.etaEstimate}
            </Link>

            <SpatialTitle offsetX={heroOffset.x} offsetY={heroOffset.y} />

            {/* Floating Search + Upload Rx Pill */}
            <Tilt3D maxTilt={2.2} scale={1.005} glare={false} className="mx-auto max-w-xl rounded-full">
              <form
                onSubmit={handleHeroSearch}
                className="bg-white/95 backdrop-blur-md p-1.5 rounded-full border border-black/[0.08] shadow-[0_20px_48px_-16px_rgba(18,33,27,0.18)] flex items-center gap-2"
              >
                <div className="relative flex-1 flex items-center">
                  <Search className="w-4 h-4 text-[#5B6E66] ml-4 shrink-0" />
                  <input
                    type="text"
                    value={heroSearch}
                    onChange={(e) => setHeroSearch(e.target.value)}
                    placeholder="Search medicines, devices, first aid..."
                    className="w-full px-3 py-2.5 bg-transparent text-sm text-[#12211B] placeholder:text-[#5B6E66]/75 focus:outline-none"
                  />
                </div>
                <Link
                  to="/products?rx=rx"
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#12211B] hover:bg-[#087C50] text-white text-xs font-semibold transition-colors shrink-0"
                >
                  Upload Rx
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
              </form>
            </Tilt3D>

            <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-[#5B6E66]">
              <span>Licensed local pharmacies</span>
              <span className="text-black/15">•</span>
              <span>Pharmacist Rx verification</span>
              <span className="text-black/15">•</span>
              <span>Free delivery over ₹499</span>
            </div>
          </div>

          {/* Minimal 3-Tile Spatial Showcase Stage */}
          <div className="mt-14 grid grid-cols-1 md:grid-cols-3 gap-5 max-w-5xl mx-auto">
            {showcaseItems.map((item, idx) => (
              <div
                key={item.id}
                className={idx === 1 ? 'md:-translate-y-1.5 ag-float-delayed ag-hover-pause' : 'ag-float-slow ag-hover-pause'}
              >
                <Tilt3D
                  maxTilt={4.5}
                  scale={1.015}
                  glareColor="rgba(255, 255, 255, 0.55)"
                  className="rounded-3xl"
                >
                  <Link
                    to={`/products/${item.id}`}
                    className="ag-preserve-3d group bg-[#F5F8F6]/90 hover:bg-[#EEF4F1] rounded-3xl p-5 border border-black/[0.05] shadow-[0_12px_30px_-18px_rgba(18,33,27,0.18)] hover:shadow-[0_22px_44px_-20px_rgba(8,124,80,0.22)] transition-all duration-300 flex items-center gap-4"
                  >
                    <div className="ag-depth-sm w-20 h-20 rounded-2xl bg-white overflow-hidden shrink-0 border border-black/[0.05] shadow-[0_8px_18px_-10px_rgba(18,33,27,0.18)]">
                      <ProductMedia
                        image={item.image}
                        visualType={item.visualType}
                        alt={item.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    </div>
                    <div className="ag-depth-sm min-w-0 flex-1">
                      <p className="text-sm font-semibold text-[#12211B] truncate group-hover:text-[#087C50] transition-colors">
                        {item.name}
                      </p>
                      <p className="text-xs text-[#5B6E66] mt-0.5 truncate">{item.packSize}</p>
                      <p className="text-sm font-bold text-[#12211B] mt-2">
                        {formatINR(item.price)}
                      </p>
                    </div>
                  </Link>
                </Tilt3D>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between gap-4 mb-10">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-[-0.025em] text-[#12211B]">
            Shop by category
          </h2>
          <Link
            to="/products"
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#087C50] hover:underline"
          >
            All products <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {CATEGORIES.map((cat) => (
            <Tilt3D key={cat.id} maxTilt={4} scale={1.015} className="rounded-3xl">
              <Link
                to={`/products?category=${cat.id}`}
                className="ag-preserve-3d group bg-[#F5F8F6] hover:bg-[#EDF3EF] rounded-3xl p-4 border border-black/[0.04] hover:shadow-[0_18px_36px_-20px_rgba(18,33,27,0.18)] transition-all duration-300 flex flex-col items-center text-center h-full"
              >
                <div className="ag-depth-sm w-full aspect-square rounded-2xl bg-white overflow-hidden mb-3.5 border border-black/[0.04] shadow-[0_6px_16px_-10px_rgba(18,33,27,0.12)]">
                  <ProductMedia
                    image={cat.image}
                    alt={cat.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
                  />
                </div>
                <h3 className="ag-depth-sm text-xs sm:text-[13px] font-semibold text-[#12211B] group-hover:text-[#087C50] transition-colors">
                  {cat.name}
                </h3>
              </Link>
            </Tilt3D>
          ))}
        </div>
      </section>

      {/* Popular Products */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between gap-4 mb-10">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-[-0.025em] text-[#12211B]">
              Popular essentials
            </h2>
            <p className="text-sm text-[#5B6E66] mt-1">
              Everyday medicines and diagnostics ready for local dispatch.
            </p>
          </div>
          <Link
            to="/products?sort=popular"
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#087C50] hover:underline shrink-0"
          >
            View all <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {popularProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* Featured Healthcare Essentials */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between gap-4 mb-10">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-[-0.025em] text-[#12211B]">
              Featured devices &amp; care
            </h2>
            <p className="text-sm text-[#5B6E66] mt-1">
              Home monitoring instruments, skincare, and first-aid kits.
            </p>
          </div>
          <Link
            to="/products?category=healthcare-devices"
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#087C50] hover:underline shrink-0"
          >
            Explore devices <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {featuredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* Minimal Dark Bento Delivery Block */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Tilt3D
          maxTilt={1.6}
          scale={1.003}
          glareColor="rgba(124, 232, 181, 0.12)"
          glareSize={440}
          className="rounded-[2rem]"
        >
          <div className="ag-preserve-3d bg-[#10261E] text-white rounded-[2rem] p-8 sm:p-14 shadow-[0_28px_60px_-24px_rgba(16,38,30,0.45)]">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <div className="ag-depth-sm lg:col-span-7 space-y-5">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#7CE8B5]">
                  {selectedLocation.area} • {selectedLocation.pincode}
                </p>
                <h2 className="text-3xl sm:text-4xl font-bold tracking-[-0.03em] leading-tight">
                  Verified neighbourhood pharmacy dispatch.
                </h2>
                <p className="text-sm sm:text-base text-white/70 leading-relaxed max-w-xl">
                  Current illustrative estimate is{' '}
                  <span className="text-white font-semibold">{selectedLocation.etaEstimate}</span>,
                  subject to licensed pharmacy confirmation and prescription verification.
                </p>
                <div className="flex flex-wrap gap-3 pt-2">
                  <Link
                    to="/products"
                    className="px-6 py-3 rounded-full bg-white text-[#10261E] text-xs font-semibold hover:bg-emerald-50 transition-colors"
                  >
                    Browse Catalog
                  </Link>
                  <Link
                    to="/track-order"
                    className="px-6 py-3 rounded-full bg-white/10 text-white text-xs font-semibold hover:bg-white/15 transition-colors"
                  >
                    Track Order
                  </Link>
                </div>
              </div>

              <div className="ag-depth-md lg:col-span-5 grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-4">
                <div className="p-5 rounded-2xl bg-white/[0.06] border border-white/[0.08] backdrop-blur-sm">
                  <div className="text-sm font-semibold text-white">Tamper-Evident Packaging</div>
                  <p className="text-xs text-white/60 mt-1">
                    Sealed at the partner pharmacy before rider pickup.
                  </p>
                </div>
                <div className="p-5 rounded-2xl bg-white/[0.06] border border-white/[0.08] backdrop-blur-sm">
                  <div className="text-sm font-semibold text-white">Pharmacist Rx Verification</div>
                  <p className="text-xs text-white/60 mt-1">
                    Prescription medicines are dispensed strictly after approval.
                  </p>
                </div>
                <div className="p-5 rounded-2xl bg-white/[0.06] border border-white/[0.08] backdrop-blur-sm">
                  <div className="text-sm font-semibold text-white">Free Delivery Over ₹499</div>
                  <p className="text-xs text-white/60 mt-1">
                    Flat ₹29 local delivery fee on smaller orders.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </Tilt3D>
      </section>
    </div>
  );
}
