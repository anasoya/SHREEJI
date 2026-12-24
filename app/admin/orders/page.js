'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { formatCurrency, formatDate } from '@/lib/utils';
import {
  ShoppingBag,
  Search,
  Plus,
  Clock,
  CheckCircle2,
  AlertCircle,
  Truck,
  User,
  X,
  FolderKanban,
} from 'lucide-react';

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [projectsByOrder, setProjectsByOrder] = useState({});
  const [loadError, setLoadError] = useState('');
  const [projectLoadError, setProjectLoadError] = useState('');

  const [search, setSearch] = useState('');
  const [selectedOrder, setSelectedOrder] = useState(null);

  useEffect(() => {
    async function loadOrders() {
      try {
        const supabase = createClient();
        const { data: orderRows, error } = await supabase
          .from('orders')
          .select('*')
          .order('created_at', { ascending: false });

        if (error) {
          console.error('Failed to load orders:', error);
          setLoadError(error.message || 'Unable to load orders.');
          setOrders([]);
          return;
        }

        const clientIds = [...new Set((orderRows || []).map((order) => order.client_id).filter(Boolean))];
        const quotationIds = [...new Set((orderRows || []).map((order) => order.quotation_id).filter(Boolean))];
        let clients = [];
        let quotations = [];
        let enquiries = [];

        if (clientIds.length) {
          const { data, error: clientError } = await supabase
            .from('clients')
            .select('id, client_name, company_name, email, mobile')
            .in('id', clientIds);
          if (clientError) throw new Error(`Client details could not be loaded: ${clientError.message}`);
          clients = data || [];
        }

        if (quotationIds.length) {
          const { data, error: quotationError } = await supabase
            .from('quotations')
            .select('id, enquiry_id, client_name, company_name, email, mobile')
            .in('id', quotationIds);
          if (quotationError) throw new Error(`Quotation details could not be loaded: ${quotationError.message}`);
          quotations = data || [];

          const enquiryIds = [...new Set(quotations.map((quotation) => quotation.enquiry_id).filter(Boolean))];
          if (enquiryIds.length) {
            const { data: enquiryRows, error: enquiryError } = await supabase
              .from('enquiries')
              .select('id, client_name, company_name, email, mobile, category_name, product_service, requirement_details')
              .in('id', enquiryIds);
            if (enquiryError) throw new Error(`Enquiry details could not be loaded: ${enquiryError.message}`);
            enquiries = enquiryRows || [];
          }
        }

        const clientsById = new Map(clients.map((client) => [client.id, client]));
        const quotationsById = new Map(quotations.map((quotation) => [quotation.id, quotation]));
        const enquiriesById = new Map(enquiries.map((enquiry) => [enquiry.id, enquiry]));

        const orderIds = (orderRows || []).map((order) => order.id);
        if (orderIds.length) {
          const { data: projectRows, error: projectsError } = await supabase
            .from('projects')
            .select('id, project_code, order_id')
            .in('order_id', orderIds);

          if (projectsError) {
            setProjectLoadError(`Project actions could not be loaded: ${projectsError.message}`);
          } else {
            setProjectLoadError('');
            setProjectsByOrder(Object.fromEntries((projectRows || []).map((project) => [project.order_id, project])));
          }
        }

        setLoadError('');
        setOrders((orderRows || []).map((order) => {
          const quotation = quotationsById.get(order.quotation_id) || null;
          return {
            ...order,
            client_details: clientsById.get(order.client_id) || null,
            quotation_details: quotation,
            enquiry_details: quotation ? enquiriesById.get(quotation.enquiry_id) || null : null,
          };
        }));
      } catch (err) {
        console.error('Orders fetch failed:', err);
        setLoadError(err instanceof Error ? err.message : 'Unable to load orders.');
        setOrders([]);
      }
    }
    loadOrders();
  }, []);

  const filteredOrders = orders.filter((o) => {
    const client = o.client_details || {};
    const quotation = o.quotation_details || {};
    const enquiry = o.enquiry_details || {};
    const clientName = enquiry.client_name || quotation.client_name || client.client_name || o.client_name || 'Client';
    const companyName = enquiry.company_name || quotation.company_name || client.company_name || o.company_name || '';

    return (
      o.order_number?.toLowerCase().includes(search.toLowerCase()) ||
      clientName?.toLowerCase().includes(search.toLowerCase()) ||
      companyName?.toLowerCase().includes(search.toLowerCase()) ||
      (enquiry.email || quotation.email || client.email)?.toLowerCase().includes(search.toLowerCase()) ||
      (enquiry.mobile || quotation.mobile || client.mobile)?.includes(search)
    );
  });

  const handleStatusChange = async (id, newStatus) => {
    const previousStatus = orders.find((item) => item.id === id)?.status;
    setOrders((prev) =>
      prev.map((item) => (item.id === id ? { ...item, status: newStatus } : item))
    );
    try {
      const supabase = createClient();
      const { error } = await supabase.from('orders').update({ status: newStatus }).eq('id', id);
      if (error) throw error;
    } catch (err) {
      setOrders((prev) =>
        prev.map((item) => (item.id === id ? { ...item, status: previousStatus } : item))
      );
      alert(err instanceof Error ? err.message : 'Order status could not be saved.');
    }
  };

  const handleCreateProject = async (order) => {
    try {
      const supabase = createClient();
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      if (authError) throw new Error(`Admin authentication check failed: ${authError.message}`);
      if (!user) {
        throw new Error('Project creation requires a real Supabase admin login. The demo login cookie does not grant database permissions.');
      }

      const { data: existingProject, error: lookupError } = await supabase
        .from('projects')
        .select('id, project_code, order_id')
        .eq('order_id', order.id)
        .maybeSingle();

      if (lookupError) throw new Error(`Could not check for an existing project: ${lookupError.message}`);
      if (existingProject) {
        setProjectsByOrder((prev) => ({ ...prev, [order.id]: existingProject }));
        return;
      }

      const enquiry = order.enquiry_details || {};
      const client = order.client_details || {};
      const quotation = order.quotation_details || {};
      const clientName = enquiry.client_name || quotation.client_name || client.client_name || 'Client';
      const projectCode = `PRJ-${Date.now()}`;
      const projectName = `${enquiry.product_service || 'Client Project'} - ${clientName}`;
      const { data: createdProject, error: insertError } = await supabase
        .from('projects')
        .insert({
          project_code: projectCode,
          project_name: projectName,
          client_id: order.client_id || enquiry.client_id || null,
          order_id: order.id,
          project_type: enquiry.category_name || enquiry.product_service || 'General',
          start_date: new Date().toISOString().slice(0, 10),
          deadline: order.delivery_date || null,
          assigned_person: order.assigned_person || 'Unassigned',
          budget: Number(order.total_amount || 0),
          status: 'In Progress',
          priority: order.priority || 'Medium',
          notes: enquiry.requirement_details || `Created from order ${order.order_number}`,
        })
        .select('id, project_code, order_id')
        .single();

      if (insertError) throw new Error(`Project could not be created: ${insertError.message}`);

      setProjectsByOrder((prev) => ({ ...prev, [order.id]: createdProject }));

      const { error: orderUpdateError } = await supabase
        .from('orders')
        .update({ status: 'In Progress' })
        .eq('id', order.id);

      if (orderUpdateError) {
        alert(`Project ${projectCode} was created, but the order status could not be updated: ${orderUpdateError.message}`);
      } else {
        setOrders((prev) => prev.map((item) => (
          item.id === order.id ? { ...item, status: 'In Progress' } : item
        )));
      }
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Unable to create the project.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-heading">
            Order Management
          </h1>
          <p className="text-slate-400 text-xs mt-1">
            Track order fulfillment, 50% advance payments, assigned staff, and delivery dates.
          </p>
        </div>
      </div>

      {/* Search Bar */}
      <div className="bg-slate-900/80 border border-slate-800 p-4 rounded-2xl">
        <div className="relative max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by order number, client, company..."
            className="w-full pl-10 pr-4 py-2.5 bg-slate-950/80 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
      </div>

      {/* Orders Table */}
      {loadError && (
        <div role="alert" className="rounded-xl border border-rose-800 bg-rose-950/50 px-4 py-3 text-xs text-rose-200">
          Orders could not be loaded from Supabase: {loadError}
        </div>
      )}
      {projectLoadError && (
        <div role="alert" className="rounded-xl border border-amber-800 bg-amber-950/50 px-4 py-3 text-xs text-amber-200">
          {projectLoadError}
        </div>
      )}

      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950 text-slate-400 uppercase tracking-wider font-semibold border-b border-slate-800">
              <tr>
                <th className="py-3.5 px-4">Order No</th>
                <th className="py-3.5 px-4">Client Name</th>
                <th className="py-3.5 px-4">Order Date</th>
                <th className="py-3.5 px-4">Delivery Date</th>
                <th className="py-3.5 px-4">Total Amount</th>
                <th className="py-3.5 px-4">Advance Paid</th>
                <th className="py-3.5 px-4">Remaining Balance</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right">Project</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-10 text-center text-slate-400">
                    {loadError ? 'Order records are unavailable until the database issue is fixed.' : 'No orders found.'}
                  </td>
                </tr>
              ) : filteredOrders.map((o) => {
                const client = o.client_details || {};
                const quotation = o.quotation_details || {};
                const enquiry = o.enquiry_details || {};
                const clientName = enquiry.client_name || quotation.client_name || client.client_name || o.client_name || 'Client';
                const companyName = enquiry.company_name || quotation.company_name || client.company_name || o.company_name || 'Individual Client';

                return (
                  <tr key={o.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="py-3.5 px-4 font-mono font-bold text-teal-300">
                      {o.order_number}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-white">{clientName}</div>
                      <div className="text-[10px] text-slate-400">{companyName}</div>
                    </td>
                    <td className="py-3.5 px-4 text-slate-400">{formatDate(o.order_date)}</td>
                    <td className="py-3.5 px-4 text-slate-400">{formatDate(o.delivery_date)}</td>
                    <td className="py-3.5 px-4 font-bold text-white">
                      {formatCurrency(o.total_amount)}
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-emerald-400">
                      {formatCurrency(o.advance_amount)}
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-rose-400">
                      {formatCurrency(o.balance_amount)}
                    </td>
                    <td className="py-3.5 px-4">
                      <select
                        value={o.status}
                        onChange={(e) => handleStatusChange(o.id, e.target.value)}
                        className="px-2.5 py-1 text-[10px] font-bold rounded-full bg-slate-950 border border-slate-700 text-teal-300 focus:outline-none"
                      >
                        <option value="Confirmed">Confirmed</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Waiting for Client">Waiting for Client</option>
                        <option value="Ready">Ready</option>
                        <option value="Delivered">Delivered</option>
                        <option value="Completed">Completed</option>
                        <option value="Cancelled">Cancelled</option>
                      </select>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      {projectsByOrder[o.id] ? (
                        <Link
                          href="/admin/projects"
                          title={`Open project ${projectsByOrder[o.id].project_code}`}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-300 hover:text-teal-200"
                        >
                          <FolderKanban className="h-4 w-4" />
                          Open Project
                        </Link>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleCreateProject(o)}
                          title="Create project from this order"
                          className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-2.5 py-1.5 text-[10px] font-bold text-white hover:bg-teal-600"
                        >
                          <FolderKanban className="h-3.5 w-3.5" />
                          Create Project
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
