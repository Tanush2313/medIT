import React from 'react';
import { Link } from 'react-router-dom';
import { Plus, Minus, ShoppingBag, AlertCircle } from 'lucide-react';
import { ProductMedia } from '../assets/ProductIllustrations';
import { PrescriptionBadge } from './PrescriptionBadge';
import { formatINR } from '../utils/formatters';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { CATEGORIES } from '../data/mockData';

export function ProductCard({ product }) {
  const { items, addToCart, updateQuantity } = useCart();
  const { showToast } = useToast();

  const cartItem = items.find((i) => i.id === product.id);
  const inStock = product.stock > 0;
  const lowStock = inStock && product.stock <= (product.lowStockThreshold || 10);
  const categoryObj = CATEGORIES.find((c) => c.id === product.category);
  const discountPct =
    product.mrp && product.mrp > product.price
      ? Math.round(((product.mrp - product.price) / product.mrp) * 100)
      : 0;

  const handleAdd = (e) => {
    e.preventDefault();
    if (!inStock) return;
    addToCart(product, 1);
    showToast(`${product.name} added to cart`, 'success');
  };

  return (
    <div className="group bg-white rounded-2xl border border-emerald-100 hover:border-emerald-300 shadow-xs hover:shadow-md transition-all duration-200 flex flex-col overflow-hidden">
      <Link to={`/products/${product.id}`} className="relative block p-3 pb-0">
        <div className="relative rounded-xl overflow-hidden aspect-[5/4] bg-[#F5FAF7]">
          <ProductMedia
            image={product.image}
            visualType={product.visualType}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
          />
          {discountPct > 0 && (
            <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-lg bg-[#087C50] text-white text-[11px] font-bold shadow-xs">
              {discountPct}% OFF
            </span>
          )}
          <div className="absolute top-2.5 right-2.5">
            <PrescriptionBadge requiresPrescription={product.requiresPrescription} compact />
          </div>
        </div>
      </Link>

      <div className="p-4 flex-1 flex flex-col">
        <div className="flex items-center justify-between gap-2 mb-1.5">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-[#087C50]">
            {categoryObj?.name || product.category}
          </span>
          {!inStock ? (
            <span className="text-[11px] font-semibold text-rose-600 inline-flex items-center gap-1">
              <AlertCircle className="w-3 h-3" /> Out of Stock
            </span>
          ) : lowStock ? (
            <span className="text-[11px] font-medium text-amber-700">
              Only {product.stock} left
            </span>
          ) : (
            <span className="text-[11px] font-medium text-[#4B6B5F]">In Stock</span>
          )}
        </div>

        <Link
          to={`/products/${product.id}`}
          className="text-sm sm:text-[15px] font-bold text-[#183D30] group-hover:text-[#087C50] transition-colors line-clamp-2 leading-snug mb-1"
        >
          {product.name}
        </Link>

        <p className="text-xs text-[#4B6B5F] mb-4">{product.packSize}</p>

        <div className="mt-auto pt-3 border-t border-emerald-50 flex items-center justify-between gap-2">
          <div>
            <div className="text-base font-bold text-[#183D30] leading-none">
              {formatINR(product.price)}
            </div>
            {product.mrp > product.price && (
              <div className="text-xs text-[#4B6B5F]/75 line-through mt-0.5">
                {formatINR(product.mrp)}
              </div>
            )}
          </div>

          {!inStock ? (
            <button
              disabled
              className="px-3.5 py-2 rounded-xl bg-slate-100 text-slate-400 text-xs font-semibold cursor-not-allowed"
            >
              Unavailable
            </button>
          ) : cartItem ? (
            <div className="inline-flex items-center bg-[#087C50] text-white rounded-xl overflow-hidden shadow-xs">
              <button
                onClick={() => updateQuantity(product.id, cartItem.quantity - 1)}
                className="px-2.5 py-2 hover:bg-[#066340] transition-colors cursor-pointer"
                aria-label="Decrease quantity"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="px-2.5 text-xs font-bold min-w-[24px] text-center">
                {cartItem.quantity}
              </span>
              <button
                onClick={() => updateQuantity(product.id, cartItem.quantity + 1)}
                disabled={cartItem.quantity >= product.stock}
                className="px-2.5 py-2 hover:bg-[#066340] disabled:opacity-50 transition-colors cursor-pointer"
                aria-label="Increase quantity"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <button
              onClick={handleAdd}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#E6F4EE] text-[#087C50] hover:bg-[#087C50] hover:text-white text-xs font-bold transition-colors cursor-pointer"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              Add
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
