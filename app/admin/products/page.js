'use client';

import { useState } from 'react';
import { formatCurrency } from '@/lib/utils';
import { Package, Plus, Search, Edit, Trash2, CheckCircle, X } from 'lucide-react';

export default function AdminProductsPage() {
  const [products, setProducts] = useState([
    { id: '1', product_code: 'PRD-101', product_name: 'Logo Design - Premium Package', category: 'Graphics Design', unit: 'Job', purchase_cost: 500, selling_price: 3500, gst_rate: 18, is_active: true },
    { id: '2', product_code: 'PRD-102', product_name: 'Visiting Card Printing (1000 Pcs)', category: 'Printing', unit: 'Box', purchase_cost: 400, selling_price: 1200, gst_rate: 18, is_active: true },
    { id: '3', product_code: 'PRD-103', product_name: 'Flex Banner Printing (Star Quality)', category: 'Printing', unit: 'SqFt', purchase_cost: 12, selling_price: 28, gst_rate: 18, is_active: true },
    { id: '4', product_code: 'PRD-106', product_name: 'Business Website (5-7 Pages)', category: 'Web Development', unit: 'Project', purchase_cost: 4000, selling_price: 18000, gst_rate: 18, is_active: true },
    { id: '5', product_code: 'PRD-109', product_name: 'Annual IT Maintenance (AMC)', category: 'IT Services', unit: 'Year', purchase_cost: 3000, selling_price: 12000, gst_rate: 18, is_active: true },
  ]);

  const [search, setSearch] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [newProd, setNewProd] = useState({
    product_name: '',
    category: 'Graphics Design',
    unit: 'Pcs',
    purchase_cost: 0,
    selling_price: 1000,
    gst_rate: 18,
  });

  const handleAddProduct = (e) => {
    e.preventDefault();
    const code = `PRD-${100 + products.length + 1}`;
    setProducts([...products, { ...newProd, id: Date.now().toString(), product_code: code, is_active: true }]);
    setShowAddModal(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-heading">
            Products & Services Master
          </h1>
          <p className="text-slate-400 text-xs mt-1">
            Manage Graphics, Printing rates, Web Dev packages, and IT AMC service catalog.
          </p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="py-2.5 px-4 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-xl flex items-center gap-2 cursor-pointer shadow-lg shadow-indigo-600/30"
        >
          <Plus className="w-4 h-4" />
          <span>Add Product / Service</span>
        </button>
      </div>

      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-950 text-slate-400 uppercase tracking-wider font-semibold border-b border-slate-800">
            <tr>
              <th className="py-3.5 px-4">Code</th>
              <th className="py-3.5 px-4">Name</th>
              <th className="py-3.5 px-4">Category</th>
              <th className="py-3.5 px-4">Unit</th>
              <th className="py-3.5 px-4">Selling Price</th>
              <th className="py-3.5 px-4">GST Rate</th>
              <th className="py-3.5 px-4">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60">
            {products.map((p) => (
              <tr key={p.id} className="hover:bg-slate-800/40 transition-colors">
                <td className="py-3.5 px-4 font-mono font-bold text-indigo-300">{p.product_code}</td>
                <td className="py-3.5 px-4 font-semibold text-white">{p.product_name}</td>
                <td className="py-3.5 px-4 text-slate-300">{p.category}</td>
                <td className="py-3.5 px-4 text-slate-400">{p.unit}</td>
                <td className="py-3.5 px-4 font-bold text-emerald-400">{formatCurrency(p.selling_price)}</td>
                <td className="py-3.5 px-4 text-slate-300">{p.gst_rate}%</td>
                <td className="py-3.5 px-4">
                  <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                    Active
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-md w-full space-y-4 relative">
            <button onClick={() => setShowAddModal(false)} className="absolute top-4 right-4 text-slate-400 hover:text-white">
              <X className="w-5 h-5" />
            </button>
            <h3 className="text-base font-bold text-white font-heading">Add Master Item</h3>
            <form onSubmit={handleAddProduct} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-300 mb-1">Product Name *</label>
                <input
                  type="text"
                  required
                  value={newProd.product_name}
                  onChange={(e) => setNewProd({ ...newProd, product_name: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 mb-1">Category</label>
                  <select
                    value={newProd.category}
                    onChange={(e) => setNewProd({ ...newProd, category: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white"
                  >
                    <option value="Graphics Design">Graphics Design</option>
                    <option value="Printing">Printing</option>
                    <option value="Web Development">Web Development</option>
                    <option value="IT Services">IT Services</option>
                    <option value="Digital Marketing">Digital Marketing</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-300 mb-1">Unit</label>
                  <input
                    type="text"
                    value={newProd.unit}
                    onChange={(e) => setNewProd({ ...newProd, unit: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 mb-1">Selling Price (₹)</label>
                  <input
                    type="number"
                    value={newProd.selling_price}
                    onChange={(e) => setNewProd({ ...newProd, selling_price: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 mb-1">GST Rate (%)</label>
                  <input
                    type="number"
                    value={newProd.gst_rate}
                    onChange={(e) => setNewProd({ ...newProd, gst_rate: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white"
                  />
                </div>
              </div>
              <button type="submit" className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl mt-2">
                Save Product
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
