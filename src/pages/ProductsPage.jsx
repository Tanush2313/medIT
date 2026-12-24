import React, { useState, useMemo, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, X, PackageSearch } from 'lucide-react';
import { CATEGORIES } from '../data/mockData';
import { useStore } from '../context/StoreContext';
import { useDebounce } from '../hooks/useDebounce';
import { ProductCard } from '../components/ProductCard';
import { EmptyState } from '../components/EmptyState';
import { ProductGridSkeleton } from '../components/LoadingSkeleton';

export function ProductsPage() {
  const { products } = useStore();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialCategory = searchParams.get('category') || 'all';
  const initialQuery = searchParams.get('q') || '';
  const initialRx = searchParams.get('rx') || 'all';
  const initialSort = searchParams.get('sort') || 'featured';

  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [searchInput, setSearchInput] = useState(initialQuery);
  const [rxFilter, setRxFilter] = useState(initialRx);
  const [onlyInStock, setOnlyInStock] = useState(false);
  const [sortBy, setSortBy] = useState(initialSort);
  const [isFiltering, setIsFiltering] = useState(false);

  const debouncedSearch = useDebounce(searchInput, 200);

  useEffect(() => {
    setSelectedCategory(searchParams.get('category') || 'all');
    setSearchInput(searchParams.get('q') || '');
    setRxFilter(searchParams.get('rx') || 'all');
    setSortBy(searchParams.get('sort') || 'featured');
  }, [searchParams]);

  const handleCategoryChange = (catId) => {
    setIsFiltering(true);
    setSelectedCategory(catId);
    const next = new URLSearchParams(searchParams);
    if (catId === 'all') next.delete('category');
    else next.set('category', catId);
    setSearchParams(next);
    setTimeout(() => setIsFiltering(false), 160);
  };

  const resetFilters = () => {
    setSelectedCategory('all');
    setSearchInput('');
    setRxFilter('all');
    setOnlyInStock(false);
    setSortBy('featured');
    setSearchParams({});
  };

  const filteredProducts = useMemo(() => {
    let list = [...products];

    if (selectedCategory !== 'all') {
      list = list.filter((p) => p.category === selectedCategory);
    }

    if (debouncedSearch.trim()) {
      const q = debouncedSearch.trim().toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.manufacturer.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q)
      );
    }

    if (rxFilter === 'otc') {
      list = list.filter((p) => !p.requiresPrescription);
    } else if (rxFilter === 'rx') {
      list = list.filter((p) => p.requiresPrescription);
    }

    if (onlyInStock) {
      list = list.filter((p) => p.stock > 0);
    }

    if (sortBy === 'price-asc') {
      list.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-desc') {
      list.sort((a, b) => b.price - a.price);
    } else if (sortBy === 'name-asc') {
      list.sort((a, b) => a.name.localeCompare(b.name));
    } else if (sortBy === 'popular') {
      list.sort((a, b) => Number(b.popular) - Number(a.popular));
    } else {
      list.sort((a, b) => Number(b.featured) - Number(a.featured));
    }

    return list;
  }, [products, selectedCategory, debouncedSearch, rxFilter, onlyInStock, sortBy]);

  const activeCategoryObj = CATEGORIES.find((c) => c.id === selectedCategory);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl sm:text-4xl font-bold tracking-[-0.03em] text-[#12211B]">
              {activeCategoryObj ? activeCategoryObj.name : 'Healthcare Catalog'}
            </h1>
            <p className="text-sm text-[#5B6E66] mt-1.5">
              {activeCategoryObj
                ? activeCategoryObj.description
                : 'OTC medicines, Rx items, diagnostics, and everyday wellness essentials.'}
            </p>
          </div>

          <div className="relative w-full lg:w-72">
            <Search className="w-4 h-4 text-[#5B6E66] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Filter products..."
              className="w-full pl-10 pr-9 py-2.5 rounded-full bg-[#F5F8F6] border border-transparent text-sm text-[#12211B] focus:outline-none focus:bg-white focus:border-black/10"
            />
            {searchInput && (
              <button
                onClick={() => setSearchInput('')}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#5B6E66] hover:text-[#12211B] cursor-pointer"
                aria-label="Clear search"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <button
            onClick={() => handleCategoryChange('all')}
            className={`px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
              selectedCategory === 'all'
                ? 'bg-[#12211B] text-white'
                : 'bg-[#F5F8F6] text-[#12211B] hover:bg-[#EAEFEA]'
            }`}
          >
            All Categories
          </button>
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              onClick={() => handleCategoryChange(cat.id)}
              className={`px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                selectedCategory === cat.id
                  ? 'bg-[#12211B] text-white'
                  : 'bg-[#F5F8F6] text-[#12211B] hover:bg-[#EAEFEA]'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      {/* Filters & Sort Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-y border-black/[0.06] py-3.5">
        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5B6E66]">
            <SlidersHorizontal className="w-3.5 h-3.5" />
            Filter
          </span>

          <div className="inline-flex rounded-full bg-[#F5F8F6] p-1">
            {[
              { value: 'all', label: 'All' },
              { value: 'otc', label: 'OTC' },
              { value: 'rx', label: 'Rx Required' },
            ].map((opt) => (
              <button
                key={opt.value}
                onClick={() => setRxFilter(opt.value)}
                className={`px-3 py-1 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                  rxFilter === opt.value
                    ? 'bg-white text-[#12211B] shadow-2xs'
                    : 'text-[#5B6E66] hover:text-[#12211B]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <label className="inline-flex items-center gap-2 text-xs font-medium text-[#12211B] cursor-pointer select-none">
            <input
              type="checkbox"
              checked={onlyInStock}
              onChange={(e) => setOnlyInStock(e.target.checked)}
              className="rounded accent-[#087C50] w-3.5 h-3.5"
            />
            In Stock
          </label>
        </div>

        <div className="flex items-center justify-between sm:justify-end gap-3">
          <span className="text-xs text-[#5B6E66]">
            {filteredProducts.length} items
          </span>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="px-3 py-2 rounded-xl border border-emerald-200 bg-[#F0F8F3]/60 text-xs font-semibold text-[#183D30] focus:outline-none focus:border-[#087C50]"
            aria-label="Sort products"
          >
            <option value="featured">Sort: Featured</option>
            <option value="popular">Sort: Most Popular</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="name-asc">Name: A to Z</option>
          </select>
        </div>
      </div>

      {/* Product Grid */}
      {isFiltering ? (
        <ProductGridSkeleton count={8} />
      ) : filteredProducts.length === 0 ? (
        <EmptyState
          icon={PackageSearch}
          title="No matching healthcare products"
          description="Try clearing your search term or adjusting the category and Rx filters."
          actionLabel="Reset All Filters"
          onAction={resetFilters}
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {filteredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
