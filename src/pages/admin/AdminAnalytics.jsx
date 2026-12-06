import React from 'react';
import { BarChart3, TrendingUp, FileCheck2, Package } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { CATEGORIES } from '../../data/mockData';
import { formatINR } from '../../utils/formatters';

export function AdminAnalytics() {
  const { orders, products } = useStore();

  const totalRevenue = orders.reduce((s, o) => s + o.totalAmount, 0);
  const avgOrderValue = orders.length ? Math.round(totalRevenue / orders.length) : 0;
  const rxOrderCount = orders.filter((o) => o.requiresPrescription).length;
  const deliveredCount = orders.filter((o) => o.status === 'DELIVERED').length;

  const categoryBreakdown = CATEGORIES.map((cat) => {
    const catProducts = products.filter((p) => p.category === cat.id);
    const totalStock = catProducts.reduce((s, p) => s + p.stock, 0);
    return {
      name: cat.name,
      skuCount: catProducts.length,
      totalStock,
    };
  });

  const maxStock = Math.max(...categoryBreakdown.map((c) => c.totalStock), 1);

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-emerald-100 p-5">
        <h2 className="text-lg font-extrabold text-[#183D30] flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-[#087C50]" />
          Analytics & Operational Reports
        </h2>
        <p className="text-xs text-[#4B6B5F]">
          Real-time demonstration metrics computed from live platform orders and catalog inventory.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-emerald-100 p-5">
          <div className="flex items-center gap-2 text-xs font-bold uppercase text-[#4B6B5F]">
            <TrendingUp className="w-4 h-4 text-[#087C50]" />
            Avg. Order Value
          </div>
          <p className="text-2xl font-extrabold text-[#183D30] mt-2">{formatINR(avgOrderValue)}</p>
          <p className="text-xs text-[#4B6B5F] mt-1">Across {orders.length} demo orders</p>
        </div>

        <div className="bg-white rounded-2xl border border-emerald-100 p-5">
          <div className="flex items-center gap-2 text-xs font-bold uppercase text-[#4B6B5F]">
            <FileCheck2 className="w-4 h-4 text-amber-600" />
            Rx Order Share
          </div>
          <p className="text-2xl font-extrabold text-[#183D30] mt-2">
            {orders.length ? Math.round((rxOrderCount / orders.length) * 100) : 0}%
          </p>
          <p className="text-xs text-[#4B6B5F] mt-1">
            {rxOrderCount} of {orders.length} orders required Rx
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-emerald-100 p-5">
          <div className="flex items-center gap-2 text-xs font-bold uppercase text-[#4B6B5F]">
            <Package className="w-4 h-4 text-[#087C50]" />
            Fulfillment Completion
          </div>
          <p className="text-2xl font-extrabold text-[#183D30] mt-2">
            {orders.length ? Math.round((deliveredCount / orders.length) * 100) : 0}%
          </p>
          <p className="text-xs text-[#4B6B5F] mt-1">
            {deliveredCount} completed deliveries
          </p>
        </div>
      </div>

      {/* Category Inventory Chart */}
      <div className="bg-white rounded-2xl border border-emerald-100 p-6 space-y-5">
        <h3 className="text-base font-extrabold text-[#183D30]">
          Catalog Stock Distribution by Category
        </h3>
        <div className="space-y-4">
          {categoryBreakdown.map((item) => (
            <div key={item.name} className="space-y-1.5">
              <div className="flex justify-between text-xs font-bold">
                <span className="text-[#183D30]">
                  {item.name} ({item.skuCount} SKUs)
                </span>
                <span className="text-[#087C50]">{item.totalStock} units</span>
              </div>
              <div className="w-full h-3 rounded-full bg-[#F0F8F3] overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#087C50] transition-all duration-500"
                  style={{ width: `${Math.round((item.totalStock / maxStock) * 100)}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
