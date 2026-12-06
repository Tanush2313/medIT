import React from 'react';

export function ProductCardSkeleton() {
  return (
    <div className="bg-white rounded-2xl border border-emerald-100 p-4 shadow-sm">
      <div className="w-full h-40 rounded-xl skeleton-shimmer mb-4" />
      <div className="h-4 w-20 rounded-full skeleton-shimmer mb-3" />
      <div className="h-5 w-4/5 rounded-lg skeleton-shimmer mb-2" />
      <div className="h-4 w-1/2 rounded-lg skeleton-shimmer mb-5" />
      <div className="flex items-center justify-between">
        <div className="h-6 w-16 rounded-lg skeleton-shimmer" />
        <div className="h-9 w-24 rounded-xl skeleton-shimmer" />
      </div>
    </div>
  );
}

export function ProductGridSkeleton({ count = 8 }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
      {Array.from({ length: count }).map((_, i) => (
        <ProductCardSkeleton key={i} />
      ))}
    </div>
  );
}
