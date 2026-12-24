'use client';

import { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { formatCurrency, formatDate } from '@/lib/utils';
import {
  Inbox,
  Search,
  Filter,
  Eye,
  Trash2,
  FileText,
  MessageSquare,
  X,
} from 'lucide-react';

export default function AdminEnquiriesPage() {
  const router = useRouter();
  const [enquiries, setEnquiries] = useState([]);

  const [search, setSearch] = useState('');
  const [serviceFilter, setServiceFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedEnquiry, setSelectedEnquiry] = useState(null);
  const [enquiryFiles, setEnquiryFiles] = useState([]);
  const [filesError, setFilesError] = useState('');
  const [editingStatusEnquiry, setEditingStatusEnquiry] = useState(null);
  const [newStatus, setNewStatus] = useState('');

  const statusOptions = [
    'New',
    'Contacted',
    'Requirement Confirmed',
    'Quotation Pending',
    'Quotation Sent',
    'Quotation Approved',
    'Quotation Rejected',
    'Order Created',
    'In Progress',
    'Completed',
    'Cancelled',
  ];

  useEffect(() => {
    async function loadData() {
      try {
        const supabase = createClient();
        const { data, error } = await supabase
          .from('enquiries')
          .select('*')
          .order('created_at', { ascending: false });

        if (error) {
          console.error('Failed to load enquiries:', error);
          setEnquiries([]);
          return;
        }

        setEnquiries(data || []);
      } catch (err) {
        console.error('Enquiries fetch failed:', err);
        setEnquiries([]);
      }
    }
    loadData();
  }, []);

  useEffect(() => {
    if (!selectedEnquiry) {
      setEnquiryFiles([]);
      setFilesError('');
      return;
    }

    async function loadEnquiryFiles() {
      setEnquiryFiles([]);
      setFilesError('');
      const supabase = createClient();
      const { data, error } = await supabase
        .from('enquiry_files')
        .select('id, file_name, file_url, file_type, file_size, created_at')
        .eq('enquiry_id', selectedEnquiry.id)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Failed to load enquiry attachments:', error);
        setFilesError(error.message || 'Unable to load attachments.');
        return;
      }

      setEnquiryFiles(data || []);
    }

    loadEnquiryFiles();
  }, [selectedEnquiry]);

  const filteredEnquiries = useMemo(() => {
    return enquiries.filter((e) => {
      const matchesSearch =
        e.client_name?.toLowerCase().includes(search.toLowerCase()) ||
        e.company_name?.toLowerCase().includes(search.toLowerCase()) ||
        e.email?.toLowerCase().includes(search.toLowerCase()) ||
        e.mobile?.includes(search) ||
        e.enquiry_id?.toLowerCase().includes(search.toLowerCase());

      const matchesService = serviceFilter === 'All' || e.category_name === serviceFilter;
      const matchesStatus = statusFilter === 'All' || e.status === statusFilter;

      return matchesSearch && matchesService && matchesStatus;
    });
  }, [enquiries, search, serviceFilter, statusFilter]);

  const handleUpdateStatus = async (id, updatedStatus) => {
    setEnquiries((prev) =>
      prev.map((item) => (item.id === id ? { ...item, status: updatedStatus } : item))
    );
    try {
      const supabase = createClient();
      await supabase.from('enquiries').update({ status: updatedStatus }).eq('id', id);
    } catch (err) {}
    setEditingStatusEnquiry(null);
  };

  const handleDeleteEnquiry = async (id) => {
    if (confirm('Are you sure you want to delete this enquiry?')) {
      setEnquiries((prev) => prev.filter((item) => item.id !== id));
      try {
        const supabase = createClient();
        await supabase.from('enquiries').delete().eq('id', id);
      } catch (err) {}
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-heading">
            Enquiry Management
          </h1>
          <p className="text-slate-500 text-xs mt-1">
            Review, contact, and convert client enquiries into formal quotations.
          </p>
        </div>

        <Link
          href="/request-quote"
          target="_blank"
          className="py-2.5 px-4 bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold rounded-xl flex items-center gap-2 transition-all shadow-md shadow-orange-500/20"
        >
          <Inbox className="w-4 h-4" />
          <span>Open Client Form</span>
        </Link>
      </div>

      {/* Search & Filter Toolbar */}
      <div className="bg-white border border-orange-100 p-4 rounded-2xl flex flex-wrap items-center justify-between gap-4 shadow-sm">
        <div className="relative flex-1 min-w-[240px]">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by client name, company, email, mobile, ID..."
            className="w-full pl-10 pr-4 py-2.5 bg-orange-50/50 border border-orange-200 rounded-xl text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-orange-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <Filter className="w-3.5 h-3.5 text-slate-500" />
            <select
              value={serviceFilter}
              onChange={(e) => setServiceFilter(e.target.value)}
              className="px-3 py-2 bg-orange-50/50 border border-orange-200 rounded-xl text-xs text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-orange-500"
            >
              <option value="All">All Services</option>
              <option value="Graphics Design">Graphics Design</option>
              <option value="Printing">Printing</option>
              <option value="Web Development">Web Development</option>
              <option value="IT Services">IT Services</option>
              <option value="Digital Marketing">Digital Marketing</option>
            </select>
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 bg-orange-50/50 border border-orange-200 rounded-xl text-xs text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-orange-500"
          >
            <option value="All">All Statuses</option>
            {statusOptions.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Enquiries Table */}
      <div className="bg-white border border-orange-100 rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-orange-50/70 text-slate-600 uppercase tracking-wider font-bold border-b border-orange-100">
              <tr>
                <th className="py-3.5 px-4">Enquiry ID</th>
                <th className="py-3.5 px-4">Client Name</th>
                <th className="py-3.5 px-4">Company</th>
                <th className="py-3.5 px-4">Service</th>
                <th className="py-3.5 px-4">Budget</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4">Date</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-orange-100/60">
              {filteredEnquiries.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-slate-500 font-medium">
                    No matching enquiries found.
                  </td>
                </tr>
              ) : (
                filteredEnquiries.map((enq) => (
                  <tr key={enq.id} className="hover:bg-orange-50/40 transition-colors">
                    <td className="py-3.5 px-4 font-mono font-bold text-orange-600">
                      {enq.enquiry_id}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-slate-900">{enq.client_name}</div>
                      <div className="text-[10px] text-slate-500">{enq.email} • {enq.mobile}</div>
                    </td>
                    <td className="py-3.5 px-4 text-slate-700 font-medium">
                      {enq.company_name || '-'}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-slate-900">{enq.product_service}</div>
                      <div className="text-[10px] text-slate-500">{enq.category_name}</div>
                    </td>
                    <td className="py-3.5 px-4 font-bold text-emerald-600">
                      {formatCurrency(enq.budget)}
                    </td>
                    <td className="py-3.5 px-4">
                      <button
                        onClick={() => {
                          setEditingStatusEnquiry(enq);
                          setNewStatus(enq.status);
                        }}
                        className="px-2.5 py-1 text-[10px] font-bold rounded-full bg-orange-100 text-orange-700 border border-orange-200 hover:bg-orange-200 transition-colors"
                      >
                        {enq.status}
                      </button>
                    </td>
                    <td className="py-3.5 px-4 text-slate-500 font-medium">
                      {formatDate(enq.created_at)}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => setSelectedEnquiry(enq)}
                          title="View Details"
                          className="p-1.5 text-slate-500 hover:text-orange-600 hover:bg-orange-50 rounded-lg transition-colors"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <a
                          href={`https://wa.me/91${enq.mobile}?text=${encodeURIComponent(`Hello ${enq.client_name}, regarding your enquiry ${enq.enquiry_id} for ${enq.product_service}...`)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          title="WhatsApp Client"
                          className="p-1.5 text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
                        >
                          <MessageSquare className="w-4 h-4" />
                        </a>
                        <Link
                          href={`/admin/quotations/new?enquiryId=${enq.id}`}
                          title="Create Quotation"
                          className="p-1.5 text-orange-600 hover:bg-orange-50 rounded-lg transition-colors"
                        >
                          <FileText className="w-4 h-4" />
                        </Link>
                        <button
                          onClick={() => handleDeleteEnquiry(enq.id)}
                          title="Delete Enquiry"
                          className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* View Enquiry Detail Modal */}
      {selectedEnquiry && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border border-orange-100 rounded-3xl p-6 sm:p-8 max-w-lg w-full space-y-6 relative shadow-2xl">
            <button
              onClick={() => setSelectedEnquiry(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-700"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="space-y-1">
              <span className="text-[10px] text-orange-600 font-mono font-bold uppercase tracking-wider">
                {selectedEnquiry.enquiry_id}
              </span>
              <h3 className="text-xl font-bold text-slate-900 font-heading">{selectedEnquiry.client_name}</h3>
              <p className="text-xs text-slate-500 font-medium">{selectedEnquiry.company_name || 'Individual Client'}</p>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs bg-orange-50/50 p-4 rounded-2xl border border-orange-100 font-medium">
              <div>
                <span className="text-slate-500 block">Mobile:</span>
                <span className="font-bold text-slate-900">{selectedEnquiry.mobile}</span>
              </div>
              <div>
                <span className="text-slate-500 block">Email:</span>
                <span className="font-bold text-slate-900 truncate block">{selectedEnquiry.email}</span>
              </div>
              <div>
                <span className="text-slate-500 block">Product / Service:</span>
                <span className="font-bold text-orange-600">{selectedEnquiry.product_service}</span>
              </div>
              <div>
                <span className="text-slate-500 block">Target Budget:</span>
                <span className="font-bold text-emerald-600">{formatCurrency(selectedEnquiry.budget)}</span>
              </div>
            </div>

            <div className="space-y-2">
              <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">Requirement Details</h4>
              <p className="text-xs text-slate-700 bg-orange-50/30 p-3 rounded-xl border border-orange-100 leading-relaxed font-medium">
                {selectedEnquiry.requirement_details}
              </p>
            </div>

            <div className="space-y-2">
              <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">Attachments</h4>
              {filesError ? (
                <p className="text-xs text-rose-600">Could not load attachments: {filesError}</p>
              ) : enquiryFiles.length ? (
                <ul className="space-y-2">
                  {enquiryFiles.map((file) => (
                    <li key={file.id}>
                      <a
                        href={file.file_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 rounded-xl border border-orange-100 bg-orange-50/40 p-3 text-xs font-semibold text-orange-700 hover:bg-orange-50"
                      >
                        <FileText className="h-4 w-4 shrink-0" />
                        <span className="min-w-0 flex-1 truncate">{file.file_name}</span>
                        <span className="shrink-0 text-[10px] text-slate-500">
                          {file.file_size ? `${(file.file_size / 1024).toFixed(1)} KB` : ''}
                        </span>
                      </a>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs text-slate-500">No attachments uploaded for this enquiry.</p>
              )}
            </div>

            <div className="flex gap-3 pt-2">
              <a
                href={`https://wa.me/91${selectedEnquiry.mobile}?text=${encodeURIComponent(`Hello ${selectedEnquiry.client_name}, following up regarding your enquiry ${selectedEnquiry.enquiry_id}.`)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl text-center flex items-center justify-center gap-1.5 transition-colors shadow-sm"
              >
                <MessageSquare className="w-4 h-4" />
                <span>WhatsApp Client</span>
              </a>
              <Link
                href={`/admin/quotations/new?enquiryId=${selectedEnquiry.id}`}
                className="flex-1 py-2.5 bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold rounded-xl text-center flex items-center justify-center gap-1.5 transition-colors shadow-sm"
              >
                <FileText className="w-4 h-4" />
                <span>Create Quotation</span>
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Edit Status Modal */}
      {editingStatusEnquiry && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border border-orange-100 rounded-3xl p-6 max-w-sm w-full space-y-4 relative shadow-2xl">
            <button
              onClick={() => setEditingStatusEnquiry(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-700"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-sm font-bold text-slate-900 font-heading">Change Enquiry Status</h3>
            <p className="text-xs text-slate-500">
              Update status for <span className="font-bold text-orange-600">{editingStatusEnquiry.enquiry_id}</span>
            </p>

            <select
              value={newStatus}
              onChange={(e) => setNewStatus(e.target.value)}
              className="w-full px-3 py-2.5 bg-orange-50/50 border border-orange-200 rounded-xl text-xs text-slate-900 font-medium focus:outline-none focus:ring-2 focus:ring-orange-500"
            >
              {statusOptions.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>

            <button
              onClick={() => handleUpdateStatus(editingStatusEnquiry.id, newStatus)}
              className="w-full py-2.5 bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold rounded-xl transition-colors shadow-md cursor-pointer"
            >
              Save Status Update
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
