'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Truck, Plus, Phone, Mail, Building, Search, X, Pencil, Trash2 } from 'lucide-react';

const vendorSeed = [
  {
    id: '1',
    vendor_name: 'Gujarat Flex Media Supplies',
    company_name: 'Gujarat Flex Press Ltd',
    mobile: '9825199887',
    email: 'sales@gujaratflex.com',
    address: 'Makarpura, Vadodara',
    gst_number: '24VNDER1234F1Z9',
    products_supplied: 'Star Flex rolls, solvents, banner frames',
    notes: 'Preferred printing partner for large-format materials',
  },
  {
    id: '2',
    vendor_name: 'GTPL Fiber Vadodara',
    company_name: 'GTPL Hathway Ltd',
    mobile: '9898011223',
    email: 'support@gtpl.net',
    address: 'Alkapuri, Vadodara',
    gst_number: '24GTPLH8877K1Z4',
    products_supplied: 'High speed fiber internet line',
    notes: 'Monthly office internet and connectivity support',
  },
];

const emptyVendorForm = {
  vendor_name: '',
  company_name: '',
  mobile: '',
  email: '',
  address: '',
  gst_number: '',
  products_supplied: '',
  notes: '',
};

export default function AdminVendorsPage() {
  const [vendors, setVendors] = useState(vendorSeed);
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyVendorForm);

  useEffect(() => {
    async function loadVendors() {
      try {
        const supabase = createClient();
        const { data, error } = await supabase
          .from('vendors')
          .select('*')
          .order('created_at', { ascending: false });

        if (!error && data && data.length > 0) {
          setVendors(data);
        }
      } catch (err) {
        console.warn('Unable to load vendors from Supabase', err);
      }
    }

    loadVendors();
  }, []);

  const filteredVendors = vendors.filter((vendor) => {
    const query = search.toLowerCase();
    return (
      !query ||
      vendor.vendor_name?.toLowerCase().includes(query) ||
      vendor.company_name?.toLowerCase().includes(query) ||
      vendor.mobile?.includes(query) ||
      vendor.email?.toLowerCase().includes(query) ||
      vendor.gst_number?.toLowerCase().includes(query)
    );
  });

  const resetForm = () => {
    setForm(emptyVendorForm);
    setEditingId(null);
  };

  const openAddForm = () => {
    resetForm();
    setShowForm(true);
  };

  const openEditForm = (vendor) => {
    setEditingId(vendor.id);
    setForm({
      vendor_name: vendor.vendor_name || '',
      company_name: vendor.company_name || '',
      mobile: vendor.mobile || '',
      email: vendor.email || '',
      address: vendor.address || '',
      gst_number: vendor.gst_number || '',
      products_supplied: vendor.products_supplied || '',
      notes: vendor.notes || '',
    });
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    resetForm();
  };

  const handleSaveVendor = async (event) => {
    event.preventDefault();

    const record = {
      ...form,
      vendor_name: form.vendor_name.trim(),
      company_name: form.company_name.trim(),
      mobile: form.mobile.trim(),
      email: form.email.trim(),
      address: form.address.trim(),
      gst_number: form.gst_number.trim(),
      products_supplied: form.products_supplied.trim(),
      notes: form.notes.trim(),
      id: editingId || crypto.randomUUID(),
    };

    setVendors((current) => {
      if (editingId) {
        return current.map((item) => (item.id === editingId ? { ...item, ...record } : item));
      }
      return [record, ...current];
    });

    try {
      const supabase = createClient();
      if (editingId) {
        await supabase.from('vendors').update(record).eq('id', editingId);
      } else {
        await supabase.from('vendors').insert([record]);
      }
    } catch (err) {
      console.warn('Unable to sync vendor to Supabase', err);
    }

    closeForm();
  };

  const handleDeleteVendor = async (id) => {
    if (!window.confirm('Are you sure you want to delete this vendor?')) return;

    setVendors((current) => current.filter((item) => item.id !== id));

    try {
      const supabase = createClient();
      await supabase.from('vendors').delete().eq('id', id);
    } catch (err) {
      console.warn('Unable to delete vendor from Supabase', err);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-heading">
            Vendor Management
          </h1>
          <p className="text-slate-400 text-xs mt-1">
            Supplier directory for printing media, IT hardware, and office consumables.
          </p>
        </div>

        <button
          onClick={openAddForm}
          className="py-2.5 px-4 bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold rounded-xl flex items-center gap-2 transition-all shadow-md shadow-emerald-500/20 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Add Vendor
        </button>
      </div>

      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4">
        <div className="relative max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search vendor, company, GST or mobile"
            className="w-full pl-10 pr-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {filteredVendors.map((vendor) => (
          <div key={vendor.id} className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 space-y-4">
            <div className="flex justify-between items-start gap-3">
              <div>
                <h3 className="text-base font-bold text-white font-heading">{vendor.vendor_name}</h3>
                <p className="text-xs text-slate-400">{vendor.company_name || 'Independent supplier'}</p>
              </div>
              <span className="text-[10px] text-emerald-400 font-mono">GST: {vendor.gst_number || 'N/A'}</span>
            </div>

            <div className="text-xs text-slate-300 space-y-2 bg-slate-950 p-3 rounded-xl border border-slate-800">
              <div className="flex items-center gap-2"><Phone className="w-3.5 h-3.5 text-emerald-500" /> {vendor.mobile}</div>
              <div className="flex items-center gap-2"><Mail className="w-3.5 h-3.5 text-emerald-500" /> {vendor.email || 'No email'}</div>
              <div className="flex items-start gap-2"><Building className="w-3.5 h-3.5 text-emerald-500 mt-0.5" /> {vendor.address || 'Address not added'}</div>
            </div>

            <div className="text-xs text-slate-400">
              <span className="font-semibold text-slate-300">Supplies:</span> {vendor.products_supplied || 'Not specified'}
            </div>

            <div className="pt-3 border-t border-slate-800 flex items-center justify-end gap-2">
              <button
                onClick={() => openEditForm(vendor)}
                className="inline-flex items-center gap-1 bg-blue-500/15 text-blue-300 border border-blue-500/30 rounded-lg px-2 py-1.5 hover:bg-blue-500/20"
              >
                <Pencil className="w-3 h-3" />
                Edit
              </button>
              <button
                onClick={() => handleDeleteVendor(vendor.id)}
                className="inline-flex items-center gap-1 bg-rose-500/15 text-rose-300 border border-rose-500/30 rounded-lg px-2 py-1.5 hover:bg-rose-500/20"
              >
                <Trash2 className="w-3 h-3" />
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      {showForm && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-3xl p-6 sm:p-8 max-w-2xl w-full space-y-6 relative shadow-2xl">
            <button
              onClick={closeForm}
              className="absolute top-4 right-4 text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-lg font-bold text-white font-heading">
              {editingId ? 'Update Vendor' : 'Add New Vendor'}
            </h3>

            <form onSubmit={handleSaveVendor} className="space-y-4 text-xs font-medium">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-300 mb-1">Vendor Name</label>
                  <input
                    type="text"
                    required
                    value={form.vendor_name}
                    onChange={(e) => setForm({ ...form, vendor_name: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 mb-1">Company Name</label>
                  <input
                    type="text"
                    value={form.company_name}
                    onChange={(e) => setForm({ ...form, company_name: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 mb-1">Mobile</label>
                  <input
                    type="tel"
                    required
                    value={form.mobile}
                    onChange={(e) => setForm({ ...form, mobile: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 mb-1">Email</label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-slate-300 mb-1">Address</label>
                  <input
                    type="text"
                    value={form.address}
                    onChange={(e) => setForm({ ...form, address: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 mb-1">GST Number</label>
                  <input
                    type="text"
                    value={form.gst_number}
                    onChange={(e) => setForm({ ...form, gst_number: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 mb-1">Products Supplied</label>
                  <input
                    type="text"
                    value={form.products_supplied}
                    onChange={(e) => setForm({ ...form, products_supplied: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 mb-1">Notes</label>
                <textarea
                  rows="3"
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={closeForm}
                  className="px-4 py-2 border border-slate-700 text-slate-300 rounded-xl text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-emerald-500 text-white rounded-xl text-xs font-bold"
                >
                  {editingId ? 'Update Vendor' : 'Save Vendor'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
