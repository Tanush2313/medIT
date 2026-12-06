import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ShoppingCart,
  Trash2,
  Plus,
  Minus,
  ArrowRight,
  FileCheck2,
  Truck,
  ShieldCheck,
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { ProductMedia } from '../assets/ProductIllustrations';
import { PrescriptionBadge } from '../components/PrescriptionBadge';
import { EmptyState } from '../components/EmptyState';
import { formatINR, FREE_DELIVERY_THRESHOLD } from '../utils/formatters';

export function CartPage() {
  const {
    items,
    updateQuantity,
    removeFromCart,
    clearCart,
    subtotal,
    totalSavings,
    deliveryFee,
    totalAmount,
    freeDeliveryRemaining,
    hasPrescriptionItems,
  } = useCart();
  const navigate = useNavigate();

  if (items.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-14">
        <EmptyState
          icon={ShoppingCart}
          title="Your MedIT cart is empty"
          description="Add medicines, first-aid kits, diagnostic devices, or daily wellness essentials to get started."
          actionLabel="Browse Healthcare Catalog"
          actionTo="/products"
        />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#183D30]">Shopping Cart</h1>
          <p className="text-sm text-[#4B6B5F]">
            Review your selected healthcare items before proceeding to checkout.
          </p>
        </div>
        <button
          onClick={clearCart}
          className="text-xs font-semibold text-rose-600 hover:underline cursor-pointer"
        >
          Clear Cart
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Items */}
        <div className="lg:col-span-8 space-y-4">
          {hasPrescriptionItems && (
            <div className="flex items-start gap-3 p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-950">
              <FileCheck2 className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
              <div className="text-xs sm:text-sm">
                <p className="font-bold">Prescription Upload Required at Checkout</p>
                <p className="text-amber-900/90 mt-0.5">
                  Your cart contains prescription-required items. You will upload a valid prescription in the next step for licensed pharmacist verification.
                </p>
              </div>
            </div>
          )}

          {/* Free delivery banner */}
          <div className="bg-white rounded-2xl border border-emerald-100 p-4 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#E6F4EE] text-[#087C50] flex items-center justify-center shrink-0">
                <Truck className="w-5 h-5" />
              </div>
              <div className="text-xs sm:text-sm">
                {freeDeliveryRemaining === 0 ? (
                  <p className="font-bold text-[#087C50]">
                    You unlocked FREE delivery on this order!
                  </p>
                ) : (
                  <p className="font-medium text-[#183D30]">
                    Add <strong>{formatINR(freeDeliveryRemaining)}</strong> more for free delivery (orders {formatINR(FREE_DELIVERY_THRESHOLD)}+).
                  </p>
                )}
              </div>
            </div>
            <Link to="/products" className="text-xs font-bold text-[#087C50] hover:underline shrink-0">
              + Add More
            </Link>
          </div>

          <div className="space-y-3">
            {items.map((item) => (
              <div
                key={item.id}
                className="bg-white rounded-2xl border border-emerald-100 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-2xs"
              >
                <div className="flex items-center gap-4">
                  <Link
                    to={`/products/${item.id}`}
                    className="w-20 h-20 rounded-xl bg-[#F0F8F3] border border-emerald-100 overflow-hidden shrink-0"
                  >
                    <ProductMedia
                      image={item.image}
                      visualType={item.visualType}
                      alt={item.name}
                      className="w-full h-full object-cover"
                    />
                  </Link>
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <PrescriptionBadge requiresPrescription={item.requiresPrescription} compact />
                      <span className="text-xs text-[#4B6B5F]">{item.packSize}</span>
                    </div>
                    <Link
                      to={`/products/${item.id}`}
                      className="text-sm sm:text-base font-bold text-[#183D30] hover:text-[#087C50] transition-colors block"
                    >
                      {item.name}
                    </Link>
                    <div className="flex items-center gap-2 text-sm">
                      <span className="font-bold text-[#183D30]">{formatINR(item.price)}</span>
                      {item.mrp > item.price && (
                        <span className="text-xs text-[#4B6B5F] line-through">
                          {formatINR(item.mrp)}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-4 pt-2 sm:pt-0 border-t sm:border-t-0 border-emerald-50">
                  <div className="inline-flex items-center rounded-xl border border-emerald-200 bg-[#F0F8F3]">
                    <button
                      onClick={() => updateQuantity(item.id, item.quantity - 1)}
                      className="px-3 py-2 text-[#183D30] hover:bg-emerald-100/70 rounded-l-xl cursor-pointer"
                      aria-label="Decrease quantity"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="px-3.5 text-sm font-bold text-[#183D30]">
                      {item.quantity}
                    </span>
                    <button
                      onClick={() => updateQuantity(item.id, item.quantity + 1)}
                      disabled={item.quantity >= (item.stock || 99)}
                      className="px-3 py-2 text-[#183D30] hover:bg-emerald-100/70 disabled:opacity-40 rounded-r-xl cursor-pointer"
                      aria-label="Increase quantity"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="text-right min-w-[70px]">
                    <div className="text-sm font-bold text-[#183D30]">
                      {formatINR(item.price * item.quantity)}
                    </div>
                  </div>

                  <button
                    onClick={() => removeFromCart(item.id)}
                    className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                    aria-label="Remove item"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Summary */}
        <div className="lg:col-span-4 bg-white rounded-3xl border border-emerald-100 p-6 shadow-xs sticky top-28 space-y-5">
          <h2 className="text-lg font-extrabold text-[#183D30]">Bill Summary</h2>

          <div className="space-y-3 text-sm">
            <div className="flex justify-between text-[#4B6B5F]">
              <span>Item Subtotal</span>
              <span className="font-semibold text-[#183D30]">{formatINR(subtotal)}</span>
            </div>
            {totalSavings > 0 && (
              <div className="flex justify-between text-[#087C50]">
                <span>MRP Discount Savings</span>
                <span className="font-semibold">- {formatINR(totalSavings)}</span>
              </div>
            )}
            <div className="flex justify-between text-[#4B6B5F]">
              <span>Delivery Charges</span>
              <span className="font-semibold text-[#183D30]">
                {deliveryFee === 0 ? (
                  <span className="text-[#087C50]">FREE</span>
                ) : (
                  formatINR(deliveryFee)
                )}
              </span>
            </div>
            <div className="pt-3 border-t border-emerald-100 flex justify-between items-baseline">
              <span className="text-base font-bold text-[#183D30]">Total Amount</span>
              <span className="text-2xl font-extrabold text-[#087C50]">
                {formatINR(totalAmount)}
              </span>
            </div>
          </div>

          <button
            onClick={() => navigate('/checkout')}
            className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-[#087C50] hover:bg-[#066340] text-white text-sm font-bold shadow-sm transition-colors cursor-pointer"
          >
            Proceed to Checkout
            <ArrowRight className="w-4 h-4" />
          </button>

          <div className="flex items-start gap-2 text-xs text-[#4B6B5F] bg-[#F0F8F3] p-3 rounded-xl">
            <ShieldCheck className="w-4 h-4 text-[#087C50] shrink-0 mt-0.5" />
            <span>
              Orders are fulfilled by licensed local pharmacies. Prescription orders undergo mandatory pharmacist approval.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
