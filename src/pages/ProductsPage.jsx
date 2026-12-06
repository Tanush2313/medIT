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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header */}
      <div className="bg-white rounded-3xl border border-emerald-100 p-6 sm:p-8 shadow-2xs">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#087C50]">
              MedIT Healthcare Catalog
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#183D30] mt-1">
              {activeCategoryObj ? activeCategoryObj.name : 'All Healthcare Products'}
            </h1>
            <p className="text-sm text-[#4B6B5F] mt-1">
              {activeCategoryObj
                ? activeCategoryObj.description
                : 'Browse demonstration OTC medicines, Rx catalog items, diagnostics, and daily wellness essentials.'}
            </p>
          </div>

          <div className="relative w-full lg:w-80">
            <Search className="w-4 h-4 text-[#4B6B5F] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Filter products by name..."
              className="w-full pl-10 pr-9 py-2.5 rounded-xl bg-[#F0F8F3] border border-emerald-100 text-sm text-[#183D30] focus:outline-none focus:bg-white focus:border-[#087C50]"
            />
            {searchInput && (
              <button
                onClick={() => setSearchInput('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#4B6B5F] hover:text-[#183D30] cursor-pointer"
                aria-label="Clear search"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 mt-6">
          <button
            onClick={() => handleCategoryChange('all')}
            className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-colors cursor-pointer ${
              selectedCategory === 'all'
                ? 'bg-[#087C50] text-white'
                : 'bg-[#F0F8F3] text-[#183D30] hover:bg-[#E6F4EE]'
            }`}
          >
            All Categories
          </button>
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              onClick={() => handleCategoryChange(cat.id)}
              className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-colors cursor-pointer ${
                selectedCategory === cat.id
                  ? 'bg-[#087C50] text-white'
                  : 'bg-[#F0F8F3] text-[#183D30] hover:bg-[#E6F4EE]'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      {/* Filters & Sort Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white rounded-2xl border border-emerald-100 px-5 py-3.5">
        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#4B6B5F]">
            <SlidersHorizontal className="w-3.5 h-3.5 text-[#087C50]" />
            Filters:
          </span>

          <div className="inline-flex rounded-xl bg-[#F0F8F3] p-1 border border-emerald-100">
            {[
              { value: 'all', label: 'All' },
              { value: 'otc', label: 'OTC Only' },
              { value: 'rx', label: 'Rx Required' },
            ].map((opt) => (
              <button
                key={opt.value}
                onClick={() => setRxFilter(opt.value)}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  rxFilter === opt.value
                    ? 'bg-white text-[#087C50] shadow-2xs'
                    : 'text-[#4B6B5F] hover:text-[#183D30]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#183D30] cursor-pointer select-none">
            <input
              type="checkbox"
              checked={onlyInStock}
              onChange={(e) => setOnlyInStock(e.target.checked)}
              className="rounded accent-[#087C50] w-4 h-4"
            />
            In Stock Only
          </label>
        </div>

        <div className="flex items-center justify-between sm:justify-end gap-3">
          <span className="text-xs font-medium text-[#4B6B5F]">
            Showing <strong className="text-[#183D30]">{filteredProducts.length}</strong> items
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
