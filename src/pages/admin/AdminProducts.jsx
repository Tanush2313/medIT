import React, { useState } from 'react';
import { Plus, Pencil, Trash2, Search, X } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { useToast } from '../../context/ToastContext';
import { CATEGORIES } from '../../data/mockData';
import { PrescriptionBadge } from '../../components/PrescriptionBadge';
import { ProductMedia } from '../../assets/ProductIllustrations';
import { formatINR } from '../../utils/formatters';

const EMPTY_FORM = {
  name: '',
  category: 'medicines',
  price: '',
  mrp: '',
  packSize: '',
  manufacturer: '',
  stock: 25,
  lowStockThreshold: 10,
  requiresPrescription: false,
  scheduleType: 'OTC',
  visualType: 'tablets',
  image: '',
  description: '',
  usageInfo: 'Use as directed on package label.',
  storageInfo: 'Store in a cool, dry place.',
};

export function AdminProducts() {
  const { products, addProduct, updateProduct, deleteProduct } = useStore();
  const { showToast } = useToast();

  const [query, setQuery] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);

  const filtered = products.filter(
    (p) =>
      p.name.toLowerCase().includes(query.toLowerCase()) ||
      p.id.toLowerCase().includes(query.toLowerCase()) ||
      p.category.toLowerCase().includes(query.toLowerCase())
  );

  const openAdd = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEdit = (product) => {
    setEditingId(product.id);
    setForm({ ...product });
    setModalOpen(true);
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.price) {
      showToast('Product name and price are required', 'error');
      return;
    }

    const payload = {
      ...form,
      price: Number(form.price),
      mrp: Number(form.mrp || form.price),
      stock: Number(form.stock || 0),
      lowStockThreshold: Number(form.lowStockThreshold || 10),
      scheduleType: form.requiresPrescription ? 'Schedule H (Rx Required)' : 'OTC',
    };

    if (editingId) {
      updateProduct(editingId, payload);
      showToast(`Updated ${payload.name}`, 'success');
    } else {
      addProduct(payload);
      showToast(`Added ${payload.name} to catalog`, 'success');
    }
    setModalOpen(false);
  };

  const handleDelete = (product) => {
    deleteProduct(product.id);
    showToast(`Deleted ${product.name}`, 'info');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-emerald-100">
        <div>
          <h2 className="text-lg font-extrabold text-[#183D30]">
            Product Management ({products.length})
          </h2>
          <p className="text-xs text-[#4B6B5F]">
            Add, edit, or remove medicines and healthcare essentials.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-[#4B6B5F] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search SKU or name..."
              className="pl-9 pr-3 py-2 rounded-xl border border-emerald-200 bg-[#F0F8F3]/50 text-xs focus:outline-none focus:border-[#087C50]"
            />
          </div>
          <button
            onClick={openAdd}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#087C50] hover:bg-[#066340] text-white text-xs font-bold cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Add Product
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-emerald-100 overflow-hidden shadow-2xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="bg-[#F0F8F3] border-b border-emerald-100 text-xs uppercase text-[#4B6B5F]">
                <th className="py-3.5 px-4">Product</th>
                <th className="py-3.5 px-4">Category</th>
                <th className="py-3.5 px-4">Type</th>
                <th className="py-3.5 px-4">Price / MRP</th>
                <th className="py-3.5 px-4">Stock</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-emerald-50">
              {filtered.map((p) => (
                <tr key={p.id} className="hover:bg-[#F0F8F3]/40">
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-[#F5FAF7] border border-emerald-100 overflow-hidden shrink-0">
                        <ProductMedia
                          image={p.image}
                          visualType={p.visualType}
                          alt={p.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div>
                        <div className="font-bold text-[#183D30]">{p.name}</div>
                        <div className="text-xs text-[#4B6B5F]">
                          {p.id} • {p.packSize}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="py-3.5 px-4 text-xs font-medium text-[#4B6B5F]">
                    {CATEGORIES.find((c) => c.id === p.category)?.name || p.category}
                  </td>
                  <td className="py-3.5 px-4">
                    <PrescriptionBadge requiresPrescription={p.requiresPrescription} compact />
                  </td>
                  <td className="py-3.5 px-4">
                    <span className="font-bold text-[#183D30]">{formatINR(p.price)}</span>
                    {p.mrp > p.price && (
                      <span className="text-xs text-[#4B6B5F] line-through ml-1.5">
                        {formatINR(p.mrp)}
                      </span>
                    )}
                  </td>
                  <td className="py-3.5 px-4">
                    <span
                      className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                        p.stock === 0
                          ? 'bg-rose-100 text-rose-700'
                          : p.stock <= p.lowStockThreshold
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-emerald-50 text-[#087C50]'
                      }`}
                    >
                      {p.stock} units
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        onClick={() => openEdit(p)}
                        className="p-2 rounded-lg text-[#087C50] hover:bg-[#E6F4EE] cursor-pointer"
                        aria-label="Edit product"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(p)}
                        className="p-2 rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer"
                        aria-label="Delete product"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add/Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#183D30]/40 p-4">
          <div className="bg-white rounded-3xl border border-emerald-100 w-full max-w-lg max-h-[90vh] overflow-y-auto p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-emerald-100 pb-3">
              <h3 className="text-lg font-extrabold text-[#183D30]">
                {editingId ? 'Edit Product' : 'Add New Product'}
              </h3>
              <button onClick={() => setModalOpen(false)} className="p-1.5 rounded-lg hover:bg-[#F0F8F3] cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-3.5 text-sm">
              <div>
                <label className="block text-xs font-bold mb-1">Product Name *</label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-emerald-200"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold mb-1">Category</label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-emerald-200"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">Illustration Style</label>
                  <select
                    value={form.visualType}
                    onChange={(e) => setForm({ ...form, visualType: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-emerald-200"
                  >
                    <option value="tablets">Tablets Strip</option>
                    <option value="syrup">Syrup / Bottle</option>
                    <option value="inhaler">Inhaler</option>
                    <option value="firstaid">First Aid Kit</option>
                    <option value="thermometer">Thermometer</option>
                    <option value="oximeter">Pulse Oximeter</option>
                    <option value="bpmonitor">BP Monitor</option>
                    <option value="personalcare">Personal Care</option>
                    <option value="wellness">Wellness Jar</option>
                    <option value="supplies">Medical Supplies</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold mb-1">Selling Price (₹) *</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-emerald-200"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">MRP (₹)</label>
                  <input
                    type="number"
                    min="1"
                    value={form.mrp}
                    onChange={(e) => setForm({ ...form, mrp: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-emerald-200"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">Stock Units</label>
                  <input
                    type="number"
                    min="0"
                    value={form.stock}
                    onChange={(e) => setForm({ ...form, stock: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-emerald-200"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold mb-1">Pack Size</label>
                  <input
                    type="text"
                    value={form.packSize}
                    onChange={(e) => setForm({ ...form, packSize: e.target.value })}
                    placeholder="e.g., Strip of 10"
                    className="w-full px-3 py-2 rounded-xl border border-emerald-200"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">Manufacturer</label>
                  <input
                    type="text"
                    value={form.manufacturer}
                    onChange={(e) => setForm({ ...form, manufacturer: e.target.value })}
                    placeholder="e.g., Cipla Ltd"
                    className="w-full px-3 py-2 rounded-xl border border-emerald-200"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold mb-1">Product Image URL (Optional)</label>
                <input
                  type="text"
                  value={form.image || ''}
                  onChange={(e) => setForm({ ...form, image: e.target.value })}
                  placeholder="/images/products/dolo-650.jpg or https://..."
                  className="w-full px-3 py-2 rounded-xl border border-emerald-200"
                />
              </div>

              <div>
                <label className="block text-xs font-bold mb-1">Description</label>
                <textarea
                  rows={2}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-emerald-200"
                />
              </div>

              <label className="flex items-center gap-2.5 p-3 rounded-xl bg-amber-50 border border-amber-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.requiresPrescription}
                  onChange={(e) =>
                    setForm({ ...form, requiresPrescription: e.target.checked })
                  }
                  className="w-4 h-4 accent-[#087C50]"
                />
                <span className="text-xs font-bold text-amber-950">
                  Requires Valid Prescription (Schedule H / Rx Gate)
                </span>
              </label>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-emerald-200 text-xs font-bold text-[#4B6B5F] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#087C50] text-white text-xs font-bold cursor-pointer"
                >
                  {editingId ? 'Save Changes' : 'Create Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
