import React, { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Plus,
  Minus,
  ShoppingCart,
  FileCheck2,
  ShieldCheck,
  Package,
  Clock,
  AlertTriangle,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { ProductMedia } from '../assets/ProductIllustrations';
import { PrescriptionBadge } from '../components/PrescriptionBadge';
import { ProductCard } from '../components/ProductCard';
import { Tilt3D } from '../components/Tilt3D';
import { EmptyState } from '../components/EmptyState';
import { formatINR } from '../utils/formatters';
import { CATEGORIES } from '../data/mockData';

export function ProductDetailPage() {
  const { productId } = useParams();
  const navigate = useNavigate();
  const { products, selectedLocation } = useStore();
  const { addToCart } = useCart();
  const { showToast } = useToast();

  const product = products.find((p) => p.id === productId);
  const [quantity, setQuantity] = useState(1);

  if (!product) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-14">
        <EmptyState
          icon={Package}
          title="Product not found"
          description="This item may have been removed from the demonstration catalog."
          actionLabel="Browse Products"
          actionTo="/products"
        />
      </div>
    );
  }

  const categoryObj = CATEGORIES.find((c) => c.id === product.category);
  const inStock = product.stock > 0;
  const discountPct =
    product.mrp && product.mrp > product.price
      ? Math.round(((product.mrp - product.price) / product.mrp) * 100)
      : 0;
  const relatedProducts = products
    .filter((p) => p.category === product.category && p.id !== product.id)
    .slice(0, 4);

  const handleAddToCart = () => {
    if (!inStock) return;
    addToCart(product, quantity);
    showToast(`Added ${quantity} x ${product.name} to cart`, 'success');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-12">
      {/* Breadcrumb */}
      <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#4B6B5F]">
        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-1 text-[#087C50] font-bold hover:underline cursor-pointer mr-2"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back
        </button>
        <Link to="/" className="hover:text-[#087C50]">Home</Link>
        <span>/</span>
        <Link to={`/products?category=${product.category}`} className="hover:text-[#087C50]">
          {categoryObj?.name || product.category}
        </Link>
        <span>/</span>
        <span className="text-[#183D30] font-semibold truncate max-w-xs">{product.name}</span>
      </div>

      {/* Main Card */}
      <div className="bg-white rounded-3xl border border-emerald-100 p-6 sm:p-10 shadow-xs">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Image Column */}
          <div className="lg:col-span-5">
            <Tilt3D
              maxTilt={4.5}
              scale={1.01}
              glareColor="rgba(255, 255, 255, 0.4)"
              className="rounded-3xl"
            >
              <div className="ag-preserve-3d relative rounded-3xl bg-[#F5FAF7] border border-emerald-100 overflow-hidden aspect-[5/4] flex items-center justify-center shadow-[0_16px_40px_-20px_rgba(18,33,27,0.16)]">
                <ProductMedia
                  image={product.image}
                  visualType={product.visualType}
                  alt={product.name}
                  className="w-full h-full object-cover"
                />
                {discountPct > 0 && (
                  <span className="ag-depth-sm absolute top-4 left-4 px-3 py-1 rounded-xl bg-[#087C50] text-white text-xs font-bold shadow-sm">
                    Save {discountPct}%
                  </span>
                )}
              </div>
            </Tilt3D>
          </div>

          {/* Details Column */}
          <div className="lg:col-span-7 space-y-5">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="px-3 py-1 rounded-full bg-[#F0F8F3] text-[#087C50] text-xs font-bold">
                {categoryObj?.name || product.category}
              </span>
              <PrescriptionBadge requiresPrescription={product.requiresPrescription} />
              <span className="px-3 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-medium">
                {product.scheduleType}
              </span>
            </div>

            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-[#183D30] leading-tight">
                {product.name}
              </h1>
              <p className="text-sm text-[#4B6B5F] mt-1.5">
                By <strong className="text-[#183D30]">{product.manufacturer}</strong> • {product.packSize}
              </p>
            </div>

            {/* Price & Availability */}
            <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-2xl bg-[#F0F8F3] border border-emerald-100">
              <div>
                <div className="flex items-baseline gap-3">
                  <span className="text-3xl font-extrabold text-[#183D30]">
                    {formatINR(product.price)}
                  </span>
                  {product.mrp > product.price && (
                    <span className="text-base text-[#4B6B5F] line-through">
                      MRP {formatINR(product.mrp)}
                    </span>
                  )}
                </div>
                <p className="text-xs text-[#4B6B5F] mt-0.5">Inclusive of all demo taxes</p>
              </div>

              <div className="text-right">
                {inStock ? (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-[#087C50] text-xs font-bold">
                    In Stock ({product.stock} units)
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-100 text-rose-700 text-xs font-bold">
                    Currently Out of Stock
                  </span>
                )}
                <div className="text-xs text-[#4B6B5F] mt-1 flex items-center justify-end gap-1">
                  <Clock className="w-3.5 h-3.5 text-[#087C50]" />
                  Est. {selectedLocation.etaEstimate}
                </div>
              </div>
            </div>

            {/* Prescription Compliance Box */}
            {product.requiresPrescription && (
              <div className="flex items-start gap-3 p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-950">
                <FileCheck2 className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
                <div className="text-xs sm:text-sm space-y-1">
                  <p className="font-bold">Valid Prescription Required Before Dispensing</p>
                  <p className="text-amber-900/90 leading-relaxed">
                    You will be asked to upload a valid medical prescription during checkout. Our partner pharmacist must verify and authorize it before this order can be packed or dispatched. MedIT does not provide automated medical diagnosis or prescription recommendations.
                  </p>
                </div>
              </div>
            )}

            {/* Quantity & Add to Cart */}
            <div className="flex flex-wrap items-center gap-4 pt-1">
              <div className="inline-flex items-center rounded-2xl border border-emerald-200 bg-white overflow-hidden">
                <button
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  disabled={!inStock || quantity <= 1}
                  className="px-4 py-3 text-[#183D30] hover:bg-[#F0F8F3] disabled:opacity-40 transition-colors cursor-pointer"
                  aria-label="Decrease quantity"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="px-5 text-base font-bold text-[#183D30]">{quantity}</span>
                <button
                  onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                  disabled={!inStock || quantity >= product.stock}
                  className="px-4 py-3 text-[#183D30] hover:bg-[#F0F8F3] disabled:opacity-40 transition-colors cursor-pointer"
                  aria-label="Increase quantity"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <button
                onClick={handleAddToCart}
                disabled={!inStock}
                className="flex-1 min-w-[200px] inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-[#087C50] hover:bg-[#066340] disabled:bg-slate-200 disabled:text-slate-500 text-white text-sm font-bold shadow-sm transition-colors cursor-pointer"
              >
                <ShoppingCart className="w-4 h-4" />
                {inStock ? `Add to Cart • ${formatINR(product.price * quantity)}` : 'Out of Stock'}
              </button>

              <Link
                to="/cart"
                className="px-5 py-3.5 rounded-2xl border border-emerald-200 bg-white hover:bg-[#F0F8F3] text-sm font-bold text-[#087C50] transition-colors"
              >
                View Cart
              </Link>
            </div>

            {/* Product Info Tabs / Sections */}
            <div className="pt-4 border-t border-emerald-100 space-y-4">
              <div>
                <h2 className="text-sm font-bold text-[#183D30] uppercase tracking-wider mb-1">
                  Product Description
                </h2>
                <p className="text-sm text-[#4B6B5F] leading-relaxed">{product.description}</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl bg-[#F0F8F3]/70 border border-emerald-100">
                  <div className="flex items-center gap-2 text-xs font-bold text-[#183D30] mb-1">
                    <ShieldCheck className="w-4 h-4 text-[#087C50]" />
                    Usage & Safety Note
                  </div>
                  <p className="text-xs text-[#4B6B5F] leading-relaxed">{product.usageInfo}</p>
                </div>
                <div className="p-4 rounded-2xl bg-[#F0F8F3]/70 border border-emerald-100">
                  <div className="flex items-center gap-2 text-xs font-bold text-[#183D30] mb-1">
                    <AlertTriangle className="w-4 h-4 text-[#087C50]" />
                    Storage Information
                  </div>
                  <p className="text-xs text-[#4B6B5F] leading-relaxed">{product.storageInfo}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section>
          <h2 className="text-xl font-extrabold text-[#183D30] mb-5">
            More in {categoryObj?.name}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {relatedProducts.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
