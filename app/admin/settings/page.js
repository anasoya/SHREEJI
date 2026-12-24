'use client';

import { useState } from 'react';
import { Settings, Save, CheckCircle2 } from 'lucide-react';

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState({
    business_name: 'Anasoya Graphics & Web Development',
    address: 'Off. No. 09, 5th Floor Zillion Landmark, Beside Bansal Mall, Tarsali Road, Vadodara, Gujarat-390009, India',
    phone: '+91 91061 23033',
    whatsapp: '+91 91061 23033',
    email: 'ansoya.ent90@gmail.com',
    website: 'https://anasoya.com',
    gst_number: '24AAAAA0000A1Z5',
    invoice_prefix: 'INV',
    quotation_prefix: 'QUO',
    order_prefix: 'ORD',
    enquiry_prefix: 'ENQ',
    currency: 'INR',
    default_gst_rate: 18,
    payment_terms: '50% Advance along with Order approval, balance before final delivery.',
    quotation_terms: 'Quotation valid for 15 days from date of issuance. Rates exclusive of GST unless stated.',
  });

  const [saved, setSaved] = useState(false);

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-heading">
          Admin & Business Settings
        </h1>
        <p className="text-slate-500 text-xs mt-1">
          Configure business details, GSTIN, prefixes, terms & conditions, and currency.
        </p>
      </div>

      {saved && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center gap-2 text-emerald-700 text-xs font-semibold">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>Business settings updated successfully!</span>
        </div>
      )}

      <form onSubmit={handleSaveSettings} className="bg-white border border-orange-100 p-6 rounded-3xl space-y-6 text-xs shadow-sm">
        <h3 className="text-sm font-bold text-slate-900 font-heading border-b border-orange-100 pb-2">
          Business Profile
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-slate-700 font-semibold mb-1">Business Name</label>
            <input
              type="text"
              value={settings.business_name}
              onChange={(e) => setSettings({ ...settings, business_name: e.target.value })}
              className="w-full px-3.5 py-2 bg-orange-50/50 border border-orange-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500"
            />
          </div>
          <div>
            <label className="block text-slate-700 font-semibold mb-1">GSTIN Number</label>
            <input
              type="text"
              value={settings.gst_number}
              onChange={(e) => setSettings({ ...settings, gst_number: e.target.value })}
              className="w-full px-3.5 py-2 bg-orange-50/50 border border-orange-200 rounded-xl text-slate-900 font-mono font-semibold"
            />
          </div>
          <div>
            <label className="block text-slate-700 font-semibold mb-1">Phone Number</label>
            <input
              type="text"
              value={settings.phone}
              onChange={(e) => setSettings({ ...settings, phone: e.target.value })}
              className="w-full px-3.5 py-2 bg-orange-50/50 border border-orange-200 rounded-xl text-slate-900"
            />
          </div>
          <div>
            <label className="block text-slate-700 font-semibold mb-1">WhatsApp Number</label>
            <input
              type="text"
              value={settings.whatsapp}
              onChange={(e) => setSettings({ ...settings, whatsapp: e.target.value })}
              className="w-full px-3.5 py-2 bg-orange-50/50 border border-orange-200 rounded-xl text-slate-900"
            />
          </div>
        </div>

        <div>
          <label className="block text-slate-700 font-semibold mb-1">Full Business Address (Vadodara)</label>
          <textarea
            rows={2}
            value={settings.address}
            onChange={(e) => setSettings({ ...settings, address: e.target.value })}
            className="w-full px-3.5 py-2 bg-orange-50/50 border border-orange-200 rounded-xl text-slate-900"
          />
        </div>

        <h3 className="text-sm font-bold text-slate-900 font-heading border-b border-orange-100 pb-2 pt-2">
          Document Prefixes & Default GST
        </h3>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div>
            <label className="block text-slate-700 font-semibold mb-1">Quotation Prefix</label>
            <input
              type="text"
              value={settings.quotation_prefix}
              onChange={(e) => setSettings({ ...settings, quotation_prefix: e.target.value })}
              className="w-full px-3.5 py-2 bg-orange-50/50 border border-orange-200 rounded-xl text-slate-900 font-mono"
            />
          </div>
          <div>
            <label className="block text-slate-700 font-semibold mb-1">Invoice Prefix</label>
            <input
              type="text"
              value={settings.invoice_prefix}
              onChange={(e) => setSettings({ ...settings, invoice_prefix: e.target.value })}
              className="w-full px-3.5 py-2 bg-orange-50/50 border border-orange-200 rounded-xl text-slate-900 font-mono"
            />
          </div>
          <div>
            <label className="block text-slate-700 font-semibold mb-1">Order Prefix</label>
            <input
              type="text"
              value={settings.order_prefix}
              onChange={(e) => setSettings({ ...settings, order_prefix: e.target.value })}
              className="w-full px-3.5 py-2 bg-orange-50/50 border border-orange-200 rounded-xl text-slate-900 font-mono"
            />
          </div>
          <div>
            <label className="block text-slate-700 font-semibold mb-1">Default GST (%)</label>
            <input
              type="number"
              value={settings.default_gst_rate}
              onChange={(e) => setSettings({ ...settings, default_gst_rate: e.target.value })}
              className="w-full px-3.5 py-2 bg-orange-50/50 border border-orange-200 rounded-xl text-slate-900 font-mono"
            />
          </div>
        </div>

        <button
          type="submit"
          className="py-3 px-6 bg-orange-500 hover:bg-orange-600 text-white font-bold rounded-xl flex items-center gap-2 cursor-pointer shadow-md shadow-orange-500/20 transition-all"
        >
          <Save className="w-4 h-4" />
          <span>Save Settings</span>
        </button>
      </form>
    </div>
  );
}
