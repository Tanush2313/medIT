import React from 'react';
import { Link } from 'react-router-dom';
import {
  ClipboardList,
  Users,
  IndianRupee,
  AlertTriangle,
  FileCheck2,
  ArrowRight,
  Building2,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { OrderStatusBadge, RxStatusBadge } from '../../components/StatusBadge';
import { formatINR, formatDateTime } from '../../utils/formatters';

export function AdminOverview() {
  const { orders, customers, products, pharmacies } = useStore();

  const totalRevenue = orders.reduce((sum, o) => sum + o.totalAmount, 0);
  const pendingRxOrders = orders.filter(
    (o) => o.requiresPrescription && o.prescriptionStatus === 'PENDING_REVIEW'
  );
  const lowStockProducts = products.filter(
    (p) => p.stock <= (p.lowStockThreshold || 10)
  );
  const activePharmacies = pharmacies.filter((p) => p.status === 'Active').length;

  const stats = [
    {
      label: 'Total Orders',
      value: orders.length,
      sub: `${orders.filter((o) => o.status === 'DELIVERED').length} delivered`,
      icon: ClipboardList,
      color: 'bg-emerald-50 text-[#087C50]',
    },
    {
      label: 'Total Customers',
      value: customers.length,
      sub: 'Registered demo accounts',
      icon: Users,
      color: 'bg-sky-50 text-sky-700',
    },
    {
      label: 'Demo GMV Revenue',
      value: formatINR(totalRevenue),
      sub: `${activePharmacies} active pharmacies`,
      icon: IndianRupee,
      color: 'bg-teal-50 text-teal-700',
    },
    {
      label: 'Low-Stock Alerts',
      value: lowStockProducts.length,
      sub: `${products.filter((p) => p.stock === 0).length} out of stock`,
      icon: AlertTriangle,
      color: 'bg-amber-50 text-amber-700',
    },
  ];

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              className="bg-white rounded-2xl border border-emerald-100 p-5 shadow-2xs flex items-start justify-between"
            >
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#4B6B5F]">
                  {stat.label}
                </p>
                <p className="text-2xl font-extrabold text-[#183D30] mt-1">{stat.value}</p>
                <p className="text-xs text-[#4B6B5F] mt-1">{stat.sub}</p>
              </div>
              <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${stat.color}`}>
                <Icon className="w-5 h-5" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Action Alerts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-white rounded-2xl border border-emerald-100 p-5 shadow-2xs space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-extrabold text-[#183D30] flex items-center gap-2">
              <FileCheck2 className="w-5 h-5 text-amber-600" />
              Pending Prescription Verifications ({pendingRxOrders.length})
            </h2>
            <Link
              to="/admin/prescriptions"
              className="text-xs font-bold text-[#087C50] hover:underline inline-flex items-center gap-1"
            >
              Review Queue <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          {pendingRxOrders.length === 0 ? (
            <p className="text-xs text-[#4B6B5F] py-3">
              All prescription orders have been reviewed.
            </p>
          ) : (
            <div className="space-y-2.5">
              {pendingRxOrders.map((order) => (
                <div
                  key={order.id}
                  className="p-3.5 rounded-xl bg-amber-50/70 border border-amber-200 flex items-center justify-between gap-3"
                >
                  <div>
                    <p className="text-sm font-bold text-[#183D30]">
                      {order.id} • {order.customerName}
                    </p>
                    <p className="text-xs text-amber-900">
                      Rx: {order.prescriptionFile?.name || 'Uploaded'}
                    </p>
                  </div>
                  <Link
                    to="/admin/prescriptions"
                    className="px-3 py-1.5 rounded-lg bg-[#087C50] text-white text-xs font-bold shrink-0"
                  >
                    Verify Rx
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white rounded-2xl border border-emerald-100 p-5 shadow-2xs space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-extrabold text-[#183D30] flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-rose-600" />
              Low-Stock Inventory Alerts ({lowStockProducts.length})
            </h2>
            <Link
              to="/admin/inventory"
              className="text-xs font-bold text-[#087C50] hover:underline inline-flex items-center gap-1"
            >
              Manage Stock <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          {lowStockProducts.length === 0 ? (
            <p className="text-xs text-[#4B6B5F] py-3">Inventory levels are healthy.</p>
          ) : (
            <div className="space-y-2.5">
              {lowStockProducts.slice(0, 4).map((p) => (
                <div
                  key={p.id}
                  className="p-3.5 rounded-xl bg-[#F0F8F3] border border-emerald-100 flex items-center justify-between gap-3"
                >
                  <div>
                    <p className="text-sm font-bold text-[#183D30]">{p.name}</p>
                    <p className="text-xs text-[#4B6B5F]">
                      Threshold: {p.lowStockThreshold} units
                    </p>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-rose-100 text-rose-700 text-xs font-bold shrink-0">
                    {p.stock} left
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Recent Orders Table */}
      <div className="bg-white rounded-2xl border border-emerald-100 p-5 shadow-2xs space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-extrabold text-[#183D30] flex items-center gap-2">
            <Building2 className="w-5 h-5 text-[#087C50]" />
            Recent Platform Orders
          </h2>
          <Link to="/admin/orders" className="text-xs font-bold text-[#087C50] hover:underline">
            View All Orders
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-emerald-100 text-xs uppercase text-[#4B6B5F]">
                <th className="py-3 pr-4">Order ID</th>
                <th className="py-3 pr-4">Customer</th>
                <th className="py-3 pr-4">Pharmacy</th>
                <th className="py-3 pr-4">Rx Status</th>
                <th className="py-3 pr-4">Order Status</th>
                <th className="py-3 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-emerald-50">
              {orders.slice(0, 6).map((order) => (
                <tr key={order.id} className="hover:bg-[#F0F8F3]/50">
                  <td className="py-3 pr-4 font-bold text-[#183D30]">
                    {order.id}
                    <div className="text-[11px] font-normal text-[#4B6B5F]">
                      {formatDateTime(order.createdAt)}
                    </div>
                  </td>
                  <td className="py-3 pr-4">
                    <div className="font-semibold text-[#183D30]">{order.customerName}</div>
                    <div className="text-xs text-[#4B6B5F]">{order.deliveryAddress.area}</div>
                  </td>
                  <td className="py-3 pr-4 text-xs text-[#4B6B5F]">{order.pharmacyName}</td>
                  <td className="py-3 pr-4">
                    <RxStatusBadge status={order.prescriptionStatus} />
                  </td>
                  <td className="py-3 pr-4">
                    <OrderStatusBadge status={order.status} />
                  </td>
                  <td className="py-3 text-right font-bold text-[#183D30]">
                    {formatINR(order.totalAmount)}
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
