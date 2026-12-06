import React from 'react';
import { AlertTriangle, PlusCircle, CheckCircle2 } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { useToast } from '../../context/ToastContext';

export function AdminInventory() {
  const { products, restockProduct, updateProduct } = useStore();
  const { showToast } = useToast();

  const lowStock = products.filter((p) => p.stock <= (p.lowStockThreshold || 10));
  const healthyStock = products.filter((p) => p.stock > (p.lowStockThreshold || 10));

  const handleRestock = (product, amount) => {
    restockProduct(product.id, amount);
    showToast(`Restocked +${amount} units of ${product.name}`, 'success');
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-emerald-100 p-5">
        <h2 className="text-lg font-extrabold text-[#183D30]">
          Inventory Management & Low-Stock Alerts
        </h2>
        <p className="text-xs text-[#4B6B5F]">
          Monitor stock thresholds across partner hubs and trigger immediate restocks.
        </p>
      </div>

      {/* Low Stock Alerts */}
      <div className="bg-white rounded-2xl border border-amber-200 p-5 space-y-4">
        <h3 className="text-base font-extrabold text-amber-900 flex items-center gap-2">
          <AlertTriangle className="w-5 h-5 text-amber-600" />
          Low-Stock & Out-of-Stock Alerts ({lowStock.length})
        </h3>

        {lowStock.length === 0 ? (
          <div className="flex items-center gap-2 text-sm text-[#087C50] py-3">
            <CheckCircle2 className="w-5 h-5" />
            All products are above their low-stock thresholds.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {lowStock.map((p) => (
              <div
                key={p.id}
                className="p-4 rounded-xl bg-amber-50/60 border border-amber-200 flex items-center justify-between gap-4"
              >
                <div>
                  <p className="text-sm font-bold text-[#183D30]">{p.name}</p>
                  <p className="text-xs text-amber-900 mt-0.5">
                    Current: <strong>{p.stock}</strong> units • Alert below {p.lowStockThreshold}
                  </p>
                </div>
                <button
                  onClick={() => handleRestock(p, 25)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#087C50] text-white text-xs font-bold hover:bg-[#066340] shrink-0 cursor-pointer"
                >
                  <PlusCircle className="w-3.5 h-3.5" /> +25 Units
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Full Inventory Table */}
      <div className="bg-white rounded-2xl border border-emerald-100 overflow-hidden">
        <div className="p-4 border-b border-emerald-100">
          <h3 className="text-sm font-extrabold text-[#183D30]">
            Healthy Stock ({healthyStock.length})
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="bg-[#F0F8F3] text-xs uppercase text-[#4B6B5F]">
                <th className="py-3 px-4">SKU & Product</th>
                <th className="py-3 px-4">Current Stock</th>
                <th className="py-3 px-4">Threshold</th>
                <th className="py-3 px-4 text-right">Quick Adjust</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-emerald-50">
              {healthyStock.map((p) => (
                <tr key={p.id}>
                  <td className="py-3 px-4">
                    <span className="font-bold text-[#183D30]">{p.name}</span>
                    <span className="text-xs text-[#4B6B5F] ml-2">{p.id}</span>
                  </td>
                  <td className="py-3 px-4 font-bold text-[#087C50]">{p.stock} units</td>
                  <td className="py-3 px-4 text-xs text-[#4B6B5F]">{p.lowStockThreshold} units</td>
                  <td className="py-3 px-4 text-right space-x-2">
                    <button
                      onClick={() => handleRestock(p, 10)}
                      className="px-2.5 py-1 rounded-lg bg-[#E6F4EE] text-[#087C50] text-xs font-bold cursor-pointer"
                    >
                      +10
                    </button>
                    <button
                      onClick={() => {
                        updateProduct(p.id, { stock: Math.max(0, p.stock - 5) });
                        showToast(`Adjusted ${p.name} stock by -5`, 'info');
                      }}
                      className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 text-xs font-bold cursor-pointer"
                    >
                      -5
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
