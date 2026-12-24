'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { formatDate } from '@/lib/utils';
import {
  Search,
  Plus,
  Phone,
  Mail,
  MessageSquare,
  Building,
  X,
} from 'lucide-react';

export default function AdminClientsPage() {
  const [clients, setClients] = useState([
    {
      id: '1',
      client_id_code: 'CLI-1001',
      client_name: 'Rajesh Patel',
      company_name: 'Patel Traders & Cotton Co',
      email: 'rajesh@pateltraders.in',
      mobile: '9825012345',
      whatsapp: '9825012345',
      address: 'Alkapuri Main Road',
      city: 'Vadodara',
      state: 'Gujarat',
      gst_number: '24ABCDE1234F1Z1',
      notes: 'Cotton trading firm, frequent website and banner client.',
      created_at: '2026-09-01T10:00:00Z',
    },
    {
      id: '2',
      client_id_code: 'CLI-1002',
      client_name: 'Sunita Sharma',
      company_name: 'Apex Healthcare Institute',
      email: 'sunita@apexhealth.org',
      mobile: '9898098765',
      whatsapp: '9898098765',
      address: 'Sayajigunj',
      city: 'Vadodara',
      state: 'Gujarat',
      gst_number: '24FGHIJ5678K1Z2',
      notes: 'Medical institute, regular printing cards and brochures.',
      created_at: '2026-09-05T11:30:00Z',
    },
    {
      id: '3',
      client_id_code: 'CLI-1003',
      client_name: 'Vikram Shah',
      company_name: 'Shah Digital Solutions',
      email: 'vikram@shahdigital.com',
      mobile: '9727044556',
      whatsapp: '9727044556',
      address: 'Gotri Road',
      city: 'Vadodara',
      state: 'Gujarat',
      gst_number: '24KLMNO9012P1Z3',
      notes: 'IT firm client, branding and app development.',
      created_at: '2026-09-10T15:20:00Z',
    },
  ]);

  const [search, setSearch] = useState('');
  const [selectedClient, setSelectedClient] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newClient, setNewClient] = useState({
    client_name: '',
    company_name: '',
    email: '',
    mobile: '',
    whatsapp: '',
    address: '',
    city: 'Vadodara',
    state: 'Gujarat',
    gst_number: '',
    notes: '',
  });

  useEffect(() => {
    async function loadClients() {
      try {
        const supabase = createClient();
        const { data, error } = await supabase
          .from('clients')
          .select('*')
          .order('created_at', { ascending: false });

        if (!error && data && data.length > 0) {
          setClients(data);
        }
      } catch (err) {}
    }
    loadClients();
  }, []);

  const filteredClients = clients.filter(
    (c) =>
      c.client_name?.toLowerCase().includes(search.toLowerCase()) ||
      c.company_name?.toLowerCase().includes(search.toLowerCase()) ||
      c.email?.toLowerCase().includes(search.toLowerCase()) ||
      c.mobile?.includes(search) ||
      c.client_id_code?.toLowerCase().includes(search.toLowerCase())
  );

  const handleCreateClient = async (e) => {
    e.preventDefault();
    const newCode = `CLI-${1000 + clients.length + 1}`;
    const clientPayload = { ...newClient, client_id_code: newCode };

    setClients((prev) => [clientPayload, ...prev]);

    try {
      const supabase = createClient();
      await supabase.from('clients').insert([clientPayload]);
    } catch (err) {}

    setShowAddModal(false);
    setNewClient({
      client_name: '',
      company_name: '',
      email: '',
      mobile: '',
      whatsapp: '',
      address: '',
      city: 'Vadodara',
      state: 'Gujarat',
      gst_number: '',
      notes: '',
    });
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-heading">
            Client Directory & CRM
          </h1>
          <p className="text-slate-500 text-xs mt-1">
            Manage client profiles, contact information, GSTIN, and order histories.
          </p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="py-2.5 px-4 bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold rounded-xl flex items-center gap-2 transition-all shadow-md shadow-orange-500/20 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Client</span>
        </button>
      </div>

      {/* Search Bar */}
      <div className="bg-white border border-orange-100 p-4 rounded-2xl shadow-sm">
        <div className="relative max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by client name, company, mobile, GST, code..."
            className="w-full pl-10 pr-4 py-2.5 bg-orange-50/50 border border-orange-200 rounded-xl text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-orange-500"
          />
        </div>
      </div>

      {/* Clients Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredClients.map((client) => (
          <div
            key={client.id || client.client_id_code}
            className="bg-white border border-orange-100 rounded-2xl p-6 hover:border-orange-400 hover:shadow-xl hover:shadow-orange-500/10 transition-all space-y-4 flex flex-col justify-between shadow-sm"
          >
            <div className="space-y-3">
              <div className="flex justify-between items-start">
                <span className="px-2.5 py-1 bg-orange-100 border border-orange-200 rounded-full text-[10px] font-mono font-bold text-orange-700">
                  {client.client_id_code}
                </span>
                <span className="text-[10px] text-slate-400 font-medium">{formatDate(client.created_at)}</span>
              </div>

              <div>
                <h3 className="text-base font-bold text-slate-900 font-heading">{client.client_name}</h3>
                <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5 font-medium">
                  <Building className="w-3.5 h-3.5 text-slate-400" />
                  {client.company_name || 'Individual'}
                </p>
              </div>

              <div className="space-y-1.5 text-xs text-slate-700 font-medium bg-orange-50/50 p-3 rounded-xl border border-orange-100">
                <div className="flex items-center gap-2">
                  <Phone className="w-3.5 h-3.5 text-orange-500 shrink-0" />
                  <span>{client.mobile}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Mail className="w-3.5 h-3.5 text-orange-500 shrink-0" />
                  <span className="truncate">{client.email}</span>
                </div>
                {client.gst_number && (
                  <div className="text-[11px] text-orange-600 font-mono font-bold">
                    GST: {client.gst_number}
                  </div>
                )}
              </div>
            </div>

            <div className="pt-3 border-t border-orange-100 flex items-center justify-between gap-2">
              <a
                href={`https://wa.me/91${client.mobile}?text=${encodeURIComponent(`Hello ${client.client_name}...`)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="py-1.5 px-3 bg-emerald-100 hover:bg-emerald-600 text-emerald-700 hover:text-white rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>WhatsApp</span>
              </a>

              <button
                onClick={() => setSelectedClient(client)}
                className="py-1.5 px-3 bg-orange-100 hover:bg-orange-500 text-orange-700 hover:text-white rounded-lg text-xs font-bold transition-colors cursor-pointer"
              >
                Client 360° History
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Add Client Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border border-orange-100 rounded-3xl p-6 sm:p-8 max-w-lg w-full space-y-6 relative shadow-2xl">
            <button
              onClick={() => setShowAddModal(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-700"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-lg font-bold text-slate-900 font-heading">Add New Client to CRM</h3>

            <form onSubmit={handleCreateClient} className="space-y-4 text-xs font-medium">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Client Name *</label>
                  <input
                    type="text"
                    required
                    value={newClient.client_name}
                    onChange={(e) => setNewClient({ ...newClient, client_name: e.target.value })}
                    className="w-full px-3 py-2 bg-orange-50/50 border border-orange-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Company Name</label>
                  <input
                    type="text"
                    value={newClient.company_name}
                    onChange={(e) => setNewClient({ ...newClient, company_name: e.target.value })}
                    className="w-full px-3 py-2 bg-orange-50/50 border border-orange-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Mobile Number *</label>
                  <input
                    type="tel"
                    required
                    value={newClient.mobile}
                    onChange={(e) => setNewClient({ ...newClient, mobile: e.target.value })}
                    className="w-full px-3 py-2 bg-orange-50/50 border border-orange-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Email Address *</label>
                  <input
                    type="email"
                    required
                    value={newClient.email}
                    onChange={(e) => setNewClient({ ...newClient, email: e.target.value })}
                    className="w-full px-3 py-2 bg-orange-50/50 border border-orange-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">City</label>
                  <input
                    type="text"
                    value={newClient.city}
                    onChange={(e) => setNewClient({ ...newClient, city: e.target.value })}
                    className="w-full px-3 py-2 bg-orange-50/50 border border-orange-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">GST Number</label>
                  <input
                    type="text"
                    placeholder="24AAAAA0000A1Z5"
                    value={newClient.gst_number}
                    onChange={(e) => setNewClient({ ...newClient, gst_number: e.target.value })}
                    className="w-full px-3 py-2 bg-orange-50/50 border border-orange-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500 font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Address</label>
                <textarea
                  rows={2}
                  value={newClient.address}
                  onChange={(e) => setNewClient({ ...newClient, address: e.target.value })}
                  className="w-full px-3 py-2 bg-orange-50/50 border border-orange-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs rounded-xl shadow-md transition-all cursor-pointer"
              >
                Save Client Profile
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Client 360° History Modal */}
      {selectedClient && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border border-orange-100 rounded-3xl p-6 sm:p-8 max-w-2xl w-full space-y-6 relative max-h-[90vh] overflow-y-auto shadow-2xl">
            <button
              onClick={() => setSelectedClient(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-700"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="space-y-1">
              <span className="text-[10px] text-orange-600 font-mono font-bold uppercase tracking-wider">
                {selectedClient.client_id_code}
              </span>
              <h3 className="text-xl font-bold text-slate-900 font-heading">{selectedClient.client_name}</h3>
              <p className="text-xs text-slate-500 font-medium">{selectedClient.company_name || 'Individual'}</p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs bg-orange-50/50 p-4 rounded-2xl border border-orange-100 font-medium">
              <div>
                <span className="text-slate-500 block">Mobile:</span>
                <span className="font-bold text-slate-900">{selectedClient.mobile}</span>
              </div>
              <div>
                <span className="text-slate-500 block">Email:</span>
                <span className="font-bold text-slate-900 truncate block">{selectedClient.email}</span>
              </div>
              <div>
                <span className="text-slate-500 block">Location:</span>
                <span className="font-bold text-slate-900">{selectedClient.city}, {selectedClient.state}</span>
              </div>
            </div>

            <div className="space-y-3">
              <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider border-b border-orange-100 pb-2">
                Client History Summary
              </h4>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3 bg-orange-50/40 border border-orange-100 rounded-xl text-center space-y-1">
                  <span className="text-[10px] text-slate-500 font-medium block">Enquiries</span>
                  <span className="text-base font-bold text-slate-900">2</span>
                </div>
                <div className="p-3 bg-orange-50/40 border border-orange-100 rounded-xl text-center space-y-1">
                  <span className="text-[10px] text-slate-500 font-medium block">Quotations</span>
                  <span className="text-base font-bold text-orange-600">1</span>
                </div>
                <div className="p-3 bg-orange-50/40 border border-orange-100 rounded-xl text-center space-y-1">
                  <span className="text-[10px] text-slate-500 font-medium block">Orders</span>
                  <span className="text-base font-bold text-teal-600">1</span>
                </div>
                <div className="p-3 bg-orange-50/40 border border-orange-100 rounded-xl text-center space-y-1">
                  <span className="text-[10px] text-slate-500 font-medium block">Total Revenue</span>
                  <span className="text-base font-bold text-emerald-600">₹20,000</span>
                </div>
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                onClick={() => setSelectedClient(null)}
                className="py-2.5 px-6 bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold rounded-xl"
              >
                Close Profile
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
