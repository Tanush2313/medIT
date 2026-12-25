import React from 'react';
import { Link } from 'react-router-dom';
import { Plus, Minus } from 'lucide-react';
import { ProductMedia } from '../assets/ProductIllustrations';
import { formatINR } from '../utils/formatters';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { Tilt3D } from './Tilt3D';

export function ProductCard({ product }) {
  const { items, addToCart, updateQuantity } = useCart();
  const { showToast } = useToast();

  const cartItem = items.find((i) => i.id === product.id);
  const inStock = product.stock > 0;

  const handleAdd = (e) => {
    e.preventDefault();
    if (!inStock) return;
    addToCart(product, 1);
    showToast(`${product.name} added to cart`, 'success');
  };

  return (
    <Tilt3D
      maxTilt={3.5}
      scale={1.008}
      glareColor="rgba(255, 255, 255, 0.5)"
      className="rounded-3xl h-full"
    >
      <div className="ag-preserve-3d group h-full bg-white rounded-3xl border border-black/[0.06] hover:border-black/[0.12] shadow-[0_2px_8px_-4px_rgba(18,33,27,0.06)] hover:shadow-[0_20px_42px_-18px_rgba(18,33,27,0.16)] transition-all duration-300 flex flex-col overflow-hidden p-3">
        <Link to={`/products/${product.id}`} className="ag-depth-sm relative block">
          <div className="relative rounded-2xl overflow-hidden aspect-[4/3] bg-[#F5F8F6] shadow-[0_6px_16px_-12px_rgba(18,33,27,0.18)]">
          <ProductMedia
            image={product.image}
            visualType={product.visualType}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500 ease-out"
          />
          {product.requiresPrescription && (
            <span className="absolute top-2.5 right-2.5 px-2.5 py-0.5 rounded-full bg-white/90 backdrop-blur-md border border-amber-200/80 text-[10px] font-semibold tracking-wide text-amber-800">
              Rx Required
            </span>
          )}
        </div>
      </Link>

      <div className="px-2 pt-4 pb-2 flex-1 flex flex-col">
        <Link
          to={`/products/${product.id}`}
          className="text-[15px] font-semibold tracking-[-0.01em] text-[#12211B] group-hover:text-[#087C50] transition-colors line-clamp-2 leading-snug"
        >
          {product.name}
        </Link>

        <p className="text-xs text-[#5B6E66] mt-1">
          {product.packSize}
          {!inStock ? ' • Out of stock' : ''}
        </p>

        <div className="mt-auto pt-4 flex items-center justify-between gap-2">
          <div className="flex items-baseline gap-2">
            <span className="text-base font-bold tracking-tight text-[#12211B]">
              {formatINR(product.price)}
            </span>
            {product.mrp > product.price && (
              <span className="text-xs text-[#5B6E66]/65 line-through">
                {formatINR(product.mrp)}
              </span>
            )}
          </div>

          {!inStock ? (
            <span className="text-xs font-medium text-[#5B6E66]/60">Unavailable</span>
          ) : cartItem ? (
            <div className="inline-flex items-center bg-[#12211B] text-white rounded-full overflow-hidden">
              <button
                onClick={() => updateQuantity(product.id, cartItem.quantity - 1)}
                className="px-2.5 py-1.5 hover:bg-white/15 transition-colors cursor-pointer"
                aria-label="Decrease quantity"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="px-2 text-xs font-semibold min-w-[20px] text-center">
                {cartItem.quantity}
              </span>
              <button
                onClick={() => updateQuantity(product.id, cartItem.quantity + 1)}
                disabled={cartItem.quantity >= product.stock}
                className="px-2.5 py-1.5 hover:bg-white/15 disabled:opacity-40 transition-colors cursor-pointer"
                aria-label="Increase quantity"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <button
              onClick={handleAdd}
              className="inline-flex items-center gap-1 px-4 py-1.5 rounded-full bg-[#F2F6F4] hover:bg-[#087C50] text-[#12211B] hover:text-white text-xs font-semibold transition-all cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Add
            </button>
          )}
        </div>
      </div>
    </div>
    </Tilt3D>
  );
}
